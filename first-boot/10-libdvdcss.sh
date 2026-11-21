#!/bin/sh
# Build & install libdvdcss locally via Debian's contrib helper `libdvd-pkg`.
# OPT-IN: only runs if the operator has explicitly accepted responsibility.
#   hometempleos-enable-drm      (creates /etc/hometempleos/optin-drm)
set -e

if [ ! -e /etc/hometempleos/optin-drm ]; then
    echo "libdvdcss: not enabled. Run 'sudo hometempleos-enable-drm' to build it."
    exit 0
fi
if ! dpkg -s libdvd-pkg >/dev/null 2>&1; then
    echo "libdvdcss: libdvd-pkg helper not present; skipping."
    exit 0
fi
if dpkg -s libdvdcss2 >/dev/null 2>&1; then
    echo "libdvdcss: already installed."
    exit 0
fi

export DEBIAN_FRONTEND=noninteractive
echo "libdvdcss: building from source via libdvd-pkg ..."
dpkg-reconfigure libdvd-pkg || {
    echo "libdvdcss: build failed (network? build-deps?)."
    exit 1
}
echo "libdvdcss: $(dpkg -s libdvdcss2 2>/dev/null | awk '/^Version:/{print $2}')"
