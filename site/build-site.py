#!/usr/bin/env python3
"""Build the HomeTempleOS website (GitHub Pages) into <out>:

    /                 index, server, nas, desktop, apps, guias, descargas (Spanish;
                      site/web/pages/*.html inside the shared layout below)
    /en/              the same pages in English (site/web/pages/en/, strings and
                      data in site/i18n.py)
    /wiki/            the wiki: MkDocs Material (site/mkdocs.yml) when mkdocs is
                      installed, else the stdlib renderer wiki/build-wiki.py
    /en/wiki/         the English wiki (wiki-en/*.md over wiki/'s images, site/mkdocs-en.yml)
    /jellyfin/        the Jellyfin guide (apps/jellyfindocs) + HomeTempleOS adaptation
    /booklet/         the user booklet (docs/booklet), when its PDF has been built

    site/build-site.py <out dir>

Downloads and the release tracker come from the GitHub API: fetched here at build
time (GH_TOKEN / GITHUB_TOKEN used when set) and refreshed live in the browser by
site.js. Without network the pages still build, with links to the releases page.
Fonts are subset to WOFF2 when fontTools is installed, else copied as TTF.
"""
import datetime
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import i18n  # noqa: E402
from i18n import T  # noqa: E402

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(REPO, "site", "web")
GH_REPO = os.environ.get("GITHUB_REPOSITORY", "SrJea/HomeTempleOS")
GH = f"https://github.com/{GH_REPO}"
WIKI = "wiki/"
E = html.escape


def versions():
    v = {}
    for line in open(os.path.join(REPO, "settings", "versions.env"), encoding="utf-8"):
        m = re.match(r'^(HOMETEMPLEOS_[A-Z_]+)="(.*)"', line.strip())
        if m:
            val = m.group(2)
            d = re.match(r"\$\{[A-Z_]+:-([^}]*)\}", val)   # ${VAR:-default}
            v[m.group(1)] = d.group(1) if d else val
    return v


# --------------------------------------------------------------------------- data

EDITIONS = {
    "server": dict(name="Server", tag="Todo en uno", page="server.html",
                   blurb="Entretenimiento, fotos, nube, domótica e IA en un solo equipo."),
    "nas": dict(name="NAS", tag="Guardar y compartir", page="nas.html",
                blurb="Fotos del móvil, carpetas compartidas, sincronización y copias."),
    "desktop": dict(name="Desktop", tag="Gratis", page="desktop.html",
                    blurb="Escritorio de estilo macOS para digitalizar y conservar."),
}
SN = ("server", "nas")

