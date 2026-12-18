# Setup assistant

The first time you open a server's page (`http://<ip>:8731`) an assistant
appears, in the style of the one on a brand-new Mac. It asks one question per
screen and leaves the server running with the apps you choose.
Everything you decide here can be changed later on the
[setup page](Servidor-configuracion.md).

![Installation in four steps](img/instalacion.svg)

## Step 1: welcome

It shows the edition, the version, the IP address and the machine's memory. Press
**Start**.

![Welcome](img/asistente-1-bienvenida.png)

## Step 2: password

Choose a password for the setup page (at least 6 characters) and repeat it. The
factory one, `live`, is known to anyone; that is why the assistant won't let you
continue without changing it. If you had already changed it, this step just confirms it.

![Password](img/asistente-2-contrasena.png)

> **Tip:** use a phrase that is easy to remember and hard to guess, for example
> three unrelated words and a number. Keep it in your password manager.

## Step 3: what do you want to do

Tick everything that interests you. Each option installs and connects several apps:

| Option | Apps it installs | What for |
|---|---|---|
| Shows and films | Jellyfin, Jellyseerr, Sonarr, Radarr, Prowlarr, qBittorrent, Bazarr, FlareSolverr | watch and request shows and films, with subtitles |
| Music | Jellyfin, Lidarr, Prowlarr, qBittorrent | your music collection in Jellyfin |
| Television | Jellyfin, Dispatcharr | IPTV channels with a guide |
| Phone photos | Immich | automatic backup of photos and videos |
| Your cloud | Nextcloud | files, calendar and contacts |
| Shared folders | File Browser, Syncthing | files from the browser and sync |
| Backups | Duplicati, Scrutiny | encrypted backups and disk health |
| Home automation | Home Assistant | lights, plugs and sensors |
| Local AI | Ollama + Open WebUI | a private AI chat |

The options that were already active come ticked. If the machine has little
memory for local AI, the assistant warns you. On the **NAS** edition only
*Phone photos*, *Your cloud*, *Shared folders* and *Backups*
appear.

![What do you want to do](img/asistente-3-que-quieres.png)

## Step 4: almost ready

Check the **time zone** and the **data folder** (by default `/DATA`, where
films, photos, backups and the apps' configuration are kept). Normally
there is nothing to change. In addition, on the Server edition:

- **My Jellyfin is on another machine**: if you already have Jellyfin on another machine,
  tick it and type its address. This server will only search and download for
  it. See [Jellyfin on another machine](Jellyfin-en-otro-equipo.md).
- **Light mode**: fewer processes and limited memory per app. It comes ticked on
  machines with 4 GB or less.

Below you will see the list of apps that are going to be installed. Press **Install**.

![Almost ready](img/asistente-4-casi-listo.png)

## Step 5: installation

The server downloads and starts the apps. The first time it takes a few minutes,
depending on your connection (Immich, Nextcloud or local AI download several hundred
MB). You can watch the progress live.

## Step 6: all set

You get the shortcuts to each app with its port. Bookmark the page and
press **Go to the panel**.

![All set](img/asistente-5-listo.png)

## Frequently asked questions

**Can I skip the assistant?** Yes: *Set up by hand* closes it and takes you
to the panel. It doesn't appear again.

**What if I get it wrong?** On the *Apps* tab you can switch any app on or off
and press *Save and deploy*. Switching an app off does not delete its
data.

**The installation finished with errors.** The most common cause is that there is no
internet or a download was cut. The apps that started already
work; press *Save and deploy* again in the panel. See
[Troubleshooting](Problemas-frecuentes.md).
