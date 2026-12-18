#!/usr/bin/env python3
"""hometempleos-setup - one page to configure and run the server stacks.

Standard library only (ships on the ISO, works offline). Runs as root from
hometempleos-setup.service and listens on :8731.

  * settings  -> /etc/hometempleos/setup.json
  * per stack -> /etc/hometempleos/stacks/<stack>.env  (COMPOSE_PROFILES + paths)
  * deploy    -> docker compose -p hometempleos-<stack> ... up -d --remove-orphans
  * media     -> "auto-connect": Prowlarr -> Sonarr/Radarr/Lidarr, qBittorrent
                 as download client, FlareSolverr proxy, Bazarr -> Sonarr/Radarr
  * nas       -> Samba share + user for the data folder

Every path can be overridden from the environment (HOMETEMPLEOS_ETC,
HOMETEMPLEOS_STACKS, HOMETEMPLEOS_SETUP_PORT, ...) so it also runs outside the ISO.
"""
import base64
import hashlib
import hmac
import json
import os
import pwd
import re
import secrets
import shutil
import socket
import subprocess
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ETC = os.environ.get("HOMETEMPLEOS_ETC", "/etc/hometempleos")
STACKS_DIR = os.environ.get("HOMETEMPLEOS_STACKS", "/opt/hometempleos/stacks")
# offline docs baked into the image, served without login:
#   /wiki/           HomeTempleOS wiki (wiki/build-wiki.py)
#   /jellyfin-docs/  SrJea's Jellyfin guide (apps/jellyfindocs)
WIKI = os.environ.get("HOMETEMPLEOS_WIKI", "/usr/share/hometempleos/wiki")
JELLYFIN_DOCS = os.environ.get("HOMETEMPLEOS_JELLYFIN_DOCS", "/opt/hometempleos/jellyfindocs")
DOC_MOUNTS = {"/wiki/": WIKI, "/jellyfin-docs/": JELLYFIN_DOCS}
WWW = os.environ.get("HOMETEMPLEOS_SETUP_WWW", os.path.join(os.path.dirname(os.path.abspath(__file__)), "www"))
PORT = int(os.environ.get("HOMETEMPLEOS_SETUP_PORT", "8731"))
SMB_CONF = os.environ.get("HOMETEMPLEOS_SMB_CONF", "/etc/samba/smb.conf")
SETTINGS_FILE = os.path.join(ETC, "setup.json")
PASSWORD_FILE = os.path.join(ETC, "setup-password")
DEFAULT_PASSWORD = "live"   # same as the live user; the UI nags until changed

# --------------------------------------------------------------------------
# catalog
# --------------------------------------------------------------------------
# port: (env var, default).  path: suffix appended to the link.
APPS = [
    # media stack
    dict(id="jellyfin", stack="media", name="Jellyfin", port=("JELLYFIN_PORT", 8096),
         desc="Servidor multimedia: películas, series y música en cualquier pantalla."),
    dict(id="sonarr", stack="media", name="Sonarr", port=("SONARR_PORT", 8989),
         desc="Series: busca, descarga y organiza episodios."),
    dict(id="radarr", stack="media", name="Radarr", port=("RADARR_PORT", 7878),
         desc="Películas: lo mismo que Sonarr, para cine."),
    dict(id="lidarr", stack="media", name="Lidarr", port=("LIDARR_PORT", 8686),
         desc="Música: discografías completas y bien etiquetadas."),
    dict(id="prowlarr", stack="media", name="Prowlarr", port=("PROWLARR_PORT", 9696),
         desc="Indexadores en un solo sitio; los sincroniza con los *arr."),
    dict(id="bazarr", stack="media", name="Bazarr", port=("BAZARR_PORT", 6767),
         desc="Subtítulos automáticos para Sonarr y Radarr."),
    dict(id="qbittorrent", stack="media", name="qBittorrent", port=("QBITTORRENT_PORT", 8080),
         desc="Cliente de descargas usado por los *arr."),
    dict(id="flaresolverr", stack="media", name="FlareSolverr", port=("FLARESOLVERR_PORT", 8191),
         desc="Proxy para indexadores protegidos por Cloudflare.", nolink=True),
    dict(id="jellyseerr", stack="media", name="Jellyseerr", port=("JELLYSEERR_PORT", 5055),
         desc="Peticiones: pide una peli o serie y se descarga sola."),
    dict(id="dispatcharr", stack="media", name="Dispatcharr", port=("DISPATCHARR_PORT", 9191),
         desc="IPTV: gestiona listas M3U/EPG y las sirve a Jellyfin."),
    dict(id="meowtv", stack="media", name="meowtv", port=("MEOWTV_PORT", 8095),
         desc="Cámaras de comederos de gatos (meow.camera) como canales IPTV para Dispatcharr."),
    dict(id="tracker-studio", stack="media", name="Tracker Studio", port=("TRACKER_PORT", 4747),
         desc="Catálogo de música no lanzada: fichas, audios, letras con Whisper y biblioteca para Jellyfin.",
         needs="tracker-studio"),
    # nas stack
    dict(id="immich", stack="nas", name="Immich", port=("IMMICH_PORT", 2283),
         desc="Fotos y vídeos del móvil con copia automática, caras y búsqueda."),
    dict(id="filebrowser", stack="nas", name="File Browser", port=("FILEBROWSER_PORT", 8085),
         desc="Explorador web de /DATA: subir, bajar, compartir enlaces."),
    dict(id="syncthing", stack="nas", name="Syncthing", port=("SYNCTHING_PORT", 8384),
         desc="Sincroniza carpetas entre tus equipos, sin nube."),
    dict(id="duplicati", stack="nas", name="Duplicati", port=("DUPLICATI_PORT", 8200),
         desc="Copias de seguridad cifradas a disco externo o nube."),
    dict(id="scrutiny", stack="nas", name="Scrutiny", port=("SCRUTINY_PORT", 8086),
         desc="Salud de los discos (SMART) con avisos."),
    # home stack
    dict(id="nextcloud", stack="home", name="Nextcloud", port=("NEXTCLOUD_PORT", 8090),
         desc="Tu nube: archivos, calendario, contactos y fotos desde el móvil y el PC."),
    dict(id="homeassistant", stack="home", name="Home Assistant", port=("HOMEASSISTANT_PORT", 8123),
         desc="Domótica: luces, enchufes, sensores y automatizaciones, sin depender de la nube."),
    dict(id="open-webui", stack="home", name="IA local", port=("OPENWEBUI_PORT", 3000),
         desc="Un chat de IA (Ollama + Open WebUI) que funciona en tu servidor. Mejor con 16 GB de RAM."),
]
# apps built from source shipped under /opt/hometempleos/apps (not on every ISO:
# the NAS edition ships without Tracker Studio, so it is hidden there)
APPS_SRC = os.environ.get("HOMETEMPLEOS_APPS_DIR", os.path.join(os.path.dirname(STACKS_DIR.rstrip("/")), "apps"))
APPS = [a for a in APPS if not a.get("needs") or os.path.isdir(os.path.join(APPS_SRC, a["needs"]))]
APP_BY_ID = {a["id"]: a for a in APPS}
STACKS = {
    "media": dict(name="Media", desc="Stack *arr + Jellyfin + Dispatcharr"),
    "nas": dict(name="NAS", desc="Immich, archivos, sincronización, copias y Samba"),
    "home": dict(name="Hogar", desc="Nube (Nextcloud), domótica (Home Assistant) e IA local"),
}
# an edition = which stack is shown first + its defaults. "server" offers every
# app (a media box, a light helper for a Jellyfin on another machine - set
# "Jellyfin en otro equipo" - or a home cloud); "nas" only the NAS apps and
# Nextcloud. Pre-HomeTempleOS (meimeios 2.x) images say "media" or "companion": both are "server".
EDITIONS = {
    "server": dict(stack="media", name="Server"),
    "nas": dict(stack="nas", name="NAS"),
}
EDITION_ALIASES = {"media": "server", "companion": "server"}
# containers belonging to each app (for status) and its compose services
CONTAINERS = {"immich": ["immich_server", "immich_machine_learning", "immich_redis", "immich_postgres"],
              "nextcloud": ["nextcloud", "nextcloud_db", "nextcloud_redis"],
              "open-webui": ["open-webui", "ollama"]}
SERVICES = {"immich": ["immich-server", "immich-machine-learning", "immich-redis", "immich-database"],
            "nextcloud": ["nextcloud", "nextcloud-db", "nextcloud-redis"],
            "open-webui": ["open-webui", "ollama"]}