# the app catalogue (ports and editions as in setup-app/hometempleos-setup.py)
CATEGORIES = [
    ("media", "Series, películas y música",
     "Tu propio servicio de streaming y todo lo que lo alimenta: peticiones, descargas, subtítulos y orden."),
    ("tv", "Televisión", "Canales en directo con guía de programación, dentro de Jellyfin."),
    ("files", "Fotos, archivos y copias", "Lo que necesitas para guardar y compartir los archivos de casa."),
    ("home", "Hogar", "Tu nube, la domótica y un asistente de IA que no sale de casa. Vienen apagados; se activan con un interruptor."),
    ("manage", "Gestión", "Incluido en todos los servidores."),
]
APPS = [
    dict(id="jellyfin", name="Jellyfin", c="#4e6a3b", cat="media", eds=("server",), port=8096,
         short="Tu propio Netflix en la tele, el móvil y el navegador.",
         desc="Servidor multimedia libre. Organiza tus películas, series y música con portadas, sinopsis y subtítulos, "
              "y las reproduce en cualquier pantalla de casa.",
         feats=["Apps para televisores, móviles, ordenadores y navegador", "Usuarios con perfil propio y control parental",
                "Guía de Jellyfin en español incluida"],
         web="https://jellyfin.org", guide="Servidor-media"),
    dict(id="jellyseerr", name="Jellyseerr", c="#4e6a3b", cat="media", eds=("server",), port=5055,
         short="Pide una película o serie y llega sola.",
         desc="Un escaparate para pedir contenido: buscas el título, lo pides y Sonarr o Radarr se encargan de traerlo a Jellyfin.",
         feats=["Búsqueda con portadas y tendencias", "Peticiones por usuario, con aprobación si quieres",
                "Conectado con Jellyfin, Sonarr y Radarr"],
         web="https://github.com/fallenbagel/jellyseerr", guide="Servidor-media"),
    dict(id="sonarr", name="Sonarr", c="#4e6a3b", cat="media", eds=("server",), port=8989,
         short="Series: busca, descarga y organiza episodios.",
         desc="Sigue tus series: cuando sale un episodio nuevo lo busca, lo descarga y lo guarda con el nombre y la temporada correctos.",
         feats=["Calendario de estrenos", "Calidad e idioma preferidos", "Renombrado y orden automáticos"],
         web="https://sonarr.tv", guide="Servidor-media"),
    dict(id="radarr", name="Radarr", c="#4e6a3b", cat="media", eds=("server",), port=7878,
         short="Películas: lo mismo que Sonarr, para cine.",
         desc="Lleva tu lista de películas: las busca, las descarga cuando están disponibles y las ordena en tu biblioteca.",
         feats=["Lista de deseos y búsqueda automática", "Mejora la calidad cuando aparece una versión mejor",
                "Carpetas y nombres ordenados"],
         web="https://radarr.video", guide="Servidor-media"),
    dict(id="lidarr", name="Lidarr", c="#6b5b3b", cat="media", eds=("server",), port=8686,
         short="Música: discografías completas y bien etiquetadas.",
         desc="Hace con la música lo que Sonarr con las series: sigue a tus artistas y completa sus discos, con etiquetas y portadas.",
         feats=["Sigue artistas y discos nuevos", "Etiquetas basadas en MusicBrainz", "Biblioteca lista para Jellyfin"],
         web="https://lidarr.audio", guide="Servidor-media"),
    dict(id="bazarr", name="Bazarr", c="#4e6a3b", cat="media", eds=("server",), port=6767,
         short="Subtítulos automáticos para series y películas.",
         desc="Busca y descarga subtítulos en los idiomas que elijas para todo lo que traen Sonarr y Radarr.",
         feats=["Subtítulos en español y otros idiomas", "Sincronizado con Sonarr y Radarr", "Mejora los subtítulos con el tiempo"],
         web="https://www.bazarr.media", guide="Servidor-media"),
    dict(id="prowlarr", name="Prowlarr", c="#4e6a3b", cat="media", eds=("server",), port=9696,
         short="Los buscadores, configurados en un solo sitio.",
         desc="Gestiona los indexadores (los sitios donde se busca el contenido) y los comparte con Sonarr, Radarr y Lidarr.",
         feats=["Un solo lugar para añadir buscadores", "Sincronización automática con las demás apps", "Estadísticas y pruebas"],
         web="https://prowlarr.com", guide="Servidor-media"),
    dict(id="qbittorrent", name="qBittorrent", c="#4e6a3b", cat="media", eds=("server",), port=8080,
         short="El cliente de descargas que usan las demás apps.",
         desc="Cliente de descargas con interfaz web. Sonarr, Radarr y Lidarr le envían lo que hay que descargar.",
         feats=["Interfaz web completa", "Categorías por app", "Límites de velocidad y horarios"],
         web="https://www.qbittorrent.org", guide="Servidor-media"),
    dict(id="flaresolverr", name="FlareSolverr", c="#4e6a3b", cat="media", eds=("server",), port=8191,
         short="Ayudante para buscadores protegidos.",
         desc="Trabaja en segundo plano para que Prowlarr pueda consultar buscadores protegidos por Cloudflare. No hace falta abrirlo.",
         feats=["Funciona solo", "Registrado por Auto-conectar"],
         web="https://github.com/FlareSolverr/FlareSolverr", guide="Servidor-media"),
    dict(id="tracker-studio", name="Tracker Studio", c="#6b5b3b", cat="media", eds=("server",), port=4747,
         short="Catálogo de música no publicada.",
         desc="Catálogo local de música no publicada oficialmente: fichas, audios, letras transcritas con Whisper y una biblioteca lista para Jellyfin.",
         feats=["Fichas con portada y datos", "Letras automáticas con Whisper", "Exporta a una biblioteca de Jellyfin"],
         web=None, guide="Tracker-Studio"),
    dict(id="dispatcharr", name="Dispatcharr", c="#3b5b6b", cat="tv", eds=("server",), port=9191,
         short="Canales de televisión en Jellyfin, con guía.",
         desc="Gestiona listas de canales (M3U) y guías de programación (EPG) y las entrega a Jellyfin como televisión en directo.",
         feats=["Listas de canales de emisión libre preparadas", "Guía de programación", "Un sintonizador para Jellyfin"],
         web="https://github.com/Dispatcharr/Dispatcharr", guide="IPTV"),
    dict(id="meowtv", name="meowtv", c="#3b5b6b", cat="tv", eds=("server",), port=8095,
         short="Cámaras de comederos para gatos, como canales.",
         desc="Convierte las cámaras en directo de comederos para gatos de meow.camera en canales de televisión, a través de Dispatcharr.",
         feats=["Canales con nombre y guía", "Viene apagado: se activa si lo quieres"],
         web=None, guide="IPTV"),
    dict(id="immich", name="Immich", c="#6b3b52", cat="files", eds=SN, port=2283,
         short="Fotos y vídeos del móvil, con copia automática.",
         desc="La alternativa privada a los álbumes en la nube: la app del móvil copia tus fotos y vídeos al servidor y los organiza.",
         feats=["Copia automática desde Android e iPhone", "Búsqueda y reconocimiento de caras", "Álbumes compartidos"],
         web="https://immich.app", guide="Servidor-nas"),
    dict(id="filebrowser", name="File Browser", c="#5b6b3b", cat="files", eds=SN, port=8085,
         short="Tus archivos desde el navegador.",
         desc="Explorador web de los discos de datos: sube, descarga, mueve y comparte archivos con un enlace.",
         feats=["Subir y descargar desde cualquier navegador", "Enlaces para compartir", "Vista previa de imágenes y vídeo"],
         web="https://filebrowser.org", guide="Servidor-nas"),
    dict(id="syncthing", name="Syncthing", c="#5b6b3b", cat="files", eds=SN, port=8384,
         short="Sincroniza carpetas entre tus equipos.",
         desc="Mantiene carpetas iguales en el servidor, el ordenador y el móvil, directamente entre ellos y sin pasar por la nube.",
         feats=["Sin servidores de terceros", "Cifrado de extremo a extremo", "Apps para Windows, macOS, Linux y Android"],
         web="https://syncthing.net", guide="Servidor-nas"),
    dict(id="samba", name="Carpetas compartidas", c="#5b6b3b", cat="files", eds=SN, port=None,
         short="Carpetas en red para Windows, macOS, Linux y teles.",
         desc="Comparte las carpetas del servidor en la red de casa con Samba: aparecen como una unidad más en tus equipos.",
         feats=["Usuario y contraseña propios", "Elige qué carpetas compartir", "Se configura en Conectar → Samba"],
         web="https://www.samba.org", guide="Servidor-nas"),
    dict(id="duplicati", name="Duplicati", c="#6b4a3b", cat="files", eds=SN, port=8200,
         short="Copias de seguridad cifradas.",
         desc="Copias de seguridad programadas y cifradas a un disco externo o a un servicio en la nube.",
         feats=["Cifrado antes de salir del servidor", "Copias programadas e incrementales", "Restauración desde el navegador"],
         web="https://duplicati.com", guide="Servidor-nas"),
    dict(id="scrutiny", name="Scrutiny", c="#6b4a3b", cat="files", eds=SN, port=8086,
         short="Salud de los discos, con avisos.",
         desc="Vigila el estado SMART de los discos y avisa antes de que uno falle, para que te dé tiempo a cambiarlo.",
         feats=["Panel con el estado de cada disco", "Historial de temperatura y errores", "Avisos tempranos"],
         web="https://github.com/AnalogJ/scrutiny", guide="Servidor-nas"),
    dict(id="nextcloud", name="Nextcloud", c="#3b4f6b", cat="home", eds=SN, port=8090,
         short="Tu nube: archivos, calendario y contactos.",
         desc="Tu propia nube en casa: archivos, calendario y contactos sincronizados con el móvil y el ordenador.",
         feats=["Apps para móvil y escritorio", "Calendario y contactos estándar", "Compartir con enlaces"],
         web="https://nextcloud.com", guide="Hogar"),
    dict(id="homeassistant", name="Home Assistant", c="#c28a2f", cat="home", eds=("server",), port=8123,
         short="Domótica sin depender de la nube.",
         desc="Controla luces, enchufes, sensores y aparatos de muchas marcas desde un solo panel, con automatizaciones que funcionan en local.",
         feats=["Integraciones con muchas marcas", "Automatizaciones y escenas", "App para el móvil"],
         web="https://www.home-assistant.io", guide="Hogar"),
    dict(id="open-webui", name="IA local", c="#3b6b5e", cat="home", eds=("server",), port=3000, letter="IA",
         short="Un chat de IA que funciona en tu servidor.",
         desc="Ollama ejecuta los modelos de lenguaje en tu servidor y Open WebUI es la página de chat. Lo que escribes no sale de casa.",
         feats=["Modelos abiertos que eliges y descargas", "Conversaciones guardadas en tu servidor", "Recomendado: 16 GB de memoria"],
         web="https://openwebui.com", guide="Hogar"),
    dict(id="setup", name="Página de configuración", c="#22311a", cat="manage", eds=SN, port=8731, letter="H",
         short="Todo el servidor desde el navegador.",
         desc="El centro de mando de HomeTempleOS: activa y actualiza apps, conecta servicios y ajusta el sistema. Incluye el asistente y la wiki.",
         feats=["Interruptor y botón Abrir para cada app", "Auto-conectar, Samba e IPTV", "Wiki y guía de Jellyfin sin internet"],
         web=None, guide="Servidor-configuracion"),
    dict(id="telegram", name="Bot de Telegram", c="#3b5b6b", cat="manage", eds=SN, port=None, letter="T",
         short="El servidor, desde el móvil.",
         desc="Un bot privado para consultar el estado, reiniciar apps o pedir películas, y recibir avisos de descargas y despliegues.",
         feats=["Solo responde a los chats que vincules", "Avisos de Sonarr, Radarr y Lidarr", "Búsqueda y peticiones con Jellyseerr"],
         web=None, guide="Telegram"),
]

