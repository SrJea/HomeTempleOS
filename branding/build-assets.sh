#!/usr/bin/env bash
# Generate every boot / desktop / dashboard asset from Mei Mei photos.
#
#   branding/build-assets.sh <live-build config dir> <server|desktop>
#
# Inputs (all optional - build still succeeds with a text placeholder):
#   branding/src/boot-logo.png|.jpg        -> the circular mark (logo)
#   branding/src/photos/*.jpg|*.png        -> wallpapers, greeter, grub, plymouth
#       filenames containing costume/disfraz/pirate/santa/hat/wizard/cowboy
#       are preferred for the greeter.
#   branding/dist/<asset>.png              -> hand-made override, wins over generated
#
# Text is set in Comic Neue (free Comic Sans MS metric-compatible face).
set -euo pipefail

CFG="${1:?config dir}"
FLAVOR="${2:-server}"
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
SRC_DIR="$HERE/src"
PHOTO_DIR="$SRC_DIR/photos"
DIST="$HERE/dist"

INK="#14151A"; INK_SOFT="#20222B"; PAPER="#F4F1EA"; AMBER="#E8A33D"
FONT="Comic Neue"      # falls back to any cursive face if absent

IM=$(command -v magick || command -v convert || true)
[ -n "$IM" ] || { echo "branding: ImageMagick not found" >&2; exit 1; }
im() { "$IM" "$@"; }

# resolve an explicit font FILE - ImageMagick's -family/-annotate is unreliable
# on headless builders with no default font configured
FONT_FILE=$(fc-match -f '%{file}' "Comic Neue:bold" 2>/dev/null || true)
case "$FONT_FILE" in *ComicNeue*|*[Cc]omic*) ;; *) FONT_FILE="";; esac
[ -f "$FONT_FILE" ] || FONT_FILE=$(find /usr/share/fonts -iname 'ComicNeue-Bold*' 2>/dev/null | head -n1)
[ -f "$FONT_FILE" ] || FONT_FILE=$(find /usr/share/fonts -iname 'ComicNeue-Regular*' 2>/dev/null | head -n1)
[ -f "$FONT_FILE" ] || FONT_FILE=$(find /usr/share/fonts -iname 'DejaVuSans-Bold*' 2>/dev/null | head -n1)
[ -f "$FONT_FILE" ] || FONT_FILE=$(fc-match -f '%{file}' sans 2>/dev/null || true)
FONTA=(); [ -f "$FONT_FILE" ] && FONTA=(-font "$FONT_FILE")
echo "branding: text font = ${FONT_FILE:-<none, text disabled>}"

WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT

# ---------- collect photos --------------------------------------------------
mapfile -t PHOTOS < <(find "$PHOTO_DIR" -maxdepth 1 -type f \
    \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' \) 2>/dev/null | sort)
echo "branding: ${#PHOTOS[@]} Mei Mei photo(s) in src/photos/"

# pick a 'costume' photo for the greeter, else the first
GREETER_SRC=""
for p in "${PHOTOS[@]}"; do
    case "${p,,}" in
        *costume*|*disfraz*|*birthday*|*cumple*|*bunny*|*conejo*|*rabbit*|*pirate*|*pirata*|*santa*|*hat*|*gorro*|*wizard*|*mago*|*cowboy*|*vaquero*|*bee*|*abeja*|*shark*|*tiburon*|*dino*|*frog*|*rana*)
            GREETER_SRC="$p"; break;;
    esac
done
[ -n "$GREETER_SRC" ] || GREETER_SRC="${PHOTOS[0]:-}"

# ---------- master logo ----------------------------------------------------
LOGO_SRC=""
for e in png jpg jpeg webp PNG JPG; do
    [ -f "$SRC_DIR/boot-logo.$e" ] && { LOGO_SRC="$SRC_DIR/boot-logo.$e"; break; }
done
[ -n "$LOGO_SRC" ] || LOGO_SRC="${PHOTOS[0]:-}"

if [ -n "$LOGO_SRC" ]; then
    # circular crop, transparent, with an amber ring
    im "$LOGO_SRC" -auto-orient -resize 1024x1024^ -gravity center -extent 1024x1024 \
       \( -size 1024x1024 xc:none -fill white -draw "circle 512,512 512,80" \) \
       -alpha set -compose DstIn -composite \
       \( -size 1024x1024 xc:none -stroke "$AMBER" -strokewidth 34 -fill none \
          -draw "circle 512,512 512,52" \) -compose Over -composite \
       "$WORK/logo-1024.png"
