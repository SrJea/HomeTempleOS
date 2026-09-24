#!/bin/bash
# First-boot: install CasaOS (pinned), rebrand it, register the preservation
# app store. Idempotent.
set -uo pipefail
LOG=/var/log/meimeios-casaos.log
exec > >(tee -a "$LOG") 2>&1
echo "=== meimeios-casaos install $(date -Is) ==="

HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
# IceWhaleTech/get's own tags are pre-release installer-script versions
# (e.g. v0.4.4-alpha3), NOT the CasaOS app version - pin one of those if you
# need reproducibility, empty/unset just tracks their main branch.
VER="${MEIMEIOS_CASAOS_VERSION:-}"
DONE=/var/lib/meimeios/.casaos-done
mkdir -p /var/lib/meimeios
export TERM="${TERM:-linux}"

if [ -x /usr/bin/casaos ] || systemctl list-unit-files 2>/dev/null | grep -q '^casaos'; then
    echo "CasaOS already present."
else
    command -v docker >/dev/null || { echo "docker missing"; exit 1; }
    if [ -n "$VER" ]; then
        url="https://raw.githubusercontent.com/IceWhaleTech/get/${VER}/casaos.sh"
        curl -fsSL "$url" -o /tmp/casaos.sh || { echo "pin $VER not found, falling back to main"; VER=""; }
    fi
    if [ -z "$VER" ]; then
        curl -fsSL "https://raw.githubusercontent.com/IceWhaleTech/get/main/casaos.sh" -o /tmp/casaos.sh \
            || curl -fsSL https://get.casaos.io -o /tmp/casaos.sh || exit 1
    fi

    # The upstream installer asks "continue anyway?" for a few things (low
    # disk space, untested distro, ...) - fine interactively, but this runs
    # unattended from systemd (no controlling tty) where that always fails
    # and aborts the whole install. The confirmation mechanism itself isn't
    # stable across versions - one revision used `select ... < /dev/tty`,
    # another (current get.casaos.io) uses `whiptail`, so patching one
    # specific mechanism keeps breaking again on the next fetch. Cover both:
    #   1. explicitly skip the disk-space gate (meimeios has its own low-RAM
    #      handling, see first-boot/35-lowmem.sh - this isn't its job)
    #   2. redirect any leftover '< /dev/tty' read at /dev/null: `select`
    #      hits EOF immediately and falls through without running either
    #      branch, i.e. proceeds instead of blocking
    #   3. shadow `whiptail` on PATH with a stub that always exits 0 (= Yes),
    #      so every `if (whiptail ...); then` takes the "continue" branch,
    #      whatever the dialog says - version-agnostic, still works if
    #      upstream adds more such prompts later
    sed -i 's/^readonly MINIMUM_DISK_SIZE_GB=.*/readonly MINIMUM_DISK_SIZE_GB="0"/' /tmp/casaos.sh
    sed -i 's#< */dev/tty#< /dev/null#g' /tmp/casaos.sh

    FAKEBIN=$(mktemp -d)
    printf '#!/bin/sh\nexit 0\n' > "$FAKEBIN/whiptail"
    chmod +x "$FAKEBIN/whiptail"

    PATH="$FAKEBIN:$PATH" bash /tmp/casaos.sh; rc=$?
    rm -rf "$FAKEBIN"
    [ "$rc" -eq 0 ] || { echo "CasaOS installer failed (rc=$rc)"; exit 1; }
fi

# --- rebrand -------------------------------------------------------------------
"$HERE/rebrand.sh" || echo "W: rebrand step had problems"

# --- preservation app store -------------------------------------------------
if command -v casaos-cli >/dev/null 2>&1; then
    store_zip=/var/lib/meimeios/meimeios-appstore.zip
    ( cd "$HERE/app-store" && zip -qr "$store_zip" . )
    casaos-cli app-management register app-store "file://$store_zip" \
        || casaos-cli app-management register app-store "$store_zip" \
        || echo "W: could not register app store (add it from the UI: $store_zip)"
fi

touch "$DONE"
ip=$(hostname -I 2>/dev/null | awk '{print $1}')
echo "=== done. dashboard: http://${ip:-<this-host>} ==="
