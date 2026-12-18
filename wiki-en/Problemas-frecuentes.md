# Troubleshooting

## The ISO won't boot

- Check the hash (see [Installation](Instalacion.md#2-unir-las-partes-y-comprobar)):
  a badly downloaded part is the most common cause.
- Turn off *Secure Boot* in the BIOS.
- Write the USB stick in image (DD) mode or with Ventoy.

## The installer fails with "Package 'grub-pc' has no installation candidate"

This happened on the 2.0.0 desktop ISOs: the installer (Calamares) tried to
download GRUB, couldn't find it and failed with
`/etc/default/grub: No such file or directory`. Since desktop 2.1.0 and device
1.0.0 the GRUB packages (BIOS and UEFI) are inside the ISO and installation
works without a network.

With a 2.0.0 ISO the fix is to use a newer ISO. In the meantime the
live session works the same from the USB stick.

## The assistant finished with errors

It is almost always the connection: the first installation downloads several GB. Check
that the server has internet and press **Save and deploy** on the stack that
failed. The apps that already started keep working.

## Nextcloud says "untrusted domain"

Go in by the server's IP (`http://<ip>:8090`). If you use another name, add it to
`trusted_domains` in `/DATA/AppData/nextcloud/html/config/config.php`.

## Home Assistant doesn't open on the port I set

Home Assistant uses the server's own network and always listens on **8123**;
the page's port setting doesn't affect it.

## Local AI is very slow

That is normal on machines without a graphics card: use a smaller model (see
[Home](Hogar.md#ia-local)). With less than 16 GB of RAM, choose models of 3 billion
parameters or fewer.

## I can't find the server's IP

On the server's console log in (`archivist` / `live` in live mode) and
read the welcome message, or run `hostname -I`. It also usually appears in
your router's list of devices.

## The setup page won't load

```bash
sudo systemctl status hometempleos-setup
sudo journalctl -u hometempleos-setup -n 50
```

## An app won't start or shows "not deployed"

- Press *Save and deploy* again and look at the log that appears.
- `docker ps -a` and `docker logs <app>` on the console.
- Without internet, the images can't be downloaded the first time.

## Jellyfin doesn't see the films

The libraries have to point to `/data/Media/...` (the path *inside* the
container), not to `/DATA/Media`.

## Sonarr/Radarr don't download

- Did you add indexers in **Prowlarr**? Then *Auto-connect* again.
- If an indexer is behind Cloudflare, switch on **FlareSolverr** and auto-connect again.

## The Telegram bot doesn't answer

- Send it `/vincular <code>` with the code shown on the card.
- The server needs outbound internet access to `api.telegram.org`.

## "Remote 'flathub' found in multiple installations"

Fixed since desktop 2.0.0. If you see it on an old installation, answer `2`
(user) or reinstall with `flatpak install --user`.

## A program from the wiki isn't there

Some packages are installed only if they exist in Debian at the time the
ISO is built. Check with `command -v <program>`; it can usually be installed with
`sudo apt install <package>` or from *Install extra apps (Flathub)*.

## The iPhone doesn't show up

Unlock it, accept *Trust this computer* and try another cable/port.
`idevice_id -l` must list it. If not: `sudo systemctl restart usbmuxd`.

## adb says "unauthorized"

Accept the USB debugging prompt on the phone. `adb kill-server && adb devices`.

## Reporting a bug

Include the output of `hometempleos-version` at
[github.com/SrJea/HomeTempleOS/issues](https://github.com/SrJea/HomeTempleOS/issues).