else
    echo "branding: no image at all - Comic Neue text placeholder"
    im -size 1024x1024 xc:"$INK" -gravity center \
       "${FONTA[@]}" -fill "$PAPER" -pointsize 190 -annotate +0-40 "mei mei" \
       -fill "$AMBER" -pointsize 60 -annotate +0+120 "OS" \
       \( -size 1024x1024 xc:none -stroke "$AMBER" -strokewidth 30 -fill none \
          -draw "circle 512,512 512,60" \) -compose Over -composite \
       "$WORK/logo-1024.png"
fi
for s in 512 256 128 64; do im "$WORK/logo-1024.png" -resize ${s}x${s} "$WORK/logo-$s.png"; done

# ---------- helper: cinematic cover of a photo ----------------------------
cover() {  # <src> <w> <h> <out> [caption]
    local src=$1 w=$2 h=$3 out=$4 cap=${5:-}
    if [ -n "$src" ] && [ -f "$src" ]; then
        im "$src" -auto-orient -resize "${w}x${h}^" -gravity center -extent "${w}x${h}" \
           \( -size "${w}x${h}" gradient:none-"rgba(0,0,0,0.72)" \) -compose over -composite \
           -modulate 96,108,100 "$WORK/_c.png"
    else
        im -size "${w}x${h}" gradient:"$INK_SOFT"-"$INK" "$WORK/_c.png"
    fi
    if [ -n "$cap" ]; then
        im "$WORK/_c.png" -gravity southwest "${FONTA[@]}" \
           -pointsize $(( w/28 )) -fill "$PAPER" -annotate +$(( w/28 ))+$(( h/22 )) "$cap" \
           -fill "$AMBER" -pointsize $(( w/70 )) -annotate +$(( w/28 ))+$(( h/60 )) "media ripping & preservation" \
           "$out"
    else
        cp "$WORK/_c.png" "$out"
    fi
}

C="$CFG/includes.chroot"
mkdir -p "$C/usr/share/plymouth/themes/meimeios" \
         "$C/usr/share/backgrounds/meimeios" \
         "$C/usr/share/meimeios" "$C/usr/share/pixmaps" \
         "$CFG/bootloaders/isolinux" "$CFG/bootloaders/grub-pc" "$CFG/hooks/normal"

# ---------- plymouth -----------------------------------------------------
cp "$WORK/logo-512.png" "$C/usr/share/plymouth/themes/meimeios/logo.png"
cover "${PHOTOS[0]:-}" 1920 1080 "$C/usr/share/plymouth/themes/meimeios/background.png"
cat > "$C/usr/share/plymouth/themes/meimeios/meimeios.plymouth" <<'EOF'
[Plymouth Theme]
Name=meimeios
Description=mei mei boot splash
ModuleName=script
[script]
ImageDir=/usr/share/plymouth/themes/meimeios
ScriptFile=/usr/share/plymouth/themes/meimeios/meimeios.script
EOF
cat > "$C/usr/share/plymouth/themes/meimeios/meimeios.script" <<'EOF'
bg = Image("background.png"); sw = Window.GetWidth(); sh = Window.GetHeight();
s = Sprite(bg.Scale(sw, sh)); s.SetZ(-100);
l.image = Image("logo.png"); l.s = Sprite(l.image);
l.s.SetX(sw/2 - l.image.GetWidth()/2); l.s.SetY(sh/2 - l.image.GetHeight()/2);
p = 0;
fun refresh() { p++; l.s.SetOpacity(0.75 + Math.Sin(p/18) * 0.25); }
Plymouth.SetRefreshFunction(refresh);
m.s = Sprite(); m.s.SetX(24); m.s.SetY(sh - 42);
fun msg(t) { m.s.SetImage(Image.Text(t, 0.96, 0.93, 0.86)); }
Plymouth.SetMessageFunction(msg);
EOF
cat > "$CFG/hooks/normal/0850-plymouth-default.hook.chroot" <<'EOF'
#!/bin/sh
set -e
echo "P: meimeios: default plymouth theme"
mkdir -p /etc/plymouth
printf '[Daemon]\nTheme=meimeios\nShowDelay=0\n' > /etc/plymouth/plymouthd.conf
plymouth-set-default-theme meimeios 2>/dev/null || true
update-initramfs -u || true
EOF
chmod +x "$CFG/hooks/normal/0850-plymouth-default.hook.chroot"

