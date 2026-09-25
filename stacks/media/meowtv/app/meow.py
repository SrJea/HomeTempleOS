"""Minimal client for the meow.camera API (the same one the website uses)."""
import asyncio
import logging
import time
from urllib.parse import urlsplit, urlunsplit

import aiohttp

log = logging.getLogger("meowtv.api")

API_BASE = "https://api.meow.camera"
PULL_BASE = "https://streetcatpull.hellobike.com"
VIEW_INDEX = {"front": 0, "top": 1, "rear": 2}
SOURCE_PATHS = {
    "featured": "/catHouses/featured",
    "top": "/catHouses/top",
    "random": "/catHouses/random",  # "Feeders with hungry cats" on the website
}
# The API allows 60 requests/minute; stay a bit under it.
MIN_REQUEST_SPACING = 1.1


def default_stream_url(feeder_id: str, view: str) -> str:
    return f"{PULL_BASE}/live/{feeder_id}_{VIEW_INDEX[view]}.m3u8"


def normalize_stream_url(url: str) -> str:
    """Apply the same rewrite the website applies to URLs returned by /ping."""
    parts = urlsplit(url)
    host = parts.hostname or ""
    if host == "streetcatalpull.hellobike.com":
        host = "passthrough.meow.camera"
    netloc = host if parts.port is None else f"{host}:{parts.port}"
    return urlunsplit(("https", netloc, parts.path, parts.query, ""))


class MeowAPI:
    def __init__(self, session: aiohttp.ClientSession):
        self.session = session
        self._lock = asyncio.Lock()
        self._next_slot = 0.0
        self._headers = {"Origin": "https://meow.camera", "Referer": "https://meow.camera/"}

    async def _wait_slot(self):
        async with self._lock:
            now = time.monotonic()
            if self._next_slot > now:
                await asyncio.sleep(self._next_slot - now)
            self._next_slot = max(now, self._next_slot) + MIN_REQUEST_SPACING

    async def _get(self, path: str, timeout: float = 30, retries: int = 3):
        last_error = None
        for attempt in range(retries):
            await self._wait_slot()
            try:
                async with self.session.get(
                    API_BASE + path,
                    headers=self._headers,
                    timeout=aiohttp.ClientTimeout(total=timeout),
                ) as resp:
                    if resp.status == 429:
                        reset = resp.headers.get("Ratelimit-Reset", "10")
                        wait = float(reset) + 0.5 if reset.replace(".", "", 1).isdigit() else 10
                        log.warning("Rate limited on %s, waiting %.1fs", path, wait)
                        await asyncio.sleep(min(wait, 65))
                        continue
                    resp.raise_for_status()
                    return await resp.json(content_type=None)
            except (aiohttp.ClientError, asyncio.TimeoutError) as e:
                last_error = e
                await asyncio.sleep(2 * (attempt + 1))
        raise RuntimeError(f"GET {path} failed: {last_error!r}")

    async def list_source(self, source: str) -> list[dict]:
        data = await self._get(SOURCE_PATHS[source])
        return [x for x in data if isinstance(x, dict) and x.get("id")] if isinstance(data, list) else []

    async def details(self, feeder_id: str) -> dict | None:
        data = await self._get(f"/catHouse/{feeder_id}", timeout=60, retries=2)
        return data if isinstance(data, dict) and data.get("name") else None

    async def ping(self, feeder_id: str, view: str, timeout: float = 20) -> str | None:
        """Tell the backend someone is watching; returns the stream URL it hands out."""
        data = await self._get(f"/catHouse/{feeder_id}/ping/{view}", timeout=timeout, retries=1)
        url = data.get("url") if isinstance(data, dict) else None
        return normalize_stream_url(url) if url else None
