#!/usr/bin/env bash
# Import a Mei Mei image into the branding inputs.
#
#   branding/add-photo.sh /path/to/mei-mei-bunny.jpg           # add to the photo pool
#   branding/add-photo.sh --logo /path/to/mei-mei-bunny.jpg    # also make it the logo
#
# Accepts jpg/jpeg/png/webp. Costume keywords in the name (bunny, pirate, santa…)
# make the build pick it for the login screen.
set -euo pipefail
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)

LOGO=0
[ "${1:-}" = "--logo" ] && { LOGO=1; shift; }
SRC="${1:?usage: add-photo.sh [--logo] <image>}"
[ -f "$SRC" ] || { echo "no such file: $SRC" >&2; exit 1; }

ext=${SRC##*.}; ext=${ext,,}
case "$ext" in jpg|jpeg|png|webp) ;; *) echo "unsupported: .$ext" >&2; exit 1;; esac

mkdir -p "$HERE/src/photos"
base=$(basename "$SRC")
# keep a low sort-key so it becomes wall-01 / the default unless numbered already
[[ "$base" =~ ^[0-9] ]] || base="00-$base"
cp -f "$SRC" "$HERE/src/photos/$base"
echo "added  branding/src/photos/$base"

if [ "$LOGO" = 1 ]; then
    if command -v magick >/dev/null || command -v convert >/dev/null; then
        "$(command -v magick || command -v convert)" "$SRC" -auto-orient \
            -resize 1024x1024^ -gravity center -extent 1024x1024 "$HERE/src/boot-logo.png"
    else
        cp -f "$SRC" "$HERE/src/boot-logo.${ext}"
    fi
    echo "set    branding/src/boot-logo.png"
fi
echo "done - rebuild with ./build.sh <edition>"
