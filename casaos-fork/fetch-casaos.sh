#!/bin/bash
# Build time: download the pinned CasaOS release tarballs so the ISO can
# install CasaOS on first boot with NO network access.
#
#   fetch-casaos.sh <dest-dir>
#
# Downloads are cached in $HOMETEMPLEOS_CACHE/casaos (kept between builds) and
# every tarball is integrity-checked before it's copied into <dest-dir>.
set -euo pipefail

HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
DEST=${1:?usage: $0 <dest-dir>}
ARCH=${HOMETEMPLEOS_CASAOS_ARCH:-amd64}
CACHE=${HOMETEMPLEOS_CACHE:-/var/tmp/hometempleos-build/cache}/casaos
LIST=${HOMETEMPLEOS_CASAOS_LIST:-$HERE/casaos-packages.list}
BASE=${HOMETEMPLEOS_CASAOS_MIRROR:-https://github.com}

mkdir -p "$DEST" "$CACHE"
rm -f "$DEST"/*.tar.gz

n=0
while read -r repo tag asset; do
    case "$repo" in ''|'#'*) continue ;; esac
    asset=${asset//\{ARCH\}/$ARCH}
    f="$CACHE/$asset"
    if ! tar -tzf "$f" >/dev/null 2>&1; then
        url="$BASE/$repo/releases/download/$tag/$asset"
        echo "   get $url"
        curl -fsSL --retry 3 --retry-delay 2 -o "$f.part" "$url"
        tar -tzf "$f.part" >/dev/null || { rm -f "$f.part"; echo "!! $asset is not a valid tarball" >&2; exit 1; }
        mv -f "$f.part" "$f"
    fi
    cp -f "$f" "$DEST/"
    n=$((n + 1))
done < "$LIST"

# uninstaller (optional - the install works without it)
curl -fsSL --retry 2 -o "$DEST/casaos-uninstall" \
    https://raw.githubusercontent.com/IceWhaleTech/get/main/casaos-uninstall 2>/dev/null \
    || rm -f "$DEST/casaos-uninstall"

cp -f "$LIST" "$DEST/packages.list"
echo "   $n CasaOS packages staged in $DEST ($(du -sh "$DEST" | cut -f1))"
