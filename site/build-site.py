#!/usr/bin/env python3
"""Build the HomeTempleOS website (GitHub Pages) into <out>:

    /              landing page: what it is, editions, how it works, values
    /wiki/         the wiki: MkDocs Material (site/mkdocs.yml) when mkdocs is
                   installed, else the stdlib renderer wiki/build-wiki.py
    /jellyfin/     SrJea's Jellyfin guide (apps/jellyfindocs) + HomeTempleOS adaptation
    /booklet/      the user booklet (docs/booklet), when its PDF has been built

    site/build-site.py <out dir>

ImageMagick `convert` shrinks the icon when present.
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


def brand(out):
    src = os.path.join(REPO, "branding", "src")
    for name in ("wordmark.png", "wordmark-light.png"):
        shutil.copyfile(os.path.join(src, name), os.path.join(out, name))
    dst = os.path.join(out, "logo.png")
    if shutil.which("convert"):
        subprocess.run(["convert", os.path.join(src, "icon-1024.png"), "-resize", "256x256", "-strip", dst], check=False)
    if not os.path.isfile(dst):
        shutil.copyfile(os.path.join(src, "icon-1024.png"), dst)
    return dst


EDITIONS = [
    ("media", "HOMETEMPLEOS_VERSION_MEDIA", "server-media", "Media",
     "Tu propio Netflix: Jellyfin en la tele, el móvil y el navegador, descargas automáticas e IPTV.", "Servidor-media"),
    ("nas", "HOMETEMPLEOS_VERSION_NAS", "server-nas", "NAS",
     "Fotos del móvil con Immich, carpetas compartidas, sincronización y copias de seguridad.", "Servidor-nas"),
    ("companion", "HOMETEMPLEOS_VERSION_COMPANION", "server-companion", "Companion",
     "Un PC pequeño (2-4 GB) que busca y descarga para un Jellyfin en otra máquina.", "Companion"),
    ("desktop", "HOMETEMPLEOS_VERSION_DESKTOP", "desktop-xfce", "Escritorio archivist",
     "Ripear CD, DVD y Blu-ray, capturar cintas, control de calidad y etiquetado.", "Escritorio-archivist"),
    ("device", "HOMETEMPLEOS_VERSION_DEVICE", "desktop-device", "Escritorio device",
     "Copias de móviles, forense consentido, máquinas virtuales y software antiguo.", "Escritorio-device"),
]

SERVICES = [
    ("Jellyfin", "streaming"), ("Immich", "fotos"), ("Nextcloud", "nube"),
    ("Home Assistant", "domótica"), ("IA local", "privada"), ("Duplicati", "copias"),
]

CSS = """
:root{--bg:#f4f1e9;--fg:#1f2a1c;--muted:#5f6a58;--line:#e1ddd1;--card:#fff;--green:#4e6a3b;--dark:#22311a;--ochre:#c28a2f;--link:#3f5a2e}
@media (prefers-color-scheme:dark){:root{--bg:#141a12;--fg:#e9eee4;--muted:#9aa591;--line:#2d3828;--card:#1c2419;--link:#a9c98f}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:17px/1.6 Inter,system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--link)}.wrap{max-width:1120px;margin:0 auto;padding:0 16px}
h1,h2,h3{font-family:Montserrat,Inter,system-ui,sans-serif;font-weight:600;line-height:1.15;margin:0}
.hero{background:radial-gradient(circle at 50% -20%,#5e7d49,var(--dark) 70%);color:#fff;padding:64px 0 56px}
.hero .wrap{display:flex;gap:40px;align-items:center;flex-wrap:wrap}.hero .wrap>div{flex:1;min-width:280px}
.hero img.icon{width:168px;height:168px;border-radius:38px;box-shadow:0 20px 60px rgb(0 0 0/.35)}
.hero h1{font-size:clamp(36px,6vw,60px)}.hero .tag{font-size:clamp(18px,2.4vw,24px);color:#dfe8d6;margin:12px 0 6px}
.hero .quote{font-style:italic;color:#c9d6bd;margin:0}.hero .bar{width:72px;height:4px;background:#7a9a62;border-radius:2px;margin:18px 0}
.btns{display:flex;gap:10px;flex-wrap:wrap;margin-top:22px}
.btn{display:inline-block;padding:11px 20px;border-radius:12px;text-decoration:none;font-weight:600;border:1px solid rgb(255 255 255/.35);color:#fff}
.btn.primary{background:#fff;color:var(--dark);border-color:#fff}
section{padding:56px 0 8px}.kicker{font:700 13px/1 Inter,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:var(--green);margin-bottom:10px}
section h2{font-size:clamp(26px,3.6vw,38px);margin-bottom:22px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:22px;box-shadow:0 1px 2px rgb(30 42 28/.05),0 6px 20px rgb(30 42 28/.05)}
.card h3{font-size:20px;margin-bottom:4px}.card .v{font-size:13px;color:var(--muted)}.card p{margin:10px 0}
.card code{display:block;font-size:12px;white-space:nowrap;overflow-x:auto;padding:6px 8px;background:var(--bg);border-radius:8px}
.card.green{background:var(--green);color:#fff;border-color:var(--green)}.card.green p{color:#dfe8d6}
.steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.steps .n{font:700 28px Montserrat,sans-serif;color:var(--green)}.card.green .n{color:#dfe8d6}
.chips{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}.chip{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 18px;text-align:center;font-weight:700}
.chip small{display:block;font-weight:400;color:var(--muted)}
.values{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px}
.values div{border-left:4px solid var(--green);padding:4px 16px}.values b{font:600 20px Montserrat,sans-serif;display:block}
.values span{color:var(--muted)}
.ods{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-top:18px}
.ods div{border-radius:16px;padding:18px 20px;color:#fff;display:flex;gap:16px;align-items:center}
.ods b{font:700 44px Montserrat,sans-serif}.ods .o12{background:var(--ochre)}.ods .o13{background:#3f7d55}
footer{margin:64px 0 0;padding:28px 0;border-top:1px solid var(--line);color:var(--muted);font-size:14px}
footer img{height:22px;vertical-align:middle;margin-right:8px}
@media (prefers-color-scheme:dark){footer img{filter:invert(1) hue-rotate(180deg)}}
"""


def landing(v, out, has_booklet):
    plat = v["HOMETEMPLEOS_PLATFORM_VERSION"]
    eds = []
    for ed, key, iso, name, desc, page in EDITIONS:
        ver = v.get(key, "?")
        eds.append(
            f'<div class="card"><h3>{html.escape(name)}</h3><div class="v">{ed} · versión {ver}</div>'
            f"<p>{html.escape(desc)}</p><code>hometempleos-{iso}-{ver}-amd64.iso</code>"
            f'<p><a href="wiki/{page}.html">Más información →</a></p></div>')
    eds.append('<div class="card green"><h3>Hogar</h3><div class="v" style="color:#c9d6bd">en todos los servidores</div>'
               '<p>Nextcloud (tu nube), Home Assistant (domótica) e IA local, con un clic.</p>'
               '<p><a href="wiki/Hogar.html" style="color:#fff">Más información →</a></p></div>')
    chips = "".join(f'<span class="chip">{html.escape(a)}<small>{html.escape(b)}</small></span>' for a, b in SERVICES)
    booklet_btn = '<a class="btn" href="booklet/HomeTempleOS-guia.pdf">Guía en PDF</a>' if has_booklet else ""
    booklet_card = ('<div class="card"><h3><a href="booklet/HomeTempleOS-guia.pdf">Guía de uso (PDF)</a></h3>'
                    '<p>El folleto que acompaña a cada equipo: primeros pasos, ejemplos y consejos, para leer o imprimir.</p></div>'
                    if has_booklet else "")
    page = f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>HomeTempleOS</title>
<meta name="description" content="HomeTempleOS: el sistema de los servidores reacondicionados de HomeLab Temple. Tus series, tus datos, tu servidor.">
<link rel="icon" href="logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Montserrat:wght@500;600;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head><body>
<header class="hero"><div class="wrap">
  <img class="icon" src="logo.png" alt="">
  <div>
    <h1>HomeTempleOS</h1>
    <p class="tag">El sistema de los servidores reacondicionados de HomeLab Temple, para tus medios y tu hogar.</p>
    <div class="bar"></div>
    <p class="quote">Tus series, tus datos, tu servidor.</p>
    <div class="btns">
      <a class="btn primary" href="{GH}/releases/latest">Descargar</a>
      <a class="btn" href="wiki/">Wiki</a>
      {booklet_btn}
      <a class="btn" href="jellyfin/">Guía de Jellyfin</a>
      <a class="btn" href="{GH}">GitHub</a>
    </div>
  </div>
</div></header>

<main class="wrap">
<section>
  <div class="kicker">El problema y la solución</div>
  <h2>Pagas cada mes y cada vez tienes menos</h2>
  <div class="grid">
    <div class="card"><h3>Lo de siempre</h3><p>Suscripciones que suben de precio, catálogos que desaparecen,
      anuncios incluso en planes de pago y tus datos recogidos por las plataformas.</p></div>
    <div class="card green"><h3>Tu servidor, tu sistema</h3><p>Un equipo reacondicionado con HomeTempleOS:
      instalar streaming, nube y domótica se vuelve fácil, e incluso divertido.</p></div>
  </div>
</section>

<section>
  <div class="kicker">Cómo funciona</div>
  <h2>Enciende, abre la página y elige</h2>
  <div class="steps">
    <div class="card"><div class="n">1</div><h3>Conecta</h3><p>Cable de red y corriente. No hace falta pantalla.</p></div>
    <div class="card"><div class="n">2</div><h3>Abre <code style="display:inline;padding:0 4px">:8731</code></h3><p>Desde cualquier navegador de casa: <code style="display:inline;padding:0 4px">http://ip:8731</code>.</p></div>
    <div class="card"><div class="n">3</div><h3>Elige</h3><p>El asistente pregunta qué quieres hacer: series, fotos, nube, domótica, IA…</p></div>
    <div class="card green"><div class="n">4</div><h3>Listo</h3><p>Las apps se instalan y conectan solas. Todo se puede cambiar después.</p></div>
  </div>
  <div class="chips">{chips}</div>
</section>

<section>
  <div class="kicker">Ediciones</div>
  <h2>Cinco ediciones, una base</h2>
  <div class="grid">{"".join(eds)}</div>
  <p>Debian 13 por dentro, escritorio tipo macOS en las ediciones de escritorio, instalación guiada en todas.
    <a href="wiki/Ediciones.html">Qué edición elegir</a> · <a href="wiki/Instalacion.html">Instalación</a></p>
</section>

<section>
  <div class="kicker">Documentación</div>
  <h2>Todo explicado, también sin internet</h2>
  <div class="grid">
    <div class="card"><h3><a href="wiki/">Wiki de HomeTempleOS</a></h3><p>Primeros pasos, cada app, seguridad, copias,
      recetas de preservación y problemas frecuentes. La misma wiki viene dentro de cada equipo.</p></div>
    {booklet_card}
    <div class="card"><h3><a href="jellyfin/">Guía de Jellyfin</a></h3><p>Documentación de Jellyfin en español de SrJea,
      adaptada a HomeTempleOS. En cada servidor está en <code style="display:inline;padding:0 4px">:8731/jellyfin-docs/</code>.</p></div>
  </div>
</section>

<section>
  <div class="kicker">Nuestros valores</div>
  <h2>Educar más que vender</h2>
  <div class="values">
    <div><b>Control total</b><span>sobre tu hardware y tus servicios</span></div>
    <div><b>Transparencia</b><span>código abierto, sin letra pequeña</span></div>
    <div><b>Acompañar</b><span>te explicamos cómo funciona, no lo hacemos todo por ti</span></div>
  </div>
  <div class="ods">
    <div class="o12"><b>12</b><span><strong>Producción y consumo responsables</strong><br>segunda vida a equipos que se iban a desechar</span></div>
    <div class="o13"><b>13</b><span><strong>Acción por el clima</strong><br>reutilizar evita las emisiones de fabricar hardware nuevo</span></div>
  </div>
</section>

<footer><img src="wordmark.png" alt="HomeTempleOS"> plataforma {plat} · HomeLab Temple ·
  <a href="{GH}">código en GitHub</a> · la wiki y la guía de esta web son las mismas que vienen dentro de los equipos</footer>
</main></body></html>
"""
    open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(page)


def wiki(v, out, logo):
    dst = os.path.join(out, "wiki")
    if shutil.which("mkdocs"):
        r = subprocess.run(["mkdocs", "build", "-q", "-f", os.path.join(REPO, "site", "mkdocs.yml"), "-d", dst])
        if r.returncode == 0:
            return
        print("mkdocs failed, falling back to wiki/build-wiki.py", file=sys.stderr)
    subprocess.run([sys.executable, os.path.join(REPO, "wiki", "build-wiki.py"), dst,
                    "--version", v["HOMETEMPLEOS_PLATFORM_VERSION"], "--edition", "web",
                    "--logo", logo], check=True)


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


def booklet(out):
    pdf = os.path.join(REPO, "docs", "booklet", "HomeTempleOS-guia.pdf")
    if not os.path.isfile(pdf):
        return False
    os.makedirs(os.path.join(out, "booklet"), exist_ok=True)
    shutil.copyfile(pdf, os.path.join(out, "booklet", "HomeTempleOS-guia.pdf"))
    return True


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    out = sys.argv[1]
    if os.path.exists(out):
        shutil.rmtree(out)
    os.makedirs(out)
    v = versions()
    logo = brand(out)
    wiki(v, out, logo)
    jellyfin(out)
    landing(v, out, booklet(out))
    open(os.path.join(out, ".nojekyll"), "w").close()   # serve files as-is (no Jekyll)
    # unknown path -> the site's root (project pages live under /<repo>/)
    open(os.path.join(out, "404.html"), "w", encoding="utf-8").write(
        '<!doctype html><meta charset="utf-8"><title>HomeTempleOS</title>'
        '<script>location.replace(location.pathname.split("/").slice(0, 2).join("/") + "/")</script>'
        '<p><a href="/">HomeTempleOS</a></p>')
    print("site:", out)


if __name__ == "__main__":
    main()
