# Security and maintenance

A server at home is yours, and looking after it is too. This page gathers the
habits that keep it safe and in good shape. None takes more than a few
minutes.

## Passwords

| What | How to change it | Factory default |
|---|---|---|
| Setup page (`:8731`) | the assistant asks for it; afterwards *Settings* or the yellow notice | `live` |
| System user (console, SSH, Cockpit) | terminal: `passwd` | `archivist` / `live` |
| Each app (Jellyfin, Nextcloud, Immich…) | inside each app | you choose it the first time |
| Samba (shared folders) | *Connect → Samba* | you choose it |

> **Important:** change the system user's password with `passwd` on the
> first day. SSH access is switched on so you can administer the server
> without a screen.

## Updates

### The apps

On the [setup page](Servidor-configuracion.md), each group of apps
has an **Update** button: it downloads the new versions of the apps that are
on and restarts them. Your data and settings are kept.

Recommendation: once a month, or when an app tells you there is a new version.

### The system

Debian publishes security fixes often. To apply them:

```bash
sudo apt update && sudo apt upgrade
```

**Cockpit** (`https://<ip>:9090`, user `archivist`) also lets you see the
state of the machine, the logs and the disks, and restart or shut down.

### A new version of HomeTempleOS

New versions are published on
[GitHub](https://github.com/SrJea/HomeTempleOS/releases) with the list of
changes. See [Versions](Versiones.md).

## Backups: the 3-2-1 rule

A disk can fail without warning. The classic rule for not losing anything:

- **3** copies of what matters (the original and two copies);
- on **2** different media (for example, the server and a USB disk);
- **1** of them away from home (a disk at a relative's house or an encrypted cloud).

On HomeTempleOS:

1. Switch on **Backups** in the assistant or in *Apps* (Duplicati and
   Scrutiny).
2. Open **Duplicati** (`:8200`) → *Add backup*: source
   `/source/Photos` and `/source/Documents` (or whatever you like; `/source` is your
   `/DATA` folder), destination `/backups` (the `/DATA/Backups` folder; to make it
   a different medium, mount a second disk there) or a cloud service, with an
   encryption password.
3. Schedule it (for example, every night at 3:00) and do a **test restore** of
   a file to check that it works.
4. **Scrutiny** (`:8086`) watches the health of the disks (SMART) and warns you before
   they fail.

More details in [Photos, files and backups](Servidor-nas.md).

> **Phone photos are not a backup** if they are only on the server: they are the
> original. That is why Immich and Nextcloud should be included in the
> Duplicati backup.

## Accessing from outside the house

**Do not open router ports to the internet** to reach the apps: it is the most
common route of attack. Use a **VPN**, which creates an encrypted tunnel between your phone and
your home:

- **WireGuard** or **Tailscale** (free for personal use): they are installed on the
  server and on the phone, and the apps appear as if you were at home.
- Some routers include their own VPN server (WireGuard or OpenVPN).

With the VPN on, use the same addresses as always (`http://<ip>:8096`…).

## Power and shutting down

- Shut the server down from Cockpit (*Shut down*) or with `sudo poweroff`, not by
  unplugging it.
- A **UPS** protects the disks from power cuts.
- A typical home server draws between 10 and 40 W when idle.

## Privacy

- The apps work inside your network; nothing is sent to HomeLab Temple.
- The internet is only used to download content, update and whatever you
  configure (cloud backups, indexers, etc.).
- Local AI and Home Assistant work without a connection to outside services.
