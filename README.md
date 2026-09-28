# meimeios

**Platform 2.1.0 “Birthday girl”** · nas 2.1.0 · media 2.1.0 · companion 2.1.0 · desktop 2.1.0 · device 1.0.0
· [changelog](CHANGELOG.md) · [versioning](docs/VERSIONING.md) · [wiki](wiki/README.md) · [web](https://srjea.github.io/meimeios/)

A Debian 13 (**trixie**) based OS for **ripping and long‑term preservation of media and
software/devices**, built in several editions from one source tree:

| Edition | Target | UX | Extras |
|---|---|---|---|
| **`nas`** (server, headless) | home NAS, photo backup | web UI | CasaOS dashboard + **Immich**, File Browser, Syncthing, Duplicati, Scrutiny, Samba |
| **`media`** (server, headless) | media server, disc towers | web UI | CasaOS dashboard + **Jellyfin**, Sonarr/Radarr/Lidarr/Prowlarr/Bazarr, qBittorrent, Jellyseerr, **Dispatcharr** |
| **`companion`** (server, headless) | light helper box for a Jellyfin on another machine; 2-4 GB DDR3-era PCs | web UI | *arr stack, qBittorrent, Jellyseerr, Dispatcharr; no CasaOS, low-RAM mode, zram tuned |
| **`desktop`** | archivist workstation | **XFCE** | GUI suite for AV capture, disc imaging, tagging, QC, fixity |
| **`device`** | software & device preservation | **XFCE** | mobile backup/restore & app extraction (iOS + Android), consented forensics (MVT), disk imaging, QEMU/VMs (legacy iOS, macOS); keeps DVD + disk-forensic tools |

The server editions ship the same system and differ in what the setup page
turns on by default (and companion leaves CasaOS out). Any of them can enable
the others' apps. Optional extras on all of them: **meowtv** (meow.camera
cat-feeder cams as IPTV channels), public IPTV lists for Dispatcharr (iptv-org,
Free-TV) and a **Telegram bot** (status, restarts, Jellyseerr requests, alerts).

Architecture: **amd64 only**. Output: a hybrid BIOS+UEFI ISO you can `dd` to USB or install.

## What's new in 2.0 (from 0.1.0 “bunny”)

- **Three server editions** instead of one: `nas`, `media` and the new
  lightweight `companion` for old DDR3 PCs that feed a Jellyfin elsewhere.
- **CasaOS installs offline** (baked into the ISO at build time); both first-boot
  install errors (`Download failed`, `Dependency samba installation failed`) fixed.
- **meimeios setup** web page (`:8731`): apps on/off, deploy, Samba shares,
  one-click *arr auto-connect, remote Jellyfin refresh, low-RAM mode.
- **IPTV**: optional meowtv (cat-feeder cams) and public lists (iptv-org, Free-TV)
  added to Dispatcharr in one click.
- **Telegram bot**: paste the token, link your chat, then check status, restart
  apps, deploy and request movies/series from the phone; *arr alerts.
