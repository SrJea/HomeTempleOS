#!/usr/bin/env python3
"""Build the HomeTempleOS website (GitHub Pages) into <out>:

    /              landing page: editions, versions, downloads, links
    /wiki/         the wiki (wiki/*.md via wiki/build-wiki.py)
    /jellyfin/     SrJea's Jellyfin guide (apps/jellyfindocs) + HomeTempleOS adaptation

    site/build-site.py <out dir>

Standard library only (ImageMagick `convert` is used to shrink the logo when present).
"""
import html
import os
import re
import shutil
import subprocess
import sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GH = "https://github.com/SrJea/HomeTempleOS"


def versions():
    v = {}
    for line in open(os.path.join(REPO, "settings", "versions.env"), encoding="utf-8"):
        m = re.match(r'^(HOMETEMPLEOS_[A-Z_]+)="(.*)"', line.strip())
        if m:
            val = m.group(2)
            d = re.match(r"\$\{[A-Z_]+:-([^}]*)\}", val)   # ${VAR:-default}
            v[m.group(1)] = d.group(1) if d else val
    return v


def logo(out):
    src = os.path.join(REPO, "branding", "src", "boot-logo.png")
    dst = os.path.join(out, "logo.png")
    if not os.path.isfile(src):
        return None
    if shutil.which("convert"):
        subprocess.run(["convert", src, "-resize", "256x256", "-strip", dst], check=False)
    if not os.path.isfile(dst):
        shutil.copyfile(src, dst)
    return dst


EDITIONS = [
    ("nas", "HOMETEMPLEOS_VERSION_NAS", "server-nas", "Servidor NAS",
     "Fotos del móvil (Immich), carpetas compartidas, sincronización y copias de seguridad.", "Servidor-nas"),
    ("media", "HOMETEMPLEOS_VERSION_MEDIA", "server-media", "Servidor media",
     "Jellyfin, descargas automáticas (*arr), IPTV con Dispatcharr y Tracker Studio.", "Servidor-media"),
    ("companion", "HOMETEMPLEOS_VERSION_COMPANION", "server-companion", "Companion",
     "PC pequeño (2-4 GB) que busca y descarga para un Jellyfin en otra máquina.", "Companion"),
    ("desktop", "HOMETEMPLEOS_VERSION_DESKTOP", "desktop-xfce", "Escritorio",
     "Ripear CD/DVD/Blu-ray, capturar cintas, control de calidad y etiquetado.", "Escritorio-archivist"),
    ("device", "HOMETEMPLEOS_VERSION_DEVICE", "desktop-device", "Escritorio device",
     "Copias de móviles, forense consentido, máquinas virtuales y software antiguo.", "Escritorio-device"),
]

CSS = """
:root{--bg:#fffaf0;--fg:#2b2622;--muted:#6f655c;--line:#eadfce;--card:#fff;--accent:#f0b429;--accent-ink:#3a2a00;--link:#9a5b00}
@media (prefers-color-scheme:dark){:root{--bg:#1c1917;--fg:#ede6dc;--muted:#a89e93;--line:#3a332d;--card:#25211d;--accent:#f0b429;--accent-ink:#1c1917;--link:#f0b429}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--link)}.wrap{max-width:1080px;margin:0 auto;padding:0 16px}
header.hero{padding:48px 0 32px;display:flex;gap:24px;align-items:center;flex-wrap:wrap}
.hero img{width:120px;height:120px;border-radius:50%;box-shadow:0 0 0 4px var(--accent)}
.hero h1{margin:0;font-size:42px;line-height:1.1}.hero p{margin:8px 0 0;color:var(--muted);max-width:620px}
.ver{display:inline-block;margin-top:10px;font-size:14px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:3px 12px}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}
.btn{display:inline-block;padding:10px 18px;border-radius:10px;text-decoration:none;font-weight:600;border:1px solid var(--line);color:var(--fg);background:var(--card)}
.btn.primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
h2{font-size:24px;margin:40px 0 12px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px}
.card h3{margin:0 0 4px;font-size:19px}.card .v{font-size:13px;color:var(--muted)}
.card p{margin:10px 0;color:var(--fg)}.card code{display:block;font-size:12px;white-space:nowrap;overflow-x:auto;padding:4px 6px}
code{background:var(--line);padding:1px 5px;border-radius:4px}
ol.steps li{margin:6px 0}
footer{margin:48px 0 32px;color:var(--muted);font-size:14px;border-top:1px solid var(--line);padding-top:16px}
"""


def landing(v, out):
    plat, codename = v["HOMETEMPLEOS_PLATFORM_VERSION"], v.get("HOMETEMPLEOS_CODENAME", "")
    pretty = codename.replace("-", " ").capitalize()
    cards = []
    for ed, key, iso, name, desc, page in EDITIONS:
        ver = v.get(key, "?")
        cards.append(
            f'<div class="card"><h3>{html.escape(name)}</h3><div class="v">{ed} · versión {ver}</div>'
            f"<p>{html.escape(desc)}</p><code>hometempleos-{iso}-{ver}-amd64.iso</code>"
            f'<p><a href="wiki/{page}.html">Más información →</a></p></div>')
    page = f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HomeTempleOS</title>
