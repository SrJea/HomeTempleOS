#!/bin/sh
# HomeTempleOS image builder - dispatcher.
#
#   ./build.sh nas         server edition: Immich, Samba, files, sync, backups
#   ./build.sh media       server edition: *arr stack, Jellyfin, Dispatcharr
#   ./build.sh companion   server edition: light helper box for a Jellyfin on
#                          another machine (*arr, Dispatcharr, Jellyseerr; no CasaOS)
#   ./build.sh server      all server editions (nas + media + companion)
#   ./build.sh desktop     XFCE archivist workstation (capture/rip/preserve media)
#   ./build.sh device      XFCE software & device preservation workstation
#                          (mobile backup/restore, consented forensics, VMs)
#   ./build.sh all         everything
#
# Picks a Linux builder automatically:
#   1. native  - we're already root on Debian with `lb` available
#   2. docker  - a running Docker daemon (image built from docker/Dockerfile)
#   3. wsl     - Windows host with a `Debian` WSL distro
#
# The chroot is always assembled on a real Linux fs (never the Windows drive);
# only the finished ISO is copied back to ./out/.
set -eu

REPO_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
. "$REPO_DIR/settings/common.env"
# build id for every edition of this run (docker/wsl builders can't see .git reliably)
HOMETEMPLEOS_BUILD="${HOMETEMPLEOS_BUILD:-$(git -C "$REPO_DIR" rev-parse --short HEAD 2>/dev/null || echo local)}"
export HOMETEMPLEOS_BUILD

usage() { echo "usage: $0 {nas|media|companion|server|desktop|device|all}" >&2; exit 2; }
[ $# -ge 1 ] || usage
TARGET=$1

# prints "<flavor>:<stack>" words; stack is empty for desktop
flavors_for() {
    case "$1" in
        nas|media|companion) echo "server:$1" ;;
        server) echo "server:nas server:media server:companion" ;;
        desktop) echo "desktop:archivist" ;;
        device) echo "desktop:device" ;;
        all|both) echo "server:nas server:media server:companion desktop:archivist desktop:device" ;;
        *) usage ;;
    esac
}

# --- host -> linux path helper (/f/x -> /mnt/f/x) for the WSL hop -------------
to_wsl_path() {
    printf '%s\n' "$1" | sed -E 's#^/([a-zA-Z])/#/mnt/\1/#'
}

have_docker() { command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; }
have_native_lb() { [ "$(id -u 2>/dev/null || echo 1)" = 0 ] && command -v lb >/dev/null 2>&1; }
have_wsl() { command -v wsl.exe >/dev/null 2>&1 && wsl.exe -l -q 2>/dev/null | tr -d '\r\0' | grep -qx "Debian"; }

run_native() {
    echo "==> builder: native (root + live-build on this host)"
    for fs in $(flavors_for "$TARGET"); do
        HOMETEMPLEOS_FLAVOR="${fs%%:*}" HOMETEMPLEOS_STACK="${fs#*:}" "$REPO_DIR/scripts/build-core.sh"
    done
}

run_docker() {
    echo "==> builder: docker"
    IMG="hometempleos-builder:$HOMETEMPLEOS_SUITE"
    docker build -t "$IMG" "$REPO_DIR/docker"
    mkdir -p "$REPO_DIR/out"
    for fs in $(flavors_for "$TARGET"); do
        docker run --rm --privileged \
            -e HOMETEMPLEOS_FLAVOR="${fs%%:*}" \
            -e HOMETEMPLEOS_STACK="${fs#*:}" \
            -e HOMETEMPLEOS_PREBAKE_IMAGES="${HOMETEMPLEOS_PREBAKE_IMAGES:-0}" \
            -e HOMETEMPLEOS_VERSION="${HOMETEMPLEOS_VERSION:-}" \
            -e HOMETEMPLEOS_BUILD="$HOMETEMPLEOS_BUILD" \
            -e HOMETEMPLEOS_SUITE="$HOMETEMPLEOS_SUITE" \
            -e HOMETEMPLEOS_WORK=/build \
            -e HOMETEMPLEOS_SKIP_FMHY="${HOMETEMPLEOS_SKIP_FMHY:-0}" \
            -v "$REPO_DIR:/repo" \
            -w /repo \
            "$IMG" /repo/scripts/build-core.sh
    done
}

run_wsl() {
    echo "==> builder: wsl (-d Debian)"
    WREPO=$(to_wsl_path "$REPO_DIR")
    for fs in $(flavors_for "$TARGET"); do
        wsl.exe -d Debian -u root -- env \
            HOMETEMPLEOS_FLAVOR="${fs%%:*}" \
            HOMETEMPLEOS_STACK="${fs#*:}" \
            HOMETEMPLEOS_PREBAKE_IMAGES="${HOMETEMPLEOS_PREBAKE_IMAGES:-0}" \
            HOMETEMPLEOS_VERSION="${HOMETEMPLEOS_VERSION:-}" \
            HOMETEMPLEOS_BUILD="$HOMETEMPLEOS_BUILD" \
            HOMETEMPLEOS_SUITE="$HOMETEMPLEOS_SUITE" \
            HOMETEMPLEOS_SKIP_FMHY="${HOMETEMPLEOS_SKIP_FMHY:-0}" \
            HOMETEMPLEOS_REPO_IS_DRVFS=1 \
            bash "$WREPO/scripts/build-core.sh"
    done
}

if [ "${HOMETEMPLEOS_BUILDER:-auto}" != auto ]; then
    "run_${HOMETEMPLEOS_BUILDER}"
elif have_native_lb; then run_native
elif have_docker;   then run_docker
elif have_wsl;      then run_wsl
else
    echo "no Linux builder found: need root+live-build, or Docker, or a 'Debian' WSL distro" >&2
    exit 1
fi

echo
echo "==> done. ISOs:"
ls -lh "$REPO_DIR/out"/*.iso 2>/dev/null || echo "  (none - check the log above)"
