#!/usr/bin/env python3
"""Render the HomeTempleOS wiki (wiki/*.md) to a self-contained offline HTML site.

    wiki/build-wiki.py <output dir> [--version 2.1.0] [--edition server-media] [--logo logo.png]

No dependencies beyond the Python 3 standard library, so it runs on any build
host and in any chroot. It supports the Markdown subset the wiki uses: headings
(with GitHub-compatible anchors), paragraphs, nested lists, tables, fenced code,
inline code, bold/italic and links (*.md links become *.html).
"""
import html
import os
import re
import sys
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))

# navigation order (README first); any other page is appended alphabetically
ORDER = ["README", "Primeros-pasos", "Ediciones", "Instalacion", "Asistente",
         "Servidor-configuracion", "Servidor-media", "IPTV", "Servidor-nas", "Hogar",
         "Jellyfin-en-otro-equipo", "Telegram", "Escritorio", "Escritorio-archivist", "Escritorio-device",
         "Tracker-Studio", "Marcadores", "Flujos-de-preservacion", "Seguridad-y-mantenimiento",
         "Problemas-frecuentes", "Garantia-y-soporte", "Legal", "Versiones", "Glosario", "Compilar"]


def slug(text):
    """GitHub-style heading anchor (ASCII-folded so it also works offline)."""
    text = re.sub(r"<[^>]+>", "", text)
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    text = re.sub(r"[^\w\- ]", "", text.lower()).strip()
    return re.sub(r" ", "-", text)


def page_file(name):
    return "index.html" if name == "README" else name + ".html"


def inline(text):
    # protect code spans first
    codes = []

    def keep(m):
        codes.append("<code>" + html.escape(m.group(1)) + "</code>")
        return f"\x00{len(codes) - 1}\x00"
    text = re.sub(r"`([^`]+)`", keep, text)
    text = html.escape(text, quote=False)

    def image(m):
        codes.append(f'<img src="{html.escape(m.group(2))}" alt="{html.escape(m.group(1))}" loading="lazy">')
        return f"\x00{len(codes) - 1}\x00"
    text = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", image, text)

    def link(m):
        label, url = m.group(1), m.group(2)
        m2 = re.match(r"^([A-Za-z0-9_\-]+)\.md(#.*)?$", url)
        if m2:
            url = page_file(m2.group(1)) + (m2.group(2) or "")
        rel = ' rel="noopener"' if url.startswith(("http://", "https://")) else ""
        return f'<a href="{html.escape(url)}"{rel}>{label}</a>'
    text = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link, text)
    text = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"(?<![\w*])\*([^*\s][^*]*?)\*(?![\w*])", r"<em>\1</em>", text)
    text = re.sub(r"\x00(\d+)\x00", lambda m: codes[int(m.group(1))], text)
    return text


def split_row(line):
    line = line.strip().strip("|")
    cells, cur, esc = [], "", False
    for ch in line:
        if esc:
            cur += ch; esc = False
        elif ch == "\\":
            esc = True
        elif ch == "|":
            cells.append(cur.strip()); cur = ""
        else:
            cur += ch
    cells.append(cur.strip())
    return cells


