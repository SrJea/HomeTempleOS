# meimeios-dashboard — the CasaOS fork (server edition)

CasaOS (IceWhale, Apache-2.0) is now in **maintenance mode** — upstream effort has
moved to ZimaOS. It still installs cleanly on Debian 13, so `meimeios` uses it as
the headless web dashboard, with a thin fork layer instead of a hard source fork:

| Layer | What we do | File |
|---|---|---|
| **pin** | install a known-good CasaOS release, not `latest` | `install-casaos.sh` (`MEIMEIOS_CASAOS_VERSION` in `settings/common.env`) |
| **rebrand** | swap logo / wordmark / favicon / page title / dashboard name to *meimeios* | `rebrand.sh` |
| **curate** | ship a **preservation app store** (Automatic Ripping Machine, Jellyfin, MeTube, Filebrowser, …) and make it the default | `app-store/` |

Everything runs at **first boot** (needs systemd + Docker + network), driven by
`meimeios-casaos-firstboot.service`. On the live ISO nothing is installed until
you actually boot it on hardware / a VM.

## Going further (a real source fork)

When upstream stops being enough, fork these repos and point the installer at your
builds: `IceWhaleTech/CasaOS`, `CasaOS-UI`, `CasaOS-AppStore`, `CasaOS-Gateway`,
`CasaOS-AppManagement`, `CasaOS-LocalStorage`, `CasaOS-MessageBus`,
`CasaOS-UserService`, `CasaOS-CLI`. The rebrand/app-store layer here stays valid.

## Manual (re)run

```bash
sudo /opt/meimeios/casaos/install-casaos.sh          # install + rebrand + app store
sudo /opt/meimeios/casaos/rebrand.sh                 # just re-apply branding
```