GUIDES = [
    ("Empezar", [
        ("Primeros-pasos", "Primeros pasos", "Acabas de recibir tu equipo: qué hay en la caja, dónde colocarlo y qué hacer primero.", "Guía"),
        ("Asistente", "El asistente de configuración", "Cada pantalla del asistente que aparece la primera vez, explicada.", "Guía"),
        ("Ediciones", "Qué edición elegir", "Diferencias entre Server, NAS y Desktop, y cuál encaja contigo.", "Referencia"),
        ("Instalacion", "Instalación", "Descargar, grabar el USB e instalar cualquier edición en tu propio equipo.", "Guía"),
    ]),
    ("Usar tu servidor", [
        ("Servidor-configuracion", "La página de configuración", "Apps, Conectar y Ajustes: todo lo que se puede hacer desde :8731.", "Guía"),
        ("Servidor-media", "Series, películas y música", "Jellyfin y las descargas automáticas, de principio a fin.", "Guía"),
        ("Servidor-nas", "Fotos, archivos y copias", "Immich, carpetas compartidas, sincronización y copias de seguridad.", "Guía"),
        ("Hogar", "Nube, domótica e IA local", "Nextcloud, Home Assistant y el chat de IA privado.", "Guía"),
        ("IPTV", "Televisión", "Listas de canales y guía de programación en Jellyfin.", "Guía"),
        ("Jellyfin-en-otro-equipo", "Jellyfin en otro equipo", "Usar el servidor como ayudante de un Jellyfin que ya tienes.", "Guía"),
        ("Telegram", "Bot de Telegram", "Controla el servidor y recibe avisos desde el móvil.", "Guía"),
        ("Tracker-Studio", "Tracker Studio", "El catálogo de música no publicada.", "Guía"),
    ]),
    ("Escritorio", [
        ("Escritorio", "El escritorio", "Barra de menús, dock, ventanas, atajos y la bienvenida.", "Guía"),
        ("Escritorio-archivist", "Escritorio: medios", "Herramientas para CD, DVD, cintas, música, libros y webs.", "Referencia"),
        ("Escritorio-device", "Escritorio: móviles y software", "iPhone, Android, máquinas virtuales y software antiguo.", "Referencia"),
        ("Flujos-de-preservacion", "Flujos de preservación", "Recetas probadas para digitalizar cada tipo de soporte.", "Guía"),
        ("Marcadores", "Marcadores", "La barra de marcadores organizada de Firefox.", "Referencia"),
    ]),
    ("Mantenimiento y ayuda", [
        ("Seguridad-y-mantenimiento", "Seguridad y mantenimiento", "Contraseñas, actualizaciones, copias y acceso desde fuera.", "Guía"),
        ("Problemas-frecuentes", "Problemas frecuentes", "Las dudas más habituales, resueltas.", "Ayuda"),
        ("Garantia-y-soporte", "Garantía y soporte", "Garantía, devoluciones, borrado de discos y cómo pedir ayuda.", "Ayuda"),
        ("Versiones", "Versiones", "Cómo saber qué versión tienes y cómo se numeran.", "Referencia"),
        ("Glosario", "Glosario", "Los términos de la wiki, sin tecnicismos.", "Referencia"),
        ("Legal", "Aviso legal", "Licencias y uso responsable de las herramientas.", "Referencia"),
    ]),
]

