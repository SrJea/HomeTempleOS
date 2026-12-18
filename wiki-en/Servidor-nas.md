# Photos, files and backups

Store and share the files at home. These are the apps of the **NAS** edition, and
they are also in the **Server** edition. Everything from the
[setup page](Servidor-configuracion.md).

| App | Port | What it does |
|---|---|---|
| **Immich** | 2283 | automatic backup of phone photos and videos, faces, search, albums |
| **File Browser** | 8085 | web explorer for `/DATA`: upload, download, share links |
| **Syncthing** | 8384 | syncs folders between your devices without going through the cloud |
| **Duplicati** | 8200 | encrypted backups to an external disk or the cloud |
| **Scrutiny** | 8086 | disk health (SMART) with warnings before they fail |
| **Samba** | — | shared folders on the network (Windows, macOS, Linux, TV) |

## Immich

1. Open `http://<ip>:2283` and create the administrator user.
2. On the phone install the **Immich** app, enter `http://<ip>:2283` and switch on the
   backup. The photos go to `/DATA/Photos`.

## Shared folders (Samba) {#carpetas-compartidas-samba}

In **Connect → Samba** you choose a user, a password and which folders to share
(`DATA`, `Media`, `Photos`, `Documents`, `Backups`). From Windows:
`\\<ip>\Media`; from macOS: *Finder → Go → Connect to Server* →
`smb://<ip>/Media`.

## Backups (the 3-2-1 rule)

Three copies, on two different media, one away from home:

1. the data on the NAS;
2. **Duplicati** to an external USB disk (scheduled, encrypted);
3. **Duplicati** to a cloud service, or a second disk you keep somewhere else.

Scrutiny warns you when a disk starts to degrade: replace it before it fails.

## Other apps

All the apps of the media stack (Jellyfin, etc.) are also here, on the
"Media (optional)" card. Tracker Studio is not included in this edition.