<meta name="description" content="Sistema basado en Debian 13 para conservar a largo plazo música, películas, fotos, discos, software y dispositivos.">
<link rel="icon" href="logo.png"><style>{CSS}</style></head><body>
<div class="wrap">
<header class="hero">
  <img src="logo.png" alt="">
  <div>
    <h1>HomeTempleOS</h1>
    <p>Sistema basado en Debian 13 para <b>conservar a largo plazo</b> música, películas, fotos, discos,
    software y dispositivos. Cinco ediciones, todo funciona sin internet.</p>
    <span class="ver">Plataforma {plat} “{html.escape(pretty)}”</span>
    <div class="btns">
      <a class="btn primary" href="{GH}/releases">Descargar</a>
      <a class="btn" href="wiki/">Wiki</a>
      <a class="btn" href="jellyfin/">Guía de Jellyfin</a>
      <a class="btn" href="{GH}">GitHub</a>
    </div>
  </div>
</header>

<h2>Ediciones</h2>
<div class="grid">{"".join(cards)}</div>

<h2>Empezar</h2>
<ol class="steps">
  <li>Descarga la ISO de tu edición desde <a href="{GH}/releases">Releases</a> (las grandes vienen en partes).</li>
  <li>Une las partes y comprueba el hash: <a href="wiki/Instalacion.html#2-unir-las-partes-y-comprobar">cómo</a>.</li>
  <li>Grábala en un USB (Ventoy, balenaEtcher o <code>dd</code>) y arranca.</li>
  <li>En los servidores, abre <code>http://&lt;ip&gt;:8731</code> desde otro equipo; en los escritorios, todo está en el menú <i>HomeTempleOS</i>.</li>
</ol>

<h2>Documentación</h2>
<div class="grid">
  <div class="card"><h3><a href="wiki/">Wiki de HomeTempleOS</a></h3><p>Ediciones, instalación, página de configuración, IPTV,
  Telegram, Tracker Studio, escritorios, recetas de preservación y problemas frecuentes. También viene offline en cada ISO.</p></div>
  <div class="card"><h3><a href="jellyfin/">Guía de Jellyfin</a></h3><p>Documentación de Jellyfin en español de SrJea
  (<a href="https://jellyfindocs.netlify.app/#intro">jellyfindocs</a>), adaptada a hometempleos. En cada servidor está en
  <code>:8731/jellyfin-docs/</code> con las direcciones reales.</p></div>
  <div class="card"><h3><a href="wiki/Versiones.html">Versiones</a></h3><p>Cada edición tiene su propia versión; la
  plataforma común es la {plat}. Novedades en el <a href="{GH}/blob/main/CHANGELOG.md">CHANGELOG</a>.</p></div>
</div>

<footer>HomeTempleOS · plataforma {plat} · <a href="{GH}">SrJea/HomeTempleOS</a> · la wiki y la guía de esta web son las mismas que vienen dentro de las ISOs</footer>
</div></body></html>
"""
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)


def jellyfin(out):
    src = os.path.join(REPO, "apps", "jellyfindocs")
    if not os.path.isfile(os.path.join(src, "index.html")):
        return
    dst = os.path.join(out, "jellyfin")
    shutil.copytree(src, dst, ignore=shutil.ignore_patterns("UPSTREAM", "README.md", ".gitignore", ".git"))
    os.makedirs(os.path.join(dst, "hometempleos"), exist_ok=True)
    shutil.copyfile(os.path.join(REPO, "apps", "jellyfindocs-hometempleos", "hometempleos.js"),
                    os.path.join(dst, "hometempleos", "hometempleos.js"))
    idx = os.path.join(dst, "index.html")
    s = open(idx, encoding="utf-8").read()
    s = s.replace("</body>", '<script src="hometempleos/hometempleos.js"></script>\n</body>', 1)
    open(idx, "w", encoding="utf-8").write(s)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    out = sys.argv[1]
    if os.path.exists(out):
        shutil.rmtree(out)
    os.makedirs(out)
    v = versions()
    lg = logo(out)
    subprocess.run([sys.executable, os.path.join(REPO, "wiki", "build-wiki.py"), os.path.join(out, "wiki"),
                    "--version", v["HOMETEMPLEOS_PLATFORM_VERSION"], "--edition", "web",
                    *(["--logo", lg] if lg else [])], check=True)
    jellyfin(out)
    landing(v, out)
    open(os.path.join(out, ".nojekyll"), "w").close()   # serve files as-is (no Jekyll)
    # unknown path -> the site's root (project pages live under /<repo>/)
    open(os.path.join(out, "404.html"), "w", encoding="utf-8").write(
        '<!doctype html><meta charset="utf-8"><title>HomeTempleOS</title>'
        '<script>location.replace(location.pathname.split("/").slice(0, 2).join("/") + "/")</script>'
        '<p><a href="/">HomeTempleOS</a></p>')
    print("site:", out)


if __name__ == "__main__":
    main()