# highlights shown in the release tracker, in plain Spanish (technical notes stay on GitHub)
HIGHLIGHTS = {   # keyed by git tag
    "v1.0.0": [
        "Nuevo nombre e imagen: HomeTempleOS.",
        "Tres ediciones: Server, NAS y Desktop, esta última gratuita.",
        "Asistente de primera configuración en los servidores: eliges qué quieres y se instala solo.",
        "Instalación automática de los servidores e instalador guiado en el escritorio.",
        "Nuevas apps del hogar: Nextcloud, Home Assistant e IA local.",
        "Escritorio de estilo macOS, con barra de menús arriba y dock abajo.",
        "Modo ligero para equipos con 4 GB de memoria y botón Actualizar en cada grupo de apps.",
        "Wiki ampliada y guía de uso en PDF.",
    ],
}

MONTHS = None  # month names live in i18n.T (per language)


def fdate(iso, lang="es"):
    d = datetime.datetime.fromisoformat(iso.replace("Z", "+00:00"))
    t = T[lang]
    return t["date"].format(d=d.day, m=t["month"][d.month - 1], y=d.year)


def fgb(n, lang="es"):
    return f"{n / 1e9:.1f}".replace(".", T[lang]["gb_dec"]) + " GB"


def fmb(n, lang="es"):
    return str(round(n / 1e6, 1)).replace(".", T[lang]["gb_dec"]) + " MB"


# ----------------------------------------------------- data in the requested language

def editions(lang):
    if lang == "es":
        return EDITIONS
    return {k: {**EDITIONS[k], **i18n.EDITIONS_EN[k]} for k in EDITIONS}


def categories(lang):
    if lang == "es":
        return CATEGORIES
    return [(cid, *i18n.CATEGORIES_EN[cid]) for cid, _, _ in CATEGORIES]


def apps(lang):
    if lang == "es":
        return APPS
    return [{**a, **i18n.APPS_EN[a["id"]]} for a in APPS]


def highlights(lang):
    return HIGHLIGHTS if lang == "es" else i18n.HIGHLIGHTS_EN


def guides(lang):
    if lang == "es":
        return GUIDES
    return [(group, [(p, *vals) for p, vals in pages.items()]) for group, pages in i18n.GUIDES_EN]


def base(lang):
    """Prefix to reach the site root (shared assets, wiki-less resources) from a page."""
    return "../" if lang == "en" else ""


# --------------------------------------------------------------------------- releases

def rel_version(r):
    """The version people see: from the release title ("HomeTempleOS 1.0.0"), else the tag."""
    m = re.search(r"(\d+\.\d+\.\d+)", r.get("name") or "")
    return m.group(1) if m else r["tag_name"].lstrip("v")


def asset_version(r, ed):
    for a in r["assets"]:
        m = re.match(rf"^hometempleos-{ed}-(\d+\.\d+\.\d+)-", a["name"])
        if m:
            return m.group(1)
    return None


def fetch_releases():
    token = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN")
    req = urllib.request.Request(f"https://api.github.com/repos/{GH_REPO}/releases?per_page=30",
                                 headers={"Accept": "application/vnd.github+json", "User-Agent": "hometempleos-site"})
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            rels = json.load(r)
    except Exception as e:   # offline build: pages link to the releases page instead
        print(f"releases: not fetched ({e})", file=sys.stderr)
        return []
    keep = ("tag_name", "name", "published_at", "html_url", "draft", "prerelease")
    out = []
    for r in rels:
        if r.get("draft"):
            continue
        out.append({**{k: r.get(k) for k in keep},
                    "assets": [{"name": a["name"], "size": a["size"], "url": a["browser_download_url"]} for a in r.get("assets", [])]})
    return out


def edition_files(rel, ed):
    """(parts, sha256 asset or None, total bytes) for one edition of a release."""
    pat = re.compile(rf"^hometempleos-{ed}-.*\.iso(\.part\d+)?$")
    parts = sorted((a for a in rel["assets"] if pat.match(a["name"])), key=lambda a: a["name"])
    sha = next((a for a in rel["assets"] if a["name"].startswith(f"hometempleos-{ed}-") and a["name"].endswith(".sha256")), None)
    return parts, sha, sum(a["size"] for a in parts)


def render_downloads(rels, v, lang):
    t = T[lang]
    latest = rels[0] if rels else None
    cards = []
    for ed, meta in editions(lang).items():
        ver = v.get(f"HOMETEMPLEOS_VERSION_{ed.upper()}", "")
        files = ""
        if latest:
            parts, sha, total = edition_files(latest, ed)
            if parts:
                n = len(parts)
                ver_line = (f"{t['version']} {E(asset_version(latest, ed) or rel_version(latest))} · {fgb(total, lang)}"
                            + (" " + t["inparts"].format(n=n) if n > 1 else ""))
                items = "".join(f'<li><a href="{E(a["url"])}">{E(a["name"])}</a><span>{fgb(a["size"], lang)}</span></li>' for a in parts)
                if sha:
                    items += f'<li><a href="{E(sha["url"])}">{t["sha"]}</a><span>{t["check"]}</span></li>'
                files = f'<ul class="dl-files">{items}</ul>'
        if not files:
            ver_line = f"{t['version']} {E(ver)}"
            files = f'<ul class="dl-files"><li><a href="{GH}/releases/latest">{t["gh_files"]}</a><span>{t["iso_sha"]}</span></li></ul>'
        feat = " featured" if ed == "server" else ""
        cards.append(f'''<article class="dl-card{feat}" id="{ed}" data-ed="{ed}">
        <p class="kicker">{E(meta["tag"])}</p><h3>{E(meta["name"])}</h3>
        <p class="ver" data-dl-ver>{ver_line}</p><p class="muted">{E(meta["blurb"])}</p>
        <div data-dl-files>{files}</div>
        <a class="btn btn-secondary" href="{meta["page"]}">{t["explore"].format(name=E(meta["name"]))}</a></article>''')
    return "\n".join(cards)


