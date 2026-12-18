# Jellyfin on another machine

A HomeTempleOS server can work **for a Jellyfin that is on another
machine**: it searches, downloads, adds subtitles and manages IPTV television, and tells
that Jellyfin to refresh its library. It is ideal for an old or
small PC (2-4 GB of RAM).

## How to switch it on

In the [setup assistant](Asistente.md), *Almost ready* step, tick
**My Jellyfin is on another machine** and type its address
(`http://192.168.1.20:8096`). With that:

- Jellyfin is not installed on this machine;
- Sonarr, Radarr and Lidarr notify the remote Jellyfin after every download;
- if the machine has 4 GB or less, the assistant suggests **Light mode**
  (fewer processes and limited memory per app) and the system uses compressed
  memory (zram) automatically.

If you have already been through the assistant: **Settings → Jellyfin**, enter the URL and the API key, and
switch Jellyfin off in *Apps*.

## Connecting to the remote Jellyfin

1. On the remote Jellyfin create an API key (*Dashboard → API Keys*).
2. In **Settings → Jellyfin** enter its URL and the API key.
3. Press **Connect → Auto-connect**: Sonarr/Radarr/Lidarr will notify that
   Jellyfin after every download.

The remote Jellyfin has to be able to **see** this machine's `/DATA/Media` folders:

- share them from here with Samba (**Connect → Samba**, `Media` folder) and
  add them in the remote Jellyfin, **or**
- mount the Jellyfin server's media folder here and point *Data folder* at it.

To configure Jellyfin itself: *Jellyfin Guide* at `http://<ip>:8731/jellyfin-docs/` (in Spanish).

## Remote Tracker Studio

**Connect → Tracker Studio**: type the address of the machine that has it
(a desktop or another server) or press *Search the network*. If you want it
on this machine too, switch it on in *Apps*. See [Tracker Studio](Tracker-Studio.md).
