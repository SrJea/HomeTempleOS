#!/bin/bash
# First boot: install CasaOS OFFLINE from the release tarballs baked into the
# ISO (/opt/hometempleos/casaos/pkg, staged by fetch-casaos.sh at build time),
# rebrand it and merge the HomeTempleOS app store. Idempotent.
#
# Why not the upstream installer any more? It failed on HomeTempleOS in two ways:
#   1. IceWhaleTech/get@main casaos.sh is the 2022 single-package installer:
#      it asks for linux-amd64-casaos.tar.gz, but v0.4.x releases are split
#      into 9 versioned packages (linux-amd64-casaos-v0.4.15.tar.gz, gateway,
#      message-bus, ...) -> "Download failed".
#   2. Its dependency check wants a `samba` command. On Debian 13 /usr/sbin/samba
#      lives in samba-ad-dc (the `samba` package ships smbd), so the check fails
#      right after installing samba -> "Dependency samba installation failed".
# It also needed the network on first boot, which this edition must not.
# This script does what the current upstream installer does (extract, run
# migration + setup scripts, copy sysroot, start services) from local files.
set -uo pipefail
LOG=/var/log/hometempleos-casaos.log
exec > >(tee -a "$LOG") 2>&1
echo "=== hometempleos-casaos install $(date -Is) ==="

HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
PKG=${HOMETEMPLEOS_CASAOS_PKG:-$HERE/pkg}
DONE=/var/lib/hometempleos/.casaos-done
mkdir -p /var/lib/hometempleos

SERVICES=(casaos-gateway casaos-message-bus casaos-user-service casaos-local-storage
          casaos-app-management casaos)   # casaos last, like upstream

die() { echo "!! $*"; exit 1; }

if ! ls "$PKG"/linux-*.tar.gz >/dev/null 2>&1; then
    echo "no baked packages in $PKG - trying to download them (needs network)"
    "$HERE/fetch-casaos.sh" "$PKG" || die "no CasaOS packages and no network"
fi

command -v docker >/dev/null || die "docker missing"
systemctl is-active -q docker || systemctl start docker || die "docker not running"

# --- extract --------------------------------------------------------------
TMP=$(mktemp -d /tmp/casaos-install.XXXXXX)
trap 'rm -rf "$TMP"' EXIT
for t in "$PKG"/linux-*.tar.gz; do
    echo ":: extract $(basename "$t")"
    tar -xzf "$t" -C "$TMP" || die "corrupt package $t"
done
BUILD="$TMP/build"
[ -d "$BUILD/sysroot" ] || die "packages have no build/sysroot"

for s in "${SERVICES[@]}"; do systemctl stop "$s" 2>/dev/null || true; done

# --- migrations (no-ops on a fresh system) ----------------------------------
for m in "$BUILD"/scripts/migration/script.d/*.sh; do
    [ -f "$m" ] || continue
    echo ":: migration $(basename "$m")"
    bash "$m" || echo "W: $(basename "$m") failed (continuing)"
done

# --- files ---------------------------------------------------------------
mkdir -p /var/lib/casaos
( cd "$BUILD/sysroot" && find . -type f | cut -c2- ) > /var/lib/casaos/manifest
cp -rf "$BUILD"/sysroot/* / || die "copying sysroot failed"
[ -f "$PKG/casaos-uninstall" ] && install -m 0755 "$PKG/casaos-uninstall" /usr/bin/casaos-uninstall

# --- per-module setup (config from samples, systemctl enable) ----------------
# they pick their config by /etc/os-release ID, falling back to ID_LIKE=debian
for s in "$BUILD"/scripts/setup/script.d/*.sh; do
    [ -f "$s" ] || continue
    echo ":: setup $(basename "$s")"
    bash "$s" || die "setup $(basename "$s") failed"
done
[ -f /etc/casaos/start.d/register-ui-events.sh ] && chmod +x /etc/casaos/start.d/register-ui-events.sh

# udevil automount under /DATA (what upstream's Configuration_Addons does)
if [ -f /etc/udevil/udevil.conf ]; then
    id devmon >/dev/null 2>&1 || { useradd -M -u 300 devmon 2>/dev/null || useradd -M devmon; usermod -L devmon; }
    systemctl enable devmon@devmon 2>/dev/null || true
    systemctl start devmon@devmon 2>/dev/null || true
fi

# --- HomeTempleOS app store: merged into the built-in (offline) default store ----
STORE=/var/lib/casaos/appstore/default
mkdir -p "$STORE/Apps"
# ours replace upstream apps of the same name (Jellyfin vs jellyfin, ...):
# two store entries with one compose name would clash on install
for app in "$HERE"/app-store/Apps/*/; do
    n=$(basename "$app")
    find "$STORE/Apps" -mindepth 1 -maxdepth 1 -type d -iname "$n" -exec rm -rf {} +
    cp -rf "$app" "$STORE/Apps/$n"
done
if [ -f "$STORE/category-list.json" ] && command -v jq >/dev/null; then
    jq -s '(.[0] | map(select(.name != "hometempleos"))) + .[1]' \
        "$STORE/category-list.json" "$HERE/app-store/category-list.json" > "$STORE/category-list.json.new" \
        && mv -f "$STORE/category-list.json.new" "$STORE/category-list.json"
else
    cp -f "$HERE/app-store/category-list.json" "$STORE/category-list.json"
fi

# --- start ---------------------------------------------------------------
systemctl daemon-reload
for s in "${SERVICES[@]}"; do
    echo ":: start $s"
    systemctl enable "$s" 2>/dev/null || true
    systemctl start "$s" || echo "W: $s did not start"
done

"$HERE/rebrand.sh" || echo "W: rebrand step had problems"

failed=0
for s in "${SERVICES[@]}"; do
    systemctl is-active -q "$s" || { echo "!! $s is not running"; failed=1; }
done
[ "$failed" = 0 ] || die "some CasaOS services failed - see journalctl -u <service>"

touch "$DONE"
ip=$(hostname -I 2>/dev/null | awk '{print $1}')
port=$(sed -n 's/^port=//p' /etc/casaos/gateway.ini 2>/dev/null)
echo "=== done. dashboard: http://${ip:-<this-host>}${port:+:$port}  setup: http://${ip:-<this-host>}:8731 ==="