def render_tracker(rels, v, lang):
    t = T[lang]
    hls = highlights(lang)
    if not rels:
        ver = v["HOMETEMPLEOS_PLATFORM_VERSION"]
        hl = "".join(f"<li>{E(h)}</li>" for h in hls.get("v" + ver, []))
        return (f'<li class="rel latest"><div class="rel-head"><h3>HomeTempleOS {E(ver)}</h3><span class="pill">{t["latest"]}</span></div>'
                f'<div class="rel-body">{"<h4>" + t["news"] + "</h4><ul>" + hl + "</ul>" if hl else ""}'
                f'<a href="{GH}/releases">{t["see_releases"]}</a></div></li>')
    out = []
    for i, r in enumerate(rels):
        hl = hls.get(r["tag_name"]) or hls.get("v" + rel_version(r))
        notes = (f"<h4>{t['news']}</h4><ul>" + "".join(f"<li>{E(h)}</li>" for h in hl) + "</ul>") if hl else ""
        assets = []
        for ed, meta in editions(lang).items():
            parts, _, total = edition_files(r, ed)
            if parts:
                assets.append(f'<div><b>{E(meta["name"])}</b><span>{fgb(total, lang)}'
                              + (f" · {len(parts)} {t['part_word']}" if len(parts) > 1 else "") + "</span></div>")
        pdf = next((a for a in r["assets"] if a["name"].endswith(".pdf")), None)
        if pdf:
            size = fgb(pdf["size"], lang) if pdf["size"] > 5e8 else fmb(pdf["size"], lang)
            assets.append(f'<div><b><a href="{E(pdf["url"])}">{t["guide_pdf"]}</a></b><span>PDF · {size}</span></div>')
        badge = f'<span class="pill">{t["latest"]}</span>' if i == 0 else (f'<span class="pill grey">{t["prerelease"]}</span>' if r.get("prerelease") else "")
        out.append(f'''<li class="rel{' latest' if i == 0 else ''}"><div class="rel-head"><h3>{E(r.get("name") or r["tag_name"])}</h3>{badge}
          <time datetime="{E(r["published_at"] or "")}">{fdate(r["published_at"], lang) if r.get("published_at") else ""}</time></div>
          <div class="rel-body">{notes}<div class="rel-assets">{"".join(assets)}</div>
          <a href="{E(r["html_url"])}">{t["tech_notes"]}</a></div></li>''')
    return "\n".join(out)


# --------------------------------------------------------------------------- catalogue / guides

def letter(a):
    return a.get("letter") or a["name"][0]


def app_chips(a, lang):
    eds = "".join(f'<span class="chip ed">{editions(lang)[e]["name"]}</span>' for e in a["eds"])
    port = f'<span class="chip">{T[lang]["port"]} {a["port"]}</span>' if a["port"] else ""
    return eds + port


def render_catalog(lang):
    t = T[lang]
    all_apps = apps(lang)
    idx = "".join(f'<a href="#{a["id"]}">{E(a["name"])}</a>' for a in all_apps)
    out = [f'<nav class="app-index" aria-label="{t["apps_aria"]}">{idx}</nav>']
    for cid, title, sub in categories(lang):
        cards = []
        for a in (x for x in all_apps if x["cat"] == cid):
            links = [f'<a href="{WIKI}{a["guide"]}.html">{t["guide_link"]}</a>']
            if a["web"]:
                links.append(f'<a href="{E(a["web"])}" rel="noopener">{t["official"]}</a>')
            feats = "".join(f"<li>{E(f)}</li>" for f in a["feats"])
            cards.append(f'''<article class="app" id="{a["id"]}"><span class="ic" style="--c:{a["c"]}">{E(letter(a))}</span>
              <div><h3>{E(a["name"])}</h3><div class="meta">{app_chips(a, lang)}</div>
              <p>{E(a["desc"])}</p><ul>{feats}</ul><div class="links">{"".join(links)}</div></div></article>''')
        out.append(f'<div class="cat"><h2>{E(title)}</h2><p>{E(sub)}</p><div class="apps-list two">{"".join(cards)}</div></div>')
    return "\n".join(out)


def render_edition_apps(ed, lang):
    items = [a for a in apps(lang) if ed in a["eds"]]
    return '<div class="apps-list two">' + "".join(
        f'<a class="mini" href="apps.html#{a["id"]}"><span class="ic" style="--c:{a["c"]}">{E(letter(a))}</span>'
        f'<div><b>{E(a["name"])}</b><span>{E(a["short"])}</span></div></a>' for a in items) + "</div>"


