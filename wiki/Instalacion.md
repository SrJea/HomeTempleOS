# Instalación

## 1. Descargar

Las ISOs están en las [releases de GitHub](https://github.com/SrJea/HomeTempleOS/releases).
Cada una se llama `hometempleos-<edición>-<versión>-amd64.iso`, por ejemplo
`hometempleos-server-nas-2.1.0-amd64.iso` o `hometempleos-desktop-device-1.0.0-amd64.iso`.

Las que pasan de 1,9 GB vienen partidas en `.part00`, `.part01`… (límite de GitHub).
Descarga todas las partes de la ISO que quieras y su `.sha256`.

## 2. Unir las partes y comprobar

Linux / macOS:

```bash
cat hometempleos-desktop-xfce-2.1.0-amd64.iso.part* > hometempleos-desktop-xfce-2.1.0-amd64.iso
sha256sum -c hometempleos-desktop-xfce-2.1.0-amd64.iso.sha256
```

Windows (símbolo del sistema, `cmd`):

```bat
copy /b hometempleos-desktop-xfce-2.1.0-amd64.iso.part00 + hometempleos-desktop-xfce-2.1.0-amd64.iso.part01 hometempleos-desktop-xfce-2.1.0-amd64.iso
certutil -hashfile hometempleos-desktop-xfce-2.1.0-amd64.iso SHA256
```

El hash tiene que coincidir con el del fichero `.sha256`. Si no coincide, vuelve a
descargar la parte que falle.

## 3. Grabar el USB

Cualquiera de estas sirve (el USB se borra):

- **Ventoy**: copias la ISO al USB y listo; puedes tener varias ISOs juntas.
- **balenaEtcher** o **Rufus** (en Rufus, modo *DD* si pregunta).
- Linux: `sudo dd if=hometempleos-….iso of=/dev/sdX bs=4M status=progress conv=fsync`
  (cambia `sdX` por tu USB; comprueba con `lsblk`).

La ISO arranca en BIOS y en UEFI. Si el equipo tiene *Secure Boot* y no arranca,
desactívalo en la BIOS.

## 4. Primer arranque

- **Modo live**: el sistema arranca desde el USB sin tocar el disco. Usuario
  `archivist`, contraseña `live`.
- **Escritorios**: para instalar en el disco, abre el instalador (Calamares)
  desde el menú o el escritorio.
- **Servidores**: el menú de arranque tiene la opción de instalar con el
  instalador de Debian. Después, desde otro ordenador de la red:
  - página de configuración: `http://<ip>:8731` (contraseña inicial `live`,
    te pedirá cambiarla) — ver [configuración](Servidor-configuracion.md);
  - panel CasaOS (nas y media): `http://<ip>`.
  La IP aparece al iniciar sesión en la consola del servidor.

## 5. Opcionales del primer arranque

`sudo hometempleos-setup` abre un menú para activar lo que no puede ir dentro de la
ISO y se instala desde su origen:

| Opción | Qué hace |
|---|---|
| DVD/BD decryption | compila libdvdcss (VideoLAN) e instala MakeMKV (clave beta gratuita) — ver [Legal](Legal.md) |
| Proton VPN + Mullvad | añade sus repositorios oficiales |
| OpenSuperClone | clonado de discos que fallan (módulo del kernel, experimental) |
| tinyMediaManager | gestor de biblioteca (Java, propietario) |
| DCP-o-matic | paquetes de cine digital (DCP) |

En el escritorio, *Install extra apps (Flathub)* añade programas que Debian no
empaqueta (LosslessCut, FreeTube… en desktop; 86Box, Ghidra… en device).

## ¿Qué versión tengo?

```bash
hometempleos-version
```

Ver [Versiones](Versiones.md).
