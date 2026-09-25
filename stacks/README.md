# Server stacks

Two docker compose stacks, shipped on every server ISO; the edition (nas, media,
companion) only decides what the setup page turns on by default.

| stack | edition | apps |
|---|---|---|
| [`media/`](media/compose.yml) | `media` | Jellyfin, Sonarr, Radarr, Lidarr (off by default), Prowlarr, Bazarr, qBittorrent, FlareSolverr, Jellyseerr, Dispatcharr, meowtv (off by default) |
| [`media/`](media/compose.yml) + [`lite.yml`](media/lite.yml) | `companion` | same stack without Jellyfin/FlareSolverr/Lidarr, low-memory mode on |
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
  - *IPTV* (Dispatcharr): tick the optional lists (meowtv, iptv-org Spain,
    iptv-org global, Free-TV) and enter Dispatcharr's admin login once; they're
    added as M3U accounts (+ meowtv's XMLTV guide). Also shows the M3U/EPG/HDHR
    URLs to give a Jellyfin.
  - *Telegram*: paste a @BotFather token, send the bot `/vincular <code>`. See below.
- **Ajustes**: data folder (default `/DATA`), time zone, PUID/PGID, ports, Duplicati
  password, *Modo ligero* (applies `media/lite.yml`: fewer workers, lean .NET GC,
  per-app memory caps), *CPU antigua* (Dispatcharr's legacy NumPy for pre-AVX CPUs),
  and a remote Jellyfin URL + API key (auto-connect makes Sonarr/Radarr/Lidarr ask
  it to refresh its library after each import).

## Telegram bot

Runs inside meimeios-setup (no extra service). Only chats linked with the one-time
`/vincular <code>` shown on the setup page can use it.

| command | |
|---|---|
| `/estado` | RAM, disk, how many apps are up |
| `/apps` | enabled apps and their state |
| `/reiniciar <app>` | `docker restart` that app |
| `/desplegar <media\|nas>` | apply the stack's settings (reports back when done) |
| `/buscar <título>` | search Jellyseerr; a button requests the movie/series |

It also sends a message when a deploy / auto-connect job finishes, and auto-connect
adds Telegram as a "Connect" target in Sonarr/Radarr/Lidarr (grabs, downloads,
health errors). Token and chats live in `/etc/meimeios/setup.json` (0600).

## Companion edition

For an old/small PC (2-4 GB DDR3) that feeds a Jellyfin running elsewhere:
- no CasaOS; the setup page is the UI
- zram 75 % with lz4, `vm.swappiness=100`
- media stack with Sonarr, Radarr, Prowlarr, Bazarr, qBittorrent, Jellyseerr,
  Dispatcharr and *Modo ligero* on; Jellyfin itself off
- the remote Jellyfin must see `/DATA/Media`: share it from here (Samba card), or
  mount the Jellyfin server's media folder here and point *Carpeta de datos* at it

## Files the setup page writes

| path | what |
|---|---|
| `/etc/meimeios/setup.json` | settings (0600, includes generated DB/encryption secrets) |
| `/etc/meimeios/stacks/<stack>.env` | `COMPOSE_PROFILES`, paths, ports: the compose `--env-file` |
| `/etc/meimeios/stacks/<stack>.hw.yml` | generated: `/dev/dri` for Jellyfin/Dispatcharr when present |
| `/etc/meimeios/stacks/<stack>.override.yml` | yours, optional: any compose override (images, extra volumes, …) |
| `/etc/meimeios/setup-password` | page password |
| `/etc/meimeios/telegram-offset` | last Telegram update handled (a restart never replays a command) |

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
