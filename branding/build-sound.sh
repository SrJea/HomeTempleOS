#!/usr/bin/env bash
# Synthesize a short, original startup chime (no external audio assets - just
# sine tones via sox) and stage it for the desktop edition.
#
#   branding/build-sound.sh <live-build config dir>
#
# Never fatal: if sox is missing, the image just ships without a chime.
set -uo pipefail

CFG="${1:?config dir}"
DEST="$CFG/includes.chroot/usr/share/sounds/meimeios"
mkdir -p "$DEST"

if ! command -v sox >/dev/null 2>&1; then
    echo "sound: sox not found - skipping startup chime"
    exit 0
fi

WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT
note() {  # <freq> <dur> <out>
    sox -n -r 44100 -c 1 "$WORK/$3" synth "$2" sine "$1" fade t 0.01 "$2" 0.08 vol 0.55
}

# a short, cheerful three-note ascending chime (C5 - E5 - G5)
note 523.25 0.15 n1.wav
note 659.25 0.15 n2.wav
note 783.99 0.32 n3.wav
sox "$WORK/n1.wav" "$WORK/n2.wav" "$WORK/n3.wav" "$WORK/chime.wav" 2>/dev/null

if [ -f "$WORK/chime.wav" ]; then
    cp "$WORK/chime.wav" "$DEST/startup.wav"
    echo "sound: startup chime staged ($(du -h "$DEST/startup.wav" | cut -f1))"
else
    echo "sound: synth failed - skipping"
fi
