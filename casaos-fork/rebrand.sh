#!/bin/bash
# Replace CasaOS branding with meimeios. Best-effort across known layouts.
set -uo pipefail
echo ":: meimeios rebrand"

BRAND_LOGO=/opt/meimeios/casaos-brand/logo.png
BRAND_ICON=/opt/meimeios/casaos-brand/favicon.png
[ -f "$BRAND_LOGO" ] || BRAND_LOGO=/usr/share/meimeios/logo.png
[ -f "$BRAND_ICON" ] || BRAND_ICON=/usr/share/meimeios/favicon.png
# Mei Mei backgrounds (branding/build-assets.sh): the default + 2 alternatives
BRAND_BG=/opt/meimeios/casaos-brand/wallpaper.jpg
[ -f "$BRAND_BG" ] || BRAND_BG=/usr/share/backgrounds/meimeios/wallpaper.jpg

# PNG -> standalone SVG document (for asset paths that must stay .svg)
svg_wrap() {
    [ -f "$1" ] || return 1
    printf '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 512 512"><image width="512" height="512" preserveAspectRatio="xMidYMid meet" xlink:href="data:image/png;base64,%s"/></svg>' \
        "$(base64 -w0 "$1")"
}

# 136x26 footer wordmark: round logo + name
wordmark() {
    printf '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 136 26" width="136" height="26"><defs><clipPath id="c"><circle cx="13" cy="13" r="12"/></clipPath></defs><image x="1" y="1" width="24" height="24" clip-path="url(#c)" preserveAspectRatio="xMidYMid slice" xlink:href="data:image/png;base64,%s"/><circle cx="13" cy="13" r="12" fill="none" stroke="#f2c230" stroke-width="1.5"/><text x="31" y="19" fill="#fff" font-family="Comic Neue, Comic Sans MS, cursive" font-weight="700" font-size="17">meimeios</text></svg>' \
        "$(base64 -w0 "$BRAND_ICON")"
}

# 1. web UI asset roots (varies by version)
for WWW in /var/lib/casaos/www /usr/share/casaos/www /var/lib/casaos/ui; do
    [ -d "$WWW" ] || continue
    echo "   patching $WWW"
    find "$WWW" -maxdepth 3 -type f -iname '*logo*.png' \
        -exec cp -f "$BRAND_LOGO" {} \; 2>/dev/null || true
    # an .svg path must stay an SVG document (a PNG under that name renders as a
    # broken image): wrap the PNG in an <image> element instead
    find "$WWW" -maxdepth 3 -type f -iname '*logo*.svg' -print0 2>/dev/null \
        | while IFS= read -r -d '' f; do svg_wrap "$BRAND_LOGO" > "$f"; done
    find "$WWW" -maxdepth 3 -type f -iname 'favicon*' ! -iname '*.svg' \
        -exec cp -f "$BRAND_ICON" {} \; 2>/dev/null || true
    find "$WWW" -maxdepth 3 -type f -iname 'favicon*.svg' -print0 2>/dev/null \
        | while IFS= read -r -d '' f; do svg_wrap "$BRAND_ICON" > "$f"; done
    # wallpapers: default_wallpaper.<hash>.jpg is the dashboard background;
    # wallpaper01/02 (hashed and plain copies) are the picker's other choices
    if [ -f "$BRAND_BG" ]; then
        find "$WWW" -maxdepth 3 -type f -iname 'default_wallpaper*.jpg' -exec cp -f "$BRAND_BG" {} \;
        for n in 1 2; do
            alt=/opt/meimeios/casaos-brand/wallpaper-$((n + 1)).jpg
            [ -f "$alt" ] || alt=$BRAND_BG
            find "$WWW" -maxdepth 3 -type f -iname "wallpaper0$n*.jpg" -exec cp -f "$alt" {} \;
        done
    fi
    # page <title> and visible "CasaOS" strings in the entry html
    for html in "$WWW"/index.html "$WWW"/*.html; do
        [ -f "$html" ] || continue
        sed -i 's/<title>[^<]*<\/title>/<title>meimeios<\/title>/I' "$html"
        sed -i 's/CasaOS/meimeios/g' "$html"
    done
    # UI text lives in the JS bundles (i18n keys + values, "Welcome to CasaOS").
    # Replaced in every bundle at once so keys still match; URLs and repo names
    # (/CasaOS, CasaOS-UI, casaos.io) are left alone so links keep working, and
    # so are "CasaOS upgrade ..." (the UI matches it in the updater's log) and
    # "CasaOS blog" (the news feed really is blog.casaos.io).
    find "$WWW" -maxdepth 2 -type f -name '*.js' -print0 2>/dev/null \
        | xargs -0 -r perl -pi -e 's{(?<![/\w-])CasaOS(?![\w-]| upgrade| blog)}{meimeios}g'
    # footer wordmark: its 1x PNG is inlined into the JS bundle, so swap the
    # <img> through CSS instead; also served for the stack tiles' icons
    cp -f "$BRAND_LOGO" "$WWW/meimeios-logo.png" 2>/dev/null || true
    wordmark > "$WWW/meimeios-wordmark.svg"
    for html in "$WWW"/index.html; do
        [ -f "$html" ] || continue
        sed -i 's#<style id="meimeios">[^<]*</style>##' "$html"
        sed -i 's#</head>#<style id="meimeios">.brand-bar figure img{content:url(/meimeios-wordmark.svg);object-fit:contain}</style></head>#' "$html"
    done
done

# 2. dashboard display name via config
CONF=/etc/casaos/casaos.conf
if [ -f "$CONF" ] && ! grep -q '^\s*name\s*=' "$CONF"; then
    printf '\n[server]\nname = meimeios\n' >> "$CONF"
fi

# 3. MOTD / hostname already set by the identity hook
systemctl restart casaos casaos-gateway 2>/dev/null || true
echo ":: rebrand done"
