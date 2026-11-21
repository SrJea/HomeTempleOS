# HomeTempleOS — application catalogue

Legend for **Source**:

| tag | meaning |
|---|---|
| `deb` | Debian 13 package, baked into the ISO (`profiles/*/package-lists/`) |
| `deb!` | Debian package, best-effort (`profiles/common/.../0300-extra-tools`) |
| `flatpak` | Flathub, installed on **first login** by `hometempleos-install-apps` |
| `first-boot` | fetched/built on first boot, usually **opt-in** (`first-boot/`) |
| `repo` | vendor apt repo added on first boot |
| `casaos` | container in the server dashboard app store (`casaos-fork/app-store/`) |
| `n/a` | not shipped — see note |

## Core preservation CLI — both editions (`deb`)

ddrescue (`gddrescue`), dvdisaster, cdparanoia, `libcdio-utils`, abcde, whipper,
cd-discid, dvdbackup, vobcopy, `dvd+rw-tools`, cdrdao, cdrskin, wodim, genisoimage,
bchunk, flac, wavpack, shntool, cuetools, sox, lame, vorbis-tools, opus-tools,
ffmpeg, HandBrakeCLI, mkvtoolnix, **MediaInfo**, **MediaConch**, exiftool,
hashdeep, rhash, **The Sleuth Kit** (`sleuthkit`), `ewf-tools`, testdisk/photorec,
safecopy, foremost, yt-dlp, streamlink, atomicparsley, `libdvd-pkg` (helper only).

`first-boot` / `deb!` add-ons: **rawcooked**, **dvrescue** (MediaArea repo),
**bagit** + **internetarchive** (pipx), `gpac`/MP4Box, x264, x265, par2, qpdf.

## Ripping & disc — desktop (`deb`)

| App | Source | Notes |
|---|---|---|
| HandBrake (GUI) | `deb` | “handshake” on the wishlist = HandBrake |
| MakeMKV | `first-boot` (opt-in) | proprietary, free beta key; `hometempleos-enable-drm` builds it |
| Audex (KDE CD ripper) | `flatpak` `org.kde.audex` | the app you linked |
| Asunder, Sound Juicer | `deb` | GTK CD rippers |
| K3b, Brasero, Xfburn | `deb` | **DVD/BD burners** |
| dvdisaster, ddrescueview | `deb` | disc error-correction / recovery map viewer |
| **HDDSuperClone** → **OpenSuperClone** | `first-boot` (experimental) | `50-supclone.sh`; builds a kernel module — may not load on every kernel. `ddrescue` covers most cases. |

## Transcode / edit / capture (`deb` unless noted)

FFmpeg, HandBrake, **yt-dlp GUI → Parabolic** (`flatpak org.nickvision.tubeconverter`),
**LosslessCut** (`flatpak no.mifi.losslesscut`), Shotcut, Flowblade, Kdenlive,
Audacity, OBS Studio (tape/VHS capture), `v4l-utils`, dvgrab, **vrecord**
(`first-boot`, AMIA analog-capture tool), MediaInfo GUI, mkvtoolnix GUI.

## Players

mpv, VLC, Celluloid, SMPlayer *(all `deb`)*; **FreeTube** local YouTube client
(`flatpak io.freetubeapp.FreeTube`); Kodi *(`deb`, media library + scrapers)*.

## Tagging, subtitles, lyrics

| Need | App | Source |
|---|---|---|
| MP3/FLAC tagger (OSS “Mp3tag”) | **puddletag**, kid3, EasyTAG | `deb` |
| MusicBrainz tagging | **Picard**, beets | `deb` |
| Music library + tag edit | Strawberry, Quod Libet | `deb` |
| Subtitle editors | **Gaupol**, Subtitle Editor, **Aegisub** | `deb` |
| Subtitle editor (KDE) | Subtitle Composer | `flatpak org.kde.subtitlecomposer` |
| Lyrics (.lrc) | Picard plugin + `nuclear` | `flatpak org.js.nuclear.Nuclear` |

## Library / media managers

- **tinyMediaManager alternative, OSS, unlimited scrapers:** **Kodi** (`deb`) and
  **MediaElch** (`first-boot` AppImage, `70-mediaelch.sh`). MediaElch is not on
  Flathub. Real tinyMediaManager (proprietary Java) via `60-tinymediamanager.sh`
  if you insist.
- **Jellyfin / Navidrome / Calibre-Web / Komga** — server edition, `casaos`.

## Download / torrent / IPTV

