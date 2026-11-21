#!/usr/bin/env bash
# Mirror a static website into the image so it works offline (the FMHY mirror's
# little sibling, for small doc sites). Best-effort: on failure a placeholder
# page with the online link ships instead. Cached under $HOMETEMPLEOS_CACHE.
#
#   scripts/mirror-site.sh <url> <dest dir> <name> <title>
#
# The result is <dest>/index.html (redirects to the mirrored entry page) plus the
# mirrored hosts next to it; assets from common CDNs are fetched too.
set -uo pipefail
URL="${1:?url}"; DEST="${2:?dest dir}"; NAME="${3:?name}"; TITLE="${4:-$NAME}"
CACHE="${HOMETEMPLEOS_CACHE:-/var/tmp/hometempleos-build/cache}/mirror/$NAME"
host=$(printf '%s' "$URL" | sed -E 's#^[a-z]+://([^/]+).*#\1#')
path=$(printf '%s' "$URL" | sed -E 's#^[a-z]+://[^/]+/?##; s/[?#].*//')
entry="$host/${path:+${path%/}/}index.html"
mkdir -p "$DEST"

placeholder() {
    cat > "$DEST/index.html" <<HTML
<!doctype html><meta charset="utf-8"><title>$TITLE (offline)</title>
<style>body{font-family:sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;line-height:1.5}</style>
<h1>$TITLE</h1>
<p>No se pudo guardar la copia offline al construir la imagen.</p>
<p>Con conexión: <a href="$URL">$URL</a></p>
HTML
    echo "$NAME: placeholder shipped"
}
redirect() {
    cat > "$DEST/index.html" <<HTML
<!doctype html><meta charset="utf-8"><title>$TITLE (offline)</title>
<meta http-equiv="refresh" content="0; url=$entry">
<p><a href="$entry">$TITLE</a></p>
HTML
}

if [ -f "$CACHE/$entry" ]; then
    rsync -a "$CACHE/" "$DEST/"; redirect
    echo "$NAME: from cache"; exit 0
fi
command -v wget >/dev/null || { echo "$NAME: wget missing"; placeholder; exit 0; }

tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
# wget exits non-zero if ANY single asset 404s, so success is judged by the
# entry page being there, not by the exit code.
wget --quiet -e robots=off --recursive --level=3 --no-parent --page-requisites \
     --adjust-extension --convert-links --restrict-file-names=windows \
     --span-hosts --domains="$host,cdn.jsdelivr.net,cdnjs.cloudflare.com,unpkg.com,fonts.googleapis.com,fonts.gstatic.com" \
     --timeout=30 --tries=2 --directory-prefix="$tmp/site" "$URL" 2>"$tmp/wget.log"
if [ -f "$tmp/site/$entry" ]; then
    mkdir -p "$CACHE"; rsync -a --delete "$tmp/site/" "$CACHE/"
    rsync -a "$tmp/site/" "$DEST/"; redirect
    echo "$NAME: mirrored ($(find "$tmp/site" -type f | wc -l) files)"
    exit 0
fi
echo "$NAME: mirror failed - $(tail -n1 "$tmp/wget.log" 2>/dev/null)"
placeholder
