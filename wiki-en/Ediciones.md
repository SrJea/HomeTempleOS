# Editions

HomeTempleOS has three editions. They all share the base (Debian 13 "trixie",
a wiki that works offline, guided installation) and all have a **selector** that
asks what you are going to use the machine for and sets it up by itself.

| Edition | What for | Selector | Version |
|---|---|---|---|
| **Server** | the home server for everything: shows and films, music, television, photos, cloud, home automation, local AI, backups | [setup assistant](Asistente.md) at `:8731` | 1.0.0 |
| **NAS** | store and share: phone photos, folders, sync, backups and your cloud | assistant at `:8731`, with NAS options only | 1.0.0 |
| **Desktop** | a free desktop computer for preserving discs, tapes, music, phones and old software | welcome screen at the first login | 1.0.0 |

## Server

The complete server. It includes every app and the assistant installs only the ones
you choose, so the same system serves very different purposes:

- **Media centre**: Jellyfin to watch shows, films and music on the TV,
  with automatic downloads, subtitles and IPTV television. See
  [Shows, films and music](Servidor-media.md) and [IPTV](IPTV.md).
- **Helper for another Jellyfin**: on a small machine (2-4 GB), tick *My
  Jellyfin is on another machine* and it will only search and download for it. See
  [Jellyfin on another machine](Jellyfin-en-otro-equipo.md).
- **Cloud and home**: Nextcloud, Home Assistant and local AI. See
  [Home](Hogar.md).
- **Photos and backups**: Immich, Samba, Syncthing, Duplicati. See
  [Photos, files and backups](Servidor-nas.md).

On machines with 4 GB of memory or less, the system adjusts itself to use
less and the assistant suggests *Light mode*.

## NAS

For those who only want to store and share, nothing more. The page and the
assistant only offer:

- **Immich**: automatic backup of your phone's photos and videos.
- **Nextcloud**: files, calendar and contacts.
- **File Browser**, **Syncthing** and **Samba**: shared and synchronised folders.
- **Duplicati** and **Scrutiny**: backups and disk health.

See [Photos, files and backups](Servidor-nas.md).

## Desktop (free)

The desktop edition is distributed **for free**; it is not sold with the machines.
It has a macOS-style desktop and brings together two sets of tools:

- **Media**: ripping CD, DVD and Blu-ray, capturing tapes, quality control,
  tagging, Tracker Studio. See [Desktop: media](Escritorio-archivist.md).
- **Phones and software**: backups of your own iPhone and Android, consensual
  forensic analysis, virtual machines, emulators, floppies and old software. See
  [Desktop: phones and software](Escritorio-device.md).

The first time you log in, the **welcome screen** asks what you are going to use it
for, puts your main app in the dock and offers you the extra programs. See
[The desktop](Escritorio.md).

## Quick table

| I want to… | Edition |
|---|---|
| watch my films and shows on the TV | Server |
| have the shows I follow download by themselves | Server |
| a small machine that downloads for my Jellyfin | Server (*Jellyfin on another machine*) |
| keep my phone photos at home | NAS or Server |
| have my own cloud (files, calendar, contacts) | NAS or Server |
| home automation or a private AI | Server |
| rip my CD/DVD collection or digitise tapes | Desktop |
| back up an iPhone or Android, or rescue an old one | Desktop |
| boot DOS software, old Mac OS or floppies | Desktop |
