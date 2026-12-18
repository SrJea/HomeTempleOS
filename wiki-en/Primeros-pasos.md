# First steps

This page is for anyone who has just received a HomeLab Temple machine with
HomeTempleOS already installed. If you are going to install the system yourself,
start with [Installation](Instalacion.md).

## 1. What is in the box

| Machine | Usual contents |
|---|---|
| Server (Server or NAS) | the machine, the power cable and a network cable |

Every machine arrives inspected, with the disks securely wiped and the system
installed and tested. To find out which edition and version you have, see
[Versions](Versiones.md#que-version-tengo).

## 2. Where to put it

- In a ventilated place, without covering the vents, and away from heat sources.
- A server can sit next to the router: connect it **with a network cable**
  whenever you can. It is faster and steadier than wifi for watching 4K films.
- If you store important data, a **UPS** (uninterruptible power supply)
  stops a power cut from damaging the disks.

## 3. Switching it on for the first time

### Server

1. Connect the network cable to the router and the power cable.
2. Press the power button. After two or three minutes the server is on the
   network. It needs no screen or keyboard.
3. From a computer, phone or tablet on the same network, open the browser and
   type the server's address followed by `:8731`, for example
   `http://192.168.1.50:8731`.
4. Log in with the factory password `live`. The
   [setup assistant](Asistente.md) opens and guides you through four screens.

> **What is the address (IP)?** Look it up in your router's list of devices (it
> shows up as **hometempleos**) or connect a screen: it is displayed when you log in
> on the console. On most networks `http://hometempleos.local:8731` also works.


## 4. The first things worth doing

| Task | Where | Why |
|---|---|---|
| Change the server page's password | the assistant asks for it | the factory one is known to everyone |
| Change the system user's password | terminal: `passwd` | protects SSH and console access |
| Choose what you want to do | assistant, step 3 | it installs and connects the apps for you |
| Bookmark `http://<ip>:8731` | browser | it is the control panel for everything |
| Schedule a backup | [Security and maintenance](Seguridad-y-mantenimiento.md) | a disk can fail |

## 5. A complete example: your own "Netflix" in 15 minutes

1. In the assistant, tick **Shows and films** and press *Install*.
2. When it finishes, open **Jellyfin** (`:8096`), create your user and add the
   *Films* library pointing at `/data/Media/Movies`.
3. Copy a film to the *Media/Movies* shared folder from your computer
   (see [Photos, files and backups](Servidor-nas.md#carpetas-compartidas-samba))
   or request it from **Jellyseerr** (`:5055`).
4. On the TV, install the **Jellyfin** app (Android TV, Fire TV, LG, Samsung,
   Apple TV…), type the server's address and log in with your user.

More details in [Shows, films and music](Servidor-media.md).

## 6. If something doesn't work

- See [Troubleshooting](Problemas-frecuentes.md).
- The server's page shows the state of every app (*running*, *stopped*…).
- Write to us: [Warranty and support](Garantia-y-soporte.md).
