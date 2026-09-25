"""Turns cached feeder data into an M3U playlist and an XMLTV guide."""
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from xml.sax.saxutils import escape, quoteattr
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from .config import Config
from .meow import default_stream_url

TEXT = {
    "es": {
        "groups": {"featured": "Destacados", "top": "Populares", "random": "Gatos con hambre", "extra": "Mis comederos"},
        "views": {"front": "Frontal", "top": "Cenital", "rear": "Trasera"},
        "periods": {0: "Madrugada", 6: "Mañana", 12: "Tarde", 18: "Noche"},
        "subtitle": "En directo · cámara {view}",
        "intro": "Cámara en directo de un comedero para gatos callejeros: «{name}»{orig}.",
        "local_time": "Hora local del comedero: {start}–{end} ({tz}).",
        "subs": "Suscriptores: {n}",
        "feeds": "Comidas servidas hoy: {n}",
        "stock": "Depósito — pienso: {kibble}, premios: {snack}",
        "temp": "Temperatura del dispositivo: {n} °C",
        "updated": "Datos del {date} (UTC).",
        "category": ["Animales", "Naturaleza"],
    },
    "en": {
        "groups": {"featured": "Featured", "top": "Popular", "random": "Hungry cats", "extra": "My feeders"},
        "views": {"front": "Front", "top": "Top", "rear": "Rear"},
        "periods": {0: "Late night", 6: "Morning", 12: "Afternoon", 18: "Evening"},
        "subtitle": "Live · {view} camera",
        "intro": "Live camera from a street cat feeder: “{name}”{orig}.",
        "local_time": "Feeder local time: {start}–{end} ({tz}).",
        "subs": "Subscribers: {n}",
        "feeds": "Meals served today: {n}",
        "stock": "Stock — kibble: {kibble}, snacks: {snack}",
        "temp": "Device temperature: {n} °C",
        "updated": "Data as of {date} (UTC).",
        "category": ["Animals", "Nature"],
    },
}
DEFAULT_TZ = "Asia/Shanghai"


@dataclass
class Channel:
    feeder_id: str
    view: str
    tvg_id: str
    name: str
    feeder_name: str
    original_name: str
    group: str
    number: int
    logo: str
    tz: str
    details: dict


def _fmt_int(n, lang: str) -> str:
    s = f"{int(n):,}"
    return s.replace(",", ".") if lang == "es" else s


def feeder_name(entry: dict, style: str) -> str:
    original = entry.get("name") or entry["id"]
    translated = entry.get("translatedName") or entry.get("englishName") or original
    english = entry.get("englishName")
    if style == "original":
        name = original
    elif style == "english":
        name = english or translated
    else:
        name = translated
        if english and english.lower() != translated.lower():
            name = f"{translated} ({english})"
    return " ".join(name.replace(",", " ").split())


def _logo(details: dict, fallback: str) -> str:
    for img in details.get("images") or []:
        url = img if isinstance(img, str) else (img.get("url") if isinstance(img, dict) else None)
        if isinstance(url, str) and url.startswith("http"):
            return url
    return fallback


def _zone(name: str) -> ZoneInfo:
    try:
        return ZoneInfo(name)
    except (ZoneInfoNotFoundError, ValueError):
        return ZoneInfo(DEFAULT_TZ)


def build_channels(state: dict, cfg: Config) -> list[Channel]:
    t = TEXT[cfg.language]
    numbers = state.setdefault("numbers", {})
    next_number = max([cfg.channel_start - 1, *numbers.values()]) + 1
    multi_view = len(cfg.views) > 1
    channels = []
    for feeder_id in state.get("order", []):
        feeder = state["feeders"].get(feeder_id)
        if not feeder:
            continue
        details = feeder.get("details") or {}
        base_name = feeder_name(feeder, cfg.name_style)
        group = f"{cfg.group_prefix} - {t['groups'].get(feeder.get('source'), feeder.get('source'))}".strip(" -")
        for view in cfg.views:
            key = f"{feeder_id}.{view}"
            if key not in numbers:
                numbers[key] = next_number
                next_number += 1
            channels.append(Channel(
                feeder_id=feeder_id,
                view=view,
                tvg_id=f"meow.{key}",
                name=f"{base_name} · {t['views'][view]}" if multi_view else base_name,
                feeder_name=base_name,
                original_name=feeder.get("name") or "",
                group=group,
                number=numbers[key],
                logo=_logo(details, cfg.logo_url),
                tz=details.get("timeZone") or DEFAULT_TZ,
                details=details,
            ))
    channels.sort(key=lambda c: c.number)
    return channels


def stream_url(ch: Channel, cfg: Config, base_url: str) -> str:
    if cfg.stream_mode == "direct":
        return default_stream_url(ch.feeder_id, ch.view)
    return f"{base_url}/live/{ch.feeder_id}/{ch.view}.m3u8"


