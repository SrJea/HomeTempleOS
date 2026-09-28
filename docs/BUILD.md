# meimeios — building

## Requirements

A Linux builder, auto-detected by `build.sh` in this order:

1. **native** — you're `root` on Debian/Ubuntu with `live-build` installed.
2. **docker** — a running Docker daemon (image built from `docker/Dockerfile`).
3. **wsl** — Windows host with a WSL distro named `Debian`.

~15 GB free on a real Linux fs, ~4 GB RAM, network (the *build* needs it; the
server ISO then installs CasaOS with no network). Build time: server ≈ 20–35 min,
desktop ≈ 35–70 min (first run; the apt cache is reused after).

## Run

```bash
./build.sh nas        # -> out/meimeios-server-nas-2.1.0-amd64.iso
./build.sh media      # -> out/meimeios-server-media-2.1.0-amd64.iso
./build.sh companion  # -> out/meimeios-server-companion-2.1.0-amd64.iso
./build.sh server     # all three of the above
./build.sh desktop    # -> out/meimeios-desktop-xfce-2.1.0-amd64.iso
./build.sh device     # -> out/meimeios-desktop-device-1.0.0-amd64.iso
./build.sh all
```

Output: `out/meimeios-<version>-<edition>-amd64.iso` (+ `.sha256`).

### Useful env vars

| var | default | |
|---|---|---|
| `MEIMEIOS_VERSION` | from `settings/versions.env` | forces one edition's version (see [VERSIONING.md](VERSIONING.md)) |
| `MEIMEIOS_WORK` | `/var/tmp/meimeios-build` | chroot scratch (must be ext4/btrfs) |
| `MEIMEIOS_BUILDER` | `auto` | force `native` / `docker` / `wsl` |
| `MEIMEIOS_SKIP_FMHY` | `0` | `1` = skip the offline FMHY mirror |
| `MEIMEIOS_JELLYFIN_DOCS_URL` | `https://jellyfindocs.netlify.app/` | Jellyfin guide mirrored offline (servers + desktop) |
| `MEIMEIOS_SKIP_MVT` | `0` | `1` = don't install MVT at build time (the device edition's launcher pipx-installs it on first run) |
| `MEIMEIOS_FMHY_REFRESH` | `0` | `1` = rebuild the FMHY cache |
| `MEIMEIOS_DI` | `live` | `none` to drop the Debian installer |
| `MEIMEIOS_STACK` | `media` | server edition when calling `build-core.sh` directly (`nas` / `media` / `companion`) |
| `MEIMEIOS_CASAOS` | `1` (`0` for companion) | include the CasaOS dashboard |
| `MEIMEIOS_STARTUP_SOUND_URL` | Mei Mei's YouTube Short | desktop startup sound source, fetched with yt-dlp at build time; empty = synthesized chime. `branding/src/startup.wav` wins over it |
| `MEIMEIOS_STARTUP_SOUND_START` / `_LEN` | `2` / `1.2` | seconds cut from that video |
| `MEIMEIOS_CASAOS_OFFLINE` | `1` | bake the CasaOS release tarballs (`casaos-fork/casaos-packages.list`) into the ISO; `0` = download them on first boot |
| `MEIMEIOS_CASAOS_MIRROR` | `https://github.com` | base URL for those tarballs |
| `MEIMEIOS_PREBAKE_IMAGES` | `0` | `1` = also bake the edition's container images (skopeo, `docker-archive`). Fully offline deploys, but +3–6 GB of ISO |
| `MEIMEIOS_CACHE` | `$MEIMEIOS_WORK/cache` | download cache kept between builds (CasaOS tarballs) |

### On GitHub Actions

`.github/workflows/build-iso.yml` builds `nas`, `media` and `desktop` on GitHub
runners and puts the ISOs in a **draft release**. Start it from the Actions tab
("Run workflow", optionally with a subset of editions) or push a commit whose
message contains `[build-iso]`. ISOs over 2 GiB are split into `.partNN` files:
`cat meimeios-*-desktop-xfce-amd64.iso.part* > meimeios.iso`, then check the `.sha256`.

### Windows / WSL notes

- Run from Git Bash: `./build.sh server`. It re-invokes `wsl -d Debian`.
- The build runs on the WSL distro's **ext4**, not `/mnt/f`, on purpose.
- Only `out/*.iso` is written back to the Windows side.
- If `wsl` isn't detected, start it once (`wsl -d Debian`) and retry, or
  `MEIMEIOS_BUILDER=docker ./build.sh server` with Docker Desktop running.

## Test the ISO

```bash
qemu-system-x86_64 -m 4096 -enable-kvm -cdrom out/meimeios-server-media-2.1.0-amd64.iso
# then: CasaOS on http://<vm-ip>/, meimeios setup on http://<vm-ip>:8731 (password: live)
# UEFI:
qemu-system-x86_64 -m 4096 -enable-kvm -bios /usr/share/OVMF/OVMF_CODE.fd \
  -cdrom out/meimeios-desktop-xfce-2.1.0-amd64.iso
```

Write to USB: `sudo dd if=out/meimeios-*.iso of=/dev/sdX bs=4M status=progress conv=fsync`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `lb config: unrecognized option` | live-build too old/new; check `auto/config` against `man lb_config`. |
| chroot fails with `mknod`/`Operation not permitted` | `MEIMEIOS_WORK` is on drvfs/9p/NFS. Point it at ext4. |
| Docker path: `mount: permission denied` | run the daemon so `--privileged` works; Docker Desktop must be started. |
| a package 404s and kills the build | move it from a `*.list.chroot` into `0300-extra-tools` (best-effort). |
| FMHY step slow/fails | `MEIMEIOS_SKIP_FMHY=1` for now; rebuild later with `sudo /opt/meimeios/fmhy/rebuild.sh`. |
| `lb clean` between runs | `rm -rf "$MEIMEIOS_WORK/<edition>"` — `build-core.sh` does this itself. |
