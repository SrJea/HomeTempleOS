#!/bin/bash
# Replace CasaOS branding with meimeios. Best-effort across known layouts.
set -uo pipefail
echo ":: meimeios rebrand"

BRAND_LOGO=/opt/meimeios/casaos-brand/logo.png
BRAND_ICON=/opt/meimeios/casaos-brand/favicon.png
[ -f "$BRAND_LOGO" ] || BRAND_LOGO=/usr/share/meimeios/logo.png
[ -f "$BRAND_ICON" ] || BRAND_ICON=/usr/share/meimeios/favicon.png

# 1. web UI asset roots (varies by version)
for WWW in /var/lib/casaos/www /usr/share/casaos/www /var/lib/casaos/ui; do
    [ -d "$WWW" ] || continue
    echo "   patching $WWW"
    find "$WWW" -maxdepth 3 -type f \( -iname '*logo*.png' -o -iname '*logo*.svg' \) \
        -exec cp -f "$BRAND_LOGO" {} \; 2>/dev/null || true
    find "$WWW" -maxdepth 3 -type f -iname 'favicon*' \
        -exec cp -f "$BRAND_ICON" {} \; 2>/dev/null || true
    # page <title> and visible "CasaOS" strings in the entry html
    for html in "$WWW"/index.html "$WWW"/*.html; do
        [ -f "$html" ] || continue
        sed -i 's/<title>[^<]*<\/title>/<title>meimeios<\/title>/I' "$html"
        sed -i 's/CasaOS/meimeios/g' "$html"
    done
    # CSS override to hide any leftover wordmark text nodes
    echo '/* meimeios */ .logo-text,.brand-name{visibility:hidden}' \
        >> "$WWW/style.css" 2>/dev/null || true
done

# 2. dashboard display name via config
CONF=/etc/casaos/casaos.conf
if [ -f "$CONF" ] && ! grep -q '^\s*name\s*=' "$CONF"; then
    printf '\n[server]\nname = meimeios\n' >> "$CONF"
fi

# 3. MOTD / hostname already set by the identity hook
systemctl restart casaos casaos-gateway 2>/dev/null || true
echo ":: rebrand done"
