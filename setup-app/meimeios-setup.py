#!/usr/bin/env python3
"""meimeios-setup - one page to configure and run the server stacks.

Standard library only (ships on the ISO, works offline). Runs as root from
meimeios-setup.service and listens on :8731.

  * settings  -> /etc/meimeios/setup.json
  * per stack -> /etc/meimeios/stacks/<stack>.env  (COMPOSE_PROFILES + paths)
  * deploy    -> docker compose -p meimeios-<stack> ... up -d --remove-orphans
  * media     -> "auto-connect": Prowlarr -> Sonarr/Radarr/Lidarr, qBittorrent
                 as download client, FlareSolverr proxy, Bazarr -> Sonarr/Radarr
  * nas       -> Samba share + user for the data folder

Every path can be overridden from the environment (MEIMEIOS_ETC,
MEIMEIOS_STACKS, MEIMEIOS_SETUP_PORT, ...) so it also runs outside the ISO.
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

ETC = os.environ.get("MEIMEIOS_ETC", "/etc/meimeios")
STACKS_DIR = os.environ.get("MEIMEIOS_STACKS", "/opt/meimeios/stacks")
WWW = os.environ.get("MEIMEIOS_SETUP_WWW", os.path.join(os.path.dirname(os.path.abspath(__file__)), "www"))
PORT = int(os.environ.get("MEIMEIOS_SETUP_PORT", "8731"))
SMB_CONF = os.environ.get("MEIMEIOS_SMB_CONF", "/etc/samba/smb.conf")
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
]
APP_BY_ID = {a["id"]: a for a in APPS}
STACKS = {
    "media": dict(name="Media", desc="Stack *arr + Jellyfin + Dispatcharr"),
    "nas": dict(name="NAS", desc="Immich, archivos, sincronización, copias y Samba"),
}
# containers belonging to each app (for status)
CONTAINERS = {"immich": ["immich_server", "immich_machine_learning", "immich_redis", "immich_postgres"]}
DEFAULT_ENABLED = {
    "media": ["jellyfin", "sonarr", "radarr", "prowlarr", "bazarr", "qbittorrent",
              "flaresolverr", "jellyseerr", "dispatcharr"],
    "nas": ["immich", "filebrowser", "syncthing", "duplicati", "scrutiny"],
}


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
    e = os.environ.get("MEIMEIOS_STACK") or read_build_env().get("MEIMEIOS_STACK", "")
    return e if e in STACKS else "media"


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
        "enabled": {s: (DEFAULT_ENABLED[s] if s == ed else []) for s in STACKS},
        "ports": ports,
        "immich_db_password": secrets.token_hex(12),
        "duplicati_key": secrets.token_hex(16),
        "duplicati_password": "meimeios",
    }


_lock = threading.Lock()


def load_settings():
    s = default_settings()
    try:
        with open(SETTINGS_FILE) as f:
            saved = json.load(f)
        s.update({k: v for k, v in saved.items() if k in s})
        s["ports"] = {**default_settings()["ports"], **saved.get("ports", {})}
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
        "# generated by meimeios-setup - edit from the web UI (:8731)",
        f"COMPOSE_PROFILES={','.join(s['enabled'].get(stack, []))}",
        f"DATA_ROOT={root}",
        f"APPDATA={root}/AppData",
        f"BACKUP_DIR={root}/Backups",
        f"TZ={s['tz']}",
        f"PUID={int(s['puid'])}",
        f"PGID={int(s['pgid'])}",
        f"IMMICH_DB_PASSWORD={s['immich_db_password']}",
        f"DUPLICATI_KEY={s['duplicati_key']}",
        f"DUPLICATI_PASSWORD={s['duplicati_password']}",
    ]
    for var, port in sorted(s["ports"].items()):
        lines.append(f"{var}={int(port)}")
    with open(env_path(stack), "w") as f:
        f.write("\n".join(lines) + "\n")
    os.chmod(env_path(stack), 0o600)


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
    cmd = compose_bin() + ["-p", f"meimeios-{stack}", "--env-file", env_path(stack),
           "-f", os.path.join(STACKS_DIR, stack, "compose.yml")]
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
            f.write("# generated by meimeios-setup: host has /dev/dri\n"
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
               "AppData/syncthing"]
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
    # `up` pulls whatever image is missing; profiles not listed get removed
    return run_logged(compose_cmd(stack, "up", "-d", "--remove-orphans")) == 0


def job_stop(stack):
    write_env(stack, load_settings())
    return run_logged(compose_cmd(stack, "--profile", "*", "down")) == 0


def preload_images():
    """Images baked into the ISO (MEIMEIOS_PREBAKE_IMAGES=1) are loaded once."""
    d = "/opt/meimeios/images"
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
    return {
        "edition": edition(),
        "version": read_build_env().get("MEIMEIOS_VERSION", ""),
        "codename": read_build_env().get("MEIMEIOS_CODENAME", ""),
        "ip": host_ip(),
        "stacks": STACKS,
        "settings": {k: s[k] for k in ("data_root", "tz", "puid", "pgid", "duplicati_password")},
        "apps": apps,
        "disk": disk_info(s["data_root"]),
        "docker": st is not None,
        "default_password": read_password() == DEFAULT_PASSWORD,
        "qbit_password": qbit_temp_password() if st and "qbittorrent" in st else None,
        "samba": samba_state(),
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


def job_wire():
    s = load_settings()
    appdata = os.path.join(s["data_root"].rstrip("/"), "AppData")
    on = set(s["enabled"].get("media", []))
    port = lambda app: int(s["ports"][APP_BY_ID[app]["port"][0]])
    local = lambda app: f"http://127.0.0.1:{port(app)}"
    qport = port("qbittorrent")
    ok = True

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

    log("Siguiente paso: en Prowlarr añade tus indexadores; en Jellyfin crea el usuario y "
        "las bibliotecas (/data/Media/Movies, /data/Media/TV Shows, /data/Media/Music).")
    return ok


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


SMB_BEGIN, SMB_END = "# >>> meimeios-setup shares >>>", "# <<< meimeios-setup shares <<<"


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
        ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".jpg": "image/jpeg"}


class Handler(BaseHTTPRequestHandler):
    server_version = "meimeios-setup"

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
        if path == "/api/state":
            if not self.authed():
                return self.send_json({"auth": False}, 401)
            return self.send_json(state())
        if path == "/api/log":
            if not self.authed():
                return self.send_json({"auth": False}, 401)
            return self.send_json({**{k: JOB[k] for k in ("running", "name", "ok")}, "log": JOB["log"]})
        if path == "/":
            path = "/index.html"
        f = os.path.normpath(os.path.join(WWW, path.lstrip("/")))
        if path in ("/logo.png", "/favicon.png") and not os.path.isfile(f):
            f = "/usr/share/meimeios" + path     # written by branding/build-assets.sh
        elif not f.startswith(os.path.normpath(WWW)):
            f = ""
        if not os.path.isfile(f):
            self.send_error(404)
            return
        data = open(f, "rb").read()
        self.send_response(200)
        self.send_header("Content-Type", MIME.get(os.path.splitext(f)[1], "application/octet-stream"))
        self.send_header("Content-Length", str(len(data)))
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
        if path == "/api/settings":
            with _lock:
                s = load_settings()
                for k in ("data_root", "tz", "duplicati_password"):
                    if k in b:
                        s[k] = str(b[k]).strip() or s[k]
                for k in ("puid", "pgid"):
                    if k in b:
                        s[k] = int(b[k])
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
            "/api/stop": lambda: (f"Parar {b.get('stack')}", job_stop, b.get("stack")),
            "/api/wire": lambda: ("Auto-conectar stack media", job_wire),
            "/api/samba": lambda: ("Configurar Samba", job_samba, str(b.get("user", "")),
                                   str(b.get("password", "")), list(b.get("shares", []))),
        }
        if path in jobs:
            name, fn, *args = jobs[path]()
            if path in ("/api/deploy", "/api/stop") and args[0] not in STACKS:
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
    srv = ThreadingHTTPServer(("0.0.0.0", PORT), Handler)
    print(f"meimeios-setup on :{PORT} (edition={edition()}, etc={ETC}, stacks={STACKS_DIR})", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
