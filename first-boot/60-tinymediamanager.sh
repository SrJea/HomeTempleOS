#!/bin/sh
# tinyMediaManager (proprietary Java; free tier is source-limited). Opt-in.
# Prefer MediaElch / Kodi (open source, unlimited) - see 70-mediaelch.sh.
#   sudo touch /etc/hometempleos/optin-tmm
set -e
[ -e /etc/hometempleos/optin-tmm ] || { echo "tmm: not enabled (use MediaElch instead)"; exit 0; }
DEST=/opt/tinyMediaManager
[ -x "$DEST/tinyMediaManager" ] && { echo "tmm: present"; exit 0; }

export DEBIAN_FRONTEND=noninteractive
apt-get install -y --no-install-recommends default-jre-headless || true
mkdir -p "$DEST"
url=$(curl -fsSL https://release.tinymediamanager.org/build/ 2>/dev/null \
      | grep -oE 'tinyMediaManager-[0-9.]+-linux-amd64\.tar\.xz' | sort -V | tail -n1)
[ -n "$url" ] && url="https://release.tinymediamanager.org/build/$url"
[ -n "$url" ] || url="https://release.tinymediamanager.org/build/tinyMediaManager-linux-amd64.tar.xz"
if curl -fsSL "$url" -o /tmp/tmm.txz && tar -xf /tmp/tmm.txz -C /opt; then
    ln -sf "$DEST/tinyMediaManager" /usr/local/bin/tinymediamanager
    echo "tmm: installed"
else
    echo "W: tmm download failed"
fi
