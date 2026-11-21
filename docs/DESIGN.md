# HomeTempleOS — design

## Goal

One Debian 13 (trixie) source tree → two amd64 hybrid ISOs:

- **`server`** — headless. Console + a re-branded **CasaOS** web dashboard with a
  curated *preservation* app store. For rip stations, disc towers, NAS.
- **`desktop`** — **XFCE** archivist workstation. Big GUI toolset for capture,
  imaging, transcoding, tagging, QC and fixity.

## Why these choices

| Decision | Rationale |
|---|---|
| **Debian 13** over Ubuntu/Arch | stable base, huge package set, `live-build` is first-class, long support. |
| **`live-build`** | the tool Kali/Tails/Grml use; declarative `config/` tree, native two-flavour split. |
| **XFCE** | light on rip-station hardware; leaves headroom for transcode/capture. |
| **CasaOS fork, not from scratch** | installs clean on Debian; Docker app model fits "preservation services". Upstream is in maintenance mode, so we **pin + rebrand + curate** rather than hard-fork (yet). |
| **DRM helpers off by default** | keeps the image redistributable; user opts in per `LEGAL.md`. |
| **Flatpak for the long tail** | ~15 GUI apps aren't in Debian; Flathub on first login keeps the ISO smaller and apps current. |

## Build flow (`scripts/build-core.sh`)

```
settings/*.env ─┐
                ├─► lb config (auto/config)         # base ISO parameters
profiles/common ┤
profiles/<flav> ┘─► rsync overlay into config/     # package-lists, hooks, includes
first-boot/  docs/  casaos-fork/ ─► includes.chroot
branding/build-assets.sh  ─► plymouth/grub/wallpaper/logo  (from ONE source image)
fmhy-offline/build-fmhy.sh ─► /opt/hometempleos/fmhy/site      (static mirror)
                           ─► lb build ─► out/hometempleos-<ver>-<edition>-amd64.iso
```

The chroot is built on a native Linux fs (`HOMETEMPLEOS_WORK`, default
`/var/tmp/hometempleos-build`) — never on the Windows drive, which can't hold device
nodes. Only the finished ISO is copied to `out/`.

## Package layers

| Layer | Files |
|---|---|
| system base | `profiles/common/package-lists/10-system` |
| preservation core (CLI) | `.../20-preservation` |
| best-effort extras | hook `0300-extra-tools` |
| MediaArea (rawcooked/dvrescue) | hook `0100-mediaarea-repo` |
| pipx (bagit, internetarchive) | hook `0200-pipx-tools` |
| server | `profiles/server/package-lists/50-server` + CasaOS first-boot |
| desktop XFCE | `profiles/desktop/package-lists/50-xfce` |
| desktop apps | `.../60-apps`, `.../61-extra` + Flatpak first-login + first-boot |

## First boot

`hometempleos-firstboot.service` (oneshot, after network) runs `first-boot/NN-*.sh`:
optical inventory always; libdvdcss / MakeMKV / VPN / OpenSuperClone / MediaElch
only after explicit opt-in. Server also runs `hometempleos-casaos-firstboot.service`.

## Branding

Everything derives from `branding/src/boot-logo.png`. Hand-designed overrides go in
`branding/dist/` (templates in `branding/templates/`). Missing source → text
placeholder, build still succeeds.

## Known limitations / roadmap

- CasaOS install still runs on first boot (needs systemd+Docker). v0.2: pre-stage
  binaries + units in the chroot.
- `qctools`, MediaElch, DCP-o-matic: not packaged → AppImage/first-boot.
- No arm64 (rip rigs are x86). Adding it means a second pipeline + CasaOS arm.
- OpenSuperClone kernel module may not build against every stock kernel.
