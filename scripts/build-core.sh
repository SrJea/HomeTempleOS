#!/usr/bin/env bash
# Runs INSIDE a Linux root shell (native / docker / wsl). Assembles the
# live-build tree for one edition and produces an ISO in <repo>/out/.
set -euo pipefail

REPO_DIR=$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
. "$REPO_DIR/settings/common.env"

FLAVOR="${HOMETEMPLEOS_FLAVOR:-server}"
case "$FLAVOR" in server|desktop) ;; *) echo "bad HOMETEMPLEOS_FLAVOR=$FLAVOR" >&2; exit 2;; esac
. "$REPO_DIR/settings/${FLAVOR}.env"

# server editions differ only in which container stack is preconfigured
HOMETEMPLEOS_STACK="${HOMETEMPLEOS_STACK:-}"
if [ "$FLAVOR" = server ]; then
    HOMETEMPLEOS_STACK="${HOMETEMPLEOS_STACK:-media}"
    case "$HOMETEMPLEOS_STACK" in nas|media|companion) ;; *) echo "bad HOMETEMPLEOS_STACK=$HOMETEMPLEOS_STACK (nas|media|companion)" >&2; exit 2;; esac
    HOMETEMPLEOS_ISO_SUFFIX="server-$HOMETEMPLEOS_STACK"
    # companion = light helper box: no CasaOS (its 6 Go services cost RAM a
    # 2-4 GB machine needs); the setup page is the UI. HOMETEMPLEOS_CASAOS=1 forces it.
    if [ "$HOMETEMPLEOS_STACK" = companion ]; then HOMETEMPLEOS_CASAOS="${HOMETEMPLEOS_CASAOS:-0}"; fi
    EDITION="$FLAVOR-$HOMETEMPLEOS_STACK"
else
    # desktop variants (carried in the same HOMETEMPLEOS_STACK slot):
    #   archivist - the media capture/rip/preservation workstation (default)
    #   device    - software & device preservation (mobile backup/restore,
    #               consented forensics, VMs); no media apps
    HOMETEMPLEOS_STACK="${HOMETEMPLEOS_STACK:-archivist}"
    case "$HOMETEMPLEOS_STACK" in archivist|device) ;; *) echo "bad desktop variant HOMETEMPLEOS_STACK=$HOMETEMPLEOS_STACK (archivist|device)" >&2; exit 2;; esac
    if [ "$HOMETEMPLEOS_STACK" = archivist ]; then
        EDITION="desktop"   # unchanged: keeps the existing ISO name (desktop-xfce)
    else
        EDITION="desktop-$HOMETEMPLEOS_STACK"
        HOMETEMPLEOS_ISO_SUFFIX="desktop-$HOMETEMPLEOS_STACK"
    fi
fi
HOMETEMPLEOS_CASAOS="${HOMETEMPLEOS_CASAOS:-1}"

# edition version from settings/versions.env (HOMETEMPLEOS_VERSION in the env wins)
case "$EDITION" in
    server-nas)       ed_ver="$HOMETEMPLEOS_VERSION_NAS" ;;
    server-media)     ed_ver="$HOMETEMPLEOS_VERSION_MEDIA" ;;
    server-companion) ed_ver="$HOMETEMPLEOS_VERSION_COMPANION" ;;
    desktop)          ed_ver="$HOMETEMPLEOS_VERSION_DESKTOP" ;;
    desktop-device)   ed_ver="$HOMETEMPLEOS_VERSION_DEVICE" ;;
    *)                ed_ver="$HOMETEMPLEOS_PLATFORM_VERSION" ;;
esac
HOMETEMPLEOS_VERSION="${HOMETEMPLEOS_VERSION:-$ed_ver}"
# build id: short commit (+ -dirty for uncommitted trees), for bug reports
if [ -z "${HOMETEMPLEOS_BUILD:-}" ]; then
    HOMETEMPLEOS_BUILD=$(git -c safe.directory='*' -C "$REPO_DIR" rev-parse --short HEAD 2>/dev/null || echo local)
    git -c safe.directory='*' -C "$REPO_DIR" diff --quiet HEAD 2>/dev/null || HOMETEMPLEOS_BUILD="$HOMETEMPLEOS_BUILD-dirty"