DEFAULT_ENABLED = {   # per edition, before the setup assistant changes it
    "server": ["jellyfin", "sonarr", "radarr", "prowlarr", "bazarr", "qbittorrent",
               "flaresolverr", "jellyseerr", "dispatcharr", "tracker-studio"],
    "nas": ["immich", "filebrowser", "syncthing", "duplicati", "scrutiny"],
}
# NAS edition: the NAS stack and Nextcloud, nothing else
NAS_APPS_EXTRA = {"nextcloud"}


def read_build_env():
    env = {}
    try:
        with open(os.path.join(ETC, "build.env")) as f:
            for line in f:
                if "=" in line and not line.lstrip().startswith("#"):
                    k, v = line.strip().split("=", 1)
                    env[k] = v.strip('"')
    except OSError:
        pass
    return env


def edition():
    e = os.environ.get("HOMETEMPLEOS_STACK") or read_build_env().get("HOMETEMPLEOS_STACK", "")
    e = EDITION_ALIASES.get(e, e)
    return e if e in EDITIONS else "server"


# the NAS edition only offers its own apps (+ Nextcloud)
if edition() == "nas":
    APPS = [a for a in APPS if a["stack"] == "nas" or a["id"] in NAS_APPS_EXTRA]
    STACKS = {"nas": STACKS["nas"], "home": dict(name="Nube", desc="Nextcloud: archivos, calendario y contactos")}
    APP_BY_ID = {a["id"]: a for a in APPS}


def low_ram():
    """4 GB or less: lighter defaults (what the old companion edition did)."""
    m = mem_info()
    return bool(m and m["total"] <= 4.4 * 2**30)


def local_tz():
    try:
        return open("/etc/timezone").read().strip() or "Etc/UTC"
    except OSError:
        pass
    try:
        link = os.readlink("/etc/localtime")
        return link.split("zoneinfo/", 1)[1]
    except (OSError, IndexError):
        return "Etc/UTC"


def default_settings():
    ed = edition()
    ports = {a["port"][0]: a["port"][1] for a in APPS}
    return {
        "data_root": "/DATA",
        "tz": local_tz(),
        "puid": 1000,
        "pgid": 1000,
        "enabled": {s: [a for a in DEFAULT_ENABLED[ed] if a in APP_BY_ID and APP_BY_ID[a]["stack"] == s]
                    for s in STACKS},
        "ports": ports,
        "low_memory": low_ram(),
        "legacy_cpu": False,
        # Jellyfin on another machine ("Jellyfin en otro equipo"): used to tell Sonarr/Radarr/
        # Lidarr to refresh its library after each import
        "jellyfin_url": "",
        "jellyfin_api_key": "",
        # Telegram bot: token from @BotFather; chats linked with /vincular <code>
        "telegram_token": "",
        "telegram_chats": [],
        "telegram_pair_code": f"{secrets.randbelow(10**6):06d}",
        "immich_db_password": secrets.token_hex(12),
        "nextcloud_db_password": secrets.token_hex(12),
        "duplicati_key": secrets.token_hex(16),
        "duplicati_password": "hometempleos",
        # Tracker Studio: editor password (any user name); a remote instance
        # (desktop/server) the companion links to instead of running its own
        "tracker_password": secrets.token_urlsafe(9),
        "tracker_remote_url": "",
        # first-run assistant (welcome, password, what do you want, install) done
        "onboarded": False,
    }


_lock = threading.Lock()


def load_settings():
    s = default_settings()
    try:
        with open(SETTINGS_FILE) as f:
            saved = json.load(f)
        s.update({k: v for k, v in saved.items() if k in s})
        s["ports"] = {**default_settings()["ports"], **saved.get("ports", {})}
        s["enabled"] = {st: s["enabled"].get(st, []) for st in STACKS}
        if any(k not in saved for k in s):
            save_settings(s)   # a newer version added settings (e.g. a generated password): keep them stable
    except (OSError, ValueError):
        save_settings(s)   # persist generated secrets on first run
    return s


def save_settings(s):
    os.makedirs(ETC, exist_ok=True)
    tmp = SETTINGS_FILE + ".tmp"
    with open(tmp, "w") as f:
        json.dump(s, f, indent=2)
    os.chmod(tmp, 0o600)
    os.replace(tmp, SETTINGS_FILE)


def env_path(stack):
    return os.path.join(ETC, "stacks", f"{stack}.env")


def write_env(stack, s):
    os.makedirs(os.path.join(ETC, "stacks"), exist_ok=True)
    root = s["data_root"].rstrip("/") or "/DATA"
    lines = [
        "# generated by hometempleos-setup - edit from the web UI (:8731)",
        f"COMPOSE_PROFILES={','.join(s['enabled'].get(stack, []))}",
        f"DATA_ROOT={root}",
        f"APPDATA={root}/AppData",
        f"BACKUP_DIR={root}/Backups",
        f"TZ={s['tz']}",
        f"PUID={int(s['puid'])}",
        f"PGID={int(s['pgid'])}",
        f"IMMICH_DB_PASSWORD={s['immich_db_password']}",
        f"NEXTCLOUD_DB_PASSWORD={s['nextcloud_db_password']}",
        f"HOST_IP={host_ip()}",
        f"DUPLICATI_KEY={s['duplicati_key']}",
        f"DUPLICATI_PASSWORD={s['duplicati_password']}",
        f"DISPATCHARR_LEGACY_NUMPY={'true' if s['legacy_cpu'] else 'false'}",
        f"TRACKER_PASSWORD='{s['tracker_password']}'",   # quoted: no $-interpolation
        f"TRACKER_PUBLIC_URL=http://{host_ip()}:{int(s['ports'].get('TRACKER_PORT', 4747))}",
        # local Whisper makes the image ~1 GB bigger; low-memory boxes use the API
        f"TRACKER_WHISPER={'false' if s['low_memory'] else 'true'}",
        *(f"{k}='{v}'" for k, v in tracker_jellyfin(s).items()),
    ]
    for var, port in sorted(s["ports"].items()):
        lines.append(f"{var}={int(port)}")
    with open(env_path(stack), "w") as f:
        f.write("\n".join(lines) + "\n")
    os.chmod(env_path(stack), 0o600)


def tracker_jellyfin(s):
    """Where Tracker Studio's Jellyfin library button points: the Jellyfin set in
    Ajustes, else the one in this box's media stack. The library folder
    /DATA/Media/Tracker-Studio is /data/Media/Tracker-Studio for the local
    Jellyfin; a remote one sees it however it mounts it (set in Tracker Studio)."""
    local = "jellyfin" in s["enabled"].get("media", [])
    url = s["jellyfin_url"] or (f"http://{host_ip()}:{int(s['ports'].get('JELLYFIN_PORT', 8096))}" if local else "")
    return {
        "TRACKER_JELLYFIN_URL": url,
        "TRACKER_JELLYFIN_KEY": s["jellyfin_api_key"] if url else "",
        "TRACKER_JELLYFIN_PATH": "/data/Media/Tracker-Studio" if url and not s["jellyfin_url"] else "",
    }


_COMPOSE = None


def compose_bin():
    """`docker compose` (plugin) if present, else the standalone binary."""
    global _COMPOSE
    if _COMPOSE is None:
        try:
            ok = subprocess.run(["docker", "compose", "version"], capture_output=True, timeout=10).returncode == 0
        except (OSError, subprocess.TimeoutExpired):
            ok = False
        _COMPOSE = ["docker", "compose"] if ok or not shutil.which("docker-compose") else ["docker-compose"]
    return _COMPOSE


def compose_cmd(stack, *args):
    cmd = compose_bin() + ["-p", f"hometempleos-{stack}", "--env-file", env_path(stack),
           "-f", os.path.join(STACKS_DIR, stack, "compose.yml")]
    lite = os.path.join(STACKS_DIR, stack, "lite.yml")
    if load_settings()["low_memory"] and os.path.exists(lite):
        cmd += ["-f", lite]
    for extra in (f"{stack}.hw.yml", f"{stack}.override.yml"):
        path = os.path.join(ETC, "stacks", extra)
        if os.path.exists(path):
            cmd += ["-f", path]
    return cmd + list(args)


def write_hw_override(stack):
    """GPU devices only if this machine has them (see stacks/media/compose.yml)."""
    path = os.path.join(ETC, "stacks", f"{stack}.hw.yml")
    if stack == "media" and os.path.exists("/dev/dri"):
        with open(path, "w") as f:
            f.write("# generated by hometempleos-setup: host has /dev/dri\n"
                    "services:\n  jellyfin:\n    devices: [\"/dev/dri:/dev/dri\"]\n"
                    "  dispatcharr:\n    devices: [\"/dev/dri:/dev/dri\"]\n")
    elif os.path.exists(path):
        os.remove(path)


