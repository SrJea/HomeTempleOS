# Desktop: media

The Desktop (free) edition's tools for digitising and preserving
media. They are grouped in the **HomeTempleOS** menu:

| Submenu | Apps |
|---|---|
| Rip & Burn | HandBrake, Asunder, Sound Juicer, K3b, Brasero, Xfburn, Flacon |
| Tag & Library | Picard, puddletag, Kid3, EasyTAG, Strawberry, Quod Libet, Kodi, Tracker Studio |
| Edit & Convert | Shotcut, Flowblade, Kdenlive, Audacity, SoundConverter, Gaupol, Subtitle Editor, Aegisub, KRename |
| Play & Inspect | VLC, mpv, Celluloid, SMPlayer, MediaInfo, MKVToolNix, QCTools, Sonic Visualiser, Spek, OBS, M3U Editor, IPTV Player |
| Forensics & Recovery | Guymager, GSmartControl, ddrescueview |
| Scan & Documents | gscan2pdf, Simple Scan, Calibre, PDF Arranger, gThumb |

And in the terminal: `whipper`, `cyanrip`, `abcde`, `cdparanoia`, `ddrescue`,
`dvdbackup`, `ffmpeg`, `mediainfo`, `mediaconch`, `rawcooked`, `dvrescue`,
`exiftool`, `hashdeep`, `bagit`, `yt-dlp`, `siegfried` (`sf`), `brunnhilde`,
`beets`, `ocrmypdf`… (some are installed only if Debian has them at that
moment; `command -v <name>` tells you whether one is there).

## By task

| Task | Tools | Guide |
|---|---|---|
| Exact audio CD (AccurateRip) | whipper, cyanrip | [Workflows → CD](Flujos-de-preservacion.md#cd-de-audio) |
| DVD / Blu-ray | MakeMKV, dvdbackup, HandBrake | [Workflows → DVD/BD](Flujos-de-preservacion.md#dvd-y-blu-ray) |
| Damaged disc | ddrescue + ddrescueview, dvdisaster | [Workflows → disc with errors](Flujos-de-preservacion.md#disco-con-errores) |
| VHS/Hi8 tapes | OBS or vrecord + capture card | [Workflows → tapes](Flujos-de-preservacion.md#cintas-vhs-y-dv) |
| DV/MiniDV tapes | dvgrab, dvrescue | [Workflows → tapes](Flujos-de-preservacion.md#cintas-vhs-y-dv) |
| Quality control | QCTools, MediaConch, Sonic Visualiser, Spek | detects losses, clipping, fake "lossless" |
| Tagging music | Picard (MusicBrainz), beets, puddletag | |
| Books and documents | Calibre, OCRmyPDF, gscan2pdf, PDF Arranger | scan → searchable PDF/A |
| Web | yt-dlp, wget (WARC), HTTrack | [Workflows → web](Flujos-de-preservacion.md#sitios-web) |
| Integrity | hashdeep, bagit, GtkHash | [Workflows → integrity](Flujos-de-preservacion.md#integridad-y-copias) |

## Jellyfin Guide

*HomeTempleOS → Jellyfin Guide* opens the offline copy of
[jellyfindocs](https://jellyfindocs.netlify.app/#intro), SrJea's Jellyfin guide (in Spanish);
it is also in the *Jellyfin* bookmarks folder.

## DVD/BD decryption

It does not come enabled. `sudo hometempleos-setup` → *DVD/BD decryption* builds libdvdcss
and installs MakeMKV from its source. Read the [legal notice](Legal.md) first.

## Extra apps

*HomeTempleOS → Install extra apps (Flathub)* (also at the first login):
LosslessCut, FreeTube, Parabolic, Czkawka, LibreWolf, IPTVnator, JDownloader,
LocalSend, Subtitle Composer, Audex…
