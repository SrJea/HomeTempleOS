#!/bin/sh
# MakeMKV is proprietary and NOT redistributable inside the image.
# This fetches the current source tarballs from makemkv.com and builds them
# locally. OPT-IN only.
set -e

if [ ! -e /etc/hometempleos/optin-drm ]; then
    echo "MakeMKV: not enabled. Run 'sudo hometempleos-enable-drm' first."
    exit 0
fi
if command -v makemkv >/dev/null 2>&1 || [ -x /usr/bin/makemkvcon ]; then
    echo "MakeMKV: already installed."
    exit 0
fi

VER_FILE=/etc/hometempleos/makemkv-version
VER=$(cat "$VER_FILE" 2>/dev/null || echo "")
if [ -z "$VER" ]; then
    # discover latest from the forum announcement page
    VER=$(curl -fsSL https://www.makemkv.com/download/ 2>/dev/null \
          | grep -oE 'makemkv-(bin|oss)-[0-9]+\.[0-9]+\.[0-9]+\.tar\.gz' \
          | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -n1)
fi
[ -n "$VER" ] || { echo "MakeMKV: could not determine version; set it in $VER_FILE"; exit 1; }
echo "MakeMKV: building $VER"

export DEBIAN_FRONTEND=noninteractive
apt-get update -qq || true
apt-get install -y --no-install-recommends \
    build-essential pkg-config libc6-dev libssl-dev libexpat1-dev \
    libavcodec-dev libgl1-mesa-dev qtbase5-dev zlib1g-dev \
    libqt5svg5-dev libdrm-dev || true

TMP=$(mktemp -d)
cd "$TMP"
for pkg in oss bin; do
    curl -fsSLO "https://www.makemkv.com/download/makemkv-${pkg}-${VER}.tar.gz"
    tar xf "makemkv-${pkg}-${VER}.tar.gz"
done
( cd "makemkv-oss-${VER}" && ./configure >/dev/null && make -j"$(nproc)" && make install )
( cd "makemkv-bin-${VER}" && mkdir -p tmp && echo accepted > tmp/eula_accepted && make -j"$(nproc)" && make install )
cd /
rm -rf "$TMP"
echo "MakeMKV: installed. Enter your (free beta) key in the GUI or ~/.MakeMKV/settings.conf"