# --------------------------------------------------------------------------
# background jobs (deploy / stop / wire) with a shared log
# --------------------------------------------------------------------------
JOB = {"running": False, "name": "", "log": [], "ok": None}


def log(msg):
    JOB["log"].append(time.strftime("%H:%M:%S ") + msg.rstrip())
    del JOB["log"][:-400]


def run_logged(cmd, **kw):
    log("$ " + " ".join(cmd))
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, **kw)
    for line in p.stdout:
        log(line)
    return p.wait()


def start_job(name, fn, *args):
    with _lock:
        if JOB["running"]:
            return False
        JOB.update(running=True, name=name, log=[], ok=None)

    def runner():
        try:
            JOB["ok"] = bool(fn(*args))
        except Exception as e:   # surfaced in the UI log
            log(f"ERROR: {e}")
            JOB["ok"] = False
        finally:
            JOB["running"] = False
            log("-- listo --" if JOB["ok"] else "-- terminado con errores --")
            BOT.notify(f"{name}: {'hecho' if JOB['ok'] else 'terminado con errores'}")
    threading.Thread(target=runner, daemon=True).start()
    return True


MEDIA_DIRS = ["Media/Movies", "Media/TV Shows", "Media/Music"]


def prepare_dirs(s):
    root = s["data_root"].rstrip("/") or "/DATA"
    # Media/* uses the folder names CasaOS itself creates under /DATA
    os.makedirs(os.path.join(root, "AppData"), exist_ok=True)
    os.makedirs(os.path.join(root, "Backups"), exist_ok=True)
    # containers started with `user: PUID:PGID` can't fix ownership themselves;
    # if docker creates their bind-mount dirs they end up root-owned
    as_user = ["Media", *MEDIA_DIRS, "Downloads", "Photos", "Documents", "AppData/jellyfin/config",
               "AppData/jellyfin/cache", "AppData/filebrowser/database", "AppData/filebrowser/config",
               "AppData/syncthing", "AppData/meowtv", "AppData/tracker-studio",
               "Media/Tracker-Studio"]
    for d in as_user:
        p = os.path.join(root, d)
        os.makedirs(p, exist_ok=True)
        for q in (p, os.path.dirname(p)) if d.startswith("AppData/") else (p,):
            if d in MEDIA_DIRS:
                os.chmod(q, 0o2775)
            try:
                os.chown(q, int(s["puid"]), int(s["pgid"]))
            except OSError:
                pass
    seed_qbittorrent(s)


def seed_qbittorrent(s):
    """Let the *arr containers talk to qBittorrent without a password (only
    from the docker bridge networks) and default to the shared /data tree."""
    conf = os.path.join(s["data_root"].rstrip("/"), "AppData/qbittorrent/qBittorrent/qBittorrent.conf")
    if os.path.exists(conf):
        return
    os.makedirs(os.path.dirname(conf), exist_ok=True)
    with open(conf, "w") as f:
        f.write("[BitTorrent]\n"
                "Session\\DefaultSavePath=/data/Downloads/\n"
                "Session\\TempPath=/data/Downloads/incomplete/\n\n"
                "[Preferences]\n"
                "WebUI\\AuthSubnetWhitelist=172.16.0.0/12\n"
                "WebUI\\AuthSubnetWhitelistEnabled=true\n"
                "WebUI\\HostHeaderValidation=false\n")
    for p in [conf, os.path.dirname(conf), os.path.dirname(os.path.dirname(conf))]:
        try:
            os.chown(p, int(s["puid"]), int(s["pgid"]))
        except OSError:
            pass


def job_deploy(stack):
    s = load_settings()
    write_env(stack, s)
    write_hw_override(stack)
    prepare_dirs(s)
    if not s["enabled"].get(stack):
        log(f"No hay apps activadas en {stack}: se paran las que hubiera.")
        return run_logged(compose_cmd(stack, "--profile", "*", "down", "--remove-orphans")) == 0
    preload_images()
    # `up` only touches the enabled profiles (pulling/building what's missing);
    # apps switched off keep running unless we stop them explicitly
    ok = run_logged(compose_cmd(stack, "up", "-d", "--remove-orphans")) == 0
    st = docker_status() or {}
    running_off = [svc for a in APPS
                   if a["stack"] == stack and a["id"] not in s["enabled"][stack]
                   and any(c in st for c in CONTAINERS.get(a["id"], [a["id"]]))
                   for svc in SERVICES.get(a["id"], [a["id"]])]
    if running_off:
        log("Parando apps desactivadas: " + ", ".join(running_off))
        ok = run_logged(compose_cmd(stack, "--profile", "*", "rm", "--stop", "--force", *running_off)) == 0 and ok
    return ok


def job_update(stack):
    """Pull newer images for the enabled apps, then recreate what changed.
    Apps built from source here (Tracker Studio, meowtv) are rebuilt."""
    s = load_settings()
    if not s["enabled"].get(stack):
        log("No hay apps activadas en este stack.")
        return True
    write_env(stack, s)
    if run_logged(compose_cmd(stack, "pull", "--ignore-buildable")) != 0:
        log("La descarga ha fallado (¿sin internet?); se mantienen las versiones actuales.")
        return False
    return run_logged(compose_cmd(stack, "up", "-d", "--build", "--remove-orphans")) == 0


def job_deploy_all():
    """Every stack with something switched on, one after another (setup assistant)."""
    s = load_settings()
    ok = True
    for st in STACKS:
        if s["enabled"].get(st):
            log(f"== {STACKS[st]['name']} ==")
            ok = job_deploy(st) and ok
    return ok


def job_stop(stack):
    write_env(stack, load_settings())
    return run_logged(compose_cmd(stack, "--profile", "*", "down")) == 0


def preload_images():
    """Images baked into the ISO (HOMETEMPLEOS_PREBAKE_IMAGES=1) are loaded once."""
    d = "/opt/hometempleos/images"
    done = os.path.join(ETC, ".images-loaded")
    if not os.path.isdir(d) or os.path.exists(done):
        return
    for tar in sorted(os.listdir(d)):
        if tar.endswith(".tar"):
            run_logged(["docker", "load", "-i", os.path.join(d, tar)])
    open(done, "w").close()


# --------------------------------------------------------------------------
# status
# --------------------------------------------------------------------------
def docker_status():
    try:
        out = subprocess.run(["docker", "ps", "-a", "--format", "{{.Names}}\t{{.State}}\t{{.Status}}"],
                             capture_output=True, text=True, timeout=10).stdout
    except (OSError, subprocess.TimeoutExpired):
        return None
    st = {}
    for line in out.splitlines():
        parts = line.split("\t")
        if len(parts) == 3:
            st[parts[0]] = {"state": parts[1], "status": parts[2]}
    return st


def host_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


def disk_info(path):
    while path and not os.path.exists(path):
        path = os.path.dirname(path)
    try:
        u = shutil.disk_usage(path or "/")
        return {"path": path, "total": u.total, "free": u.free}
    except OSError:
        return None


def mem_info():
    try:
        m = dict(l.split(":", 1) for l in open("/proc/meminfo"))
        kb = lambda k: int(m[k].split()[0]) * 1024
        return {"total": kb("MemTotal"), "available": kb("MemAvailable")}
    except (OSError, KeyError, ValueError):
        return None


def qbit_temp_password():
    try:
        out = subprocess.run(["docker", "logs", "qbittorrent"], capture_output=True,
                             text=True, timeout=10)
        m = re.findall(r"temporary password[^:]*:\s*(\S+)", out.stdout + out.stderr)
        return m[-1] if m else None
    except (OSError, subprocess.TimeoutExpired):
        return None


