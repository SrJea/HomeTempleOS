#!/usr/bin/env bash
# Mirror the Purpleproject guide (https://purplepro123.github.io/Purpleproject/)
# into the ISO so it works offline, like the FMHY mirror. Best-effort: on failure
# a small placeholder ships instead. Cached under $MEIMEIOS_CACHE.
#
#   profiles/desktop-device/build-purpleproject.sh <live-build config dir>
set -uo pipefail
CFG="${1:?config dir}"
DEST="$CFG/includes.chroot/opt/meimeios/purpleproject"
BASE="https://purplepro123.github.io/Purpleproject/"
CACHE="${MEIMEIOS_CACHE:-/var/tmp/meimeios-build/cache}/purpleproject"
mkdir -p "$DEST"

placeholder() {
    cat > "$DEST/index.html" <<HTML
<!doctype html><meta charset="utf-8"><title>Purpleproject (offline)</title>
<style>body{font-family:sans-serif;max-width:40rem;margin:3rem auto;padding:0 1rem;line-height:1.5}</style>
<h1>Purpleproject</h1>
<p>No se pudo descargar el espejo offline al construir la imagen.</p>
<p>Con conexión: <a href="$BASE">$BASE</a></p>
HTML
    echo "purpleproject: placeholder shipped"
}

if [ -f "$CACHE/index.html" ]; then
    rsync -a "$CACHE/" "$DEST/"
    echo "purpleproject: from cache"
    exit 0
fi
command -v wget >/dev/null || { echo "purpleproject: wget missing"; placeholder; exit 0; }

tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
# GitHub Pages static site: mirror the whole /Purpleproject/ path with assets,
# rewrite links for local file:// browsing.
if wget --quiet --mirror --no-parent --page-requisites --adjust-extension \
        --convert-links --restrict-file-names=windows --span-hosts \
        --domains=purplepro123.github.io \
        --directory-prefix="$tmp" "$BASE" 2>"$tmp/wget.log"; then
    src="$tmp/purplepro123.github.io/Purpleproject"
    if [ -f "$src/index.html" ]; then
        mkdir -p "$CACHE"; rsync -a "$src/" "$CACHE/"; rsync -a "$src/" "$DEST/"
        echo "purpleproject: mirrored ($(find "$DEST" -type f | wc -l) files)"
        exit 0
    fi
fi
echo "purpleproject: mirror failed - $(tail -n1 "$tmp/wget.log" 2>/dev/null)"
placeholder
