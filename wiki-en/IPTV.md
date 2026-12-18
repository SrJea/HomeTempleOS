# IPTV

## Dispatcharr (Server edition)

Dispatcharr (port 9191) manages M3U lists and EPG guides and serves them to Jellyfin
as if they were TV channels.

1. Deploy Dispatcharr and create the admin user on its web page the first time.
2. On the setup page, **Connect → IPTV**: tick the lists you
   want, type Dispatcharr's user and password (they are not stored) and
   press *Add to Dispatcharr*.
3. In Jellyfin: *Dashboard → Live TV* → add an **M3U** tuner with
   `http://<ip>:9191/output/m3u` and an **XMLTV** guide with
   `http://<ip>:9191/output/epg` (or an HDHomeRun tuner at
   `http://<ip>:9191/hdhr/`). The card on the page shows you the exact URLs.

### Included lists (all optional)

| List | What it is |
|---|---|
| Cat feeder cameras | [meowtv](#meowtv): the meow.camera cameras as channels |
| iptv-org: Spain | Spain's public channels from [iptv-org](https://github.com/iptv-org/iptv) |
| iptv-org: worldwide | thousands of channels; heavy for small machines |
| Free-TV | a curated list with stable HD links ([Free-TV/IPTV](https://github.com/Free-TV/IPTV)) |

These are lists of free-to-air channels collected by those projects; some
channels may not be available from your country.

## meowtv

An optional server app (port 8095, off by default) that turns the
[meow.camera](https://meow.camera) cameras into an M3U list with an XMLTV guide. Switch it on
in *Apps* and then tick "Cat feeder cameras" in *Connect → IPTV*.

## On the desktop

The desktop edition has **M3U Editor** and **IPTV Player** (*HomeTempleOS →
Play & Inspect* menu): edit, merge, check and sort M3U lists, and watch channels.
