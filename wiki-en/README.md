# HomeTempleOS wiki

![HomeTempleOS](img/wordmark.png)

**HomeTempleOS** is the operating system of **HomeLab Temple**'s machines:
refurbished servers and computers that turn any home into a small data centre of
its own. It is based on Debian 13 ("trixie") and brings together, already
configured, everything you need to watch your shows and films on any screen, keep
your phone photos, have your own cloud, automate the house, use a private AI and
preserve your discs, tapes, programs and devices for the long term.

> **Your shows, your data, your server.** No subscriptions, no ads, and nobody
> deciding for you what disappears from the catalogue.

This wiki is the official documentation. The same wiki comes **inside every
machine** and works with no internet (in Spanish):

- on servers: `http://<server-ip>:8731/wiki/`;
- on desktops: the *HomeTempleOS → Wiki* menu, the wiki icon in the dock or the
  *HomeTempleOS Wiki (offline)* bookmark in Firefox.

![How a HomeTempleOS server fits into your home](img/como-funciona.svg)

> **A note on language.** This is the English edition of the wiki. The system
> itself, the setup assistant and the wiki inside the machines are in Spanish for
> now; menu and button names are given here in English with their meaning.

## Where to start

| If… | Read |
|---|---|
| you have just received your machine | [First steps](Primeros-pasos.md) |
| you want to know which edition to choose | [Editions](Ediciones.md) |
| you are going to install it yourself on another machine | [Installation](Instalacion.md) |
| it is the first time you open the server's page | [Setup assistant](Asistente.md) |
| you are looking for a word you don't know | [Glossary](Glosario.md) |
| you prefer to read on paper | [User guide in PDF](https://srjea.github.io/HomeTempleOS/booklet/HomeTempleOS-guia.pdf) (Spanish) |

## Servers

| Page | Contents |
|---|---|
| [Setup page](Servidor-configuracion.md) | switching apps on, deploying, updating, settings |
| [Shows, films and music](Servidor-media.md) | Jellyfin, Jellyseerr, Sonarr, Radarr, Lidarr, Prowlarr… |
| [Television (IPTV)](IPTV.md) | Dispatcharr, public lists, programme guide |
| [Photos, files and backups](Servidor-nas.md) | Immich, Samba, Syncthing, Duplicati, File Browser, Scrutiny |
| [Home: cloud, automation and AI](Hogar.md) | Nextcloud, Home Assistant, local AI |
| [Jellyfin on another machine](Jellyfin-en-otro-equipo.md) | a small server that searches and downloads for a Jellyfin on another machine |
| [Telegram bot](Telegram.md) | control the server from your phone |
| [Jellyfin guide](https://jellyfindocs.netlify.app/#intro) | SrJea's guide, in Spanish, also offline at `:8731/jellyfin-docs/` |

## Desktop (free edition)

| Page | Contents |
|---|---|
| [The desktop](Escritorio.md) | top bar, dock, windows, keyboard shortcuts |
| [Desktop: media](Escritorio-archivist.md) | ripping CD/DVD/Blu-ray, tapes, quality control, tagging |
| [Desktop: phones and software](Escritorio-device.md) | iOS/Android phones, forensics, virtual machines, old software |
| [Tracker Studio](Tracker-Studio.md) | catalogue of unreleased music and a library for Jellyfin |
| [Default bookmarks](Marcadores.md) | what the browser includes in each edition |

## Looking after your machine

| Page | Contents |
|---|---|
| [Security and maintenance](Seguridad-y-mantenimiento.md) | passwords, updates, 3-2-1 backups, access from outside |
| [Preservation workflows](Flujos-de-preservacion.md) | step-by-step recipes: disks, CD, DVD, tapes, floppies, the web |
| [Troubleshooting](Problemas-frecuentes.md) | what usually goes wrong and how to fix it |
| [Warranty and support](Garantia-y-soporte.md) | warranty, returns, disk wiping, how to ask for help |
| [Legal notice](Legal.md) | DRM, licences, your own devices |

## Reference

| Page | Contents |
|---|---|
| [Versions](Versiones.md) | which version you have and how they are numbered |
| [Glossary](Glosario.md) | technical terms explained |
| [Building the ISOs](Compilar.md) | for developers: `build.sh`, GitHub Actions, the website |
