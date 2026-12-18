# Changelog

## Unreleased

### 1.0.0 — meimeios is now HomeTempleOS
- **new name and brand**: HomeTempleOS, with the green rack icon and the
  HOMETEMPLE OS wordmark (`branding/src/*.svg`, Montserrat). Boot menu, Plymouth,
  wallpaper, login screen, CasaOS and the setup page use it. The previous
  branding (photo wallpapers, Comic Neue, startup sound, codename) is gone.
- **renamed everywhere**: ISOs `hometempleos-<edition>-<version>-amd64.iso`,
  `/opt/hometempleos`, `/etc/hometempleos`, `hometempleos-*` commands, services
  and menus, `HOMETEMPLEOS_*` build variables, hostname `hometempleos`.
- **home stack** (`stacks/home`, setup page → *Hogar*), off by default on every
  server: **Nextcloud** (personal cloud, :8090), **Home Assistant** (home
  automation, :8123) and **local AI** (Ollama + Open WebUI, :3000).
- **macOS-style desktop**: menu bar at the top, dock at the bottom, WhiteSur
  theme with green icons, window buttons on the left, Inter font.
- **macOS-style installation**: desktops get a branded installer (HomeTempleOS
  name, logo, green sidebar, five-slide slideshow, "erase disk" preselected,
  "Instalar HomeTempleOS" launcher) and a "probar o instalar" welcome in the
  live session; servers install automatically from the boot menu (preseed:
  only the disk and one confirmation are asked, no internet needed), and the
  setup page opens with a **first-run assistant** (password, what you want to
  do, install, done).
- live system in Spanish by default (es_ES, Spanish keyboard, Europe/Madrid).
- **documentation**: the wiki grows to 25 pages (first steps, setup assistant,
  home stack, desktop, security and maintenance, warranty, glossary) with
  screenshots and diagrams; the web version uses MkDocs Material; new
  **user booklet** (`docs/booklet`, 24 A5 pages, PDF) and a new landing page.
- setup page: **Actualizar** button per stack (pull newer images, recreate).
- **three editions instead of five**: **Server** (every app; the setup
  assistant picks the role, including *Mi Jellyfin está en otro equipo* for the
  old companion use and *Modo ligero*), **NAS** (NAS apps + Nextcloud only) and
  **Desktop** (free; archivist + device merged, with a first-login selector that
  sets the dock app and offers Flathub packs). Low-memory tuning now applies at
  boot on machines with 4 GB or less. ISOs `hometempleos-{server,nas,desktop}-<v>`.
- versions: platform, server, nas and desktop **1.0.0**: HomeTempleOS restarts
  the numbering (meimeios ended at 2.1.0). The first release, published as
  `v3.0.0`, was renamed to HomeTempleOS 1.0.0 and retagged `v1.0.0`.

- **fix (desktop, device): the Calamares install failed offline** with
  "Package 'grub-pc' has no installation candidate" (then `/etc/default/grub`
  and `update-grub` missing). Debian's `bootloader-config` apt-installs GRUB
  into the new system; the BIOS and UEFI package sets are now cached in the
  image at build time (hook `0580`) and `meimeios-bootloader-config` installs
  from them, using the network only as a fallback.
- **English version of the website and the wiki** (`/en/`, `/en/wiki/`): the
  product pages, app catalogue, guides and downloads in English (`site/i18n.py`,
  `site/web/pages/en/`) and the 25 wiki pages translated (`wiki-en/`, built with
  `site/mkdocs-en.yml`); a language switch in the site header and in the wiki
  header (it jumps to the same page). The Jellyfin guide, the PDF booklet and the
  wiki inside the machines are still Spanish only.
- **Jellyfin guide restyled** like the website (`apps/jellyfindocs-hometempleos/theme.css`:
  colours, Inter/Montserrat, rounded cards, follows the system dark mode) with a
  way back to the site or setup page; applied on the website and inside the ISOs.
