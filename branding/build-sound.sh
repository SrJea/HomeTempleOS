#!/usr/bin/env bash
# Stage the desktop startup sound. First match wins:
#   1. branding/src/startup.{wav,ogg,mp3,flac,m4a,opus}  - used as-is
#   2. a clip of $MEIMEIOS_STARTUP_SOUND_URL (default: Mei Mei meowing in a
#      YouTube Short, seconds 2-3) - fetched with yt-dlp at build time, cut,
#      faded and loudness-normalised with ffmpeg; cached in $MEIMEIOS_CACHE
#   3. a synthesized three-note chime (sox), no external assets
#
#   branding/build-sound.sh <live-build config dir>
#
# Knobs: MEIMEIOS_STARTUP_SOUND_URL (empty = skip 2), MEIMEIOS_STARTUP_SOUND_START
# (seconds, default 2), MEIMEIOS_STARTUP_SOUND_LEN (default 1.2).
# Never fatal: worst case the image ships without a startup sound.
set -uo pipefail

CFG="${1:?config dir}"
HERE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
DEST="$CFG/includes.chroot/usr/share/sounds/meimeios"
OUT="$DEST/startup.wav"
mkdir -p "$DEST"
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT

URL="${MEIMEIOS_STARTUP_SOUND_URL-https://www.youtube.com/shorts/jmhRt4zoVHI}"
START="${MEIMEIOS_STARTUP_SOUND_START:-2}"
LEN="${MEIMEIOS_STARTUP_SOUND_LEN:-1.2}"
CACHE="${MEIMEIOS_CACHE:-/var/tmp/meimeios-build/cache}/sound"

# short fades so the clip doesn't click, then EBU R128 loudness so it's not
# deafening next to the desktop's other sounds
FILTER="afade=t=in:d=0.03,afade=t=out:st=$(awk -v l="$LEN" 'BEGIN{print (l>0.25?l-0.2:0)}'):d=0.2,loudnorm=I=-18:TP=-2"

to_wav() {  # <in> <out> [cut]
    if [ "${3:-}" = cut ]; then
        ffmpeg -nostdin -loglevel error -y -ss "$START" -t "$LEN" -i "$1" -af "$FILTER" -ac 2 -ar 44100 "$2"
    elif command -v ffmpeg >/dev/null; then
        ffmpeg -nostdin -loglevel error -y -i "$1" -ac 2 -ar 44100 "$2"
    else
        sox "$1" -r 44100 -c 2 "$2"
    fi
}

# --- 1. a file in the repo -----------------------------------------------
for e in wav ogg mp3 flac m4a opus; do
    f="$HERE/src/startup.$e"
    [ -f "$f" ] || continue
    if to_wav "$f" "$OUT" 2>/dev/null; then
        echo "sound: startup sound from branding/src/startup.$e"
        exit 0
    fi
    echo "sound: could not convert branding/src/startup.$e - trying the next source"
done

# --- 2. clip of a video, fetched at build time ---------------------------------
if [ -n "$URL" ]; then
    key=$(printf '%s|%s|%s' "$URL" "$START" "$LEN" | sha1sum | cut -c1-12)
    cached="$CACHE/startup-$key.wav"
    if [ -s "$cached" ]; then
        cp -f "$cached" "$OUT"
        echo "sound: startup clip from cache ($URL @ ${START}s)"
        exit 0
    fi
    if command -v ffmpeg >/dev/null && command -v python3 >/dev/null; then
        YTDLP=$(command -v yt-dlp || true)
        if [ -z "$YTDLP" ]; then
            # the distro package ages fast against YouTube; use upstream's zipapp
            curl -fsSL --retry 2 -o "$WORK/yt-dlp" \
                https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp \
                && YTDLP="python3 $WORK/yt-dlp"
        fi
        if [ -n "$YTDLP" ] && $YTDLP -q --no-playlist -f 'bestaudio/best' -o "$WORK/src.%(ext)s" "$URL" 2>"$WORK/ytdlp.log"; then
            src=$(ls "$WORK"/src.* 2>/dev/null | head -n1)
            if [ -n "$src" ] && to_wav "$src" "$WORK/clip.wav" cut 2>>"$WORK/ytdlp.log" && [ -s "$WORK/clip.wav" ]; then
                mkdir -p "$CACHE" && cp -f "$WORK/clip.wav" "$cached"
                cp -f "$WORK/clip.wav" "$OUT"
                echo "sound: startup clip from $URL (${START}s + ${LEN}s)"
                exit 0
            fi
        fi
        echo "sound: could not fetch $URL - $(tail -n1 "$WORK/ytdlp.log" 2>/dev/null)"
        echo "       (put the audio in branding/src/startup.wav to skip the download)"
    else
        echo "sound: ffmpeg/python3 missing - can't fetch $URL"
    fi
fi

# --- 3. synthesized chime --------------------------------------------------
if ! command -v sox >/dev/null 2>&1; then
    echo "sound: sox not found - no startup sound"
    exit 0
fi
note() {  # <freq> <dur> <out>
    sox -n -r 44100 -c 1 "$WORK/$3" synth "$2" sine "$1" fade t 0.01 "$2" 0.08 vol 0.55
}
# a short, cheerful three-note ascending chime (C5 - E5 - G5)
note 523.25 0.15 n1.wav
note 659.25 0.15 n2.wav
note 783.99 0.32 n3.wav
if sox "$WORK/n1.wav" "$WORK/n2.wav" "$WORK/n3.wav" "$OUT" 2>/dev/null; then
    echo "sound: synthesized startup chime ($(du -h "$OUT" | cut -f1))"
else
    echo "sound: synth failed - no startup sound"
fi