- **Tracker Studio** ([SrJea/tracker-studio](https://github.com/SrJea/tracker-studio)):
  catalogue unreleased music (Ye Tracker style) with Whisper lyrics, XLSX, a
  one-click website and a **Jellyfin library in one click** (tagged copies, lyrics,
  covers; creates and refreshes the library). Built into `desktop` and `media`;
  optional on `companion` (by default it connects to one); not on `nas`.
- **Desktop**: M3U Editor + IPTV Player, Mei Mei's meow as startup sound, fixed
  flatpak installer prompt.
- New logo and wallpaper on desktop and CasaOS.

Full list in the [changelog](CHANGELOG.md).

---

## What's in the box

All editions share a **common preservation core** (CLI): `ddrescue`, `dvdisaster`,
`libcdio`/`cd-paranoia`, `whipper`, `HandBrakeCLI`, `ffmpeg`, `flac`, `mediainfo`,
`mediaconch`, `rawcooked`, `bagit`, `hashdeep`, `exiftool`, `mkvtoolnix`, `ccextractor`.

- **server (`nas` / `media` / `companion`)** adds: the CasaOS dashboard (**installed offline** from
  packages baked into the ISO; not on `companion`), Docker + compose, Samba/NFS, Cockpit, the curated
  app store (Automatic Ripping Machine for disc towers, …) and **meimeios setup**:
  a web page on `:8731` for turning apps on/off, setting paths, deploying, creating
  Samba shares, and wiring the *arr stack automatically
  (Prowlarr → Sonarr/Radarr/Lidarr, qBittorrent, FlareSolverr, Bazarr).
  See [`stacks/README.md`](stacks/README.md).
- **`desktop`** adds: **Tracker Studio** (`apps/tracker-studio`, runs offline; can be opened
  to the network with a password), **M3U Editor + IPTV Player** (`apps/iptv-m3u-editor`), HandBrake, Audacity, MusicBrainz Picard, beets, tinyMediaManager,
  Calibre, gscan2pdf + tesseract, QCTools, Avidemux, mpv/VLC, OBS Studio (tape capture),
  Asunder, GNOME Disks, Guymager, Calamares installer.

See [`docs/APPS.md`](docs/APPS.md) for the full list and the rationale for each tool.

### Not shipped on the ISO (installed on first boot instead)

`libdvdcss`, **MakeMKV**, and Blu‑ray AACS/BD+ keys are **not** redistributable inside
the image. `meimeios-firstboot` offers to fetch/install them on the first run. See
[`docs/LEGAL.md`](docs/LEGAL.md).

### Bundled offline reference

A fully offline static mirror of **[fmhy.net](https://fmhy.net)** (built from the
open‑source `fmhy/edit` repo) is included at `/opt/meimeios/fmhy` and served locally
at <http://localhost:8730>. Menu entry: *meimeios → FMHY (offline)*.

---

## Build it

Needs a Linux builder — either **Docker** (any host) or a **native Debian/WSL root shell**.
`build.sh` auto‑detects.

```bash
./build.sh nas         # server edition: NAS stack
./build.sh media       # server edition: media stack
./build.sh companion   # server edition: light helper for a remote Jellyfin
./build.sh server      # all three server editions
./build.sh desktop     # XFCE archivist edition (media)
./build.sh device      # XFCE software & device preservation edition
./build.sh all         # every edition, sequentially
```

ISOs land in `out/`. The heavy chroot work happens on a native ext4 path
(`/var/tmp/meimeios-build` by default, override with `MEIMEIOS_WORK`) because the
Windows drive (`drvfs`) can't host a chroot; only the finished ISO is copied back.

Full details: [`docs/BUILD.md`](docs/BUILD.md).

---

## Branding

The boot logo, wallpapers, GRUB/Plymouth themes and the dashboard logo are all
generated from **one source image** at [`branding/src/boot-logo.png`](branding/src/)
by [`branding/build-assets.sh`](branding/build-assets.sh).

Drop your artwork there, or design from the templates in
[`branding/templates/`](branding/templates/) — every asset has a sized, guided
`.svg` you can open in Inkscape/Figma. Spec table: [`branding/templates/00-SPEC.md`](branding/templates/00-SPEC.md).

---

## Layout

```
meimeios/
├── build.sh                 entry point (Docker or native)
├── auto/                    live-build auto scripts (config/clean/build)
├── settings/                *.env knobs; versions.env = platform + per-edition versions
├── profiles/
│   ├── common/              package-lists + hooks + rootfs overlay for BOTH editions
│   ├── server/              headless-only pieces (CasaOS fork, ARM, samba…)
│   ├── desktop/             XFCE base + archivist (media) apps, greeter, Calamares…
│   └── desktop-device/      device edition overlay (mobile/forensics/VM tools, offline Purpleproject)
├── branding/
│   ├── src/                 put boot-logo.png here
│   ├── build-assets.sh      image → plymouth/grub/wallpaper/favicon pipeline
│   └── templates/           editable .svg design templates + 00-SPEC.md
├── casaos-fork/             offline CasaOS installer + rebrand + curated app store
├── stacks/                  docker compose stacks: nas/ and media/
├── setup-app/               meimeios setup (:8731) + Telegram bot, Python stdlib only
├── apps/                    apps shipped from this repo (M3U Editor + IPTV Player, Tracker Studio, SkankPhone/qemu-ios, Jellyfin guide)
├── first-boot/              libdvdcss / MakeMKV / optical-drive checks
├── wiki/                    offline wiki (Spanish, Markdown) → HTML in every ISO; build-wiki.py
├── site/                    GitHub Pages site (landing + wiki + Jellyfin guide); build-site.py
├── fmhy-offline/            clone + build the offline fmhy.net mirror
└── docs/                    DESIGN / APPS / LEGAL / BUILD
```

## License

Project scripts: MIT ([`LICENSE`](LICENSE)). Bundled third‑party software keeps its
own license. `meimeios` is not affiliated with Debian, IceWhale/CasaOS, or FMHY.