def state():
    s = load_settings()
    st = docker_status()
    apps = []
    for a in APPS:
        names = CONTAINERS.get(a["id"], [a["id"]])
        cs = [st.get(n) for n in names] if st is not None else []
        if st is None:
            status = "docker-off"
        elif all(c is None for c in cs):
            status = "absent"
        elif all(c and c["state"] == "running" for c in cs):
            status = "running"
        else:
            status = "partial" if any(c and c["state"] == "running" for c in cs) else "stopped"
        apps.append({**{k: a[k] for k in ("id", "stack", "name", "desc")},
                     "port": int(s["ports"].get(a["port"][0], a["port"][1])),
                     "port_var": a["port"][0], "link": not a.get("nolink"),
                     "enabled": a["id"] in s["enabled"].get(a["stack"], []),
                     "status": status})
    ed = edition()
    return {
        "edition": ed,
        "edition_name": EDITIONS[ed]["name"],
        "edition_stack": EDITIONS[ed]["stack"],
        "memory": mem_info(),
        "version": read_build_env().get("HOMETEMPLEOS_VERSION", ""),
        "codename": read_build_env().get("HOMETEMPLEOS_CODENAME", ""),
        "ip": host_ip(),
        "stacks": STACKS,
        "settings": {k: s[k] for k in ("data_root", "tz", "puid", "pgid", "duplicati_password",
                                       "low_memory", "legacy_cpu", "jellyfin_url")},
        "jellyfin_api_key_set": bool(s["jellyfin_api_key"]),
        "apps": apps,
        "disk": disk_info(s["data_root"]),
        "docker": st is not None,
        "default_password": read_password() == DEFAULT_PASSWORD,
        "onboarded": bool(s.get("onboarded")),
        "qbit_password": qbit_temp_password() if st and "qbittorrent" in st else None,
        "samba": samba_state(),
        "telegram": {"configured": bool(s["telegram_token"]), "chats": len(s["telegram_chats"]),
                     "pair_code": s["telegram_pair_code"], **BOT.info},
        "iptv_lists": {k: {"name": v["name"], "desc": v["desc"], "m3u": v["m3u"]} for k, v in IPTV_LISTS.items()},
        "docs": {"jellyfin": os.path.isfile(os.path.join(JELLYFIN_DOCS, "index.html"))},
        "tracker": {"available": "tracker-studio" in APP_BY_ID, "password": s["tracker_password"],
                    "remote_url": s["tracker_remote_url"]},
        "job": {k: JOB[k] for k in ("running", "name", "ok")},
    }


# --------------------------------------------------------------------------
# media: wire the *arr apps together
# --------------------------------------------------------------------------
def api(method, url, key=None, body=None, form=None, timeout=15):
    headers = {"Accept": "application/json"}
    data = None
    if key:
        headers["X-Api-Key"] = key
    if body is not None:
        data = json.dumps(body).encode()
        headers["Content-Type"] = "application/json"
    elif form is not None:
        data = urllib.parse.urlencode(form).encode()
        headers["Content-Type"] = "application/x-www-form-urlencoded"
    req = urllib.request.Request(url, data=data, method=method, headers=headers)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        raw = r.read()
        return json.loads(raw) if raw.strip() else None


def arr_key(appdata, app):
    try:
        xml = open(os.path.join(appdata, app, "config.xml")).read()
        m = re.search(r"<ApiKey>([^<]+)</ApiKey>", xml)
        return m.group(1) if m else None
    except OSError:
        return None


def bazarr_key(appdata):
    for p in ("config/config.yaml", "config/config.ini"):
        try:
            txt = open(os.path.join(appdata, "bazarr", p)).read()
        except OSError:
            continue
        m = re.search(r"^auth:\s*$.*?^\s+apikey:\s*['\"]?([0-9a-f]{32})", txt, re.M | re.S) \
            or re.search(r"^apikey\s*=\s*([0-9a-f]{32})", txt, re.M)
        if m:
            return m.group(1)
    return None


def http_detail(e):
    if not isinstance(e, urllib.error.HTTPError):
        return ""
    try:
        body = json.loads(e.read())
        msgs = [x.get("errorMessage", "") for x in body] if isinstance(body, list) else [body.get("message", "")]
        return "- " + "; ".join(m for m in msgs if m)
    except (ValueError, AttributeError, OSError):
        return ""


def set_fields(obj, values):
    for f in obj.get("fields", []):
        if f["name"] in values:
            f["value"] = values[f["name"]]
    return obj


def from_schema(base, key, impl, name, values, extra=None):
    schema = next(x for x in api("GET", base + "/schema", key) if x["implementation"] == impl)
    obj = set_fields(schema, values)
    obj.update({"name": name, "enable": True, **(extra or {})})
    obj.pop("id", None)
    return obj


def post_with_fallback(url, key, obj):
    try:
        return api("POST", url, key, obj, timeout=40)
    except urllib.error.HTTPError as e:
        detail = e.read().decode(errors="replace")[:300]
        log(f"   la prueba de conexión falló ({e.code}); se guarda igualmente: {detail}")
        return api("POST", url + "?forceSave=true", key, obj, timeout=40)


def add_notification(base, key, impl, name, fields, events, done):
    """One *arr "Connect" entry (Telegram, Jellyfin...). Isolated so a failed
    connection test on one doesn't skip the other steps for that app. The
    *arr apps refuse to save a connection whose test errors (forceSave only
    covers warnings), so a wrong token/URL is reported and left out."""
    try:
        if any(n["implementation"] == impl for n in api("GET", base + "/notification", key)):
            log(f"   {name}: ya estaba")
            return True
        post_with_fallback(base + "/notification", key, from_schema(base + "/notification", key, impl, name, fields, events))
        log("   " + done)
        return True
    except Exception as e:
        log(f"!! {name}: no se pudo añadir ({http_detail(e) or e}). Revisa el token/URL en Ajustes y repite.")
        return False


