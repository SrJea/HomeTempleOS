#!/bin/sh
# Proton VPN + Mullvad from their official repos. Opt-in.
#   sudo touch /etc/hometempleos/optin-vpn   (or use `hometempleos-setup`)
set -e
[ -e /etc/hometempleos/optin-vpn ] || { echo "vpn: not enabled"; exit 0; }
export DEBIAN_FRONTEND=noninteractive

# --- Proton VPN ---
if ! command -v protonvpn-app >/dev/null 2>&1 && ! dpkg -s proton-vpn-gnome-desktop >/dev/null 2>&1; then
    for v in 1.0.8 1.0.7 1.0.6 1.0.3; do
        f="protonvpn-stable-release_${v}_all.deb"
        if curl -fsSL "https://repo.protonvpn.com/debian/dists/stable/main/binary-all/$f" -o "/tmp/$f"; then
            dpkg -i "/tmp/$f" && break
        fi
    done
    apt-get update -qq || true
    apt-get install -y proton-vpn-gnome-desktop || echo "W: proton vpn install failed"
fi

# --- Mullvad ---
if ! dpkg -s mullvad-vpn >/dev/null 2>&1; then
    install -d -m 0755 /etc/apt/keyrings
    curl -fsSL https://repository.mullvad.net/deb/mullvad-keyring.asc \
        -o /etc/apt/keyrings/mullvad-keyring.asc || true
    echo "deb [signed-by=/etc/apt/keyrings/mullvad-keyring.asc arch=amd64] https://repository.mullvad.net/deb/stable stable main" \
        > /etc/apt/sources.list.d/mullvad.list
    apt-get update -qq || true
    apt-get install -y mullvad-vpn || echo "W: mullvad install failed"
fi
echo "vpn: done"
