# Escritorio: medios

Las herramientas de la edición Desktop (gratuita) para digitalizar y conservar
medios. Están agrupadas en el menú **HomeTempleOS**:

| Submenú | Apps |
|---|---|
| Rip & Burn | HandBrake, Asunder, Sound Juicer, K3b, Brasero, Xfburn, Flacon |
| Tag & Library | Picard, puddletag, Kid3, EasyTAG, Strawberry, Quod Libet, Kodi, Tracker Studio |
| Edit & Convert | Shotcut, Flowblade, Kdenlive, Audacity, SoundConverter, Gaupol, Subtitle Editor, Aegisub, KRename |
| Play & Inspect | VLC, mpv, Celluloid, SMPlayer, MediaInfo, MKVToolNix, QCTools, Sonic Visualiser, Spek, OBS, M3U Editor, IPTV Player |
| Forensics & Recovery | Guymager, GSmartControl, ddrescueview |
| Scan & Documents | gscan2pdf, Simple Scan, Calibre, PDF Arranger, gThumb |

Y en la terminal: `whipper`, `cyanrip`, `abcde`, `cdparanoia`, `ddrescue`,
`dvdbackup`, `ffmpeg`, `mediainfo`, `mediaconch`, `rawcooked`, `dvrescue`,
`exiftool`, `hashdeep`, `bagit`, `yt-dlp`, `siegfried` (`sf`), `brunnhilde`,
`beets`, `ocrmypdf`… (algunas se instalan solo si existen en Debian en ese
momento; `command -v <nombre>` te dice si está).

## Por tarea

| Tarea | Herramientas | Guía |
|---|---|---|
| CD de audio exacto (AccurateRip) | whipper, cyanrip | [Flujos → CD](Flujos-de-preservacion.md#cd-de-audio) |
| DVD / Blu-ray | MakeMKV, dvdbackup, HandBrake | [Flujos → DVD/BD](Flujos-de-preservacion.md#dvd-y-blu-ray) |
| Disco dañado | ddrescue + ddrescueview, dvdisaster | [Flujos → disco con errores](Flujos-de-preservacion.md#disco-con-errores) |
| Cintas VHS/Hi8 | OBS o vrecord + capturadora | [Flujos → cintas](Flujos-de-preservacion.md#cintas-vhs-y-dv) |
| Cintas DV/MiniDV | dvgrab, dvrescue | [Flujos → cintas](Flujos-de-preservacion.md#cintas-vhs-y-dv) |
| Control de calidad | QCTools, MediaConch, Sonic Visualiser, Spek | detecta pérdidas, clips, "lossless" falso |
| Etiquetar música | Picard (MusicBrainz), beets, puddletag | |
| Libros y documentos | Calibre, OCRmyPDF, gscan2pdf, PDF Arranger | escanear → PDF/A con texto |
| Web | yt-dlp, wget (WARC), HTTrack | [Flujos → web](Flujos-de-preservacion.md#sitios-web) |
| Integridad | hashdeep, bagit, GtkHash | [Flujos → integridad](Flujos-de-preservacion.md#integridad-y-copias) |

## Guía de Jellyfin

*HomeTempleOS → Guía de Jellyfin* abre la copia offline de
[jellyfindocs](https://jellyfindocs.netlify.app/#intro), la guía de Jellyfin de SrJea;
también está en la carpeta *Jellyfin* de los marcadores.

## Descifrado de DVD/BD

No viene activado. `sudo hometempleos-setup` → *DVD/BD decryption* compila libdvdcss
e instala MakeMKV desde su origen. Lee antes el [aviso legal](Legal.md).

## Apps extra

*HomeTempleOS → Install extra apps (Flathub)* (también al primer inicio de sesión):
LosslessCut, FreeTube, Parabolic, Czkawka, LibreWolf, IPTVnator, JDownloader,
LocalSend, Subtitle Composer, Audex…
