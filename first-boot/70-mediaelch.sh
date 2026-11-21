#!/bin/sh
# MediaElch - open-source media manager with unlimited scrapers (the OSS
# alternative to tinyMediaManager). Not packaged / not on Flathub -> AppImage.
set -e
dpkg -s xfce4 >/dev/null 2>&1 || { echo "mediaelch: desktop-only, skipping"; exit 0; }
DEST=/opt/mediaelch
BIN=/usr/local/bin/mediaelch
[ -x "$BIN" ] && { echo "mediaelch: present"; exit 0; }
command -v curl >/dev/null || exit 0

mkdir -p "$DEST"
url=$(curl -fsSL https://api.github.com/repos/Komet/MediaElch/releases/latest 2>/dev/null \
      | grep -oE 'https://[^"]*x86_64\.AppImage' | head -n1)
[ -n "$url" ] || url="https://github.com/Komet/MediaElch/releases/latest/download/MediaElch_linux_x86_64.AppImage"
if curl -fsSL "$url" -o "$DEST/MediaElch.AppImage"; then
    chmod +x "$DEST/MediaElch.AppImage"
    ln -sf "$DEST/MediaElch.AppImage" "$BIN"
    cat > /usr/share/applications/mediaelch.desktop <<'EOF'
[Desktop Entry]
Type=Application
Name=MediaElch
Comment=Media manager / scraper (OSS tinyMediaManager alternative)
Exec=mediaelch
Icon=/usr/share/hometempleos/logo-128.png
Categories=AudioVideo;
EOF
    echo "mediaelch: installed"
else
    echo "W: mediaelch download failed"
fi