def job_wire():
    s = load_settings()
    appdata = os.path.join(s["data_root"].rstrip("/"), "AppData")
    on = set(s["enabled"].get("media", []))
    port = lambda app: int(s["ports"][APP_BY_ID[app]["port"][0]])
    local = lambda app: f"http://127.0.0.1:{port(app)}"
    qport = port("qbittorrent")
    ok = True
    # Jellyfin to notify after imports: the remote one (companion) or ours
    jf = None
    jf_url = s["jellyfin_url"] or ("http://jellyfin:8096" if "jellyfin" in on else "")
    if jf_url and s["jellyfin_api_key"]:
        jf = urllib.parse.urlsplit(jf_url)
    elif jf_url:
        log(f"Jellyfin ({jf_url}): falta la API key (Jellyfin -> Panel -> Claves API) para "
            "que Sonarr/Radarr refresquen su biblioteca; se omite ese paso.")

    arrs = {"sonarr": ("v3", "/data/Media/TV Shows", "tvCategory", "tv"),
            "radarr": ("v3", "/data/Media/Movies", "movieCategory", "movies"),
            "lidarr": ("v1", "/data/Media/Music", "musicCategory", "music")}
    keys = {}
    for app in [a for a in arrs if a in on] + (["prowlarr"] if "prowlarr" in on else []):
        for _ in range(30):     # first start writes config.xml after a few seconds
            keys[app] = arr_key(appdata, app)
            if keys[app]:
                try:
                    api("GET", f"{local(app)}/api/{arrs.get(app, ('v1',))[0]}/system/status", keys[app])
                    break
                except (urllib.error.URLError, OSError):
                    pass
            time.sleep(2)
        else:
            log(f"!! {app}: no responde o no hay API key todavía - ¿está arrancado?")
            ok = False
            keys.pop(app, None)

    for app, (ver, root, catfield, cat) in arrs.items():
        if app not in keys:
            continue
        base = f"{local(app)}/api/{ver}"
        k = keys[app]
        log(f"== {app}")
        try:
            folders = [f["path"].rstrip("/") for f in api("GET", base + "/rootfolder", k)]
            if root not in folders:
                body = {"path": root}
                if app == "lidarr":
                    qp = api("GET", base + "/qualityprofile", k)
                    mp = api("GET", base + "/metadataprofile", k)
                    body.update(name="Music", defaultQualityProfileId=qp[0]["id"],
                                defaultMetadataProfileId=mp[0]["id"])
                api("POST", base + "/rootfolder", k, body)
                log(f"   carpeta raíz {root} añadida")
            else:
                log(f"   carpeta raíz {root} ya estaba")
            if "qbittorrent" in on:
                clients = api("GET", base + "/downloadclient", k)
                if any(c["implementation"] == "QBittorrent" for c in clients):
                    log("   qBittorrent ya estaba configurado")
                else:
                    obj = from_schema(base + "/downloadclient", k, "QBittorrent", "qBittorrent",
                                      {"host": "qbittorrent", "port": qport, catfield: cat},
                                      {"protocol": "torrent", "priority": 1})
                    post_with_fallback(base + "/downloadclient", k, obj)
                    log("   qBittorrent añadido como cliente de descargas")
            if s["telegram_token"] and s["telegram_chats"]:
                ok &= add_notification(base, k, "Telegram", "Telegram (HomeTempleOS)",
                                       {"botToken": s["telegram_token"], "chatId": str(s["telegram_chats"][0]),
                                        "sendSilently": False},
                                       {"onGrab": True, "onDownload": True, "onUpgrade": True,
                                        "onHealthIssue": True, "includeHealthWarnings": False},
                                       "avisos por Telegram activados (captura, descarga, errores)")
            if jf:
                ok &= add_notification(base, k, "MediaBrowser", "Jellyfin",
                                       {"host": jf.hostname, "port": jf.port or (443 if jf.scheme == "https" else 8096),
                                        "useSsl": jf.scheme == "https", "urlBase": jf.path.rstrip("/"),
                                        "apiKey": s["jellyfin_api_key"], "notify": False, "updateLibrary": True},
                                       {"onDownload": True, "onUpgrade": True, "onRename": True},
                                       f"Jellyfin ({jf.geturl()}) avisado tras cada importación")
        except Exception as e:
            log(f"!! {app}: {e} {http_detail(e)}")
            ok = False

    if "prowlarr" in keys:
        base, k = f"{local('prowlarr')}/api/v1", keys["prowlarr"]
        log("== prowlarr")
        try:
            existing = {a["implementation"] for a in api("GET", base + "/applications", k)}
            for app, impl in (("sonarr", "Sonarr"), ("radarr", "Radarr"), ("lidarr", "Lidarr")):
                if app not in keys:
                    continue
                if impl in existing:
                    log(f"   {impl} ya estaba enlazado")
                    continue
                obj = from_schema(base + "/applications", k, impl, impl, {
                    "prowlarrUrl": f"http://prowlarr:{9696}",
                    "baseUrl": f"http://{app}:{APP_BY_ID[app]['port'][1]}",
                    "apiKey": keys[app]}, {"syncLevel": "fullSync"})
                post_with_fallback(base + "/applications", k, obj)
                log(f"   {impl} enlazado (los indexadores se sincronizan solos)")
            if "flaresolverr" in on:
                proxies = api("GET", base + "/indexerProxy", k)
                if any(p["implementation"] == "FlareSolverr" for p in proxies):
                    log("   FlareSolverr ya estaba")
                else:
                    tags = api("GET", base + "/tag", k)
                    tag = next((t for t in tags if t["label"] == "flaresolverr"), None) \
                        or api("POST", base + "/tag", k, {"label": "flaresolverr"})
                    obj = from_schema(base + "/indexerProxy", k, "FlareSolverr", "FlareSolverr",
                                      {"host": "http://flaresolverr:8191/"}, {"tags": [tag["id"]]})
                    post_with_fallback(base + "/indexerProxy", k, obj)
                    log("   FlareSolverr añadido (etiqueta 'flaresolverr': pónsela a los indexadores que lo necesiten)")
        except Exception as e:
            log(f"!! prowlarr: {e} {http_detail(e)}")
            ok = False

    if "bazarr" in on:
        log("== bazarr")
        bk = None
        for _ in range(30):
            bk = bazarr_key(appdata)
            if bk:
                break
            time.sleep(2)
        if not bk:
            log("!! bazarr: no encuentro su API key - ¿está arrancado?")
            ok = False
        else:
            form = {}
            for app in ("sonarr", "radarr"):
                if app in keys:
                    form.update({f"settings-general-use_{app}": "true",
                                 f"settings-{app}-ip": app,
                                 f"settings-{app}-port": str(APP_BY_ID[app]["port"][1]),
                                 f"settings-{app}-apikey": keys[app]})
            try:
                _bazarr_post(local("bazarr"), bk, form)
                log("   Sonarr/Radarr enlazados")
            except Exception as e:
                log(f"!! bazarr: {e} {http_detail(e)}")
                ok = False

    if "jellyfin" in on:
        log("Siguiente paso: en Prowlarr añade tus indexadores; en Jellyfin crea el usuario y "
            "las bibliotecas (/data/Media/Movies, /data/Media/TV Shows, /data/Media/Music).")
    else:
        log("Siguiente paso: en Prowlarr añade tus indexadores. El Jellyfin remoto debe ver la "
            f"carpeta {s['data_root'].rstrip('/')}/Media (compártela por Samba/NFS desde aquí, "
            "o monta aquí la carpeta del servidor Jellyfin y úsala como carpeta de datos).")
    return ok


# optional playlists for Dispatcharr; none is added unless ticked in the UI
IPTV_LISTS = {
    "meowtv": dict(name="Meow Camera", m3u="http://meowtv:8080/playlist.m3u",
                   epg="http://meowtv:8080/epg.xml", desc="Cámaras de comederos de gatos (necesita la app meowtv)"),
    "iptv_es": dict(name="iptv-org España", m3u="https://iptv-org.github.io/iptv/countries/es.m3u",
                    desc="iptv-org: canales de España (300+)"),
    "iptv_all": dict(name="iptv-org Global", m3u="https://iptv-org.github.io/iptv/index.m3u",
                     desc="iptv-org: todo el mundo (miles de canales; pesado para equipos pequeños)"),
    "freetv": dict(name="Free-TV", m3u="https://raw.githubusercontent.com/Free-TV/IPTV/master/playlist.m3u8",
                   desc="Free-TV: lista curada, enlaces estables y en HD"),
}