fi
export HOMETEMPLEOS_PLATFORM_VERSION HOMETEMPLEOS_BUILD
# companion runs the media compose stack (lite settings are the setup page's job)
STACK_DIR="$HOMETEMPLEOS_STACK"; [ "$STACK_DIR" = companion ] && STACK_DIR=media

export HOMETEMPLEOS_NAME HOMETEMPLEOS_PRETTY HOMETEMPLEOS_VERSION HOMETEMPLEOS_CODENAME \
       HOMETEMPLEOS_SUITE HOMETEMPLEOS_MIRROR HOMETEMPLEOS_MIRROR_SECURITY \
       HOMETEMPLEOS_FLAVOR HOMETEMPLEOS_APT_RECOMMENDS HOMETEMPLEOS_BOOTAPPEND \
       HOMETEMPLEOS_DI="${HOMETEMPLEOS_DI:-live}" HOMETEMPLEOS_FMHY_PORT HOMETEMPLEOS_STACK EDITION

WORK="${HOMETEMPLEOS_WORK:-/var/tmp/hometempleos-build}/$EDITION"
export HOMETEMPLEOS_CACHE="${HOMETEMPLEOS_CACHE:-${HOMETEMPLEOS_WORK:-/var/tmp/hometempleos-build}/cache}"
OUT="$REPO_DIR/out"
LOG="$WORK/hometempleos-build.log"

# defensively strip CRLF from every helper script we will source/exec
find "$REPO_DIR" -type f \( -name '*.sh' -o -path '*/hooks/*' -o -path '*/first-boot/*' \
     -o -path '*/auto/*' \) -exec sed -i 's/\r$//' {} + 2>/dev/null || true

echo "############################################################"
echo "# HomeTempleOS  edition=$EDITION  version=$HOMETEMPLEOS_VERSION  platform=$HOMETEMPLEOS_PLATFORM_VERSION  build=$HOMETEMPLEOS_BUILD  suite=$HOMETEMPLEOS_SUITE"
echo "# work=$WORK"
echo "############################################################"

# --- sanity: WORK must be a real linux fs, not a 9p/drvfs windows mount -------
mkdir -p "$WORK"
fstype=$(stat -f -c %T "$WORK" || echo unknown)
case "$fstype" in
    9p|drvfs|cifs|v9fs|fuseblk)
        echo "FATAL: \$HOMETEMPLEOS_WORK is on '$fstype' - a chroot cannot live there." >&2
        echo "       Set HOMETEMPLEOS_WORK to an ext4/btrfs path inside the Linux fs." >&2
        exit 1 ;;
esac

# --- 1. builder dependencies ------------------------------------------------
need_pkgs=(live-build debootstrap squashfs-tools xorriso isolinux syslinux-common
          syslinux-utils grub-pc-bin grub-efi-amd64-bin grub-common mtools
          dosfstools ca-certificates curl wget git rsync imagemagick jq
          apt-transport-https gnupg python3)
