#!/usr/bin/env bash
# Build a fully offline static mirror of fmhy.net from the open-source wiki repo
# (VitePress) and stage it at /opt/hometempleos/fmhy/site inside the image.
#
#   build-fmhy.sh <config-dir>
#   build-fmhy.sh --placeholder-only <config-dir>
#
# Never fatal to the image build - on any failure a placeholder page is staged.
set -uo pipefail

PLACEHOLDER_ONLY=0
[ "${1:-}" = "--placeholder-only" ] && { PLACEHOLDER_ONLY=1; shift; }
CFG="${1:?config dir}"
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
REPO_DIR="${REPO_DIR:-$(cd "$HERE/.." && pwd)}"
. "$REPO_DIR/settings/common.env"

SITE="$CFG/includes.chroot/opt/hometempleos/fmhy/site"
FMHY_DIR="$CFG/includes.chroot/opt/hometempleos/fmhy"
CACHE="$HERE/dist"
mkdir -p "$SITE" "$FMHY_DIR"

# on-device rebuilder (always shipped)
write_rebuild_script() {
    cat > "$FMHY_DIR/rebuild.sh" <<EOF
#!/bin/sh
set -e
REPO="\${1:-$HOMETEMPLEOS_FMHY_REPO}"
tmp=\$(mktemp -d); cd "\$tmp"
git clone --depth 1 "\$REPO" edit && cd edit
corepack enable 2>/dev/null || npm i -g pnpm
pnpm install
pnpm docs:build || pnpm build
d=\$(find . -path '*/.vitepress/dist/index.html' -not -path '*/node_modules/*' | head -n1)
[ -n "\$d" ] || { echo "no built site found"; exit 1; }
d=\$(dirname "\$d")
rm -rf /opt/hometempleos/fmhy/site && mkdir -p /opt/hometempleos/fmhy/site
cp -a "\$d"/. /opt/hometempleos/fmhy/site/
systemctl restart hometempleos-fmhy 2>/dev/null || true
echo "FMHY offline mirror rebuilt from \$d"
EOF
    chmod +x "$FMHY_DIR/rebuild.sh"
}

write_placeholder() {
    cat > "$SITE/index.html" <<'EOF'
<!doctype html><meta charset="utf-8"><title>FMHY (offline) - not built</title>
<style>body{background:#22311A;color:#F3F1EA;font:16px/1.6 Montserrat,system-ui;
margin:0;display:grid;place-items:center;height:100vh;text-align:center}a{color:#B9D59E}</style>
<div><h1>FMHY offline mirror</h1>
<p>This build shipped without the offline mirror.<br>With network, run:</p>
<pre style="text-align:left;background:#2F4224;padding:1em;border-radius:8px">sudo /opt/hometempleos/fmhy/rebuild.sh</pre>
<p><a href="https://fmhy.net">fmhy.net</a></p></div>
EOF
}

stage_from() {  # <dir-with-index.html>
    local d=$1
    [ -f "$d/index.html" ] || return 1
    rm -rf "$SITE"; mkdir -p "$SITE"
    cp -a "$d"/. "$SITE/"
    [ -f "$SITE/index.html" ]
}

write_rebuild_script

if [ "$PLACEHOLDER_ONLY" = 1 ]; then
    write_placeholder; echo "fmhy: placeholder staged"; exit 0
fi

# --- reuse a good cache ---------------------------------------------------------
if [ -f "$CACHE/index.html" ] && [ "${HOMETEMPLEOS_FMHY_REFRESH:-0}" != 1 ]; then
    if stage_from "$CACHE"; then
        echo "fmhy: using cached mirror ($(du -sh "$SITE" | cut -f1))"; exit 0
    fi
fi
rm -rf "$CACHE"   # stale / wrong contents

# --- toolchain ---------------------------------------------------------------
command -v node >/dev/null 2>&1 || apt-get install -y --no-install-recommends nodejs npm 2>/dev/null || true
command -v pnpm >/dev/null 2>&1 || corepack enable 2>/dev/null || npm i -g pnpm 2>/dev/null || true
command -v pnpm >/dev/null 2>&1 || { echo "fmhy: no pnpm"; write_placeholder; exit 1; }

TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
echo "fmhy: cloning $HOMETEMPLEOS_FMHY_REPO"
git clone --depth 1 "$HOMETEMPLEOS_FMHY_REPO" "$TMP/edit" || { write_placeholder; exit 1; }
cd "$TMP/edit"
export NODE_OPTIONS=--max-old-space-size=4096
pnpm install || { write_placeholder; exit 1; }
pnpm docs:build || pnpm build || npm run docs:build || { write_placeholder; exit 1; }

# the built VitePress site - the one dir that actually has an index.html,
# never node_modules/vitepress/dist
DIST=$(find . -path '*/.vitepress/dist/index.html' -not -path '*/node_modules/*' 2>/dev/null | head -n1)
[ -n "$DIST" ] || DIST=$(find . -name index.html -path '*dist*' -not -path '*/node_modules/*' 2>/dev/null | head -n1)
[ -n "$DIST" ] || { echo "fmhy: no built index.html found"; write_placeholder; exit 1; }
DIST=$(dirname "$DIST")
echo "fmhy: built site at $DIST"

if stage_from "$DIST"; then
    mkdir -p "$CACHE"; cp -a "$DIST"/. "$CACHE/"
    echo "fmhy: offline mirror staged ($(du -sh "$SITE" | cut -f1), $(find "$SITE" -name '*.html' | wc -l) pages)"
else
    echo "fmhy: staging failed"; write_placeholder; exit 1
fi