| App | Source |
|---|---|
| **qBittorrent** (GUI) / container (server `media` stack) | `deb` / `stack` |
| **M3U Editor + IPTV Player** ([SrJea/iptv-m3u-editor](https://github.com/SrJea/iptv-m3u-editor), vendored in `apps/`) | `repo` + `deb` deps (PyQt6) |
| **Tracker Studio** ([SrJea/tracker-studio](https://github.com/SrJea/tracker-studio), vendored in `apps/`): catalogue of unreleased music, Whisper lyrics, XLSX, static site / Vercel, Jellyfin library export | `repo` + `nodejs` (npm deps baked at build time) |
| **JDownloader 2** | `flatpak org.jdownloader.JDownloader` |
| yt-dlp + **Parabolic** GUI | `deb` + `flatpak` |
| **MeTube** (yt-dlp web UI) | `casaos` |
| **IPTVnator** — IPTV player **and M3U playlist maker/editor** | `flatpak dev.4gray.IPTVnator` |
| VLC (plays any M3U/HLS) | `deb` |
| EPG / XMLTV grabbers (`xmltv`) | `deb!` |

## Music streaming clients (local)

**Nuclear** (`flatpak org.js.nuclear.Nuclear`) — OSS, multi-source (YouTube,
Jamendo, SoundCloud…). **YouTube Music desktop** (`flatpak com.github.th_ch.youtube_music`).
Spotify (`flatpak com.spotify.Client`, proprietary) — `hometempleos-install-apps --proprietary`.

## Browser (telemetry-free, media-download ready)

- **LibreWolf** (`flatpak io.gitlab.librewolf-community`) — Firefox fork, no telemetry.
- System **Firefox ESR** hardened by `/etc/firefox/policies.json`
  (`0540-firefox-policies` hook): telemetry/Pocket/studies off, tracking protection
  on, and force-installed:
  **uBlock Origin** (adblock), **The Stream Detector** (HLS/m3u8 sniffer),
  **ClearURLs** (ad/tracking link cleaner), **SponsorBlock**, **Video DownloadHelper**.
  Bookmarks: `fetchv.net/es`, offline FMHY, MusicBrainz, Redump, archive.org.
- Chromium (`deb`) as a secondary engine.

> **Ad-gateway (adf.ly / linkvertise) bypass:** the dedicated extensions
> (Universal Bypass, FastForward) are discontinued. ClearURLs + uBlock cover most
> of it; nothing reliable remains to bundle beyond that.

## Renaming / file ops

- **`hometempleos-scene-rename`** — `--scene` → `Title.Words.2026.WEB-DL.1080p.x264.mkv`,
  `--clean` → `Title Words (2026) [1080p WEB-DL].mkv`. Uses `python3-guessit`.
- **KRename**, GPRename, `mmv` — `deb`.
- All wired into the **Thunar right-click menu** (`/etc/xdg/Thunar/uca.xml`):
  Scene rename · Clean name · KRename · SHA-256 sidecar · Verify · MediaInfo report
  · Make BagIt bag · Rip to MKV.

## Forensics / disk health / recovery

The Sleuth Kit, Autopsy, `ewf-tools`, Guymager, GSmartControl, `smartmontools`,
testdisk/photorec, safecopy, ddrescue, ddrescueview *(`deb`)*; OpenSuperClone
*(`first-boot`)*.

## Dedup / sync / backup / offsite

rmlint, jdupes, fdupes *(`deb`)*, **Czkawka** GUI (`flatpak com.github.qarmin.czkawka`),
**git-annex**, rclone, Syncthing, BorgBackup + **Vorta**, restic *(`deb`)*.

## DCP / digital cinema

**OpenDCP** is unmaintained and not packaged. `dcp-o-matic` isn’t in trixie either.
Shipped: `first-boot/80-dcp.sh` builds **DCP-o-matic** from the vendor `.deb` on
request. Raw DCP asset work: `asdcplib`/`asdcp-info` via `deb!`.

## Privacy / metadata / secrets

`mat2` + **Metadata Cleaner**, **KeePassXC** *(`deb`)*.

## Antivirus

**Avira has no current, freely-distributable Linux desktop client** (discontinued
years ago; only an enterprise “Server Security” product remains). HomeTempleOS ships
**ClamAV** + **ClamTk** GUI instead — on-demand scanning of downloads and discs
before they enter the archive. If you want a commercial engine, ESET / Bitdefender
publish Linux GUIs installable from their own repos.

## VPN

- **DIY:** `wireguard-tools`, `openvpn`, `network-manager-openvpn-gnome` — `deb`.
- **Proton VPN** & **Mullvad** — `first-boot/40-vpn.sh` adds the official vendor
  repos and installs `proton-vpn-gnome-desktop` / `mullvad-vpn` (opt-in; needs an
  account).

## Messaging

**Telegram Desktop** — `deb`. Discord — `flatpak com.discordapp.Discord` (`--proprietary`).

## Preservation toolkit — both desktops (best-effort hooks `0566`/`0568`)

Chosen from what digital-preservation practice uses (BitCurator, AMIA Open Source,
COPTR, IIPC, Archive Team). Installed only if the package exists in the suite.

| Area | Tools |
|---|---|
| format ID & appraisal | **siegfried** (`sf`, PRONOM), **Brunnhilde** (pipx), **bulk_extractor**, **disktype** |
| imaging & hashing | dcfldd, dc3dd, xmount, afflib-tools, **GtkHash** |
| compare / inspect | diffoscope, Meld, GHex, hexedit |
| disks & legacy filesystems | GParted, Baobab, fsarchiver, partclone, hdparm, nvme-cli, udftools, hfsutils, mtools, fuseiso |
| archives | unar/lsar (StuffIt, ARJ, LZH…), lzip, lrzip, zstd |
| web archiving | wget (WARC), HTTrack/WebHTTrack, **warcio** (pipx) |
| floppies | **FluxEngine**, **Greaseweazle** (pipx) |

Archivist adds Sonic Visualiser, Spek, Flacon, cyanrip, beets, Kdenlive,
ffmpegthumbnailer, lsdvd, Calibre, PDF Arranger, gThumb. Device adds the
installer/firmware/emulation set listed below.

Default Firefox bookmarks (toolbar folders, per edition) and Chromium managed
bookmarks come from hook `0540`; the list is in [wiki/Marcadores.md](../wiki/Marcadores.md).

## Device edition (`device`) — software & device preservation

A separate XFCE build (`./build.sh device`) aimed at backing up and preserving
software and the devices you own, rather than media. It shares the XFCE base and
the preservation CLI core, **keeps the DVD and disk-forensics tools**, and drops
the media GUI apps (players, editors, taggers, M3U/Tracker Studio). Menu: *HomeTempleOS*.

| Tool | Source | What it's for |
|---|---|---|
| **libimobiledevice** suite (`hometempleos-idevice`) | `deb` | iPhone/iPad/iPod you own: full backup, mount files, list/archive installed apps |
| **adb / fastboot + scrcpy** (`hometempleos-android`, `hometempleos-scrcpy`) | `deb` (`android-sdk-platform-tools`) | Android backup, pull installed APKs (extract apps), flash, screen mirror |
| **apktool** | `deb` | decode/inspect Android APKs |
| **Android Toolkit** ([AnthonyGress](https://github.com/AnthonyGress/Android-Toolkit)) | AppImage fetched on first run | GUI over adb: debloat/modify Android, Fire TV, Google TV |
| **MVT** ([mvt-project](https://github.com/mvt-project/mvt)) | `pipx`/venv (build-time, else first-run) | consented mobile forensics: scan your own device for compromise |
| **Legacy iOS Kit** ([LukeZGD](https://github.com/LukeZGD/Legacy-iOS-Kit)) + [Internal-Plus](https://github.com/therealdytrootred/Legacy-iOS-Kit-Internal-Plus) | cloned to `~` on first run | restore/downgrade/SHSH/jailbreak legacy iDevices you own (self-fetches firmware) |
| **SkankPhone / qemu-ios** ([SrJea](https://github.com/SrJea/skankphone-qemu-ios), vendored in `apps/`) | `repo` + first-run build | emulate an iPod touch 1G (iPhone OS 1) with the internal SkankPhone shell |
| **QEMU/KVM + virt-manager**, `hometempleos-macos-vm` | `deb` + [OSX-KVM](https://github.com/kholia/OSX-KVM) cloned on first run | preserve/run legacy OSes; macOS VM via OpenCore (you fetch macOS from Apple; subject to Apple's EULA) |
| **guymager, gsmartcontrol, sleuthkit, ewf-tools, GNOME Disks** | `deb` | disk imaging / forensics / SMART (kept from the archivist edition) |
| **borg, restic, rclone, git-annex, rmlint, keepassxc, mat2** | `deb` | back up and keep software safe over time; integrity, secrets, metadata |
| **Purpleproject** ([site](https://purplepro123.github.io/Purpleproject/)) | static mirror baked at build time (offline) | device/iOS preservation guide, opens locally |
| innoextract, unshield, cabextract, msitools, ccd2iso/mdf2iso/nrg2iso/iat | `deb` (best-effort) | unpack old installers and disc-image formats |
| flashrom, binwalk, PulseView/sigrok, simg2img, abootimg | `deb` (best-effort) | firmware chips, firmware blobs, logic analyser, Android images |
| radare2, gdb, strace, ltrace, upx, jadx | `deb` (best-effort) | inspect old binaries / APKs |
| DOSBox, ScummVM, MAME, Hatari, FS-UAE | `deb` (best-effort) | run preserved software |
| 86Box, DOSBox Staging, RetroArch, Bottles, ImHex, Ghidra, LocalSend | `flatpak` (menu, opt-in) | *Install extra apps (Flathub)* |

No Apple software, firmware or macOS images are shipped: the iOS/macOS tools fetch
what they need from the vendors on first use. **RootMe (droidviews “universal root
toolkit”) is a Windows `.exe`** and isn't integrated — on Linux the equivalent is
the fastboot/Magisk workflow with the `fastboot`/`heimdall`/`adb` tools above.

## Not included — and why

| Requested | Decision |
|---|---|
| **`github.com/adityathebe/drm`** (Widevine L3 decrypt → download Netflix/Disney+/etc.) | **Not bundled.** Its purpose is circumventing streaming DRM on commercial copyrighted content (DMCA §1201 / equivalent). The lawful building blocks are present — `yt-dlp`, `ffmpeg`, and Bento4 `mp4decrypt` (`deb!`) for content you already hold keys for — but HomeTempleOS won’t ship a turnkey commercial-DRM ripper. |
| **RootMe universal root toolkit** (droidviews) | Windows-only closed `.exe`; won't run on Linux. The device edition ships the FOSS Linux path instead (`fastboot`, `heimdall-flash`, `adb`, and Magisk patching done on the phone). |
| **3uTools** | Windows-only, closed. Replaced by the libimobiledevice suite (`hometempleos-idevice`) for iOS backup/app management on Linux. |
| **Avira** | No Linux desktop build exists to ship. ClamAV substituted (see above). |
| **WinRAR** | Windows-only. `rar`/`unrar` (`deb`, non-free) provide the same formats; Xarchiver/Ark are the GUIs. |

## Server stacks (`stack`) — managed by HomeTempleOS setup (`:8731`)

| stack | app | port | notes |
|---|---|---|---|
| media | **Jellyfin** | 8096 | `/dev/dri` passed through only when the host has it |
| media | **Sonarr / Radarr / Lidarr** | 8989 / 7878 / 8686 | root folders `/data/Media/{TV Shows,Movies,Music}` (created by auto-connect) |
| media | **Prowlarr** | 9696 | auto-linked to the *arr apps (full sync) |
| media | **Bazarr** | 6767 | auto-linked to Sonarr + Radarr |
| media | **qBittorrent** | 8080 | *arr containers get in without a password (docker networks only) |
| media | **FlareSolverr** | 8191 | registered in Prowlarr as indexer proxy, tag `flaresolverr` |
| media | **Jellyseerr** | 5055 | requests; link it to Jellyfin in its own wizard |
| media | **Dispatcharr** | 9191 | IPTV / M3U / EPG proxy (all-in-one image); optional lists: meowtv, iptv-org (Spain / global), Free-TV |
| all | **Guía de Jellyfin** ([SrJea/jellyfindocs](https://github.com/SrJea/jellyfindocs), vendored in `apps/`) | 8731 `/jellyfin-docs/` | Jellyfin docs in Spanish, offline, adapted to HomeTempleOS (`apps/jellyfindocs-hometempleos`); also on the desktop (menu + bookmarks) |
| media | **Tracker Studio** | 4747 | on in `media`, optional (off) in `companion`, which by default connects to a remote one; not on `nas`. Built locally from `apps/tracker-studio`; Jellyfin library in `/DATA/Media/Tracker-Studio` |
| media | **meowtv** | 8095 | optional, off by default: meow.camera cat-feeder cams as M3U + XMLTV, built locally from `stacks/media/meowtv` |
| nas | **Immich** | 2283 | server + ML + valkey + postgres, same layout as upstream compose |
| nas | **File Browser** | 8085 | whole data folder |
| nas | **Syncthing** | 8384 | |
| nas | **Duplicati** | 8200 | backups to `Backups/` or remote |
| nas | **Scrutiny** | 8086 | SMART disk health (privileged) |
| nas | **Samba** | 445 | host service; shares + user created from the setup page |

Compose files: [`stacks/`](../stacks/). Each app is a compose profile; data lives under
`/DATA` (`Media/`, `Downloads/`, `Photos/`, `Documents/`, `Backups/`, `AppData/<app>`).

## Server dashboard app store (`casaos`)

Automatic Ripping Machine · Jellyfin · Navidrome · MeTube · File Browser ·
ArchiveBox, merged into CasaOS' built-in (offline) store. An app here replaces
an upstream one with the same name. Add more under `casaos-fork/app-store/Apps/`.
