# meimeios

A Debian 13 (**trixie**) based OS for **ripping and long‑term preservation of media**,
built in two editions from one source tree:

| Edition | Target | UX | Extras |
|---|---|---|---|
| **`server`** (shell / headless) | rip stations, NAS, unattended disc towers | no desktop, web UI | a re‑branded **CasaOS** fork + Docker + a curated *preservation* app store |
| **`desktop`** | archivist workstation | **XFCE** | GUI suite for AV capture, disc imaging, tagging, QC, fixity |

Architecture: **amd64 only**. Output: a hybrid BIOS+UEFI ISO you can `dd` to USB or install.

---

## What's in the box

Both editions share a **common preservation core** (CLI): `ddrescue`, `dvdisaster`,
`libcdio`/`cd-paranoia`, `whipper`, `HandBrakeCLI`, `ffmpeg`, `flac`, `mediainfo`,
`mediaconch`, `rawcooked`, `bagit`, `hashdeep`, `exiftool`, `mkvtoolnix`, `ccextractor`.

- **`server`** adds: CasaOS fork (`meimeios-dashboard`), Docker + compose, Samba/NFS,
  Cockpit, and the **Automatic Ripping Machine** app for unattended disc towers.
- **`desktop`** adds: HandBrake, Audacity, MusicBrainz Picard, beets, tinyMediaManager,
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
./build.sh server      # build the headless edition
./build.sh desktop     # build the XFCE edition
./build.sh both        # both, sequentially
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
├── settings/                *.env knobs (distro name, version, suite, mirror)
├── profiles/
│   ├── common/              package-lists + hooks + rootfs overlay for BOTH editions
│   ├── server/              headless-only pieces (CasaOS fork, ARM, samba…)
│   └── desktop/             XFCE-only pieces (apps, greeter, Calamares…)
├── branding/
│   ├── src/                 put boot-logo.png here
│   ├── build-assets.sh      image → plymouth/grub/wallpaper/favicon pipeline
│   └── templates/           editable .svg design templates + 00-SPEC.md
├── casaos-fork/             pinned installer + rebrand + curated app store
├── first-boot/              libdvdcss / MakeMKV / optical-drive checks
├── fmhy-offline/            clone + build the offline fmhy.net mirror
└── docs/                    DESIGN / APPS / LEGAL / BUILD
```

## License

Project scripts: MIT ([`LICENSE`](LICENSE)). Bundled third‑party software keeps its
own license. `meimeios` is not affiliated with Debian, IceWhale/CasaOS, or FMHY.