def job_dispatcharr_lists(user, password, wanted):
    """Register the chosen playlists (and meowtv's guide) in Dispatcharr through
    its REST API: JWT login with the admin account created in Dispatcharr's
    first-run page. meowtv shares the stack network, so Dispatcharr reaches it
    as http://meowtv:8080. Credentials are used once and not stored."""
    s = load_settings()
    base = f"http://127.0.0.1:{int(s['ports']['DISPATCHARR_PORT'])}/api"
    wanted = [w for w in wanted if w in IPTV_LISTS]
    if not wanted:
        log("No has marcado ninguna lista.")
        return False
    try:
        tok = api("POST", base + "/accounts/token/", body={"username": user, "password": password})["access"]
    except urllib.error.HTTPError as e:
        if e.code == 429:
            log("!! Dispatcharr: demasiados intentos de login seguidos; espera un minuto y repite.")
        else:
            log(f"!! Dispatcharr rechazó el login ({e.code}). ¿Creaste ya el usuario admin en su web?")
        return False
    except (urllib.error.URLError, OSError, KeyError) as e:
        log(f"!! Dispatcharr no responde: {e}")
        return False

    def call(method, path, body=None):
        req = urllib.request.Request(base + path, method=method,
                                     data=json.dumps(body).encode() if body is not None else None,
                                     headers={"Authorization": f"Bearer {tok}", "Accept": "application/json",
                                              "Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=30) as r:
            raw = r.read()
            return json.loads(raw) if raw.strip() else None

    def listing(path):
        data = call("GET", path)
        return data.get("results", []) if isinstance(data, dict) else (data or [])

    try:
        accounts = {a.get("server_url") for a in listing("/m3u/accounts/")}
        sources = {e.get("url") for e in listing("/epg/sources/")}
        for key in wanted:
            lst = IPTV_LISTS[key]
            if lst["m3u"] in accounts:
                log(f"   {lst['name']}: ya estaba")
            else:
                call("POST", "/m3u/accounts/", {"name": lst["name"], "server_url": lst["m3u"], "account_type": "STD",
                                                "refresh_interval": 12, "is_active": True})
                log(f"   {lst['name']}: M3U añadida ({lst['m3u']}), se refresca cada 12 h")
            if lst.get("epg") and lst["epg"] not in sources:
                call("POST", "/epg/sources/", {"name": lst["name"], "source_type": "xmltv", "url": lst["epg"],
                                               "refresh_interval": 12, "is_active": True})
                log(f"   {lst['name']}: EPG añadido ({lst['epg']})")
    except urllib.error.HTTPError as e:
        log(f"!! Dispatcharr: {e.code} {e.read().decode(errors='replace')[:300]}")
        return False
    log("Siguiente paso: en Dispatcharr crea los canales desde los grupos de cada lista "
        "(los de meowtv se emparejan solos con su EPG).")
    return True


def _bazarr_post(base, key, form):
    req = urllib.request.Request(base + "/api/system/settings", method="POST",
                                 data=urllib.parse.urlencode(form).encode(),
                                 headers={"X-API-KEY": key,
                                          "Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req, timeout=30) as r:
        r.read()


# --------------------------------------------------------------------------
# nas: samba
# --------------------------------------------------------------------------
def pwd_name(uid):
    try:
        return pwd.getpwuid(uid).pw_name
    except KeyError:
        return "nobody"


SMB_BEGIN, SMB_END = "# >>> hometempleos-setup shares >>>", "# <<< hometempleos-setup shares <<<"


def samba_state():
    try:
        txt = open(SMB_CONF).read()
    except OSError:
        return {"available": False}
    block = txt.split(SMB_BEGIN, 1)[1].split(SMB_END, 1)[0] if SMB_BEGIN in txt else ""
    return {"available": True, "shares": re.findall(r"^\[([^\]]+)\]", block, re.M),
            "user": (re.findall(r"valid users = (\S+)", block) or [None])[0]}


def job_samba(user, password, shares):
    s = load_settings()
    root = s["data_root"].rstrip("/")
    if not re.fullmatch(r"[a-z_][a-z0-9_-]{0,31}", user):
        log("usuario no válido")
        return False
    if subprocess.run(["id", user], capture_output=True).returncode != 0:
        run_logged(["useradd", "-M", "-s", "/usr/sbin/nologin", user])
    p = subprocess.run(["smbpasswd", "-a", "-s", user], input=f"{password}\n{password}\n",
                       capture_output=True, text=True)
    log(p.stdout + p.stderr)
    if p.returncode != 0:
        return False
    subprocess.run(["smbpasswd", "-e", user], capture_output=True)
    paths = {"DATA": root, "Media": f"{root}/Media", "Photos": f"{root}/Photos",
             "Documents": f"{root}/Documents", "Backups": f"{root}/Backups"}
    block = [SMB_BEGIN]
    for name in shares:
        if name in paths:
            block += [f"[{name}]", f"   path = {paths[name]}", "   browseable = yes",
                      "   read only = no", f"   valid users = {user}",
                      # files land owned by the stack user so containers can use them
                      f"   force user = {pwd_name(int(s['puid']))}",
                      "   create mask = 0664", "   directory mask = 2775", ""]
    block.append(SMB_END)
    txt = open(SMB_CONF).read()
    if SMB_BEGIN in txt:
        txt = txt.split(SMB_BEGIN, 1)[0].rstrip() + "\n\n" + txt.split(SMB_END, 1)[1].lstrip()
    txt = txt.rstrip() + "\n\n" + "\n".join(block) + "\n"
    with open(SMB_CONF, "w") as f:
        f.write(txt)
    log(f"Compartidas: {', '.join(shares) or '(ninguna)'} -> \\\\{host_ip()}\\<nombre>")
    rc = run_logged(["systemctl", "reload-or-restart", "smbd"])
    return rc == 0


# --------------------------------------------------------------------------
# Telegram bot (long polling, stdlib only; runs inside this service)
# --------------------------------------------------------------------------
TG_API = os.environ.get("HOMETEMPLEOS_TELEGRAM_API", "https://api.telegram.org")
BOT_HELP = ("Comandos:\n"
            "/estado - memoria, disco y apps\n"
            "/apps - apps activadas y su estado\n"
            "/reiniciar <app> - reinicia una app (p. ej. /reiniciar sonarr)\n"
            "/desplegar <media|nas> - aplica la configuración de un stack\n"
            "/buscar <título> - busca en Jellyseerr y pide una peli o serie\n"
            "/ayuda - esta ayuda")


TG_OFFSET_FILE = os.path.join(ETC, "telegram-offset")


class TelegramBot:
    def __init__(self):
        self.info = {"running": False, "username": None, "error": None}
        self._offset = self._load_offset()
        self._token = None

    # Telegram only forgets an update once getUpdates is called with a later
    # offset; keep ours on disk so a restart doesn't replay the last batch
    # (a replayed /reiniciar or /desplegar would run twice)
    @staticmethod
    def _load_offset():
        try:
            return int(open(TG_OFFSET_FILE).read().strip())
        except (OSError, ValueError):
            return 0

    def _save_offset(self):
        try:
            with open(TG_OFFSET_FILE, "w") as f:
                f.write(str(self._offset))
        except OSError:
            pass

    # --- low level ---
    def call(self, method, token=None, timeout=35, **params):
        token = token or load_settings()["telegram_token"]
        data = json.dumps(params).encode()
        req = urllib.request.Request(f"{TG_API}/bot{token}/{method}", data=data, method="POST",
                                     headers={"Content-Type": "application/json"})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            res = json.loads(r.read())
        if not res.get("ok"):
            raise RuntimeError(res.get("description", "Telegram error"))
        return res["result"]

    def send(self, chat, text, **extra):
        try:
            self.call("sendMessage", chat_id=chat, text=text[:4000], timeout=15, **extra)
        except Exception as e:
            self.info["error"] = f"sendMessage: {e}"

    def notify(self, text):
        s = load_settings()
        if not s["telegram_token"]:
            return
        for chat in s["telegram_chats"]:
            threading.Thread(target=self.send, args=(chat, f"HomeTempleOS: {text}"), daemon=True).start()

    # --- loop ---
    def run(self):
        while True:
            token = load_settings()["telegram_token"]
            if not token:
                self.info.update(running=False, username=None, error=None)
                time.sleep(5)
                continue
            try:
                if token != self._token:
                    me = self.call("getMe", token=token, timeout=15)
                    if self._token is not None:   # a different bot: its update ids start over
                        self._offset = 0
                        self._save_offset()
                    self._token = token
                    self.info.update(username=me.get("username"), error=None)
                self.info["running"] = True
                updates = self.call("getUpdates", token=token, offset=self._offset, timeout=35,
                                    allowed_updates=["message", "callback_query"])
                for u in updates:
                    self._offset = u["update_id"] + 1
                    self._save_offset()   # before handling: never run a command twice
                    try:
                        self.handle(u)
                    except Exception as e:   # one bad update must not stop the bot
                        self.info["error"] = f"update: {e}"
            except Exception as e:
                self.info.update(running=False, error=str(e))
                self._token = None if "Unauthorized" in str(e) or "Not Found" in str(e) else self._token
                time.sleep(15)

    # --- handlers ---
    def handle(self, u):
        s = load_settings()
        if "callback_query" in u:
            q = u["callback_query"]
            chat = q["message"]["chat"]["id"]
            try:
                self.call("answerCallbackQuery", callback_query_id=q["id"], timeout=10)
            except Exception:
                pass
            if chat in s["telegram_chats"] and q.get("data", "").startswith("req:"):
                _, kind, mid = q["data"].split(":", 2)
                self.send(chat, seerr_request(kind, int(mid)))
            return
        msg = u.get("message") or {}
        chat, text = msg.get("chat", {}).get("id"), (msg.get("text") or "").strip()
        if not chat or not text.startswith("/"):
            return
        cmd, _, arg = text.partition(" ")
        cmd, arg = cmd.split("@")[0].lower(), arg.strip()
        linked = chat in s["telegram_chats"]
        if cmd == "/vincular":
            if linked:
                self.send(chat, "Este chat ya está vinculado.\n\n" + BOT_HELP)
            elif arg and hmac.compare_digest(arg, s["telegram_pair_code"]):
                with _lock:
                    s = load_settings()
                    s["telegram_chats"] = sorted(set(s["telegram_chats"]) | {chat})
                    s["telegram_pair_code"] = f"{secrets.randbelow(10**6):06d}"   # one use
                    save_settings(s)
                self.send(chat, "Vinculado. Recibirás los avisos del servidor aquí.\n\n" + BOT_HELP)
            else:
                time.sleep(1)
                self.send(chat, "Código incorrecto. Míralo en HomeTempleOS setup -> Conectar -> Telegram.")
            return
        if not linked:
            self.send(chat, "Hola. Para usar este bot, vincúlalo con /vincular <código> "
                            "(el código está en HomeTempleOS setup -> Conectar -> Telegram).")
            return
        if cmd in ("/start", "/ayuda", "/help"):
            self.send(chat, BOT_HELP)
        elif cmd == "/estado":
            self.send(chat, bot_status_text())
        elif cmd == "/apps":
            self.send(chat, bot_apps_text())
        elif cmd == "/reiniciar":
            self.send(chat, bot_restart(arg.lower()))
        elif cmd == "/desplegar":
            if arg not in STACKS:
                self.send(chat, "Uso: /desplegar media  o  /desplegar nas")
            elif start_job(f"Desplegar {arg}", job_deploy, arg):
                self.send(chat, f"Desplegando {arg}; te aviso al terminar.")
            else:
                self.send(chat, "Ya hay una tarea en marcha.")
        elif cmd == "/buscar":
            if not arg:
                self.send(chat, "Uso: /buscar <título>")
                return
            text, buttons = seerr_search(arg)
            extra = {"reply_markup": {"inline_keyboard": buttons}} if buttons else {}
            self.send(chat, text, **extra)
        else:
            self.send(chat, "No conozco ese comando.\n\n" + BOT_HELP)


def bot_status_text():
    st = state()
    lines = [f"HomeTempleOS {st['version']} ({st['edition_name']}) - {st['ip']}"]
    if st["memory"]:
        lines.append(f"RAM: {st['memory']['available'] / 2**30:.1f} GB libres de {st['memory']['total'] / 2**30:.1f} GB")
    if st["disk"]:
        lines.append(f"{st['disk']['path']}: {st['disk']['free'] / 2**30:.0f} GB libres de {st['disk']['total'] / 2**30:.0f} GB")
    on = [a for a in st["apps"] if a["enabled"]]
    up = sum(a["status"] == "running" for a in on)
    lines.append(f"Apps: {up}/{len(on)} en marcha" + ("" if st["docker"] else " (Docker parado)"))
    down = [a["name"] for a in on if a["status"] != "running"]
    if down:
        lines.append("Paradas: " + ", ".join(down))
    return "\n".join(lines)


def bot_apps_text():
    st = state()
    mark = {"running": "OK", "partial": "a medias", "stopped": "PARADA", "absent": "sin desplegar"}
    on = [a for a in st["apps"] if a["enabled"]]
    if not on:
        return "No hay apps activadas."
    return "\n".join(f"{a['name']}: {mark.get(a['status'], a['status'])} (:{a['port']})" for a in on)


def bot_restart(app):
    if app not in APP_BY_ID:
        return "Uso: /reiniciar <app>. Apps: " + ", ".join(APP_BY_ID)
    names = CONTAINERS.get(app, [app])
    p = subprocess.run(["docker", "restart", *names], capture_output=True, text=True, timeout=120)
    return f"{APP_BY_ID[app]['name']} reiniciada." if p.returncode == 0 else f"No se pudo: {p.stderr.strip()[:300]}"


# --- Jellyseerr (search + request) -------------------------------------------
def seerr_base_key():
    s = load_settings()
    try:
        cfg = json.load(open(os.path.join(s["data_root"].rstrip("/"), "AppData/jellyseerr/settings.json")))
        key = cfg["main"]["apiKey"]
    except (OSError, ValueError, KeyError):
        return None, None
    return f"http://127.0.0.1:{int(s['ports']['JELLYSEERR_PORT'])}/api/v1", key


def seerr_search(query):
    base, key = seerr_base_key()
    if not key:
        return "Jellyseerr no está listo (actívalo y completa su asistente inicial).", None
    try:
        res = api("GET", f"{base}/search?query={urllib.parse.quote(query)}&page=1&language=es", key)
    except urllib.error.HTTPError as e:
        if e.code in (401, 403):
            return ("Jellyseerr aún no está configurado: abre su web, completa el asistente "
                    "(conéctalo a Jellyfin, Sonarr y Radarr) y vuelve a probar."), None
        return f"Jellyseerr devolvió {e.code}.", None
    except Exception as e:
        return f"Jellyseerr no responde: {e}", None
    items = [r for r in res.get("results", []) if r.get("mediaType") in ("movie", "tv")][:5]
    if not items:
        return f"Nada encontrado para «{query}».", None
    status = {2: "pendiente", 3: "descargando", 4: "parcial", 5: "disponible"}
    lines, buttons = [], []
    for r in items:
        title = r.get("title") or r.get("name") or "?"
        year = (r.get("releaseDate") or r.get("firstAirDate") or "")[:4]
        kind = "Peli" if r["mediaType"] == "movie" else "Serie"
        st = status.get((r.get("mediaInfo") or {}).get("status"))
        lines.append(f"{kind}: {title} ({year or '?'})" + (f" - {st}" if st else ""))
        if not st:
            buttons.append([{"text": f"Pedir {title[:40]} ({year})", "callback_data": f"req:{r['mediaType']}:{r['id']}"}])
    return "\n".join(lines), buttons


def seerr_request(kind, media_id):
    base, key = seerr_base_key()
    if not key:
        return "Jellyseerr no está listo."
    body = {"mediaType": kind, "mediaId": media_id}
    if kind == "tv":
        body["seasons"] = "all"
    try:
        api("POST", f"{base}/request", key, body)
        return "Pedido. Sonarr/Radarr se encargan; te avisarán al descargarlo."
    except urllib.error.HTTPError as e:
        return f"Jellyseerr no aceptó la petición ({e.code}): {e.read().decode(errors='replace')[:200]}"
    except Exception as e:
        return f"Jellyseerr no responde: {e}"


BOT = TelegramBot()


# --------------------------------------------------------------------------
# auth (single admin password, cookie session)
# --------------------------------------------------------------------------
SESSION_KEY = secrets.token_bytes(32)


def read_password():
    try:
        return open(PASSWORD_FILE).read().strip() or DEFAULT_PASSWORD
    except OSError:
        return DEFAULT_PASSWORD


def write_password(pw):
    os.makedirs(ETC, exist_ok=True)
    with open(PASSWORD_FILE, "w") as f:
        f.write(pw + "\n")
    os.chmod(PASSWORD_FILE, 0o600)


def make_token():
    ts = str(int(time.time()))
    sig = hmac.new(SESSION_KEY, ts.encode(), hashlib.sha256).hexdigest()
    return base64.urlsafe_b64encode(f"{ts}:{sig}".encode()).decode()


def check_token(tok):
    try:
        ts, sig = base64.urlsafe_b64decode(tok.encode()).decode().split(":")
    except (ValueError, UnicodeDecodeError):
        return False
    good = hmac.new(SESSION_KEY, ts.encode(), hashlib.sha256).hexdigest()
    return hmac.compare_digest(sig, good) and time.time() - int(ts) < 7 * 86400


# --------------------------------------------------------------------------
# http
# --------------------------------------------------------------------------
MIME = {".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "application/javascript",
        ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".jpg": "image/jpeg",
        ".jpeg": "image/jpeg", ".gif": "image/gif", ".webp": "image/webp", ".json": "application/json",
        ".txt": "text/plain; charset=utf-8", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
        ".mjs": "application/javascript", ".map": "application/json", ".mp4": "video/mp4",
        ".webm": "video/webm"}


# --------------------------------------------------------------------------
# Tracker Studio on another machine (desktop/server) - the companion links to it
# --------------------------------------------------------------------------
def tracker_probe(url, timeout=2.0):
    """'password' (network mode, usable from here), 'local' (running but only
    for its own machine) or None (not Tracker Studio / unreachable)."""
    try:
        with urllib.request.urlopen(url.rstrip("/") + "/api/projects", timeout=timeout) as r:
            return "open" if r.status == 200 else None
    except urllib.error.HTTPError as e:
        if e.code == 401 and "Tracker Studio" in (e.headers.get("WWW-Authenticate") or ""):
            return "password"
        if e.code == 403 and b"Tracker Studio" in e.read(200):
            return "local"
    except (OSError, ValueError):
        pass
    return None


def tracker_discover(port=4747):
    """Look for Tracker Studio on this machine's /24 (a few seconds)."""
    ip = host_ip()
    if ip.startswith("127."):
        return []
    net = ip.rsplit(".", 1)[0]
    found = []

    def check(host):
        try:
            with socket.create_connection((host, port), timeout=0.6):
                pass
        except OSError:
            return
        mode = tracker_probe(f"http://{host}:{port}")
        if mode:
            found.append({"url": f"http://{host}:{port}", "mode": mode, "self": host == ip})

    threads = [threading.Thread(target=check, args=(f"{net}.{i}",), daemon=True) for i in range(1, 255)]
    for i in range(0, len(threads), 64):
        batch = threads[i:i + 64]
        for t in batch:
            t.start()
        for t in batch:
            t.join(3)
    return sorted(found, key=lambda f: socket.inet_aton(f["url"].split("//")[1].split(":")[0]))


class Handler(BaseHTTPRequestHandler):
    server_version = "hometempleos-setup"

    def log_message(self, fmt, *args):
        pass

    def send_json(self, obj, code=200, extra=None):
        data = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def authed(self):
        c = cookies.SimpleCookie(self.headers.get("Cookie", ""))
        return "mm_session" in c and check_token(c["mm_session"].value)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        try:
            return json.loads(self.rfile.read(n) or b"{}")
        except ValueError:
            return {}

    def do_GET(self):
        path = urllib.parse.urlparse(self.path).path
        if path == "/api/public":
            # no login: only what the offline docs need to show this server's
            # real addresses (edition, IP, ports, whether Jellyfin runs here)
            s = load_settings()
            ed = edition()
            return self.send_json({
                "edition": ed, "edition_name": EDITIONS[ed]["name"],
                "version": read_build_env().get("HOMETEMPLEOS_VERSION", ""),
                "ip": host_ip(),
                "ports": {a["id"]: int(s["ports"].get(a["port"][0], a["port"][1])) for a in APPS},
                "enabled": sorted(x for st in STACKS for x in s["enabled"].get(st, [])),
                "jellyfin_url": s["jellyfin_url"],
                "data_root": s["data_root"],
            })
        if path == "/api/state":
            if not self.authed():
                return self.send_json({"auth": False}, 401)
            return self.send_json(state())
        if path == "/api/log":
            if not self.authed():
                return self.send_json({"auth": False}, 401)
            return self.send_json({**{k: JOB[k] for k in ("running", "name", "ok")}, "log": JOB["log"]})
        if path + "/" in DOC_MOUNTS:
            self.send_response(301)
            self.send_header("Location", path + "/")
            self.end_headers()
            return
        if path == "/":
            path = "/index.html"
        f = os.path.normpath(os.path.join(WWW, path.lstrip("/")))
        mount = next((m for m in DOC_MOUNTS if path.startswith(m)), None)
        if mount:   # public docs, no login needed
            root = os.path.normpath(DOC_MOUNTS[mount])
            f = os.path.normpath(os.path.join(root, urllib.parse.unquote(path[len(mount):]) or "index.html"))
            if os.path.isdir(f):
                f = os.path.join(f, "index.html")
            if not f.startswith(root + os.sep):
                f = ""
        elif path in ("/logo.png", "/favicon.png") and not os.path.isfile(f):
            f = "/usr/share/hometempleos" + path     # written by branding/build-assets.sh
        elif not f.startswith(os.path.normpath(WWW)):
            f = ""
        if not os.path.isfile(f):
            self.send_error(404)
            return
        size = os.path.getsize(f)
        start, end = 0, size - 1
        # byte ranges, so video in the offline docs can seek
        m = re.match(r"bytes=(\d*)-(\d*)$", self.headers.get("Range", ""))
        if m and (m.group(1) or m.group(2)):
            if m.group(1):
                start = int(m.group(1)); end = min(int(m.group(2) or end), size - 1)
            else:
                start = max(0, size - int(m.group(2)))
            if start > end:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.end_headers()
                return
        with open(f, "rb") as fh:
            fh.seek(start)
            data = fh.read(end - start + 1)
        self.send_response(206 if m and (m.group(1) or m.group(2)) else 200)
        self.send_header("Content-Type", MIME.get(os.path.splitext(f)[1], "application/octet-stream"))
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Accept-Ranges", "bytes")
        if m and (m.group(1) or m.group(2)):
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.end_headers()
        self.wfile.write(data)

    def do_POST(self):
        path = urllib.parse.urlparse(self.path).path
        b = self.body()
        if path == "/api/login":
            if hmac.compare_digest(str(b.get("password", "")), read_password()):
                return self.send_json({"ok": True}, extra={
                    "Set-Cookie": f"mm_session={make_token()}; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800"})
            time.sleep(1)
            return self.send_json({"ok": False, "error": "Contraseña incorrecta"}, 403)
        if not self.authed():
            return self.send_json({"auth": False}, 401)

        if path == "/api/password":
            pw = str(b.get("password", ""))
            if len(pw) < 6:
                return self.send_json({"ok": False, "error": "Mínimo 6 caracteres"}, 400)
            write_password(pw)
            return self.send_json({"ok": True})
        if path == "/api/telegram":
            with _lock:
                s = load_settings()
                if b.get("unlink"):
                    s["telegram_chats"] = []
                if "token" in b:
                    tok = str(b["token"]).strip()
                    if tok and not re.fullmatch(r"\d{5,}:[A-Za-z0-9_-]{30,}", tok):
                        return self.send_json({"ok": False, "error": "Ese no parece un token de @BotFather (123456:ABC...)"}, 400)
                    if tok != s["telegram_token"]:
                        s["telegram_token"] = tok
                        s["telegram_chats"] = []   # new bot, link again
                save_settings(s)
            return self.send_json({"ok": True})
        if path == "/api/tracker/discover":
            port = int(b.get("port") or 4747)
            return self.send_json({"ok": True, "found": tracker_discover(port)})
        if path == "/api/tracker/remote":
            url = str(b.get("url", "")).strip().rstrip("/")
            if url and not re.match(r"^https?://", url):
                url = "http://" + url
            if url and not re.match(r"^https?://[^/\s]+$", url):
                return self.send_json({"ok": False, "error": "Dirección no válida (http://ip:4747)"}, 400)
            if url and ":" not in url.split("//", 1)[1]:
                url += ":4747"
            mode = tracker_probe(url) if url else None
            if url and not mode:
                return self.send_json({"ok": False, "error": "No hay un Tracker Studio en esa dirección"}, 400)
            with _lock:
                s = load_settings()
                s["tracker_remote_url"] = url
                save_settings(s)
            return self.send_json({"ok": True, "url": url, "mode": mode})
        if path == "/api/onboarded":
            with _lock:
                s = load_settings()
                s["onboarded"] = bool(b.get("done", True))
                save_settings(s)
            return self.send_json({"ok": True})
        if path == "/api/telegram/test":
            s = load_settings()
            if not s["telegram_chats"]:
                return self.send_json({"ok": False, "error": "Aún no hay ningún chat vinculado"}, 400)
            BOT.notify("mensaje de prueba desde HomeTempleOS setup")
            return self.send_json({"ok": True})
        if path == "/api/settings":
            with _lock:
                s = load_settings()
                for k in ("data_root", "tz", "duplicati_password"):
                    if k in b:
                        s[k] = str(b[k]).strip() or s[k]
                for k in ("puid", "pgid"):
                    if k in b:
                        s[k] = int(b[k])
                for k in ("low_memory", "legacy_cpu"):
                    if k in b:
                        s[k] = bool(b[k])
                if "tracker_password" in b:
                    pw = str(b["tracker_password"]).strip()
                    if pw and (len(pw) < 6 or re.search(r"['\n\r]", pw)):
                        return self.send_json({"ok": False, "error": "Contraseña de Tracker Studio: 6+ caracteres, sin comillas simples"}, 400)
                    s["tracker_password"] = pw or s["tracker_password"]
                if "jellyfin_url" in b:
                    url = str(b["jellyfin_url"]).strip().rstrip("/")
                    if url and not re.match(r"^https?://[^/\s]+", url):
                        return self.send_json({"ok": False, "error": "URL de Jellyfin no válida (http://ip:8096)"}, 400)
                    s["jellyfin_url"] = url
                if str(b.get("jellyfin_api_key", "")).strip():   # empty = keep the stored key
                    s["jellyfin_api_key"] = str(b["jellyfin_api_key"]).strip()
                if "enabled" in b:
                    s["enabled"] = {st: [a for a in b["enabled"].get(st, []) if a in APP_BY_ID]
                                    for st in STACKS}
                for var, port in (b.get("ports") or {}).items():
                    if var in s["ports"] and 1 <= int(port) <= 65535:
                        s["ports"][var] = int(port)
                if not s["data_root"].startswith("/"):
                    return self.send_json({"ok": False, "error": "La carpeta de datos debe ser una ruta absoluta"}, 400)
                save_settings(s)
                for st in STACKS:
                    write_env(st, s)
            return self.send_json({"ok": True})
        jobs = {
            "/api/deploy": lambda: (f"Desplegar {b.get('stack')}", job_deploy, b.get("stack")),
            "/api/deploy-all": lambda: ("Instalar las apps elegidas", job_deploy_all),
            "/api/update": lambda: (f"Actualizar {b.get('stack')}", job_update, b.get("stack")),
            "/api/stop": lambda: (f"Parar {b.get('stack')}", job_stop, b.get("stack")),
            "/api/wire": lambda: ("Auto-conectar stack media", job_wire),
            "/api/dispatcharr-lists": lambda: ("Añadir listas a Dispatcharr", job_dispatcharr_lists,
                                               str(b.get("user", "")), str(b.get("password", "")),
                                               [str(x) for x in b.get("lists", [])]),
            "/api/samba": lambda: ("Configurar Samba", job_samba, str(b.get("user", "")),
                                   str(b.get("password", "")), list(b.get("shares", []))),
        }
        if path in jobs:
            name, fn, *args = jobs[path]()
            if path in ("/api/deploy", "/api/stop", "/api/update") and args[0] not in STACKS:
                return self.send_json({"ok": False, "error": "stack desconocido"}, 400)
            if path == "/api/samba" and len(args[1]) < 6:
                return self.send_json({"ok": False, "error": "Contraseña de 6+ caracteres"}, 400)
            if not start_job(name, fn, *args):
                return self.send_json({"ok": False, "error": "Ya hay una tarea en marcha"}, 409)
            return self.send_json({"ok": True})
        self.send_error(404)


def main():
    load_settings()
    for st in STACKS:
        write_env(st, load_settings())
    threading.Thread(target=BOT.run, daemon=True).start()
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"hometempleos-setup on :{PORT} (edition={edition()}, etc={ETC}, stacks={STACKS_DIR})", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