# ---------- bootloader splashes ----------------------------------------
cover "${PHOTOS[0]:-}" 1920 1080 "$CFG/bootloaders/grub-pc/splash.png" "mei mei"
cover "${PHOTOS[0]:-}" 640 480 "$WORK/iso.png" "mei mei"
im "$WORK/iso.png" -colors 240 -depth 8 PNG8:"$CFG/bootloaders/isolinux/splash.png"

# ---------- wallpapers (all photos) ----------------------------------------
i=0
if [ "${#PHOTOS[@]}" -gt 0 ]; then
    : > "$C/usr/share/backgrounds/meimeios/list"
    for p in "${PHOTOS[@]}"; do
        i=$((i+1)); n=$(printf '%02d' "$i")
        cover "$p" 3840 2160 "$C/usr/share/backgrounds/meimeios/wall-$n.jpg" ""
        echo "/usr/share/backgrounds/meimeios/wall-$n.jpg" >> "$C/usr/share/backgrounds/meimeios/list"
        [ "$i" -ge 12 ] && break
    done
    cp "$C/usr/share/backgrounds/meimeios/wall-01.jpg" "$C/usr/share/backgrounds/meimeios/wallpaper.jpg"
else
    cover "" 3840 2160 "$C/usr/share/backgrounds/meimeios/wallpaper.jpg" "mei mei"
fi

# ---------- greeter (prefer a costume photo) --------------------------------
im \( "$( [ -n "$GREETER_SRC" ] && echo "$GREETER_SRC" || echo "xc:$INK" )" \) 2>/dev/null \
   -auto-orient -resize 1920x1080^ -gravity center -extent 1920x1080 \
   \( -size 1920x1080 gradient:"rgba(0,0,0,0.35)"-"rgba(0,0,0,0.8)" \) -compose over -composite \
   "${FONTA[@]}" -gravity north -fill "$PAPER" -pointsize 84 \
   -annotate +0+120 "meimeios" \
   "$C/usr/share/backgrounds/meimeios/greeter.png" 2>/dev/null || \
   cover "$GREETER_SRC" 1920 1080 "$C/usr/share/backgrounds/meimeios/greeter.png" "meimeios"

# ---------- generic logo / favicon --------------------------------------
cp "$WORK/logo-1024.png" "$C/usr/share/meimeios/logo.png"
cp "$WORK/logo-256.png"  "$C/usr/share/meimeios/logo-256.png"
cp "$WORK/logo-128.png"  "$C/usr/share/meimeios/logo-128.png"
cp "$WORK/logo-64.png"   "$C/usr/share/meimeios/favicon.png"
cp "$WORK/logo-256.png"  "$C/usr/share/pixmaps/meimeios.png"
if [ "$FLAVOR" = server ]; then
    mkdir -p "$C/opt/meimeios/casaos-brand"
    cp "$WORK/logo-512.png" "$C/opt/meimeios/casaos-brand/logo.png"
    cp "$WORK/logo-64.png"  "$C/opt/meimeios/casaos-brand/favicon.png"
fi

# ---------- hand-made overrides from branding/dist/ ------------------------
ov() { [ -f "$DIST/$1" ] || return 0; mkdir -p "$(dirname "$2")"; cp -f "$DIST/$1" "$2"; echo "branding: override $1"; }
ov grub-background.png "$CFG/bootloaders/grub-pc/splash.png"
ov isolinux-splash.png "$CFG/bootloaders/isolinux/splash.png"
ov wallpaper.png       "$C/usr/share/backgrounds/meimeios/wallpaper.jpg"
ov greeter.png         "$C/usr/share/backgrounds/meimeios/greeter.png"
ov icon-512.png        "$C/usr/share/meimeios/logo.png"
ov plymouth-logo.png   "$C/usr/share/plymouth/themes/meimeios/logo.png"

echo "branding: done ($FLAVOR, font=$FONT, photos=${#PHOTOS[@]})"