[ "${HOMETEMPLEOS_PREBAKE_IMAGES:-0}" = 1 ] && need_pkgs+=(skopeo)
# archivist desktop: Tracker Studio's npm dependencies are installed at build time
[ "$FLAVOR" = desktop ] && [ "$HOMETEMPLEOS_STACK" != device ] && need_pkgs+=(nodejs npm)
missing=()
for p in "${need_pkgs[@]}"; do dpkg -s "$p" >/dev/null 2>&1 || missing+=("$p"); done
if ((${#missing[@]})); then
    echo "==> installing builder deps: ${missing[*]}"
    export DEBIAN_FRONTEND=noninteractive
    apt-get update -qq
    apt-get install -y --no-install-recommends "${missing[@]}"
fi

# --- 2. fresh config tree -------------------------------------------------------
rm -rf "$WORK/config" "$WORK/auto" "$WORK/.build" "$WORK/chroot" "$WORK/binary" \
       "$WORK/binary.modified" "$WORK"/live-image-* "$WORK"/*.iso
# stale locks from a killed run block 'lb bootstrap_cache' / 'lb build'
rm -f "$WORK/.lock" "$WORK"/chroot/.lock "$WORK"/cache/*.lock 2>/dev/null || true
find "$WORK" -maxdepth 2 -name '.lock' -delete 2>/dev/null || true
mkdir -p "$WORK/cache"                       # keep the pkg cache between runs
cp -a "$REPO_DIR/auto" "$WORK/auto"
sed -i 's/\r$//' "$WORK/auto/"* 2>/dev/null || true
chmod +x "$WORK/auto/"*

cd "$WORK"
echo "==> lb config"
lb config || { echo "FATAL: lb config failed" >&2; exit 1; }
[ -d "$WORK/config" ] || { echo "FATAL: lb config produced no config/ tree" >&2; exit 1; }

# --- 3. overlay our profiles onto config/ ------------------------------------
echo "==> overlay profiles: common + $FLAVOR"
rsync -a "$REPO_DIR/profiles/common/config/"   "$WORK/config/"
rsync -a "$REPO_DIR/profiles/$FLAVOR/config/"  "$WORK/config/"

# desktop "device" variant: strip the media desktop (apps, menus, launchers) and
# overlay profiles/desktop-device. The shared XFCE base (50-xfce) stays; the
# common preservation core (optical/DVD + disk-forensics CLI) is untouched.
if [ "$FLAVOR" = desktop ] && [ "$HOMETEMPLEOS_STACK" = device ]; then
    echo "==> desktop variant: device (dropping media apps, overlaying desktop-device)"
    CFG="$WORK/config"
    rm -f "$CFG"/package-lists/60-apps.list.chroot \
          "$CFG"/package-lists/61-extra.list.chroot
    rm -f "$CFG"/hooks/normal/0560-vrecord.hook.chroot
    for b in hometempleos-m3u-editor hometempleos-tracker-studio hometempleos-mediainfo-report hometempleos-scene-rename; do
        rm -f "$CFG/includes.chroot/usr/local/bin/$b"
    done
    for d in hometempleos-m3u-editor hometempleos-iptv-player hometempleos-jellyfin-docs \
             hometempleos-tracker-studio hometempleos-tracker-studio-red hometempleos-tracker-studio-local; do
        rm -f "$CFG/includes.chroot/usr/share/applications/$d.desktop"
    done
    # the archivist menu (rip/tag/edit/play submenus) and its directories are
    # replaced by the device profile's own menu
    rm -f "$CFG"/includes.chroot/etc/xdg/menus/applications-merged/hometempleos.menu
    rm -f "$CFG"/includes.chroot/usr/share/desktop-directories/hometempleos-*.directory
    # the media flathub first-run (LosslessCut/FreeTube/…) and its launcher
    rm -f "$CFG"/includes.chroot/etc/skel/.config/autostart/hometempleos-first-run.desktop \
          "$CFG"/includes.chroot/usr/local/bin/hometempleos-install-apps \
          "$CFG"/includes.chroot/usr/share/applications/hometempleos-apps.desktop
    rsync -a "$REPO_DIR/profiles/desktop-device/config/" "$CFG/"
fi

# authored-at-top-level content that belongs in the image rootfs
mkdir -p "$WORK/config/includes.chroot/opt/hometempleos/first-boot" \
         "$WORK/config/includes.chroot/usr/share/hometempleos/docs"
[ -d "$REPO_DIR/first-boot" ] && rsync -a "$REPO_DIR/first-boot/" "$WORK/config/includes.chroot/opt/hometempleos/first-boot/"
[ -d "$REPO_DIR/docs" ]       && rsync -a "$REPO_DIR/docs/"       "$WORK/config/includes.chroot/usr/share/hometempleos/docs/"
if [ "$FLAVOR" = desktop ] && [ "$HOMETEMPLEOS_STACK" != device ] && [ -d "$REPO_DIR/apps" ]; then
    # desktop apps shipped from this repo (M3U Editor + IPTV Player, Tracker Studio)
    APPS_DIR="$WORK/config/includes.chroot/opt/hometempleos/apps"
    mkdir -p "$APPS_DIR"
    rsync -a --exclude __pycache__ --exclude node_modules --exclude data --exclude sites \
        --exclude .whisper-env --exclude skankphone-qemu-ios --exclude jellyfindocs \
        "$REPO_DIR/apps/" "$APPS_DIR/"
    # Tracker Studio's npm dependencies go on the ISO so it runs offline;
    # cached per package-lock so rebuilds don't hit the registry
    TS="$REPO_DIR/apps/tracker-studio"
    if [ -f "$TS/package-lock.json" ]; then
        key=$(sha1sum "$TS/package-lock.json" | cut -c1-12)
        nm="$HOMETEMPLEOS_CACHE/tracker-studio/node_modules-$key"
        if [ ! -d "$nm" ]; then
            echo "==> tracker-studio: npm ci"
            tmp="$HOMETEMPLEOS_CACHE/tracker-studio/tmp"
            rm -rf "$tmp" && mkdir -p "$tmp"
            cp "$TS/package.json" "$TS/package-lock.json" "$tmp/"
            ( cd "$tmp" && npm ci --omit=dev --ignore-scripts --no-audit --no-fund ) \
                || { echo "FATAL: npm ci for Tracker Studio failed" >&2; exit 1; }
            mv "$tmp/node_modules" "$nm" && rm -rf "$tmp"
        fi
        rsync -a --delete "$nm/" "$APPS_DIR/tracker-studio/node_modules/"
    fi
fi
if [ "$FLAVOR" = desktop ] && [ "$HOMETEMPLEOS_STACK" = device ]; then
    # device apps shipped from this repo (SkankPhone/qemu-ios). Its own installer
    # downloads and builds qemu-ios + files on first run (no Apple binaries on the
    # ISO), so we only ship the scripts.
    APPS_DIR="$WORK/config/includes.chroot/opt/hometempleos/apps"
    mkdir -p "$APPS_DIR"
    [ -d "$REPO_DIR/apps/skankphone-qemu-ios" ] && \
        rsync -a --exclude .git --exclude capturas --exclude '*.exe' --exclude '*.bat' "$REPO_DIR/apps/skankphone-qemu-ios/" \
              "$APPS_DIR/skankphone-qemu-ios/"
    # offline mirror of the Purpleproject guide (best-effort, like the FMHY mirror)
    "$REPO_DIR/scripts/mirror-site.sh" "$HOMETEMPLEOS_PURPLEPROJECT_URL" \
        "$WORK/config/includes.chroot/opt/hometempleos/purpleproject" purpleproject "Purpleproject" \
        || echo "!! purpleproject mirror failed (non-fatal)"
fi
# SrJea's Jellyfin guide (apps/jellyfindocs, vendored static site): every server
# edition and the archivist desktop (the device edition has no Jellyfin)
if { [ "$FLAVOR" = server ] || [ "$HOMETEMPLEOS_STACK" = archivist ]; } && [ -f "$REPO_DIR/apps/jellyfindocs/index.html" ]; then
    JD="$WORK/config/includes.chroot/opt/hometempleos/jellyfindocs"
    mkdir -p "$JD"
    rsync -a --delete --exclude UPSTREAM --exclude README.md --exclude .gitignore \
        "$REPO_DIR/apps/jellyfindocs/" "$JD/"
    # HomeTempleOS adaptation (apps/jellyfindocs-hometempleos): a "Jellyfin en HomeTempleOS"
    # page and per-page notices, loaded after the guide's own pages; the vendored
    # guide itself stays untouched
    mkdir -p "$JD/hometempleos"
    cp "$REPO_DIR/apps/jellyfindocs-hometempleos/hometempleos.js" "$JD/hometempleos/"
    sed -i 's#</body>#<script src="hometempleos/hometempleos.js"></script>\n</body>#' "$JD/index.html"
fi
if [ "$FLAVOR" = server ]; then
    OPT="$WORK/config/includes.chroot/opt/hometempleos"
    mkdir -p "$OPT/stacks" "$OPT/setup"
    rsync -a --exclude __pycache__ "$REPO_DIR/stacks/"    "$OPT/stacks/"
    rsync -a --exclude __pycache__ "$REPO_DIR/setup-app/" "$OPT/setup/"
    # Tracker Studio: built as a container by the media stack (source only; the
    # image runs npm ci). Not on the NAS edition.
    if [ "$HOMETEMPLEOS_STACK" != nas ] && [ -d "$REPO_DIR/apps/tracker-studio" ]; then
        mkdir -p "$OPT/apps/tracker-studio"
        rsync -a --exclude node_modules --exclude data --exclude sites --exclude .whisper-env \
            "$REPO_DIR/apps/tracker-studio/" "$OPT/apps/tracker-studio/"
    fi

    if [ "$HOMETEMPLEOS_CASAOS" != 1 ]; then
        echo "==> casaos: not included in this edition"
        rm -f "$WORK/config/includes.chroot/etc/systemd/system/hometempleos-casaos-firstboot.service"
    else
        mkdir -p "$OPT/casaos"
        rsync -a "$REPO_DIR/casaos-fork/" "$OPT/casaos/"
    fi

    # CasaOS is installed on first boot from these files - no network needed
    if [ "$HOMETEMPLEOS_CASAOS" = 1 ] && [ "${HOMETEMPLEOS_CASAOS_OFFLINE:-1}" = 1 ]; then
        echo "==> casaos: staging release packages for offline install"
        "$REPO_DIR/casaos-fork/fetch-casaos.sh" "$OPT/casaos/pkg" \
            || { echo "FATAL: could not fetch CasaOS packages (HOMETEMPLEOS_CASAOS_OFFLINE=0 to install online at first boot instead)" >&2; exit 1; }
    fi

    # optional: bake the edition's container images into the ISO (big!)
    if [ "${HOMETEMPLEOS_PREBAKE_IMAGES:-0}" = 1 ]; then
        echo "==> images: prebaking $HOMETEMPLEOS_STACK stack images"
        mkdir -p "$OPT/images"
        # hometempleos/* images are built locally (meowtv), not pulled
        sed -n 's/^[[:space:]]*image:[[:space:]]*//p' "$REPO_DIR/stacks/$STACK_DIR/compose.yml" \
            | sed 's/\${IMMICH_VERSION:-\([^}]*\)}/\1/' | grep -v '^hometempleos/' | sort -u | while read -r img; do
            f="$OPT/images/$(echo "$img" | tr '/:@' '___').tar"
            echo "   $img"
            skopeo copy --quiet "docker://$img" "docker-archive:$f:$img" \
                || echo "!! could not prebake $img (it will be pulled on first deploy)"
        done
    fi
fi

# make build-host values available to chroot hooks (env does not cross chroot)
mkdir -p "$WORK/config/hooks/normal"
cat > "$WORK/config/hooks/normal/0000-hometempleos-env.hook.chroot" <<EOF
#!/bin/sh
mkdir -p /etc/hometempleos
cat > /etc/hometempleos/build.env <<'ENV'
HOMETEMPLEOS_FLAVOR=$FLAVOR
HOMETEMPLEOS_EDITION=$EDITION
HOMETEMPLEOS_STACK=$HOMETEMPLEOS_STACK
HOMETEMPLEOS_CASAOS=$HOMETEMPLEOS_CASAOS
HOMETEMPLEOS_VERSION=$HOMETEMPLEOS_VERSION
HOMETEMPLEOS_PLATFORM_VERSION=$HOMETEMPLEOS_PLATFORM_VERSION
HOMETEMPLEOS_BUILD=$HOMETEMPLEOS_BUILD
HOMETEMPLEOS_CODENAME=$HOMETEMPLEOS_CODENAME
HOMETEMPLEOS_FMHY_PORT=${HOMETEMPLEOS_FMHY_PORT:-8730}
ENV
EOF
chmod +x "$WORK/config/hooks/normal/0000-hometempleos-env.hook.chroot"

# normalise line endings on TEXT files only - includes.chroot is rsync'd from
# F:\ (drvfs), which reports every file as rwxrwxrwx and has no real line-
# ending info either way; running sed over binaries (png/jpg/wav/...) risks
# silently corrupting a stray 0x0D,0x0A byte pair inside compressed/PCM data.
find "$WORK/config/hooks" "$WORK/config/includes.chroot" -type f \
    \( -name '*.sh' -o -name '*.hook.*' -o -name '*.service' -o -name '*.socket' \
       -o -name '*.timer' -o -name '*.conf' -o -name '*.desktop' -o -name '*.directory' \
       -o -name '*.xml' -o -name '*.ini' -o -name '*.menu' -o -name '*.env' \
       -o -path '*/bin/*' -o -path '*/sbin/*' -o -path '*/first-boot/*' \) \
    -exec sed -i 's/\r$//' {} + 2>/dev/null || true

find "$WORK/config/hooks" -type f -name '*.hook.*' -exec chmod +x {} + 2>/dev/null || true
find "$WORK/config/includes.chroot" -type f \
    \( -name '*.sh' -o -path '*/bin/*' -o -path '*/sbin/*' -o -path '*/first-boot/*' \) \
    -exec chmod +x {} + 2>/dev/null || true

# ...and strip the bogus drvfs +x bit from everything that must NOT be
# executable (systemd loudly warns - and will eventually refuse - unit/config
# files that are marked +x).
find "$WORK/config/includes.chroot" -type f \
    \( -name '*.service' -o -name '*.socket' -o -name '*.timer' -o -name '*.target' \
       -o -name '*.conf' -o -name '*.desktop' -o -name '*.directory' -o -name '*.xml' \
       -o -name '*.ini' -o -name '*.menu' -o -name '*.env' -o -name '*.json' \
       -o -name '*.md' -o -name '*.png' -o -name '*.jpg' -o -name '*.jpeg' \
       -o -name '*.svg' -o -name '*.wav' -o -name '*.ogg' \) \
    -exec chmod 644 {} + 2>/dev/null || true

# --- 4. branding: icon + wordmark -> every boot/desktop asset ---------------
echo "==> branding"
"$REPO_DIR/branding/build-assets.sh" "$WORK/config" "$FLAVOR"
# brand typeface (Montserrat, OFL): system-wide, and for the setup page's headings
FONTS="$WORK/config/includes.chroot/usr/share/fonts/truetype/hometempleos"
mkdir -p "$FONTS"
cp "$REPO_DIR"/branding/fonts/* "$FONTS/"
if [ -d "$WORK/config/includes.chroot/opt/hometempleos/setup/www" ]; then
    mkdir -p "$WORK/config/includes.chroot/opt/hometempleos/setup/www/fonts"
    cp "$REPO_DIR/branding/fonts/Montserrat-VF.ttf" "$WORK/config/includes.chroot/opt/hometempleos/setup/www/fonts/"
fi

# --- offline wiki (wiki/*.md -> HTML), every edition ----------------------------
echo "==> wiki"
python3 "$REPO_DIR/wiki/build-wiki.py" "$WORK/config/includes.chroot/usr/share/hometempleos/wiki" \
    --version "$HOMETEMPLEOS_VERSION" --edition "$EDITION" \
    --logo "$WORK/config/includes.chroot/usr/share/hometempleos/logo-128.png" \
    || echo "!! wiki build failed (non-fatal)"

# --- 5. offline fmhy.net mirror -------------------------------------------------
if [ "${HOMETEMPLEOS_SKIP_FMHY:-0}" = 1 ]; then
    echo "==> fmhy: skipped (HOMETEMPLEOS_SKIP_FMHY=1)"
    "$REPO_DIR/fmhy-offline/build-fmhy.sh" --placeholder-only "$WORK/config" || true
else
    echo "==> fmhy: building offline mirror (this is slow the first time)"
    "$REPO_DIR/fmhy-offline/build-fmhy.sh" "$WORK/config" \
        || { echo "!! fmhy build failed - shipping placeholder"; \
             "$REPO_DIR/fmhy-offline/build-fmhy.sh" --placeholder-only "$WORK/config"; }
fi

# --- 6. build ----------------------------------------------------------------
# bound mksquashfs RAM/threads - the default (all cores, big xz dict) can OOM a
# memory-capped VM (e.g. WSL2) and take the whole VM down mid-squashfs.
export MKSQUASHFS_OPTIONS="-processors ${HOMETEMPLEOS_SQUASHFS_PROCS:-4} -mem ${HOMETEMPLEOS_SQUASHFS_MEM:-3G} ${MKSQUASHFS_OPTIONS:-}"
echo "==> lb build  (log: $LOG)  [MKSQUASHFS_OPTIONS=$MKSQUASHFS_OPTIONS]"
set +e
lb build 2>&1 | tee "$LOG"
rc=${PIPESTATUS[0]}
set -e
if [ "$rc" -ne 0 ]; then
    echo "!! lb build failed (rc=$rc). Tail of log:" >&2
    tail -n 40 "$LOG" >&2
    exit "$rc"
fi

# --- 7. collect ------------------------------------------------------------------
mkdir -p "$OUT"
src=$(ls -1 "$WORK"/live-image-amd64.hybrid.iso "$WORK"/*.iso 2>/dev/null | head -n1 || true)
[ -n "$src" ] || { echo "no ISO produced" >&2; exit 1; }
# hometempleos-<edition>-<edition version>-amd64.iso, e.g. hometempleos-server-nas-2.1.0-amd64.iso
dst="$OUT/hometempleos-${HOMETEMPLEOS_ISO_SUFFIX}-${HOMETEMPLEOS_VERSION}-amd64.iso"
cp -f "$src" "$dst"
( cd "$OUT" && sha256sum "$(basename "$dst")" > "$(basename "$dst").sha256" )
echo "==> OK: $dst"
ls -lh "$dst"