def render_guides(has_booklet, lang):
    t = T[lang]
    b = base(lang)
    wiki_dir = "wiki-en" if lang == "en" else "wiki"
    feat = []
    if has_booklet:
        feat.append(f'<a class="guide feature-guide" href="{b}booklet/HomeTempleOS-guia.pdf"><span class="type">{t["pdf_type"]}</span>'
                    f'<h3>{t["pdf_title"]}</h3><p>{t["pdf_text"]}</p><span class="go">{t["download"]}</span></a>')
    feat.append(f'<a class="guide feature-guide" href="{b}jellyfin/"><span class="type">{t["jf_type"]}</span><h3>{t["jf_title"]}</h3>'
                f'<p>{t["jf_text"]}</p><span class="go">{t["open"]}</span></a>')
    feat.append(f'<a class="guide feature-guide" href="{WIKI}"><span class="type">{t["wiki_type"]}</span><h3>{t["wiki_title"]}</h3>'
                f'<p>{t["wiki_text"]}</p><span class="go">{t["open"]}</span></a>')
    out = [f'<div class="guide-group"><h2>{t["featured"]}</h2><div class="grid3">{"".join(feat)}</div></div>']
    for group, pgs in guides(lang):
        cards = "".join(f'<a class="guide" href="{WIKI}{p}.html"><span class="type">{E(ty)}</span><h3>{E(n)}</h3><p>{E(d)}</p>'
                        f'<span class="go">{t["read"]}</span></a>'
                        for p, n, d, ty in pgs if os.path.isfile(os.path.join(REPO, wiki_dir, p + ".md")))
        out.append(f'<div class="guide-group"><h2>{E(group)}</h2><div class="grid3">{cards}</div></div>')
    return "\n".join(out)


# --------------------------------------------------------------------------- layout

PAGES = [  # file, <title>, description, nav key
    ("index.html", "HomeTempleOS · Tus series, tus datos, tu servidor",
     "HomeTempleOS convierte un ordenador reacondicionado en el servidor de tu casa: series y películas, fotos, nube, domótica e IA privada.", ""),
    ("server.html", "HomeTempleOS Server", "La edición completa: streaming, fotos, nube, domótica e IA local en un solo equipo.", "server"),
    ("nas.html", "HomeTempleOS NAS", "Fotos del móvil, carpetas compartidas, sincronización y copias de seguridad.", "nas"),
    ("desktop.html", "HomeTempleOS Desktop", "Escritorio gratuito de estilo macOS para digitalizar y conservar discos, cintas, música y software.", "desktop"),
    ("apps.html", "Apps · HomeTempleOS", "Qué hace cada app de HomeTempleOS, en qué edición está y cómo se abre.", "apps"),
    ("guias.html", "Guías · HomeTempleOS", "Guías para instalar, usar y mantener HomeTempleOS.", "guias"),
    ("descargas.html", "Descargas · HomeTempleOS", "Descarga HomeTempleOS Server, NAS y Desktop y sigue cada versión publicada.", "descargas"),
]


def layout(body, title, desc, key, has_booklet, lang, fname):
    t = T[lang]
    b = base(lang)
    cur = ' aria-current="page"'
    nav = "".join(f'<a href="{href}"{cur if k == key else ""}>{label}</a>' for k, href, label in t["nav"])
    dl_cur = cur if key == "descargas" else ""
    booklet_li = f'<li><a href="{b}booklet/HomeTempleOS-guia.pdf">{t["f_booklet"]}</a></li>' if has_booklet else ""
    year = datetime.date.today().year
    # the same page in the other language
    if lang == "es":
        other = "en/" if fname == "index.html" else f"en/{fname}"
        alts = f'<link rel="alternate" hreflang="en" href="{other}"><link rel="alternate" hreflang="es" href="{fname}">'
    else:
        other = "../" if fname == "index.html" else f"../{fname}"
        alts = f'<link rel="alternate" hreflang="es" href="{other}"><link rel="alternate" hreflang="en" href="{fname}">'
    return f"""<!doctype html>
<html lang="{t["html"]}" data-root="{b}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#22311a">
<meta property="og:type" content="website">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{b}img/og.jpg">
{alts}
<link rel="icon" href="{b}logo.png">
<link rel="stylesheet" href="{b}fonts/fonts.css">
<link rel="stylesheet" href="{b}style.css">
<script src="{b}site.js" defer></script>
</head>
<body>
<a class="sr" href="#main">{t["skip"]}</a>
<nav class="top" aria-label="{t["main_nav"]}">
  <div class="wrap nav">
    <a class="brand" href="index.html"><img src="{b}logo.png" alt="" width="30" height="30">HomeTempleOS</a>
    <button class="burger" type="button" aria-label="{t["menu"]}" aria-expanded="false" aria-controls="menu">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z"/></svg>
    </button>
    <div class="menu" id="menu">{nav}<a class="lang" href="{other}" hreflang="{t["other"]}" lang="{t["other"]}" title="{t["other_title"]}">{t["other_label"]}</a><a class="cta-nav" href="descargas.html"{dl_cur}>{t["nav_downloads"]}</a></div>
  </div>
</nav>
<main id="main">
{body}
</main>
<footer>
  <div class="wrap">
    <div class="foot">
      <div class="about"><img class="wm" src="{b}wordmark.png" alt="HomeTempleOS" height="20">
        <p>{t["f_about"]}</p></div>
      <div><h4>{t["f_editions"]}</h4><ul><li><a href="server.html">Server</a></li><li><a href="nas.html">NAS</a></li>
        <li><a href="desktop.html">Desktop</a></li><li><a href="apps.html">Apps</a></li></ul></div>
      <div><h4>{t["f_resources"]}</h4><ul><li><a href="guias.html">{t["f_guides"]}</a></li><li><a href="{WIKI}">{t["f_wiki"]}</a></li>{booklet_li}
        <li><a href="{b}jellyfin/">{t["f_jellyfin"]}</a></li></ul></div>
      <div><h4>{t["f_project"]}</h4><ul><li><a href="descargas.html">{t["f_downloads"]}</a></li><li><a href="descargas.html#versiones">{t["f_versions"]}</a></li>
        <li><a href="{GH}">{t["f_code"]}</a></li><li><a href="{WIKI}Garantia-y-soporte.html">{t["f_warranty"]}</a></li></ul></div>
    </div>
    <div class="legal"><span>{t["copyright"].format(year=year)}</span>
      <a href="{WIKI}Legal.html">{t["f_legal"]}</a></div>
  </div>
</footer>
</body>
</html>
"""


