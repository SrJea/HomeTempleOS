import os
from dataclasses import dataclass, field

VALID_SOURCES = ("featured", "top", "random")
VALID_VIEWS = ("front", "top", "rear")


def _str(name: str, default: str) -> str:
    return os.environ.get(name, default).strip()


def _int(name: str, default: int) -> int:
    try:
        return int(os.environ.get(name, default))
    except ValueError:
        return default


def _float(name: str, default: float) -> float:
    try:
        return float(os.environ.get(name, default))
    except ValueError:
        return default


def _bool(name: str, default: bool) -> bool:
    value = os.environ.get(name)
    if value is None:
        return default
    return value.strip().lower() in ("1", "true", "yes", "on", "si", "sí")


def _list(name: str, default: str = "") -> list[str]:
    return [x.strip() for x in os.environ.get(name, default).split(",") if x.strip()]


@dataclass
class Config:
    port: int = field(default_factory=lambda: _int("PORT", 8080))
    data_dir: str = field(default_factory=lambda: _str("DATA_DIR", "/data"))
    base_url: str = field(default_factory=lambda: _str("BASE_URL", "").rstrip("/"))

    # Playlist contents
    refresh_hours: float = field(default_factory=lambda: _float("REFRESH_HOURS", 12))
    sources: list[str] = field(default_factory=lambda: _list("SOURCES", "featured,top"))
    extra_ids: list[str] = field(default_factory=lambda: _list("EXTRA_IDS"))
    exclude_ids: list[str] = field(default_factory=lambda: _list("EXCLUDE_IDS"))
    views: list[str] = field(default_factory=lambda: _list("VIEWS", "front"))
    max_channels: int = field(default_factory=lambda: _int("MAX_CHANNELS", 0))
    keep_days: float = field(default_factory=lambda: _float("KEEP_DAYS", 7))
    fetch_details: bool = field(default_factory=lambda: _bool("FETCH_DETAILS", True))

    # Presentation
    language: str = field(default_factory=lambda: _str("LANGUAGE", "es").lower())
    name_style: str = field(default_factory=lambda: _str("NAME_STYLE", "translated").lower())
    group_prefix: str = field(default_factory=lambda: _str("GROUP_PREFIX", "Meow Camera"))
    channel_start: int = field(default_factory=lambda: _int("CHANNEL_START", 1))
    logo_url: str = field(default_factory=lambda: _str("LOGO_URL", "https://meow.camera/logo.png"))
    epg_hours: int = field(default_factory=lambda: _int("EPG_HOURS", 48))
    epg_block_hours: int = field(default_factory=lambda: _int("EPG_BLOCK_HOURS", 6))

    # Streaming
    stream_mode: str = field(default_factory=lambda: _str("STREAM_MODE", "proxy").lower())
    proxy_segments: bool = field(default_factory=lambda: _bool("PROXY_SEGMENTS", False))
    ping_interval: float = field(default_factory=lambda: _float("PING_INTERVAL", 10))
    warmup_seconds: float = field(default_factory=lambda: _float("WARMUP_SECONDS", 25))
    user_agent: str = field(default_factory=lambda: _str(
        "USER_AGENT",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/140.0 Safari/537.36",
    ))

    def __post_init__(self):
        self.sources = [s for s in self.sources if s in VALID_SOURCES] or ["featured"]
        self.views = [v for v in self.views if v in VALID_VIEWS] or ["front"]
        if self.language not in ("es", "en"):
            self.language = "es"
        if self.name_style not in ("translated", "english", "original"):
            self.name_style = "translated"
        if self.stream_mode not in ("proxy", "direct"):
            self.stream_mode = "proxy"
        if self.epg_block_hours not in (1, 2, 3, 4, 6, 8, 12, 24):
            self.epg_block_hours = 6
        self.refresh_hours = max(self.refresh_hours, 0.25)
        self.ping_interval = max(self.ping_interval, 3)
