# Setup page (`:8731`)

It is the simple way to manage a HomeTempleOS server: `http://<ip>:8731`.
Initial password `live`; the page insists until you change it. The first
time, the [setup assistant](Asistente.md) opens.

![Setup page](img/setup-apps.png)

## Apps tab

Each stack (Media, NAS, Home) has its apps with a toggle. Switch them on or
off and press **Save and deploy**: the missing images are downloaded and the
containers start. The apps you switch off are stopped and removed (the data
stays). **Update** downloads the new versions of the apps that are on and
restarts them. **Stop all** shuts the whole stack down.

Each card shows the state (running / not deployed) and an *Open* link.

Default ports:

| App | Port | App | Port |
|---|---|---|---|
| Jellyfin | 8096 | Immich | 2283 |
| Sonarr | 8989 | File Browser | 8085 |
| Radarr | 7878 | Syncthing | 8384 |
| Lidarr | 8686 | Duplicati | 8200 |
| Prowlarr | 9696 | Scrutiny | 8086 |
| Bazarr | 6767 | Tracker Studio | 4747 |
| qBittorrent | 8080 | meowtv | 8095 |
| FlareSolverr | 8191 | Dispatcharr | 9191 |
| Jellyseerr | 5055 | Nextcloud | 8090 |
| Home Assistant | 8123 (fixed) | Local AI (Open WebUI) | 3000 |

## Connect tab

![Connect tab](img/setup-connect.png)

- **Auto-connect** (media): links Prowlarr with Sonarr/Radarr/Lidarr, adds
  qBittorrent as a client, creates the root folders, registers FlareSolverr and
  connects Bazarr. It can be repeated without duplicating anything. See [media](Servidor-media.md).
- **IPTV**: lists for Dispatcharr. See [IPTV](IPTV.md).
- **Tracker Studio**: address and password; with *Jellyfin on another machine*, connect it to the one on another machine. See
  [Tracker Studio](Tracker-Studio.md).
- **Telegram bot**: see [Telegram](Telegram.md).
- **Samba**: user and shared folders. See [NAS](Servidor-nas.md).

## Settings tab

![Settings tab](img/setup-settings.png)

| Setting | What for |
|---|---|
| Data folder | `/DATA` by default; inside it `Media/`, `Downloads/`, `Photos/`, `Documents/`, `Backups/`, `AppData/` are created |
| Time zone, PUID/PGID | the user that owns the files the containers create |
| Light mode | fewer processes and limited memory per app (2-4 GB machines) |
| Old CPU | Dispatcharr with a NumPy build compatible with CPUs without AVX |
| Jellyfin: URL and API key | Sonarr/Radarr/Lidarr and Tracker Studio tell Jellyfin to refresh the library |
| Tracker Studio password | the web editor's (user: anything) |
| Ports | change the port of any app |

Changes are applied when you deploy the stack again.

## Wiki and Jellyfin guide

With no internet and no login needed:

- this wiki: `http://<ip>:8731/wiki/` (in Spanish)
- the Jellyfin Guide (jellyfindocs, by SrJea): `http://<ip>:8731/jellyfin-docs/` (in Spanish)

Both links are at the top right of the page.

## Files it writes

| Path | What |
|---|---|
| `/etc/hometempleos/setup.json` | settings (permissions 0600) |
| `/etc/hometempleos/stacks/<stack>.env` | variables for docker compose |
| `/etc/hometempleos/stacks/<stack>.override.yml` | yours, optional: any change to compose |
| `/etc/hometempleos/setup-password` | the page's password |

By hand:

```bash
docker compose -p hometempleos-media --env-file /etc/hometempleos/stacks/media.env \
    -f /opt/hometempleos/stacks/media/compose.yml up -d
```