# --------------------------------------------------------------------------- assets

def fonts(out):
    dst = os.path.join(out, "fonts")
    os.makedirs(dst, exist_ok=True)
    src = os.path.join(REPO, "branding", "fonts")
    faces = []
    for fam, f in (("Inter", "Inter-VF.ttf"), ("Montserrat", "Montserrat-VF.ttf")):
        name, fmt = f, "truetype"
        try:   # Latin subset as WOFF2 (~10x smaller)
            from fontTools import subset
            name = f.replace(".ttf", ".woff2")
            opts = subset.Options()
            opts.flavor = "woff2"
            opts.layout_features = ["*"]
            font = subset.load_font(os.path.join(src, f), opts)
            sub = subset.Subsetter(opts)
            sub.populate(unicodes=list(range(0x20, 0x7F)) + list(range(0xA0, 0x180)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D,
                                                                                         0x2022, 0x2026, 0x2192, 0x2197, 0x20AC])
            sub.subset(font)
            subset.save_font(font, os.path.join(dst, name), opts)
            fmt = "woff2"
        except Exception:
            name, fmt = f, "truetype"
            shutil.copyfile(os.path.join(src, f), os.path.join(dst, f))
        faces.append(f'@font-face{{font-family:"{fam}";src:url("{name}") format("{fmt}");font-weight:100 900;font-style:normal;font-display:swap}}')
    for lic in ("OFL-Inter.txt", "OFL-Montserrat.txt"):
        shutil.copyfile(os.path.join(src, lic), os.path.join(dst, lic))
    open(os.path.join(dst, "fonts.css"), "w", encoding="utf-8").write("\n".join(faces) + "\n")


def brand(out):
    src = os.path.join(REPO, "branding", "src")
    os.makedirs(os.path.join(out, "img"), exist_ok=True)
    for name in ("wordmark.png", "wordmark-light.png"):
        shutil.copyfile(os.path.join(src, name), os.path.join(out, name))
    dst = os.path.join(out, "logo.png")
    if shutil.which("convert"):
        subprocess.run(["convert", os.path.join(src, "icon-1024.png"), "-resize", "256x256", "-strip", dst], check=False)
        # social preview: icon + wordmark on the brand green
        subprocess.run(["convert", "-size", "1200x630", "radial-gradient:#5e7d49-#22311a",
                        "(", os.path.join(src, "icon-1024.png"), "-resize", "220x220", ")", "-gravity", "center", "-geometry", "+0-80", "-composite",
                        "(", os.path.join(src, "wordmark-light.png"), "-resize", "620x", ")", "-gravity", "center", "-geometry", "+0+130", "-composite",
                        "-quality", "86", os.path.join(out, "img", "og.jpg")], check=False)
    if not os.path.isfile(dst):
        shutil.copyfile(os.path.join(src, "icon-1024.png"), dst)
    return dst


def images(out):
    dst = os.path.join(out, "img")
    os.makedirs(dst, exist_ok=True)
    for f in os.listdir(os.path.join(WEB, "img")):
        shutil.copyfile(os.path.join(WEB, "img", f), os.path.join(dst, f))
    for f in ("asistente-1-bienvenida.png", "asistente-3-que-quieres.png", "asistente-5-listo.png", "instalador-diapositiva.png"):
        shutil.copyfile(os.path.join(REPO, "wiki", "img", f), os.path.join(dst, f))


def mkdocs_build(config, dst):
    env = dict(os.environ, NO_MKDOCS_2_WARNING="1")
    return subprocess.run(["mkdocs", "build", "-q", "-f", config, "-d", dst], env=env).returncode == 0


def wiki(v, out, logo):
    """/wiki/ (Spanish) and /en/wiki/ (English). Offline fallback: Spanish only."""
    dst = os.path.join(out, "wiki")
    if shutil.which("mkdocs"):
        ok = mkdocs_build(os.path.join(REPO, "site", "mkdocs.yml"), dst)
        en_src = os.path.join(REPO, "wiki-en")
        if ok and os.path.isdir(en_src):
            tmp = tempfile.mkdtemp(prefix="wiki-en-")
            try:
                docs = os.path.join(tmp, "docs")   # wiki/ assets (images, css, js) under the English pages
                shutil.copytree(os.path.join(REPO, "wiki"), docs,
                                ignore=shutil.ignore_patterns("*.md", "__pycache__", "build-wiki.py"))
                # English pages, plus any English version of an image (wiki-en/img/...)
                shutil.copytree(en_src, docs, dirs_exist_ok=True, ignore=shutil.ignore_patterns("__pycache__"))
                cfg = open(os.path.join(REPO, "site", "mkdocs-en.yml"), encoding="utf-8").read().replace("__DOCS_DIR__", docs)
                cfg_path = os.path.join(tmp, "mkdocs-en.yml")
                open(cfg_path, "w", encoding="utf-8").write(cfg)
                os.makedirs(os.path.join(out, "en"), exist_ok=True)
                if not mkdocs_build(cfg_path, os.path.join(out, "en", "wiki")):
                    sys.exit("mkdocs (English wiki) failed")
            finally:
                shutil.rmtree(tmp, ignore_errors=True)
        if ok:
            return
        print("mkdocs failed, falling back to wiki/build-wiki.py", file=sys.stderr)
    else:
        print("mkdocs not installed: the English wiki is not built", file=sys.stderr)
    subprocess.run([sys.executable, os.path.join(REPO, "wiki", "build-wiki.py"), dst,
                    "--version", v["HOMETEMPLEOS_PLATFORM_VERSION"], "--edition", "web",
                    "--logo", logo], check=True)


