#!/bin/sh
# DCP-o-matic - Digital Cinema Package creation/inspection (OpenDCP is dead).
# Opt-in.  sudo touch /etc/hometempleos/optin-dcp
set -e
[ -e /etc/hometempleos/optin-dcp ] || { echo "dcp: not enabled"; exit 0; }
dpkg -s dcpomatic >/dev/null 2>&1 && { echo "dcp: present"; exit 0; }

codename=$(. /etc/os-release; echo "${DEBIAN_BASE:-trixie}")
url="https://dcpomatic.com/dl.php?id=dcpomatic-latest-debian-${codename}"
if curl -fsSL "$url" -o /tmp/dcpomatic.deb; then
    export DEBIAN_FRONTEND=noninteractive
    apt-get install -y /tmp/dcpomatic.deb || dpkg -i /tmp/dcpomatic.deb || echo "W: dcpomatic install failed"
else
    echo "W: dcpomatic download failed - see https://dcpomatic.com/download"
fi
