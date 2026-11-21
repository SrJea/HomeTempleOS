#!/usr/bin/env python3
"""Render the hometempleos wiki (wiki/*.md) to a self-contained offline HTML site.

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
ORDER = ["README", "Ediciones", "Instalacion", "Versiones",
         "Servidor-configuracion", "Servidor-media", "IPTV", "Servidor-nas",
         "Companion", "Telegram", "Escritorio-archivist", "Escritorio-device",
         "Tracker-Studio", "Marcadores", "Flujos-de-preservacion", "Legal",
         "Problemas-frecuentes", "Compilar"]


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
:root{--bg:#fffaf0;--fg:#2b2622;--muted:#6f655c;--line:#eadfce;--card:#fff;--accent:#c98a00;--code:#f4ecdf;--link:#9a5b00}
@media (prefers-color-scheme:dark){:root{--bg:#1c1917;--fg:#ede6dc;--muted:#a89e93;--line:#3a332d;--card:#25211d;--accent:#f0b429;--code:#2f2a25;--link:#f0b429}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif}
a{color:var(--link)}header{border-bottom:1px solid var(--line);padding:12px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
header img{width:36px;height:36px;border-radius:50%}header b{font-size:18px}header .v{color:var(--muted);font-size:13px}
.wrap{display:flex;max-width:1180px;margin:0 auto}nav{flex:0 0 250px;padding:16px;border-right:1px solid var(--line);font-size:14px}
nav ul{list-style:none;margin:0;padding:0}nav li a{display:block;padding:4px 8px;border-radius:6px;text-decoration:none;color:var(--fg)}
nav li a.on{background:var(--code);font-weight:600}main{flex:1;min-width:0;padding:8px 24px 48px}
h1{font-size:28px;margin:18px 0 8px}h2{font-size:21px;margin-top:32px;padding-top:8px;border-top:1px solid var(--line)}h3{font-size:17px}
code{background:var(--code);padding:1px 5px;border-radius:4px;font-size:.9em}pre{background:var(--code);padding:12px;border-radius:8px;overflow-x:auto}
pre code{padding:0;background:none}.table{overflow-x:auto}table{border-collapse:collapse;margin:12px 0;font-size:15px}
th,td{border:1px solid var(--line);padding:6px 10px;text-align:left;vertical-align:top}th{background:var(--code)}
.toc{font-size:14px;color:var(--muted)}footer{color:var(--muted);font-size:13px;margin-top:40px}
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
<title>{"Wiki de hometempleos" if p == "README" else html.escape(titles[p]) + " · Wiki de hometempleos"}</title>
<style>{CSS}</style></head><body>
<header>{f'<img src="{logo}" alt="">' if logo else ""}<b>Wiki de hometempleos</b><span class="v">{html.escape(stamp)}</span></header>
<div class="wrap"><nav><ul>{nav}</ul></nav>
<main>{toc_html if p != "README" else ""}{body}
<footer>Wiki offline de hometempleos · también en <a href="https://github.com/SrJea/HomeTempleOS/tree/main/wiki" rel="noopener">GitHub</a></footer>
</main></div></body></html>
"""
        with open(os.path.join(outdir, page_file(p)), "w", encoding="utf-8") as f:
            f.write(doc)
    print(f"wiki: {len(pages)} pages -> {outdir}")


if __name__ == "__main__":
    main()
