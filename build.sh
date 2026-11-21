#!/bin/sh
# HomeTempleOS image builder - dispatcher.
#
#   ./build.sh server      every server app; the setup assistant picks the role
#                          (media box, light helper for a remote Jellyfin, home cloud…)
#   ./build.sh nas         NAS only: photos, files, sync, backups, Nextcloud
#   ./build.sh desktop     the free desktop (media + software/device preservation)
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

usage() { echo "usage: $0 {server|nas|desktop|all}" >&2; exit 2; }
[ $# -ge 1 ] || usage
TARGET=$1

# prints "<flavor>:<edition>" words
flavors_for() {
    case "$1" in
        server|media|companion) echo "server:server" ;;   # media/companion: pre-3.0 names
        nas) echo "server:nas" ;;
        desktop|device) echo "desktop:desktop" ;;
        all|both) echo "server:server server:nas desktop:desktop" ;;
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