def render(md):
    lines = md.splitlines()
    out, toc, i = [], [], 0
    para = []

    def flush_para():
        if para:
            out.append("<p>" + inline(" ".join(p.strip() for p in para)) + "</p>")
            para.clear()

    while i < len(lines):
        line = lines[i]
        # fenced code
        m = re.match(r"^```(\w*)", line)
        if m:
            flush_para()
            lang = m.group(1)
            i += 1
            code = []
            while i < len(lines) and not lines[i].startswith("```"):
                code.append(lines[i]); i += 1
            i += 1
            cls = f' class="lang-{lang}"' if lang else ""
            out.append(f"<pre><code{cls}>" + html.escape("\n".join(code)) + "</code></pre>")
            continue
        # blockquote (tips and warnings: "> **Consejo:** ...")
        if line.startswith(">"):
            flush_para()
            quote = []
            while i < len(lines) and lines[i].startswith(">"):
                quote.append(lines[i][1:].strip()); i += 1
            out.append("<blockquote><p>" + inline(" ".join(q for q in quote if q)) + "</p></blockquote>")
            continue
        # heading
        m = re.match(r"^(#{1,6})\s+(.*)$", line)
        if m:
            flush_para()
            level, text = len(m.group(1)), m.group(2).strip()
            hid = slug(text)
            out.append(f'<h{level} id="{hid}">{inline(text)}</h{level}>')
            if level == 2:
                toc.append((hid, re.sub(r"<[^>]+>", "", inline(text))))
            i += 1
            continue
        # table
        if line.lstrip().startswith("|") and i + 1 < len(lines) and re.match(r"^\s*\|?\s*:?-{3,}", lines[i + 1]):
            flush_para()
            head = split_row(line)
            i += 2
            rows = []
            while i < len(lines) and lines[i].lstrip().startswith("|"):
                rows.append(split_row(lines[i])); i += 1
            t = ["<table><thead><tr>" + "".join(f"<th>{inline(c)}</th>" for c in head) + "</tr></thead><tbody>"]
            for r in rows:
                t.append("<tr>" + "".join(f"<td>{inline(c)}</td>" for c in r) + "</tr>")
            t.append("</tbody></table>")
            out.append('<div class="table">' + "".join(t) + "</div>")
            continue
        # lists (nested by indentation)
        m = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", line)
        if m:
            flush_para()
            stack = []  # (indent, tag)
            items_open = []
            while i < len(lines):
                m = re.match(r"^(\s*)([-*]|\d+\.)\s+(.*)$", lines[i])
                if not m:
                    # continuation line of the current item
                    if lines[i].startswith("  ") and lines[i].strip() and stack:
                        out[-1] = out[-1][:-5] + " " + inline(lines[i].strip()) + "</li>"
                        i += 1
                        continue
                    break
                indent, marker, text = len(m.group(1)), m.group(2), m.group(3)
                tag = "ol" if marker[0].isdigit() else "ul"
                if not stack or indent > stack[-1][0]:
                    if stack:  # nested list goes inside the previous <li>
                        out[-1] = out[-1][:-5]
                        items_open.append(True)
                    out.append(f"<{tag}>")
                    stack.append((indent, tag))
                else:
                    while stack and indent < stack[-1][0]:
                        out.append(f"</{stack.pop()[1]}>")
                        if items_open:
                            items_open.pop(); out.append("</li>")
                out.append(f"<li>{inline(text)}</li>")
                i += 1
            while stack:
                out.append(f"</{stack.pop()[1]}>")
                if items_open:
                    items_open.pop(); out.append("</li>")
            continue
        if not line.strip():
            flush_para()
        else:
            para.append(line)
        i += 1
    flush_para()
    return "\n".join(out), toc


