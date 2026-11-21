#!/bin/sh
# OpenSuperClone (successor to HDDSuperClone) - imaging of failing drives with
# smarter head/zone handling than ddrescue. Builds a kernel module: EXPERIMENTAL,
# may not load on the running kernel. Opt-in.
#   sudo touch /etc/hometempleos/optin-supclone
set -e
[ -e /etc/hometempleos/optin-supclone ] || { echo "supclone: not enabled"; exit 0; }
command -v opensuperclone >/dev/null 2>&1 && { echo "supclone: present"; exit 0; }

export DEBIAN_FRONTEND=noninteractive
apt-get install -y --no-install-recommends \
    build-essential "linux-headers-$(uname -r)" git dkms libncurses-dev || true

TMP=$(mktemp -d); cd "$TMP"
if git clone --depth 1 https://github.com/ISpillMyDrink/OpenSuperClone . 2>/dev/null; then
    if [ -f install.sh ]; then
        sh install.sh || echo "W: OpenSuperClone install returned non-zero (kernel module?)"
    else
        make && make install || echo "W: OpenSuperClone build failed"
    fi
    echo "supclone: attempted install - check 'opensuperclone --version'"
else
    echo "W: OpenSuperClone clone failed"
fi
cd /; rm -rf "$TMP"
