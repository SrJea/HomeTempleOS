# Desktop: phones and software

The Desktop (free) edition's tools for **preserving software and
devices that are yours**: phone backups, extracting apps, restoring old
iPhones/iPods, consensual forensic analysis, virtual machines and
emulators.

**HomeTempleOS** menu:

| Submenu | What is there |
|---|---|
| Phones & tablets | iPhone/iPad (iDevice), Legacy iOS Kit (+ Internal Plus), Android (adb), Android screen (scrcpy), Android Toolkit, MVT |
| Emulation & VMs | SkankPhone (iPod touch 1G), macOS VM, virt-manager |
| Software & emulation | ScummVM, DOSBox, Hatari, FS-UAE, PulseView, WebHTTrack, Install extra apps |
| Disks & Forensics | Guymager, GSmartControl, GNOME Disks |
| Reference | Purpleproject (offline), FMHY (offline) |

## iPhone / iPad / iPod

- **iPhone / iPad (iDevice)** (`hometempleos-idevice`): view the device, full
  backup (`idevicebackup2`), mount its files (`ifuse`), list and archive apps.
  Connect by USB and accept *Trust* on the phone.
- **Legacy iOS Kit** and its **Internal Plus** variant: restore/downgrade,
  save SHSH blobs and jailbreak **old** iPhones/iPads/iPods. They are downloaded the
  first time into `~/.local/share/hometempleos/` and themselves fetch the firmware
  you need.
- **SkankPhone**: emulates a 1st-generation iPod touch (iPhone OS 1) with the
  internal SkankPhone app. The first time it downloads and builds qemu-ios (~700 MB, several
  minutes) in `~/iternalipod`.

## Android

- **Android (adb)** (`hometempleos-android`): view devices, **extract the APKs** of
  the installed apps, `adb backup` copy, copy `/sdcard`, screen and log.
  Switch on *Developer options → USB debugging* on the phone.
- **scrcpy**: view and record the Android's screen.
- **Android Toolkit**: an interface for adb (remove bloatware, Fire TV, Google TV).
  Downloaded the first time.
- Terminal: `adb`, `fastboot`, `heimdall` (Samsung), `apktool`, `simg2img`,
  `abootimg`, `jadx`.

## Consensual forensics: MVT

**MVT** (Mobile Verification Toolkit, from Amnesty International) looks for traces of
spyware on **your** phone: *Scan an Android over USB*, *Download and check
the APKs*, *Scan an iOS backup*. It saves the results in a
folder. Documentation: [docs.mvt.re](https://docs.mvt.re).

## Virtual machines and emulation

- **virt-manager** + QEMU/KVM for any system.
- **macOS VM** (`hometempleos-macos-vm`): prepares OSX-KVM/OpenCore; you download macOS yourself
  from Apple's servers (subject to its licence, see [Legal](Legal.md)). To
  make it fast, your user must be in the `kvm` group.
- Emulators: DOSBox (DOS), ScummVM (graphic adventures), MAME (arcade),
  Hatari (Atari ST), FS-UAE (Amiga). Extra from Flathub: 86Box (PCs of 1981-2000s),
  DOSBox Staging, RetroArch.

## Old software

| Format | Tool |
|---|---|
| Inno Setup installers (GOG) | `innoextract` |
| InstallShield | `unshield` |
| CAB / MSI | `cabextract`, `msiextract` |
| StuffIt, ARJ, LZH, Mac/Amiga formats | `unar`, `lsar` |
| CloneCD / Alcohol / Nero images | `ccd2iso`, `mdf2iso`, `nrg2iso`, `iat`, `bchunk` |
| floppies (magnetic flux) | Greaseweazle (`gw`), FluxEngine |
| firmware and SPI chips | `flashrom`, `binwalk`; logic with PulseView |
| comparing versions | `diffoscope`, Meld |

See [Preservation workflows](Flujos-de-preservacion.md).

## Extra apps

*Install extra apps (Flathub)*: 86Box, DOSBox Staging, RetroArch, Bottles (Wine),
ImHex, Ghidra, LocalSend, Flatseal. They are not installed by themselves.