def render_m3u(channels: list[Channel], cfg: Config, base_url: str) -> str:
    lines = [f'#EXTM3U x-tvg-url="{base_url}/epg.xml" url-tvg="{base_url}/epg.xml"']
    for ch in channels:
        name = ch.name.replace('"', "'")
        lines.append(
            f'#EXTINF:-1 tvg-id="{ch.tvg_id}" tvg-name="{name}" tvg-chno="{ch.number}" '
            f'tvg-logo="{ch.logo}" group-title="{ch.group}",{name}'
        )
        lines.append(stream_url(ch, cfg, base_url))
    return "\n".join(lines) + "\n"


def _description(ch: Channel, cfg: Config, start_local: datetime, end_local: datetime, updated: str) -> str:
    t = TEXT[cfg.language]
    d = ch.details
    orig = f" ({ch.original_name})" if ch.original_name and ch.original_name not in ch.feeder_name else ""
    parts = [
        t["intro"].format(name=ch.feeder_name, orig=orig),
        t["local_time"].format(start=start_local.strftime("%H:%M"), end=end_local.strftime("%H:%M"), tz=ch.tz),
    ]
    stats = []
    if isinstance(d.get("subscribeCount"), int):
        stats.append(t["subs"].format(n=_fmt_int(d["subscribeCount"], cfg.language)))
    if isinstance(d.get("todayFeedCount"), int):
        stats.append(t["feeds"].format(n=_fmt_int(d["todayFeedCount"], cfg.language)))
    stock = d.get("stock") or {}
    if stock.get("kibble") or stock.get("snack"):
        stats.append(t["stock"].format(kibble=stock.get("kibble", "?"), snack=stock.get("snack", "?")))
    if isinstance(d.get("deviceTemperatureCelsius"), (int, float)):
        stats.append(t["temp"].format(n=d["deviceTemperatureCelsius"]))
    if stats:
        parts.append(" · ".join(stats) + ".")
        if updated:
            parts.append(t["updated"].format(date=updated))
    return " ".join(parts)


def _xmltv_time(dt: datetime) -> str:
    return dt.astimezone(timezone.utc).strftime("%Y%m%d%H%M%S +0000")


def render_xmltv(channels: list[Channel], cfg: Config, updated_at: float | None) -> str:
    t = TEXT[cfg.language]
    lang = cfg.language
    now = datetime.now(timezone.utc)
    horizon = now + timedelta(hours=cfg.epg_hours)
    updated = datetime.fromtimestamp(updated_at, timezone.utc).strftime("%Y-%m-%d %H:%M") if updated_at else ""
    block = cfg.epg_block_hours

    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<!DOCTYPE tv SYSTEM "xmltv.dtd">',
           '<tv generator-info-name="meowtv" generator-info-url="https://meow.camera/">']
    for ch in channels:
        out.append(f"  <channel id={quoteattr(ch.tvg_id)}>")
        out.append(f"    <display-name lang={quoteattr(lang)}>{escape(ch.name)}</display-name>")
        if ch.original_name and ch.original_name != ch.name:
            out.append(f'    <display-name lang="zh">{escape(ch.original_name)}</display-name>')
        out.append(f"    <display-name>{ch.number}</display-name>")
        out.append(f"    <icon src={quoteattr(ch.logo)} />")
        out.append(f"    <url>https://meow.camera/#{escape(ch.feeder_id)}</url>")
        out.append("  </channel>")

    for ch in channels:
        tz = _zone(ch.tz)
        local_now = now.astimezone(tz) - timedelta(hours=block)
        start = local_now.replace(hour=local_now.hour - local_now.hour % block, minute=0, second=0, microsecond=0)
        while start < horizon:
            end = (start + timedelta(hours=block)).astimezone(tz)
            period = t["periods"][max(h for h in t["periods"] if h <= start.hour)]
            out.append(f'  <programme start="{_xmltv_time(start)}" stop="{_xmltv_time(end)}" channel={quoteattr(ch.tvg_id)}>')
            out.append(f"    <title lang={quoteattr(lang)}>{escape(f'{ch.feeder_name} · {period}')}</title>")
            out.append(f"    <sub-title lang={quoteattr(lang)}>{escape(t['subtitle'].format(view=t['views'][ch.view].lower()))}</sub-title>")
            out.append(f"    <desc lang={quoteattr(lang)}>{escape(_description(ch, cfg, start, end, updated))}</desc>")
            for cat in t["category"]:
                out.append(f"    <category lang={quoteattr(lang)}>{escape(cat)}</category>")
            out.append(f"    <icon src={quoteattr(ch.logo)} />")
            out.append("    <video><present>yes</present><aspect>16:9</aspect><quality>HDTV</quality></video>")
            out.append("  </programme>")
            start = end
    out.append("</tv>")
    return "\n".join(out) + "\n"
