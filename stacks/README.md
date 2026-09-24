# Server stacks

Two docker compose stacks, one per server edition. Both ship on both ISOs; the
edition only decides which one the setup page turns on by default.

| stack | edition | apps |
|---|---|---|
| [`media/`](media/compose.yml) | `media` | Jellyfin, Sonarr, Radarr, Lidarr (off by default), Prowlarr, Bazarr, qBittorrent, FlareSolverr, Jellyseerr, Dispatcharr |
| [`nas/`](nas/compose.yml) | `nas` | Immich, File Browser, Syncthing, Duplicati, Scrutiny (+ Samba on the host) |

## meimeios setup (`http://<host>:8731`)

`setup-app/meimeios-setup.py` (Python stdlib, `meimeios-setup.service`). Default
password `live`; the page asks you to change it.

- **Apps**: switch apps on/off per stack → *Guardar y desplegar* runs
  `docker compose up -d` with the chosen profiles and removes the ones you turned off.
- **Conectar**:
  - *Auto-conectar* (media): creates the *arr root folders, adds qBittorrent as
    download client, links Prowlarr to Sonarr/Radarr/Lidarr, registers FlareSolverr,
    connects Bazarr to Sonarr/Radarr. Safe to re-run.
  - *Samba* (nas): creates the user and shares `DATA`, `Media`, `Photos`,
    `Documents`, `Backups` as chosen.
- **Ajustes**: data folder (default `/DATA`), time zone, PUID/PGID, ports, Duplicati password.

Files it writes:

| path | what |
|---|---|
| `/etc/meimeios/setup.json` | settings (0600, includes generated DB/encryption secrets) |
| `/etc/meimeios/stacks/<stack>.env` | `COMPOSE_PROFILES`, paths, ports: the compose `--env-file` |
| `/etc/meimeios/stacks/<stack>.hw.yml` | generated: `/dev/dri` for Jellyfin/Dispatcharr when present |
| `/etc/meimeios/stacks/<stack>.override.yml` | yours, optional: any compose override (images, extra volumes, …) |
| `/etc/meimeios/setup-password` | page password |

By hand:

```bash
docker compose -p meimeios-media --env-file /etc/meimeios/stacks/media.env \
    -f /opt/meimeios/stacks/media/compose.yml up -d
```

## Data layout

```
/DATA
├── Media/{Movies,TV Shows,Music}   *arr imports, Jellyfin/Samba read (CasaOS' own folder names)
├── Downloads/<category>            qBittorrent (same /data mount as the *arr, so hardlinks work)
├── Photos/                         Immich library
├── Documents/  Backups/
└── AppData/<app>/                  each container's config
```

## Offline

CasaOS installs with no network. Container images are pulled on the first
deploy, unless the ISO was built with `MEIMEIOS_PREBAKE_IMAGES=1`: then they
are on the ISO (`/opt/meimeios/images`) and the first deploy `docker load`s them.
