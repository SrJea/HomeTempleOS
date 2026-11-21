#!/usr/bin/env bash
# Generate every boot / desktop / dashboard asset from the HomeTempleOS brand.
#
#   branding/build-assets.sh <live-build config dir> <server|desktop>
#
# Inputs (branding/src/):
#   icon-1024.png        the app icon (green rounded square, three white bars)
#   wordmark.png         bars + "HOMETEMPLE OS", dark ink on transparent
#   wordmark-light.png   the same in white, for the green backgrounds
#   icon.svg, wordmark*.svg are the vector masters these PNGs are rendered from.
#   branding/dist/<asset>.png   hand-made override, wins over generated
set -euo pipefail

CFG="${1:?config dir}"
FLAVOR="${2:-server}"
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
SRC="$HERE/src"
DIST="$HERE/dist"

GREEN="#4E6A3B"; GREEN_LIGHT="#5E7D49"; GREEN_DARK="#22311A"

IM=$(command -v magick || command -v convert || true)
[ -n "$IM" ] || { echo "branding: ImageMagick not found" >&2; exit 1; }
im() { "$IM" "$@"; }

for f in icon-1024.png wordmark-light.png; do
    [ -f "$SRC/$f" ] || { echo "branding: missing branding/src/$f" >&2; exit 1; }
done
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT

for s in 512 256 128 64; do im "$SRC/icon-1024.png" -resize ${s}x${s} "$WORK/logo-$s.png"; done

# green backdrop: soft radial light in the upper middle, darker edges
backdrop() {  # <w> <h> <out>
    local w=$1 h=$2 r
    r=$(( (w > h ? w : h) * 9 / 10 ))
    im -size "${w}x${h}" xc:"$GREEN_DARK" \
       \( -size "${r}x${r}" radial-gradient:"$GREEN_LIGHT"-"$GREEN_DARK" \) \
       -gravity north -geometry +0-$(( r / 4 )) -compose over -composite "$3"
}
# backdrop + white wordmark: <w> <h> <out> <wordmark width> <gravity> <offset>
brand_screen() {
    local w=$1 h=$2 out=$3 ww=$4 grav=$5 off=$6
    backdrop "$w" "$h" "$WORK/_bg.png"
    im "$WORK/_bg.png" \( "$SRC/wordmark-light.png" -resize "${ww}x" \) \
       -gravity "$grav" -geometry "$off" -compose over -composite "$out"
}

C="$CFG/includes.chroot"
mkdir -p "$C/usr/share/plymouth/themes/hometempleos" \
         "$C/usr/share/backgrounds/hometempleos" \
         "$C/usr/share/hometempleos" "$C/usr/share/pixmaps" \
         "$CFG/bootloaders/isolinux" "$CFG/bootloaders/grub-pc" "$CFG/hooks/normal"

# ---------- plymouth: green backdrop, pulsing icon, wordmark under it ----------
P="$C/usr/share/plymouth/themes/hometempleos"
backdrop 1920 1080 "$P/background.png"
cp "$WORK/logo-256.png" "$P/logo.png"
im "$SRC/wordmark-light.png" -resize 520x "$P/wordmark.png"
cat > "$P/hometempleos.plymouth" <<'EOF'
[Plymouth Theme]
Name=HomeTempleOS
Description=HomeTempleOS boot splash
ModuleName=script
[script]
ImageDir=/usr/share/plymouth/themes/hometempleos
ScriptFile=/usr/share/plymouth/themes/hometempleos/hometempleos.script
EOF
cat > "$P/hometempleos.script" <<'EOF'
bg = Image("background.png"); sw = Window.GetWidth(); sh = Window.GetHeight();
s = Sprite(bg.Scale(sw, sh)); s.SetZ(-100);
l.image = Image("logo.png"); l.s = Sprite(l.image);
l.s.SetX(sw/2 - l.image.GetWidth()/2); l.s.SetY(sh/2 - l.image.GetHeight()/2 - 60);
w.image = Image("wordmark.png"); w.s = Sprite(w.image);
w.s.SetX(sw/2 - w.image.GetWidth()/2); w.s.SetY(sh/2 + l.image.GetHeight()/2 - 20);
p = 0;
fun refresh() { p++; l.s.SetOpacity(0.8 + Math.Sin(p/18) * 0.2); }
Plymouth.SetRefreshFunction(refresh);
m.s = Sprite(); m.s.SetX(24); m.s.SetY(sh - 42);
fun msg(t) { m.s.SetImage(Image.Text(t, 0.95, 0.95, 0.92)); }
Plymouth.SetMessageFunction(msg);
EOF
cat > "$CFG/hooks/normal/0850-plymouth-default.hook.chroot" <<'EOF'
#!/bin/sh
set -e
echo "P: HomeTempleOS: default plymouth theme"
mkdir -p /etc/plymouth
printf '[Daemon]\nTheme=hometempleos\nShowDelay=0\n' > /etc/plymouth/plymouthd.conf
plymouth-set-default-theme hometempleos 2>/dev/null || true
update-initramfs -u || true
EOF
chmod +x "$CFG/hooks/normal/0850-plymouth-default.hook.chroot"

