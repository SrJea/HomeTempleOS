# Instalación

Si tu equipo es de HomeLab Temple, ya viene instalado: ve a
[Primeros pasos](Primeros-pasos.md). Esta página es para instalar HomeTempleOS
en otro equipo.

![Instalación en cuatro pasos](img/instalacion.svg)

## Requisitos (orientativos)

| Edición | Procesador | Memoria | Disco |
|---|---|---|---|
| Server | 64 bits (amd64), 2 núcleos o más | 4 GB (8 GB recomendado; 16 GB para la IA local); 2 GB como ayudante de otro Jellyfin | 64 GB para el sistema + los discos de datos que quieras |
| NAS | 64 bits (amd64) | 4 GB | 32 GB para el sistema + los discos de datos |
| Desktop | 64 bits (amd64) | 4 GB (8 GB recomendado) | 64 GB |

Arranca en equipos con BIOS y con UEFI.

## 1. Descargar

Las ISOs están en las [releases de GitHub](https://github.com/SrJea/HomeTempleOS/releases).
Cada una se llama `hometempleos-<edición>-<versión>-amd64.iso`, por ejemplo
`hometempleos-server-1.0.0-amd64.iso`, `hometempleos-nas-1.0.0-amd64.iso` o
`hometempleos-desktop-1.0.0-amd64.iso`.

Las que pasan de 1,9 GB vienen partidas en `.part00`, `.part01`… (límite de
GitHub). Descarga todas las partes de la ISO que quieras y su `.sha256`.

## 2. Unir las partes y comprobar

Linux / macOS:

```bash
cat hometempleos-server-1.0.0-amd64.iso.part* > hometempleos-server-1.0.0-amd64.iso
sha256sum -c hometempleos-server-1.0.0-amd64.iso.sha256
```

Windows (símbolo del sistema, `cmd`):

```bat
copy /b hometempleos-server-1.0.0-amd64.iso.part00 + hometempleos-server-1.0.0-amd64.iso.part01 hometempleos-server-1.0.0-amd64.iso
certutil -hashfile hometempleos-server-1.0.0-amd64.iso SHA256
```

El hash tiene que coincidir con el del fichero `.sha256`. Si no coincide, vuelve a
descargar la parte que falle.

## 3. Grabar el USB

Cualquiera de estas sirve (el USB se borra):

- **Ventoy**: copias la ISO al USB y listo; puedes tener varias ISOs juntas.
- **balenaEtcher** o **Rufus** (en Rufus, modo *DD* si pregunta).
- Linux: `sudo dd if=hometempleos-….iso of=/dev/sdX bs=4M status=progress conv=fsync`
  (cambia `sdX` por tu USB; compruébalo con `lsblk`).

## 4. Arrancar

Conecta el USB, enciende el equipo y elige el USB en el menú de arranque
(normalmente con `F12`, `F11`, `F8` o `Esc` al encender, según la marca). Si
tiene *Secure Boot* y no arranca, desactívalo en la BIOS.

![Menú de arranque](img/menu-de-arranque.jpg)

El sistema arranca en español en **modo de prueba** (live): funciona desde el
USB sin tocar el disco. Usuario `archivist`, contraseña `live`.

## 5a. Instalar el escritorio (Desktop)

1. Al arrancar aparece una ventana de bienvenida: pulsa **Instalar HomeTempleOS**
   (o haz doble clic en el icono del mismo nombre en el escritorio).
2. El instalador pide, una pantalla cada vez: idioma, zona horaria, teclado,
   disco y tu usuario. **Borrar disco** viene seleccionado: es lo normal en un
   equipo dedicado.
3. Revisa el resumen y pulsa **Instalar**. Mientras copia, una presentación te
   cuenta lo esencial del sistema.
4. Al terminar, reinicia y quita el USB.

![Presentación del instalador](img/instalador-diapositiva.png)

> **No necesita internet.** Todo lo que el instalador necesita va dentro de la
> ISO, incluido el cargador de arranque.

## 5b. Instalar un servidor (Server, NAS)

La instalación de los servidores es **automática**:

1. En el menú de arranque elige **Install** (texto) o **Graphical install**.
2. Si hay varios discos, el instalador pregunta en cuál instalar.
3. Confirma que se puede **borrar ese disco**. Es la única confirmación.
4. Se instala solo (idioma español, teclado español, zona horaria de Madrid,
   nombre `hometempleos`, usuario `archivist` / `live`) y reinicia.
5. Quita el USB. Desde otro equipo abre `http://<ip>:8731`: el
   [asistente de configuración](Asistente.md) hace el resto.

> **Importante:** la instalación borra el disco elegido. Si tienes datos en él,
> haz antes una copia.

## 6. Opcionales del primer arranque

`sudo hometempleos-setup` abre un menú para añadir lo que no puede ir dentro de
la ISO y se instala desde su origen:

| Opción | Qué hace |
|---|---|
| DVD/BD decryption | compila libdvdcss (VideoLAN) e instala MakeMKV (clave beta gratuita); ver [Legal](Legal.md) |
| Proton VPN + Mullvad | añade sus repositorios oficiales |
| OpenSuperClone | clonado de discos que fallan (módulo del kernel, experimental) |
| tinyMediaManager | gestor de biblioteca (Java, propietario) |
| DCP-o-matic | paquetes de cine digital (DCP) |

En el escritorio, *Install extra apps (Flathub)* añade programas que Debian no
empaqueta (LosslessCut, FreeTube, 86Box, Ghidra…); la bienvenida del primer inicio de sesión
te ofrece los que encajan con lo que vas a hacer.

## ¿Qué versión tengo?

```bash
hometempleos-version
```

Ver [Versiones](Versiones.md).