CSS = """
:root{--bg:#f4f1e9;--fg:#1f2a1c;--muted:#5f6a58;--line:#e1ddd1;--card:#fff;--accent:#4e6a3b;--code:#ebe7dc;--link:#3f5a2e;--warm:#c28a2f}
@media (prefers-color-scheme:dark){:root{--bg:#141a12;--fg:#e9eee4;--muted:#9aa591;--line:#2d3828;--card:#1c2419;--accent:#7a9a62;--code:#222c1e;--link:#a9c98f;--warm:#d9a64a}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.65 Inter,"Noto Sans",system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--link)}header{background:#22311a;color:#fff;padding:12px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
header img{width:36px;height:36px;border-radius:9px}header b{font:600 18px Montserrat,system-ui,sans-serif;letter-spacing:.02em}header .v{color:#c9d6bd;font-size:13px}
.wrap{display:flex;max-width:1200px;margin:0 auto}nav{flex:0 0 260px;padding:16px;border-right:1px solid var(--line);font-size:14px}
nav ul{list-style:none;margin:0;padding:0}nav li a{display:block;padding:5px 10px;border-radius:8px;text-decoration:none;color:var(--fg)}
nav li a.on{background:var(--accent);color:#fff;font-weight:600}main{flex:1;min-width:0;padding:8px 32px 56px;max-width:900px}
h1,h2,h3{font-family:Montserrat,Inter,system-ui,sans-serif;font-weight:600;line-height:1.25}
h1{font-size:30px;margin:22px 0 10px}h2{font-size:22px;margin-top:36px;padding-top:10px;border-top:1px solid var(--line)}h3{font-size:18px}
code{background:var(--code);padding:1px 5px;border-radius:4px;font-size:.9em}pre{background:var(--code);padding:12px;border-radius:10px;overflow-x:auto}
pre code{padding:0;background:none}.table{overflow-x:auto}table{border-collapse:collapse;margin:14px 0;font-size:15px;background:var(--card)}
th,td{border:1px solid var(--line);padding:7px 11px;text-align:left;vertical-align:top}th{background:var(--code)}
blockquote{margin:16px 0;padding:10px 16px;border-left:4px solid var(--warm);background:var(--card);border-radius:0 10px 10px 0}
blockquote p{margin:0}main img{max-width:100%;height:auto;border-radius:12px;border:1px solid var(--line);display:block;margin:14px 0}main img[src$="wordmark.png"]{border:0;border-radius:0;max-width:520px}
.toc{font-size:14px;color:var(--muted)}footer{color:var(--muted);font-size:13px;margin-top:44px;border-top:1px solid var(--line);padding-top:12px}
@media (max-width:760px){.wrap{display:block}nav{border-right:0;border-bottom:1px solid var(--line)}nav ul{display:flex;flex-wrap:wrap;gap:4px}main{padding:8px 16px 40px}}
"""


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    outdir = args[0]
    opts = dict(zip(args[1::2], args[2::2]))
    version = opts.get("--version", "")
    edition = opts.get("--edition", "")
    os.makedirs(outdir, exist_ok=True)

    pages = [f[:-3] for f in os.listdir(HERE) if f.endswith(".md")]
    pages = [p for p in ORDER if p in pages] + sorted(p for p in pages if p not in ORDER)
    titles = {}
    bodies = {}
    for p in pages:
        md = open(os.path.join(HERE, p + ".md"), encoding="utf-8").read()
        m = re.search(r"^#\s+(.+)$", md, re.M)
        titles[p] = (m.group(1).strip() if m else p).replace("`", "")
        bodies[p] = render(md)

    # screenshots and diagrams used by the pages
    img = os.path.join(HERE, "img")
    if os.path.isdir(img):
        import shutil
        shutil.copytree(img, os.path.join(outdir, "img"), dirs_exist_ok=True)
    # logo next to the pages so it works over file:// and http:// alike
    logo_src = opts.get("--logo", "")
    logo = ""
    if logo_src and os.path.isfile(logo_src):
        import shutil
        shutil.copyfile(logo_src, os.path.join(outdir, "logo.png"))
        logo = "logo.png"
    stamp = " · ".join(x for x in (f"versión {version}" if version else "", edition) if x)
    for p in pages:
        body, toc = bodies[p]
        nav = "".join(
            f'<li><a href="{page_file(q)}"{" class=on" if q == p else ""}>{html.escape("Inicio" if q == "README" else titles[q])}</a></li>'
            for q in pages)
        toc_html = ""
        if len(toc) > 2:
            toc_html = '<p class="toc">En esta página: ' + " · ".join(
                f'<a href="#{h}">{html.escape(t)}</a>' for h, t in toc) + "</p>"
        doc = f"""<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{"Wiki de HomeTempleOS" if p == "README" else html.escape(titles[p]) + " · Wiki de HomeTempleOS"}</title>
<style>{CSS}</style></head><body>
<header>{f'<img src="{logo}" alt="">' if logo else ""}<b>Wiki de HomeTempleOS</b><span class="v">{html.escape(stamp)}</span></header>
<div class="wrap"><nav><ul>{nav}</ul></nav>
<main>{toc_html if p != "README" else ""}{body}
<footer>Wiki offline de HomeTempleOS · también en <a href="https://github.com/SrJea/HomeTempleOS/tree/main/wiki" rel="noopener">GitHub</a></footer>
</main></div></body></html>
"""
        with open(os.path.join(outdir, page_file(p)), "w", encoding="utf-8") as f:
            f.write(doc)
    print(f"wiki: {len(pages)} pages -> {outdir}")


if __name__ == "__main__":
    main()
