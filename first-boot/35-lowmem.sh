#!/bin/sh
# On boxes with little RAM, add a disk swapfile so the media stack (Docker +
# Jellyfin/Navidrome/...) survives. zram swap is already configured separately.
set -e
dpkg -s xfce4 >/dev/null 2>&1 && exit 0     # server edition only

memkb=$(awk '/MemTotal/{print $2}' /proc/meminfo)
memmb=$(( memkb / 1024 ))
echo "lowmem: MemTotal ${memmb} MiB"

# >= ~6 GiB: zram is enough, do nothing
[ "$memmb" -ge 6000 ] && { echo "lowmem: enough RAM, no swapfile"; exit 0; }

SWAP=/swapfile
if ! swapon --show=NAME --noheadings | grep -qx "$SWAP"; then
    size=4G; [ "$memmb" -lt 3500 ] && size=2G
    echo "lowmem: creating $SWAP ($size)"
    if fallocate -l "$size" "$SWAP" 2>/dev/null || \
       dd if=/dev/zero of="$SWAP" bs=1M count=$([ "$size" = 2G ] && echo 2048 || echo 4096); then
        chmod 600 "$SWAP"; mkswap "$SWAP" >/dev/null; swapon "$SWAP"
        grep -q "^$SWAP" /etc/fstab || echo "$SWAP none swap sw,pri=10 0 0" >> /etc/fstab
    fi
fi

# be gentle with container memory on tiny boxes
mkdir -p /etc/docker
[ -f /etc/docker/daemon.json ] || printf '{ "log-driver": "local", "log-opts": { "max-size": "10m", "max-file": "3" } }\n' > /etc/docker/daemon.json
echo "lowmem: done"
