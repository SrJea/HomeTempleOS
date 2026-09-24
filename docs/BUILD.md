# meimeios — building

## Requirements

A Linux builder, auto-detected by `build.sh` in this order:

1. **native** — you're `root` on Debian/Ubuntu with `live-build` installed.
2. **docker** — a running Docker daemon (image built from `docker/Dockerfile`).
3. **wsl** — Windows host with a WSL distro named `Debian`.

~15 GB free on a real Linux fs, ~4 GB RAM, network. Build time: server ≈ 20–35 min,
desktop ≈ 35–70 min (first run; the apt cache is reused after).

## Run

```bash
./build.sh server
./build.sh desktop
./build.sh both
```

Output: `out/meimeios-<version>-<edition>-amd64.iso` (+ `.sha256`).

### Useful env vars

| var | default | |
|---|---|---|
| `MEIMEIOS_VERSION` | `0.1.0` | ISO version string |
| `MEIMEIOS_WORK` | `/var/tmp/meimeios-build` | chroot scratch (must be ext4/btrfs) |
| `MEIMEIOS_BUILDER` | `auto` | force `native` / `docker` / `wsl` |
| `MEIMEIOS_SKIP_FMHY` | `0` | `1` = skip the offline FMHY mirror |
| `MEIMEIOS_FMHY_REFRESH` | `0` | `1` = rebuild the FMHY cache |
| `MEIMEIOS_DI` | `live` | `none` to drop the Debian installer |

### Windows / WSL notes

- Run from Git Bash: `./build.sh server`. It re-invokes `wsl -d Debian`.
- The build runs on the WSL distro's **ext4**, not `/mnt/f`, on purpose.
- Only `out/*.iso` is written back to the Windows side.
- If `wsl` isn't detected, start it once (`wsl -d Debian`) and retry, or
  `MEIMEIOS_BUILDER=docker ./build.sh server` with Docker Desktop running.

## Test the ISO

```bash
qemu-system-x86_64 -m 4096 -enable-kvm -cdrom out/meimeios-0.1.0-server-amd64.iso
# UEFI:
qemu-system-x86_64 -m 4096 -enable-kvm -bios /usr/share/OVMF/OVMF_CODE.fd \
  -cdrom out/meimeios-0.1.0-desktop-xfce-amd64.iso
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
