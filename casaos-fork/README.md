# hometempleos-dashboard — the CasaOS fork (server editions)

CasaOS (IceWhale, Apache-2.0) is in **maintenance mode** — upstream effort has moved
to ZimaOS. It still runs fine on Debian 13, so `hometempleos` uses it as the headless web
dashboard, with a thin fork layer instead of a hard source fork:

| Layer | What we do | File |
|---|---|---|
| **pin** | the exact component set of the official installer (v0.4.15) | `casaos-packages.list` |
| **bake** | download those release tarballs **at build time** into the ISO | `fetch-casaos.sh` (called by `scripts/build-core.sh`) |
| **install offline** | first boot installs from the baked tarballs — no network, no upstream script | `install-casaos.sh` |
| **rebrand** | logo, favicon, footer wordmark, page title, UI texts → *HomeTempleOS* | `rebrand.sh` |
| **curate** | preservation apps merged into the built-in (offline) app store | `app-store/` |

`hometempleos-casaos-firstboot.service` runs `install-casaos.sh` once (it waits for
Docker, not for the network). Log: `/var/log/hometempleos-casaos.log`.

## Why not the upstream installer (the 2 install errors)

Up to 0.1.0 the first boot ran `IceWhaleTech/get@main/casaos.sh`. It failed on
HomeTempleOS in two ways:

1. **`Dependency samba installation failed`**: that script checks for a `samba`
   *command* after `apt-get install samba`. On Debian 13 `/usr/sbin/samba` is in
   `samba-ad-dc`; the `samba` package ships `smbd`. So the check fails and the
   installer exits.
2. **`Download failed`**: `get@main/casaos.sh` is the 2022 single-package
   installer. It asks for `linux-amd64-casaos.tar.gz`, but CasaOS 0.4.x releases
   are 9 versioned packages (`linux-amd64-casaos-v0.4.15.tar.gz`, `-gateway-`,
   `-message-bus-`, `-user-service-`, `-local-storage-`, `-app-management-`,
   `-cli-`, UI, app store).

It also needed internet on first boot. `install-casaos.sh` now does what the
current official installer does (extract, migration scripts, copy `sysroot`,
per-module setup scripts, start the services in order), from local files. Its
runtime dependencies (`udevil`, `mergerfs`, `smartmontools`, `ntfs-3g`,
`net-tools`, `samba`, `cifs-utils`, `unzip`) are in the server package list,
so nothing is installed with apt at first boot.

## Bumping CasaOS

Edit `casaos-packages.list` (repo, tag and asset for each component; the
official installer at get.casaos.io is the reference for which versions go
together), then rebuild. Tarballs are cached in `$HOMETEMPLEOS_CACHE/casaos`.

## Stacks on the dashboard

The `nas` / `media` stacks (`../stacks/`) carry an `x-casaos` block, so each
shows up as one tile ("HomeTempleOS Media", "HomeTempleOS NAS") that opens the setup
page (`:8731`). Change them from there, not from CasaOS' app settings.

## Going further (a real source fork)

When upstream stops being enough, fork `IceWhaleTech/CasaOS`, `CasaOS-UI`,
`CasaOS-AppStore`, `CasaOS-Gateway`, `CasaOS-AppManagement`, `CasaOS-LocalStorage`,
`CasaOS-MessageBus`, `CasaOS-UserService` and `CasaOS-CLI`, and point
`HOMETEMPLEOS_CASAOS_MIRROR` / `casaos-packages.list` at your releases. Each repo
builds with `go generate ./... && go build` (UI: `pnpm install && pnpm build`;
the dead `@icewhale/icewhale-files-openapi` dependency has to be dropped from
`package.json`). The rebrand/app-store layer here stays valid.

## Manual (re)run

```bash
sudo rm /var/lib/hometempleos/.casaos-done
sudo /opt/hometempleos/casaos/install-casaos.sh   # offline reinstall + rebrand + store
sudo /opt/hometempleos/casaos/rebrand.sh          # just re-apply branding
```
