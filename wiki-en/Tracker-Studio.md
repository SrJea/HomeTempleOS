# Tracker Studio

A local catalogue of music not officially released (unreleased tracks, snippets, stems,
sessions, alternate versions), in the style of the community's "trackers".
Project: [SrJea/tracker-studio](https://github.com/SrJea/tracker-studio).

- records by era and section, with audio, notes, links, availability and quality;
- search (title, aliases, notes, lyrics) and filters;
- lyrics with **Whisper** (local or through the OpenAI/Groq API), synchronised (LRC);
- export/import **XLSX** (Google Sheets trackers), JSON backups;
- share files (local network, catbox, litterbox) and publish a website on Vercel;
- a **library for Jellyfin** in one click.

## Where it is

| Edition | How |
|---|---|
| Desktop | *HomeTempleOS → Tag & Library → Tracker Studio* menu; it opens in the browser (`http://localhost:4747`) |
| Server | a server app (port 4747), switched on; password in *Settings* |
| Server (*Jellyfin on another machine*) | switched off; *Connect → Tracker Studio* links to the one on another machine |
| NAS | not included |

On the desktop, the data is in `~/.local/share/hometempleos/tracker-studio`.

## Using it from another machine

On the desktop the editor only accepts the machine itself. To use it from a
server or another PC: the *Tracker Studio: open to the network* menu (asks for a password and
starts it at login). *Tracker Studio: this machine only* closes it again.
On the server (Server edition) it is already open with a password (user: anything).

## Library for Jellyfin

*Export → Library for Jellyfin* copies every track with audio to:

```
<folder>/<Artist>/<Era> [<Section>]/01 - Title.mp3
                                    01 - Title.lrc   synchronised lyrics
                                    folder.jpg       era cover art
```

- copies with tags and the lyrics embedded; the originals are not touched;
- when repeated, it only copies what changed and removes what is left over, but only files
  it created (it never overwrites your files);
- with Jellyfin's URL and API key, it **creates the music library** if it doesn't exist and
  refreshes it.

| Where | Folder | Jellyfin |
|---|---|---|
| Server | `/DATA/Media/Tracker-Studio` | automatic if you set the API key in the page's *Settings* (Jellyfin on the same server) |
| Jellyfin on another machine | the same, shared through Samba | also set *That folder as seen by Jellyfin* in Tracker Studio → Settings → Jellyfin |
| desktop | `~/Music/Tracker Studio` by default | URL, API key and folder in Tracker Studio → Settings → Jellyfin |

*Test connection* checks the URL and the API key before exporting.
