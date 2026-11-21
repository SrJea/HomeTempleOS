# Escritorio device

Escritorio XFCE para **preservar software y dispositivos que son tuyos**: copias
de móviles, extraer apps, restaurar iPhone/iPod antiguos, análisis forense
consentido, máquinas virtuales y emuladores. Conserva las herramientas de DVD y
forense de discos; no trae las apps de media.

Menú **HomeTempleOS**:

| Submenú | Qué hay |
|---|---|
| Phones & tablets | iPhone/iPad (iDevice), Legacy iOS Kit (+ Internal Plus), Android (adb), pantalla Android (scrcpy), Android Toolkit, MVT |
| Emulation & VMs | SkankPhone (iPod touch 1G), macOS VM, virt-manager |
| Software & emulation | ScummVM, DOSBox, Hatari, FS-UAE, PulseView, WebHTTrack, Install extra apps |
| Disks & Forensics | Guymager, GSmartControl, GNOME Disks |
| Reference | Purpleproject (offline), FMHY (offline) |

## iPhone / iPad / iPod

- **iPhone / iPad (iDevice)** (`hometempleos-idevice`): ver el dispositivo, copia
  completa (`idevicebackup2`), montar sus archivos (`ifuse`), listar y archivar apps.
  Conecta por USB y acepta *Confiar* en el teléfono.
- **Legacy iOS Kit** y su variante **Internal Plus**: restaurar/bajar versión,
  guardar SHSH y jailbreak de iPhone/iPad/iPod **antiguos**. Se descargan la
  primera vez en `~/.local/share/hometempleos/` y ellos mismos bajan el firmware que
  necesitas.
- **SkankPhone**: emula un iPod touch de 1ª generación (iPhone OS 1) con la app
  interna SkankPhone. La primera vez descarga y compila qemu-ios (~700 MB, varios
  minutos) en `~/iternalipod`.

## Android

- **Android (adb)** (`hometempleos-android`): ver dispositivos, **extraer los APK** de
  las apps instaladas, copia `adb backup`, copiar `/sdcard`, pantalla y log.
  Activa *Opciones de desarrollador → Depuración USB* en el teléfono.
- **scrcpy**: ver y grabar la pantalla del Android.
- **Android Toolkit**: interfaz para adb (quitar apps de fábrica, Fire TV, Google TV).
  Se descarga la primera vez.
- Terminal: `adb`, `fastboot`, `heimdall` (Samsung), `apktool`, `simg2img`,
  `abootimg`, `jadx`.

## Forense consentido: MVT

**MVT** (Mobile Verification Toolkit, de Amnesty International) busca rastros de
software espía en **tu** móvil: *Analizar un Android por USB*, *Descargar y revisar
los APK*, *Analizar una copia de seguridad de iOS*. Guarda los resultados en una
carpeta. Documentación: [docs.mvt.re](https://docs.mvt.re).

## Máquinas virtuales y emulación

- **virt-manager** + QEMU/KVM para cualquier sistema.
- **macOS VM** (`hometempleos-macos-vm`): prepara OSX-KVM/OpenCore; macOS lo bajas tú
  de los servidores de Apple (sujeto a su licencia, ver [Legal](Legal.md)). Para
  que vaya rápido, tu usuario debe estar en el grupo `kvm`.
- Emuladores: DOSBox (DOS), ScummVM (aventuras gráficas), MAME (arcade),
  Hatari (Atari ST), FS-UAE (Amiga). Extra por Flathub: 86Box (PC 1981-2000s),
  DOSBox Staging, RetroArch.

## Software antiguo

| Formato | Herramienta |
|---|---|
| instaladores Inno Setup (GOG) | `innoextract` |
| InstallShield | `unshield` |
| CAB / MSI | `cabextract`, `msiextract` |
| StuffIt, ARJ, LZH, formatos Mac/Amiga | `unar`, `lsar` |
| imágenes CloneCD / Alcohol / Nero | `ccd2iso`, `mdf2iso`, `nrg2iso`, `iat`, `bchunk` |
| disquetes (flujo magnético) | Greaseweazle (`gw`), FluxEngine |
| firmware y chips SPI | `flashrom`, `binwalk`; lógica con PulseView |
| comparar versiones | `diffoscope`, Meld |

Ver [Flujos de preservación](Flujos-de-preservacion.md).

## Apps extra

*Install extra apps (Flathub)*: 86Box, DOSBox Staging, RetroArch, Bottles (Wine),
ImHex, Ghidra, LocalSend, Flatseal. No se instalan solas.