- **website rebuilt** as a product site: home, one page per edition (Server, NAS,
  Desktop), an app catalogue (what each app does, edition, port, guide, official
  site), a guides hub and a downloads page with a **release tracker** fed by the
  GitHub API (baked at build time, refreshed live in the browser; versions follow
  the published release). Self-hosted WOFF2 fonts, new panel screenshots
  (`site/web/img`). The `pages` workflow also runs when a release is published.
- **website** (GitHub Pages): `site/build-site.py` builds a landing page
  (editions, versions, downloads) plus the wiki at `/wiki/` and the Jellyfin guide
  at `/jellyfin/` (web mode: links to the web wiki); the `pages` workflow pushes it
  to the `gh-pages` branch.
- **Guía de Jellyfin** ([SrJea/jellyfindocs](https://github.com/SrJea/jellyfindocs),
  Jellyfin docs in Spanish, v10.11.8) vendored in `apps/jellyfindocs` and shipped to
  every server edition and the desktop (`/opt/meimeios/jellyfindocs`), offline:
  setup page `:8731/jellyfin-docs/` (+ link in the tab bar and the auto-connect
  card; byte ranges so its tutorial videos can seek), desktop menu entry,
  *Jellyfin* bookmark folder, wiki pages.
- the guide is **adapted to the meimeios server** without editing it
  (`apps/jellyfindocs-meimeios/meimeios.js`, injected at build time): a
  *Jellyfin en meimeios* landing page (setup steps, this server's apps with real
  links, paths, updating) and «En este servidor» notices on 17 pages (install,
  library folders, transcoding with /dev/dri, Live TV via Dispatcharr, users via
  Jellyseerr, troubleshooting…). On a server it reads the new public
  `/api/public` (edition, IP, ports, enabled apps, data folder) and replaces the
  guide's example address with the real one; companion-aware.
- setup page: deep links to tabs (`/#apps`, `/#connect`, `/#settings`).
- `scripts/mirror-site.sh`: shared helper to mirror small doc sites at build time
  (Purpleproject uses it; it no longer treats one missing asset as a failed mirror).

## Platform 2.1.0 — 2026-09-28

Editions: **nas 2.1.0 · media 2.1.0 · companion 2.1.0 · desktop 2.1.0 · device 1.0.0**
(from nas/media/companion/desktop 2.0.0, published as build `770625b`; device was
previewed as build `d8983f6`). See [docs/VERSIONING.md](docs/VERSIONING.md).

### Platform
- **Versioning**: `settings/versions.env` holds the platform version and one
  semver per edition. ISOs are named `meimeios-<edition>-<version>-amd64.iso`;
  `/etc/os-release` gains `IMAGE_VERSION`, `BUILD_ID` and GitHub URLs; new
  `meimeios-version` command. The build-iso workflow tags releases `v<platform>`
  (all editions) or `<edition>-v<version>` (one), never overwrites a published
  release, and can publish drafts (`publish`, `publish_tag`).
- **Offline wiki** (`wiki/`, Spanish): guides for every edition, app and workflow,
  rendered to HTML into every ISO (`/usr/share/meimeios/wiki`), linked from the
  desktop menu, Firefox bookmarks and the setup page (`:8731/wiki/`); readable on
  GitHub in `wiki/`, and the `wiki` workflow publishes it to the repo's GitHub Wiki.

### desktop 2.1.0 and device 1.0.0 (both)
- tools chosen from BitCurator, AMIA Open Source, COPTR, IIPC and Archive Team
  practice (hooks `0566`/`0568`, each package best-effort): siegfried, Brunnhilde,
  bulk_extractor, disktype, dcfldd/dc3dd, xmount, GtkHash, diffoscope, Meld, GHex,
  GParted, fsarchiver/partclone, legacy filesystems (HFS, FAT tools, UDF),
  unar, HTTrack, warcio, FluxEngine + Greaseweazle (floppy flux imaging).
- **default bookmarks** in toolbar folders, per edition (Firefox policy; Chromium
  managed bookmarks on desktop): offline wiki/FMHY, Internet Archive, Wayback…

### desktop 2.1.0 (archivist)
- audio QC (Sonic Visualiser, Spek), Flacon, cyanrip, beets, Kdenlive, Calibre,
  PDF Arranger, gThumb, lsdvd; grouped in the meimeios menu.
- bookmarks: Música, Cine y TV, Discos y ripeo, Preservación AV, Web, Tracker Studio.
- **Tracker Studio** ([SrJea/tracker-studio](https://github.com/SrJea/tracker-studio),
  vendored in `apps/tracker-studio`):
  - desktop: installed, runs offline (npm dependencies baked at build time), menu
    entries to open it to the network with a password (starts at login) and back.
  - media: container in the media stack (`:4747`), on by default, password from
    the setup page; without local Whisper in low-memory mode.
  - companion: optional, off by default; *Conectar → Tracker Studio* links to the
    one on a desktop or media server (manual address or LAN search).
  - nas: not included.
  - **Jellyfin library** (its spec 5.10, implemented here): *Exportar → Biblioteca
    para Jellyfin* writes tagged copies with embedded lyrics, `.lrc` and era covers
    to `Artist/Era [Section]/` incrementally (manifest; never touches files it
    didn't create), then creates the Jellyfin music library if missing and
    refreshes it. On the server the setup page wires the folder
    (`/DATA/Media/Tracker-Studio`), Jellyfin URL, API key and path.

### device 1.0.0
- **New `device` desktop edition** (`./build.sh device`): a software & device
  preservation workstation (XFCE), separate from the media `desktop`/archivist one.
  - build system: desktop now has variants carried in the same slot —
    `desktop` = archivist (unchanged, still `desktop-xfce`), `device` =
    `desktop-device`. `build-core.sh` strips the media desktop apps and overlays
    `profiles/desktop-device`; the shared XFCE base and the preservation CLI core
    (optical/DVD + disk-forensics) stay.
  - keeps: DVD/optical tools, disk imaging & forensics (guymager, gsmartcontrol,
    sleuthkit, ewf-tools, GNOME Disks); drops the media GUI apps.
  - iOS/iPadOS: libimobiledevice suite (`meimeios-idevice`) for backup, mounting
    and app archiving; Legacy iOS Kit + Internal-Plus launchers (self-fetch
    firmware for devices you own); SkankPhone/qemu-ios (vendored, iPod touch 1G).
  - Android: adb/fastboot, scrcpy, apktool, Android Toolkit (AppImage on first run).
  - consented forensics: MVT (Amnesty), built-in or pipx on first run.
  - VMs: QEMU/KVM + virt-manager, and `meimeios-macos-vm` (OSX-KVM/OpenCore; you
    fetch macOS from Apple, subject to Apple's EULA). No Apple/macOS files shipped.
  - offline mirror of the Purpleproject guide, like the FMHY mirror.
  - not integrated: RootMe (Windows-only `.exe`) and 3uTools (Windows-only); the
    FOSS Linux equivalents ship instead. See `docs/APPS.md`.
- more tools: installer/disc-image extractors (innoextract, unshield,
  cabextract, msitools, ccd2iso/mdf2iso/nrg2iso/iat), firmware & hardware
  (flashrom, binwalk, PulseView/sigrok, Android sparse/boot images), inspection
  (radare2, gdb, strace, jadx), emulators (DOSBox, ScummVM, MAME, Hatari, FS-UAE);
  "Software & emulation" menu; optional Flathub set (86Box, DOSBox Staging,
  RetroArch, Bottles, ImHex, Ghidra, LocalSend).
- bookmarks: iOS, Android, Forense, Emulación y VMs, Preservación de software.

### media 2.1.0, companion 2.1.0, nas 2.1.0
- media: Tracker Studio in the stack + Jellyfin library wiring (see above).
- companion: *Conectar → Tracker Studio* (remote instance, LAN search).
- all three: offline wiki at `:8731/wiki/`, `meimeios-version`, versioned ISOs.

## 2.0.0 — “Birthday girl”

### Server: three editions
- `./build.sh nas`, `./build.sh media` and `./build.sh companion` replace the single
  `server` target (`./build.sh server` now builds all three).
  ISOs: `meimeios-2.0.0-server-{nas,media,companion}-amd64.iso`.
- New docker compose stacks in `stacks/`:
  - **media**: Jellyfin, Sonarr, Radarr, Lidarr, Prowlarr, Bazarr, qBittorrent,
    FlareSolverr, Jellyseerr, Dispatcharr.
  - **nas**: Immich, File Browser, Syncthing, Duplicati, Scrutiny, plus Samba on the host.
- **companion** (`./build.sh companion`): light helper box for a Jellyfin on
  another machine (*arr, qBittorrent, Jellyseerr, Dispatcharr), no CasaOS, low-RAM
  mode (`stacks/media/lite.yml`), zram lz4 75 %.
- **meowtv** (optional): meow.camera cat-feeder cams as IPTV channels for Dispatcharr.

### meimeios setup (`:8731`)
- New web page to turn apps on/off, set paths/ports/time zone, deploy and stop
  stacks, create Samba shares and auto-connect the *arr stack. Python stdlib only.
- Optional IPTV lists added to Dispatcharr in one click: meowtv, iptv-org (Spain
  or global), Free-TV.
- Telegram bot: token + `/vincular <code>`; `/estado`, `/apps`, `/reiniciar`,
  `/desplegar`, `/buscar` (Jellyseerr requests), job alerts, and Sonarr/Radarr/
  Lidarr notifications via auto-connect.
- Remote Jellyfin: Sonarr/Radarr/Lidarr refresh its library after each import.
- Fixed: apps switched off kept running after "Guardar y desplegar".

### CasaOS: offline install, fixes for the 2 install errors
- CasaOS release tarballs are downloaded at build time and installed at first
  boot without network (`casaos-fork/fetch-casaos.sh`, `install-casaos.sh`).
- Fixed: `Dependency samba installation failed` (upstream checks for a `samba`
  command, which is in `samba-ad-dc` on Debian 13).
- Fixed: `Download failed` (the `get@main` installer is the old single-package
  one; CasaOS 0.4.x ships 9 versioned packages).
- Rebrand: `.svg` logos stay valid SVGs (PNG bytes under an `.svg` name rendered
  as a broken image), UI texts and footer wordmark now say meimeios, and the
  step can be re-run.
- New wallpaper (`branding/src/wallpaper.png`) on both the XFCE desktop and the
  CasaOS dashboard; CasaOS' wallpaper picker offers Mei Mei photos as alternatives.
- The meimeios app store is merged into CasaOS' built-in offline store, and its
  apps replace upstream apps with the same name.

### Desktop
- **M3U Editor + IPTV Player** ([SrJea/iptv-m3u-editor](https://github.com/SrJea/iptv-m3u-editor))
  in the menu (Play & Inspect); data under `~/.local/share/meimeios/m3u-editor`.
- Startup sound: Mei Mei's meow (seconds 2-3 of her YouTube Short), fetched at
  build time; synthesized chime if the download fails.
- Fixed: first-login app installer stopped at "Remote 'flathub' found in multiple
  installations" (now installs per-user explicitly).

### Other
- Desktop wallpaper slideshow is off by default (`MEIMEIOS_WALL_CYCLE=1` re-enables it).
- Version 2.0.0, codename `birthday-girl`.
- `qbittorrent-nox` dropped from the server package list (the media stack runs qBittorrent).
- Optional `MEIMEIOS_PREBAKE_IMAGES=1` bakes the edition's container images into the ISO.

## 0.1.0 — “bunny”
- First release: Debian 13 live-build tree, server (CasaOS) and desktop (XFCE) editions.
