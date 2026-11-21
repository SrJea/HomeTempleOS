#!/bin/sh
# Inventory optical drives and record capabilities for the ripping tools.
set -e
OUT=/var/lib/hometempleos/optical.txt
: > "$OUT"

found=0
for dev in /dev/sr[0-9]* /dev/cdrom /dev/dvd /dev/bd; do
    [ -b "$dev" ] || continue
    found=$((found + 1))
    real=$(readlink -f "$dev")
    printf '%s -> %s\n' "$dev" "$real" >> "$OUT"
    if command -v cd-info >/dev/null 2>&1; then
        cd-info -q --no-header --no-device-info "$real" 2>/dev/null | sed 's/^/    /' >> "$OUT" || true
    fi
done

if [ "$found" -eq 0 ]; then
    echo "optical: no drives detected" | tee -a "$OUT"
else
    echo "optical: $found drive(s) - details in $OUT"
fi
