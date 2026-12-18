# Installation

If your machine is from HomeLab Temple it comes already installed: go to
[First steps](Primeros-pasos.md). This page is for installing HomeTempleOS
on another machine.

![Installation in four steps](img/instalacion.svg)

## Requirements (approximate)

| Edition | Processor | Memory | Disk |
|---|---|---|---|
| Server | 64-bit (amd64), 2 cores or more | 4 GB (8 GB recommended; 16 GB for local AI); 2 GB as a helper for another Jellyfin | 64 GB for the system + any data disks you want |
| NAS | 64-bit (amd64) | 4 GB | 32 GB for the system + the data disks |
| Desktop | 64-bit (amd64) | 4 GB (8 GB recommended) | 64 GB |

It boots on BIOS and UEFI machines.

## 1. Download

The ISOs are in the [GitHub releases](https://github.com/SrJea/HomeTempleOS/releases).
Each one is named `hometempleos-<edition>-<version>-amd64.iso`, for example
`hometempleos-server-1.0.0-amd64.iso`, `hometempleos-nas-1.0.0-amd64.iso` or
`hometempleos-desktop-1.0.0-amd64.iso`.

Those over 1.9 GB come split into `.part00`, `.part01`… (a GitHub limit).
Download every part of the ISO you want and its `.sha256`.

## 2. Join the parts and check {#2-unir-las-partes-y-comprobar}

Linux / macOS:

```bash
cat hometempleos-server-1.0.0-amd64.iso.part* > hometempleos-server-1.0.0-amd64.iso
sha256sum -c hometempleos-server-1.0.0-amd64.iso.sha256
```

Windows (command prompt, `cmd`):

```bat
copy /b hometempleos-server-1.0.0-amd64.iso.part00 + hometempleos-server-1.0.0-amd64.iso.part01 hometempleos-server-1.0.0-amd64.iso
certutil -hashfile hometempleos-server-1.0.0-amd64.iso SHA256
```

The hash must match the one in the `.sha256` file. If it doesn't, download
the part that fails again.

## 3. Write the USB stick

Any of these will do (the USB stick is erased):

- **Ventoy**: copy the ISO to the USB stick and you are done; you can keep several ISOs together.
- **balenaEtcher** or **Rufus** (in Rufus, *DD* mode if it asks).
- Linux: `sudo dd if=hometempleos-….iso of=/dev/sdX bs=4M status=progress conv=fsync`
  (change `sdX` to your USB stick; check it with `lsblk`).

## 4. Boot

Plug in the USB stick, switch the machine on and choose the USB stick in the boot menu
(usually with `F12`, `F11`, `F8` or `Esc` on startup, depending on the make). If it
has *Secure Boot* and doesn't boot, turn it off in the BIOS.

![Boot menu](img/menu-de-arranque.jpg)

The system boots in Spanish in **trial mode** (live): it runs from the
USB stick without touching the disk. User `archivist`, password `live`.

## 5a. Install the desktop (Desktop)

1. On startup a welcome window appears: press **Install HomeTempleOS**
   (or double-click the icon of the same name on the desktop).
2. The installer asks, one screen at a time: language, time zone, keyboard,
   disk and your user. **Erase disk** is preselected: it is the usual choice on a
   dedicated machine.
3. Check the summary and press **Install**. While it copies, a slideshow tells
   you the essentials of the system.
4. When it finishes, restart and remove the USB stick.

![Installer slideshow](img/instalador-diapositiva.png)

> **It doesn't need internet.** Everything the installer needs is inside the
> ISO, including the boot loader.

## 5b. Install a server (Server, NAS)

Server installation is **automatic**:

1. In the boot menu choose **Install** (text) or **Graphical install**.
2. If there are several disks, the installer asks which one to install on.
3. Confirm that **that disk can be erased**. It is the only confirmation.
4. It installs by itself (Spanish language, Spanish keyboard, Madrid time zone,
   name `hometempleos`, user `archivist` / `live`) and restarts.
5. Remove the USB stick. From another machine open `http://<ip>:8731`: the
   [setup assistant](Asistente.md) does the rest.

> **Important:** installation erases the chosen disk. If you have data on it,
> back it up first.

## 6. Optional extras on first boot

`sudo hometempleos-setup` opens a menu to add what cannot go inside the
ISO and is installed from its source:

| Option | What it does |
|---|---|
| DVD/BD decryption | builds libdvdcss (VideoLAN) and installs MakeMKV (free beta key); see [Legal](Legal.md) |
| Proton VPN + Mullvad | adds their official repositories |
| OpenSuperClone | cloning of failing disks (kernel module, experimental) |
| tinyMediaManager | library manager (Java, proprietary) |
| DCP-o-matic | digital cinema (DCP) packages |

On the desktop, *Install extra apps (Flathub)* adds programs that Debian doesn't
package (LosslessCut, FreeTube, 86Box, Ghidra…); the welcome screen at the first login
offers you the ones that fit what you are going to do.

## Which version do I have?

```bash
hometempleos-version
```

See [Versions](Versiones.md).