def jellyfin(out):
    src = os.path.join(REPO, "apps", "jellyfindocs")
    if not os.path.isfile(os.path.join(src, "index.html")):
        return
    dst = os.path.join(out, "jellyfin")
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns("UPSTREAM", "README.md", ".gitignore", ".git"))
    ht = os.path.join(dst, "hometempleos")
    os.makedirs(ht, exist_ok=True)
    adapt = os.path.join(REPO, "apps", "jellyfindocs-hometempleos")
    for f in ("hometempleos.js", "theme.css"):
        shutil.copyfile(os.path.join(adapt, f), os.path.join(ht, f))
    shutil.copyfile(os.path.join(out, "logo.png"), os.path.join(ht, "logo.png"))
    for f in os.listdir(os.path.join(out, "fonts")):
        if f.endswith((".woff2", ".ttf")):
            shutil.copyfile(os.path.join(out, "fonts", f), os.path.join(ht, f))
    idx = os.path.join(dst, "index.html")
    s = open(idx, encoding="utf-8").read()
    s = s.replace("</body>", '<script src="hometempleos/hometempleos.js"></script>\n</body>', 1)
    s = s.replace("</head>", '<link rel="stylesheet" href="hometempleos/theme.css">\n</head>', 1)
    # follow the system dark mode until the reader picks a theme
    s = s.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n<script>try{if(!localStorage.getItem("wikiTheme")&&matchMedia("(prefers-color-scheme: dark)").matches)localStorage.setItem("wikiTheme","dark")}catch(e){}</script>', 1)
    open(idx, "w", encoding="utf-8").write(s)


def booklet(out):
    pdf = os.path.join(REPO, "docs", "booklet", "HomeTempleOS-guia.pdf")
    if not os.path.isfile(pdf):
        return False
    os.makedirs(os.path.join(out, "booklet"), exist_ok=True)
    shutil.copyfile(pdf, os.path.join(out, "booklet", "HomeTempleOS-guia.pdf"))
    return True


def pages(v, out, has_booklet, rels):
    if rels:   # the site shows what is published, even if a release was renamed by hand
        v = dict(v, HOMETEMPLEOS_PLATFORM_VERSION=rel_version(rels[0]))
        for ed in EDITIONS:
            v[f"HOMETEMPLEOS_VERSION_{ed.upper()}"] = asset_version(rels[0], ed) or v[f"HOMETEMPLEOS_VERSION_{ed.upper()}"]
    for lang in i18n.LANGS:
        outdir = out if lang == "es" else os.path.join(out, "en")
        srcdir = os.path.join(WEB, "pages") if lang == "es" else os.path.join(WEB, "pages", "en")
        os.makedirs(outdir, exist_ok=True)
        subs = {
            "{{GH}}": GH, "{{WIKI}}": WIKI,
            "{{VERSION}}": v["HOMETEMPLEOS_PLATFORM_VERSION"],
            "{{V_SERVER}}": v.get("HOMETEMPLEOS_VERSION_SERVER", ""),
            "{{V_NAS}}": v.get("HOMETEMPLEOS_VERSION_NAS", ""),
            "{{V_DESKTOP}}": v.get("HOMETEMPLEOS_VERSION_DESKTOP", ""),
            "{{APPS:server}}": render_edition_apps("server", lang),
            "{{APPS:nas}}": render_edition_apps("nas", lang),
            "{{APP_CATALOG}}": render_catalog(lang),
            "{{GUIDES}}": render_guides(has_booklet, lang),
            "{{DOWNLOADS}}": render_downloads(rels, v, lang),
            "{{TRACKER}}": render_tracker(rels, v, lang),
        }
        meta_pages = PAGES if lang == "es" else i18n.PAGES_EN
        for f, title, desc, key in meta_pages:
            body = open(os.path.join(srcdir, f), encoding="utf-8").read()
            if not has_booklet:
                body = re.sub(r"<!--booklet-->.*?<!--/booklet-->", "", body, flags=re.S)
            for k, val in subs.items():
                body = body.replace(k, val)
            if lang == "en":   # shared assets and the Spanish-only resources live one level up
                body = re.sub(r'(src|href)="(img/|booklet/|jellyfin/|logo\.png|wordmark)', r'\1="../\2', body)
            left = re.findall(r"\{\{[A-Z_:a-z]+\}\}", body)
            if left:
                sys.exit(f"{lang}/{f}: unknown placeholders {left}")
            open(os.path.join(outdir, f), "w", encoding="utf-8").write(layout(body, title, desc, key, has_booklet, lang, f))
    # release data for site.js (it refreshes it live from the GitHub API)
    meta = {"repo": GH_REPO, "gh": GH, "highlights": {"es": HIGHLIGHTS, "en": i18n.HIGHLIGHTS_EN},
            "editions": {k: {"name": m["name"]} for k, m in EDITIONS.items()},
            "releases": rels}
    open(os.path.join(out, "releases.json"), "w", encoding="utf-8").write(json.dumps(meta, ensure_ascii=False))


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    out = sys.argv[1]
    if os.path.exists(out):
        shutil.rmtree(out)
    os.makedirs(out)
    v = versions()
    images(out)
    logo = brand(out)
    fonts(out)
    for f in ("style.css", "site.js"):
        shutil.copyfile(os.path.join(WEB, f), os.path.join(out, f))
    wiki(v, out, logo)
    jellyfin(out)
    pages(v, out, booklet(out), fetch_releases())
    open(os.path.join(out, ".nojekyll"), "w").close()   # serve files as-is (no Jekyll)
    # unknown path -> the site's root (project pages live under /<repo>/)
    open(os.path.join(out, "404.html"), "w", encoding="utf-8").write(
        '<!doctype html><meta charset="utf-8"><title>HomeTempleOS</title>'
        '<script>location.replace(location.pathname.split("/").slice(0, 2).join("/") + "/")</script>'
        '<p><a href="/">HomeTempleOS</a></p>')
    print("site:", out)


if __name__ == "__main__":
    main()