# ---------- bootloader splashes: wordmark at the top, menu below it ------------
brand_screen 1920 1080 "$CFG/bootloaders/grub-pc/splash.png" 760 north +0+90
# isolinux is 8-bit: a flat colour (a gradient bands into rings)
im -size 640x480 xc:"$GREEN" \( "$SRC/wordmark-light.png" -resize 340x \) \
   -gravity north -geometry +0+28 -compose over -composite "$WORK/iso.png"
im "$WORK/iso.png" -colors 240 -depth 8 PNG8:"$CFG/bootloaders/isolinux/splash.png"

# ---------- desktop wallpaper + login screen -----------------------------------
B="$C/usr/share/backgrounds/hometempleos"
brand_screen 3840 2160 "$WORK/wall.png" 1500 center +0-120
im "$WORK/wall.png" -quality 90 "$B/wallpaper.jpg"
# greeter: the login form sits in the lower half, keep the wordmark high
brand_screen 1920 1080 "$B/greeter.png" 720 north +0+150

# ---------- generic logo / favicon -----------------------------------------------
cp "$SRC/icon-1024.png"  "$C/usr/share/hometempleos/logo.png"
cp "$WORK/logo-256.png"  "$C/usr/share/hometempleos/logo-256.png"
cp "$WORK/logo-128.png"  "$C/usr/share/hometempleos/logo-128.png"
cp "$WORK/logo-64.png"   "$C/usr/share/hometempleos/favicon.png"
cp "$SRC/wordmark.png"   "$C/usr/share/hometempleos/wordmark.png"
cp "$SRC/wordmark-light.png" "$C/usr/share/hometempleos/wordmark-light.png"
cp "$WORK/logo-256.png"  "$C/usr/share/pixmaps/hometempleos.png"
if [ "$FLAVOR" = server ]; then
    mkdir -p "$C/opt/hometempleos/casaos-brand"
    cp "$WORK/logo-512.png" "$C/opt/hometempleos/casaos-brand/logo.png"
    cp "$WORK/logo-64.png"  "$C/opt/hometempleos/casaos-brand/favicon.png"
    # dashboard background: wordmark bottom-right, the part widgets leave free
    brand_screen 1920 1080 "$WORK/casa.png" 560 southeast +80+70
    im "$WORK/casa.png" -quality 90 "$C/opt/hometempleos/casaos-brand/wallpaper.jpg"
fi

# ---------- hand-made overrides from branding/dist/ ------------------------------
ov() { [ -f "$DIST/$1" ] || return 0; mkdir -p "$(dirname "$2")"; cp -f "$DIST/$1" "$2"; echo "branding: override $1"; }
ov grub-background.png "$CFG/bootloaders/grub-pc/splash.png"
ov isolinux-splash.png "$CFG/bootloaders/isolinux/splash.png"
ov wallpaper.png       "$B/wallpaper.jpg"
ov greeter.png         "$B/greeter.png"
ov icon-512.png        "$C/usr/share/hometempleos/logo.png"
ov plymouth-logo.png   "$P/logo.png"
[ "$FLAVOR" = server ] && ov casaos-wallpaper.png "$C/opt/hometempleos/casaos-brand/wallpaper.jpg"

echo "branding: done ($FLAVOR)"
