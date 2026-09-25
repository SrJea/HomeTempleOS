import asyncio
import json
import logging
import os
import re
import time
from datetime import datetime, timezone
from urllib.parse import quote, urljoin, urlsplit

import aiohttp
from aiohttp import web

from .builder import build_channels, render_m3u, render_xmltv
from .config import Config
from .meow import VIEW_INDEX, MeowAPI, default_stream_url

log = logging.getLogger("meowtv")

HLS_TYPE = "application/vnd.apple.mpegurl"
URI_ATTR = re.compile(r'URI="([^"]+)"')
FEEDER_ID = re.compile(r"^\d{5,25}$")


class App:
    def __init__(self, cfg: Config):
        self.cfg = cfg
        self.state_path = os.path.join(cfg.data_dir, "state.json")
        self.state = {"feeders": {}, "order": [], "numbers": {}, "updated_at": None}
        self.last_error: str | None = None
        self.refreshing = asyncio.Lock()
        self.session: aiohttp.ClientSession | None = None
        self.api: MeowAPI | None = None
        # keep-alive bookkeeping, keyed by (feeder_id, view)
        self.last_ping: dict[tuple, float] = {}
        self.pinging: set[tuple] = set()
        self.ping_urls: dict[tuple, str] = {}
        self.last_watch: dict[tuple, float] = {}
        self.allowed_hosts = {"streetcatpull.hellobike.com", "passthrough.meow.camera", "xcode.meow.camera"}

    # ---------- state ----------
    def load_state(self):
        try:
            with open(self.state_path, encoding="utf-8") as f:
                self.state.update(json.load(f))
            log.info("Loaded %d feeders from %s", len(self.state["order"]), self.state_path)
        except FileNotFoundError:
            pass
        except (OSError, ValueError) as e:
            log.warning("Could not read state: %s", e)

    def save_state(self):
        os.makedirs(self.cfg.data_dir, exist_ok=True)
        tmp = self.state_path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(self.state, f, ensure_ascii=False, indent=1)
        os.replace(tmp, self.state_path)

    def write_files(self):
        """Also drop the outputs in /data for anyone who prefers importing files."""
        base = self.cfg.base_url or f"http://localhost:{self.cfg.port}"
        channels = build_channels(self.state, self.cfg)
        for name, content in (
            ("playlist.m3u", render_m3u(channels, self.cfg, base)),
            ("epg.xml", render_xmltv(channels, self.cfg, self.state.get("updated_at"))),
        ):
            with open(os.path.join(self.cfg.data_dir, name), "w", encoding="utf-8") as f:
                f.write(content)

    # ---------- refresh ----------
    async def refresh(self):
        async with self.refreshing:
            started = time.time()
            cfg, api = self.cfg, self.api
            old = self.state["feeders"]
            found: dict[str, dict] = {}
            errors = []

            for source in cfg.sources:
                try:
                    for entry in await api.list_source(source):
                        found.setdefault(str(entry["id"]), {**entry, "id": str(entry["id"]), "source": source})
                except Exception as e:
                    errors.append(f"{source}: {e}")
                    log.warning("List %s failed: %s", source, e)

            for feeder_id in cfg.extra_ids:
                found[feeder_id] = {**old.get(feeder_id, {}), **found.get(feeder_id, {}), "id": feeder_id, "source": "extra"}

            if not found and old:
                self.last_error = "; ".join(errors) or "API returned no feeders"
                log.error("Refresh returned nothing, keeping previous playlist (%s)", self.last_error)
                return

            # Keep feeders that dropped off the lists for a while so channels don't churn.
            now = time.time()
            for feeder_id, feeder in found.items():
                feeder["last_seen"] = now
            for feeder_id, feeder in old.items():
                if feeder_id not in found and now - feeder.get("last_seen", 0) < cfg.keep_days * 86400:
                    found[feeder_id] = feeder
            for feeder_id in cfg.exclude_ids:
                found.pop(feeder_id, None)

            order = [i for i in found if found[i].get("source") != "extra"]
            if cfg.max_channels > 0:
                order = order[: cfg.max_channels]
            order += [i for i in found if found[i].get("source") == "extra"]  # never capped
            for feeder_id in order:
                if not found[feeder_id].get("details") and old.get(feeder_id, {}).get("details"):
                    found[feeder_id]["details"] = old[feeder_id]["details"]

            def publish():
                named = [i for i in order if found[i].get("name")]
                self.state.update(feeders={i: found[i] for i in named}, order=named, updated_at=now)
                build_channels(self.state, cfg)  # assigns stable numbers to new channels
                self.save_state()
                self.write_files()
                return named

            # Publish the list right away; details (stats for the EPG) are slow because of the rate limit.
            publish()
            log.info("Lists fetched: %d feeders, now fetching details", len(order))

            targets = order if cfg.fetch_details else [i for i in order if not found[i].get("name")]
            sem = asyncio.Semaphore(3)

            async def enrich(feeder_id):
                async with sem:
                    try:
                        details = await api.details(feeder_id)
                    except Exception as e:
                        log.debug("Details %s failed: %s", feeder_id, e)
                        return
                if details:
                    feeder = found[feeder_id]
                    feeder["details"] = details
                    for k in ("name", "englishName", "translatedName"):
                        if details.get(k) and not feeder.get(k):
                            feeder[k] = details[k]

            await asyncio.gather(*(enrich(i) for i in targets))
            named = publish()
            self.last_error = "; ".join(errors) or None
            log.info("Refreshed %d feeders in %.0fs", len(named), time.time() - started)

    async def refresh_loop(self):
        while True:
            age = time.time() - (self.state.get("updated_at") or 0)
            wait = self.cfg.refresh_hours * 3600 - age
            if wait > 0:
                log.info("Next refresh in %.1f h", wait / 3600)
                await asyncio.sleep(wait)
            before = self.state.get("updated_at")
            try:
                await self.refresh()
            except Exception as e:
                self.last_error = repr(e)
                log.exception("Refresh failed")
            if self.state.get("updated_at") == before:
                await asyncio.sleep(600)  # failed: retry in 10 minutes

    # ---------- keep-alive + HLS proxy ----------
    def touch(self, key: tuple):
        """Called whenever a player asks for a stream; pings the camera so it keeps streaming."""
        now = time.monotonic()
        self.last_watch[key] = now
        if key not in self.pinging and now - self.last_ping.get(key, 0) >= self.cfg.ping_interval:
            self.last_ping[key] = now
            self.pinging.add(key)
            asyncio.create_task(self._ping(key))

    async def _ping(self, key: tuple):
        try:
            url = await self.api.ping(*key)
            if url:
                self.ping_urls[key] = url
                self.allowed_hosts.add(urlsplit(url).hostname)
        except Exception as e:
            log.debug("Ping %s failed: %s", key, e)
        finally:
            self.pinging.discard(key)

    async def fetch_playlist(self, key: tuple) -> tuple[str, str] | None:
        candidates = [u for u in (self.ping_urls.get(key), default_stream_url(*key)) if u]
        candidates = list(dict.fromkeys(candidates))
        deadline = time.monotonic() + self.cfg.warmup_seconds
        headers = {"User-Agent": self.cfg.user_agent, "Referer": "https://meow.camera/"}
        while True:
            for url in candidates:
                try:
                    async with self.session.get(url, headers=headers, timeout=aiohttp.ClientTimeout(total=8)) as r:
                        if r.status == 200:
                            text = await r.text()
                            if "#EXTINF" in text:
                                return str(r.url), text
                except (aiohttp.ClientError, asyncio.TimeoutError):
                    pass
            if time.monotonic() >= deadline:
                return None
            await asyncio.sleep(2)
            if key in self.ping_urls and self.ping_urls[key] not in candidates:
                candidates.insert(0, self.ping_urls[key])

    def rewrite_playlist(self, text: str, source_url: str, base_url: str) -> str:
        def fix(uri: str) -> str:
            absolute = urljoin(source_url, uri)
            if self.cfg.proxy_segments:
                return f"{base_url}/seg?u={quote(absolute, safe='')}"
            return absolute

        out = []
        for line in text.splitlines():
            stripped = line.strip()
            if not stripped:
                continue
            if stripped.startswith("#"):
                out.append(URI_ATTR.sub(lambda m: f'URI="{fix(m.group(1))}"', stripped))
            else:
                out.append(fix(stripped))
        return "\n".join(out) + "\n"

    # ---------- HTTP handlers ----------
    def base_url(self, request: web.Request) -> str:
        if self.cfg.base_url:
            return self.cfg.base_url
        proto = request.headers.get("X-Forwarded-Proto", request.scheme)
        host = request.headers.get("X-Forwarded-Host", request.host)
        return f"{proto}://{host}"

    async def handle_live(self, request: web.Request):
        feeder_id, view = request.match_info["id"], request.match_info["view"]
        if not FEEDER_ID.match(feeder_id) or view not in VIEW_INDEX:
            raise web.HTTPNotFound()
        key = (feeder_id, view)
        self.touch(key)
        result = await self.fetch_playlist(key)
        if not result:
            raise web.HTTPServiceUnavailable(text="Camera is not streaming right now\n")
        source_url, text = result
        body = self.rewrite_playlist(text, source_url, self.base_url(request))
        return web.Response(text=body, content_type=HLS_TYPE, headers={"Cache-Control": "no-cache"})

    async def handle_segment(self, request: web.Request):
        url = request.query.get("u", "")
        if urlsplit(url).hostname not in self.allowed_hosts:
            raise web.HTTPForbidden()
        headers = {"User-Agent": self.cfg.user_agent, "Referer": "https://meow.camera/"}
        async with self.session.get(url, headers=headers, timeout=aiohttp.ClientTimeout(total=30)) as r:
            resp = web.StreamResponse(status=r.status, headers={"Content-Type": r.headers.get("Content-Type", "video/mp2t")})
            await resp.prepare(request)
            async for chunk in r.content.iter_chunked(64 * 1024):
                await resp.write(chunk)
            await resp.write_eof()
            return resp

    async def handle_m3u(self, request: web.Request):
        channels = build_channels(self.state, self.cfg)
        body = render_m3u(channels, self.cfg, self.base_url(request))
        return web.Response(text=body, content_type="audio/x-mpegurl", charset="utf-8")

    async def handle_epg(self, request: web.Request):
        channels = build_channels(self.state, self.cfg)
        body = render_xmltv(channels, self.cfg, self.state.get("updated_at"))
        return web.Response(text=body, content_type="application/xml", charset="utf-8")

    async def handle_refresh(self, request: web.Request):
        if self.refreshing.locked():
            return web.json_response({"status": "already refreshing"}, status=409)
        asyncio.create_task(self.refresh())
        return web.json_response({"status": "refresh started"}, status=202)

    async def handle_status(self, request: web.Request):
        base = self.base_url(request)
        updated = self.state.get("updated_at")
        now = time.monotonic()
        watching = sorted(f"{k[0]}/{k[1]}" for k, t in self.last_watch.items() if now - t < 60)
        return web.json_response({
            "channels": len(self.state.get("order", [])) * len(self.cfg.views),
            "updated_at": datetime.fromtimestamp(updated, timezone.utc).isoformat() if updated else None,
            "next_refresh_in_hours": round(max(0, (updated or 0) + self.cfg.refresh_hours * 3600 - time.time()) / 3600, 2),
            "refreshing": self.refreshing.locked(),
            "last_error": self.last_error,
            "watching_now": watching,
            "playlist": f"{base}/playlist.m3u",
            "epg": f"{base}/epg.xml",
        }, dumps=lambda o: json.dumps(o, ensure_ascii=False, indent=2))

    async def handle_health(self, request: web.Request):
        return web.Response(text="ok\n" if self.state.get("order") else "empty\n",
                            status=200 if self.state.get("order") else 503)

    # ---------- lifecycle ----------
    async def on_startup(self, app: web.Application):
        self.session = aiohttp.ClientSession(headers={"User-Agent": self.cfg.user_agent})
        self.api = MeowAPI(self.session)
        self.load_state()
        app["refresh_task"] = asyncio.create_task(self.refresh_loop())

    async def on_cleanup(self, app: web.Application):
        app["refresh_task"].cancel()
        await self.session.close()

    def make_app(self) -> web.Application:
        app = web.Application()
        app.add_routes([
            web.get("/", self.handle_status),
            web.get("/status", self.handle_status),
            web.get("/health", self.handle_health),
            web.get("/playlist.m3u", self.handle_m3u),
            web.get("/playlist.m3u8", self.handle_m3u),
            web.get("/epg.xml", self.handle_epg),
            web.route("*", "/refresh", self.handle_refresh),
            web.get("/live/{id}/{view}.m3u8", self.handle_live),
            web.get("/seg", self.handle_segment),
        ])
        app.on_startup.append(self.on_startup)
        app.on_cleanup.append(self.on_cleanup)
        return app


def main():
    logging.basicConfig(level=os.environ.get("LOG_LEVEL", "INFO").upper(),
                        format="%(asctime)s %(levelname)s %(name)s: %(message)s")
    cfg = Config()
    log.info("Sources=%s views=%s refresh=%sh mode=%s", cfg.sources, cfg.views, cfg.refresh_hours, cfg.stream_mode)
    web.run_app(App(cfg).make_app(), port=cfg.port, access_log=None, print=None)
