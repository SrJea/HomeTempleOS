#!/bin/bash
# HomeTempleOS first-boot orchestrator. Idempotent; safe to re-run.
# Heavy / DRM / network steps are opt-in - see /opt/hometempleos/first-boot/*.sh
set -u
LOG=/var/log/hometempleos-firstboot.log
STAMP_DIR=/var/lib/hometempleos
mkdir -p "$STAMP_DIR"
exec > >(tee -a "$LOG") 2>&1
echo "=== HomeTempleOS first-boot $(date -Is) ==="

# best-effort wait for network (max ~40s); never block boot forever
if command -v nm-online >/dev/null 2>&1; then
    nm-online -q -t 40 || true
else
    for _ in $(seq 1 20); do
        ping -c1 -W2 deb.debian.org >/dev/null 2>&1 && break
        sleep 2
    done
fi

run_part() {
    local p="$1"
    [ -x "$p" ] || return 0
    echo "--- $(basename "$p") ---"
    "$p" || echo "W: $(basename "$p") exited $?"
}

for part in /opt/hometempleos/first-boot/[0-9][0-9]-*.sh; do
    run_part "$part"
done

touch "$STAMP_DIR/.firstboot-done"
echo "=== first-boot done $(date -Is) ==="
