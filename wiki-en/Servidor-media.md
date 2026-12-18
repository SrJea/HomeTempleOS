# Shows, films and music

The media centre of the **Server** edition: Jellyfin and automatic downloads.
It is switched on by ticking *Shows and films*, *Music* or *Television* in the
[assistant](Asistente.md), and managed from the
[setup page](Servidor-configuracion.md).

## The apps and how they fit together

| App | What it does |
|---|---|
| **Jellyfin** (8096) | you watch your films, shows and music on the TV, phone or browser |
| **Jellyseerr** (5055) | you request a film/show and it takes care of everything |
| **Sonarr** (8989) / **Radarr** (7878) / **Lidarr** (8686) | find, download and organise shows, films and music |
| **Prowlarr** (9696) | manages the indexers and hands them to Sonarr/Radarr/Lidarr |
| **qBittorrent** (8080) | the download client |
| **FlareSolverr** (8191) | for indexers protected by Cloudflare |
| **Bazarr** (6767) | automatic subtitles |
| **Dispatcharr** (9191) | IPTV — see [IPTV](IPTV.md) |
| **Tracker Studio** (4747) | catalogue of unreleased music — see [Tracker Studio](Tracker-Studio.md) |

Flow: you request something in Jellyseerr → Sonarr/Radarr look for it with Prowlarr's
indexers → qBittorrent downloads it to `/DATA/Downloads` → it is moved (with a hard
link, without taking up twice the space) to `/DATA/Media/Movies` or `/DATA/Media/TV Shows` →
Jellyfin shows it.

## Getting started

1. **Apps → Save and deploy** (the first time it takes a while: it downloads images).
2. **Connect → Auto-connect**: creates the root folders, adds qBittorrent,
   links Prowlarr with the *arr apps, registers FlareSolverr and connects Bazarr.
3. In **Prowlarr** add your indexers; they are copied to Sonarr/Radarr/Lidarr by themselves.
4. In **Jellyfin**, first assistant: create libraries pointing at `/data/Media/Movies`,
   `/data/Media/TV Shows` and `/data/Media/Music`.
5. Create an API key in Jellyfin (*Dashboard → API Keys*), put it in
   **Settings → Jellyfin** and press *Auto-connect* again: from then on every
   download refreshes the library by itself.
6. In **Jellyseerr**, its assistant asks you to connect to Jellyfin (use
   `http://<ip>:8096`).

The temporary qBittorrent password (user `admin`) appears in *Connect*;
change it on its web page.

## Jellyfin guide

For everything about Jellyfin itself (libraries, users, clients, transcoding…)
there is SrJea's **Jellyfin Guide** ([jellyfindocs](https://jellyfindocs.netlify.app/#intro)), in Spanish:
installation, organising films/shows/music, scrapers, transcoding,
live TV, users, plugins, clients and troubleshooting, with a question
assistant. This copy is **adapted to HomeTempleOS**: it starts at *Jellyfin on HomeTempleOS*
(steps, links to your server's apps, paths) and every page has «On this server»
boxes with what changes here. It comes inside the server and opens with no internet at
`http://<ip>:8731/jellyfin-docs/` (the *Jellyfin Guide* link at the top right of the
setup page).

## Folders

```
/DATA
├── Media/Movies, Media/TV Shows, Media/Music   libraries
├── Media/Tracker-Studio                        Tracker Studio library
├── Downloads/<category>                        qBittorrent downloads
└── AppData/<app>/                              each app's configuration
```

## Tips

- **Little RAM**: switch on *Light mode* in Settings, or use [Jellyfin on another machine](Jellyfin-en-otro-equipo.md).
- **Video acceleration**: if the machine has an Intel/AMD GPU, the page passes
  `/dev/dri` to Jellyfin by itself; enable it in Jellyfin (*Dashboard → Playback*).
- **Watching from outside the house**: don't open the ports to the internet; use a VPN
  (WireGuard, Tailscale).
