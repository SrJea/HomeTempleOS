<div align="center">

<img src="branding/src/boot-logo.png" alt="HomeTempleOS" width="140">

# HomeTempleOS

**Sistema basado en Debian 13 para conservar a largo plazo música, películas, fotos, discos, software y dispositivos.**

[![Plataforma](https://img.shields.io/badge/plataforma-2.1.0_Birthday_girl-f0b429)](docs/VERSIONING.md)
[![Debian](https://img.shields.io/badge/Debian-13_trixie-a80030?logo=debian&logoColor=white)](https://www.debian.org/releases/trixie/)
[![Arquitectura](https://img.shields.io/badge/arquitectura-amd64-555)](#compilar)
[![Arranque](https://img.shields.io/badge/arranque-BIOS_%2B_UEFI-555)](wiki/Instalacion.md)
[![Licencia](https://img.shields.io/badge/licencia-MIT-2ea043)](LICENSE)

[**Descargar**](https://github.com/SrJea/HomeTempleOS/releases/latest) ·
[Wiki completa](wiki/README.md) ·
[Guía de Jellyfin](https://github.com/SrJea/jellyfindocs) ·
[Web](https://srjea.github.io/HomeTempleOS/) ·
[Changelog](CHANGELOG.md)

</div>

---

## Contenido

1. [Qué es HomeTempleOS](#qué-es-hometempleos)
2. [Ediciones](#ediciones)
3. [Instalación rápida](#instalación-rápida)
4. [Servidores](#servidores)
5. [Escritorios](#escritorios)
6. [Base común](#base-común)
7. [Documentación](#documentación)
8. [Versiones](#versiones)
9. [Compilar](#compilar)
10. [Estructura del repositorio](#estructura-del-repositorio)
11. [Aviso legal y licencia](#aviso-legal-y-licencia)

---

## Qué es HomeTempleOS

HomeTempleOS es una distribución *live* e instalable que reúne, ya configuradas, las
herramientas que hacen falta para **rescatar, digitalizar, organizar y servir** una
colección personal: desde ripear un CD con verificación AccurateRip hasta hacer
copia de un iPhone antiguo o montar un Jellyfin con descargas automáticas.

- **Cinco ediciones** desde un mismo árbol de código: tres servidores y dos escritorios.
- **Funciona sin internet**: la wiki, la guía de Jellyfin y un espejo de FMHY van dentro de cada ISO.
- **Sin terminal si no quieres**: los servidores se manejan desde una página web (`:8731`) y los escritorios desde el menú *HomeTempleOS*.
- **Una ISO híbrida** (BIOS + UEFI) que arranca desde USB en modo live o se instala en el disco.

> [!TIP]
> ¿No sabes cuál elegir? Consulta la [tabla rápida](wiki/Ediciones.md#tabla-rápida) de la wiki.

---

## Ediciones

| Edición | Versión | Para qué | Interfaz | ISO |
|---|:-:|---|---|---|
| [**nas**](wiki/Servidor-nas.md) | 2.1.0 | NAS doméstico: fotos del móvil, carpetas compartidas, sincronización, copias | web (CasaOS + `:8731`) | `hometempleos-server-nas-<ver>-amd64.iso` |
| [**media**](wiki/Servidor-media.md) | 2.1.0 | servidor multimedia: Jellyfin, descargas automáticas, IPTV, Tracker Studio | web (CasaOS + `:8731`) | `hometempleos-server-media-<ver>-amd64.iso` |
| [**companion**](wiki/Companion.md) | 2.1.0 | PC viejo (2-4 GB, DDR3) que busca y descarga para un Jellyfin en otra máquina | web (`:8731`) | `hometempleos-server-companion-<ver>-amd64.iso` |
| [**desktop**](wiki/Escritorio-archivist.md) | 2.1.0 | puesto de archivo: ripear CD/DVD/Blu-ray, capturar cintas, control de calidad | XFCE | `hometempleos-desktop-xfce-<ver>-amd64.iso` |
| [**device**](wiki/Escritorio-device.md) | 1.0.0 | preservar software y dispositivos: móviles, forense, VMs, software antiguo | XFCE | `hometempleos-desktop-device-<ver>-amd64.iso` |

---

## Instalación rápida

| Paso | Qué hacer |
|:-:|---|
| **1** | Descarga la ISO de tu edición desde [Releases](https://github.com/SrJea/HomeTempleOS/releases/latest), con todas sus partes (`.part00`, `.part01`…) y su `.sha256`. |
| **2** | Une las partes y comprueba el hash (abajo). |
| **3** | Grábala en un USB con **Ventoy**, **balenaEtcher**, **Rufus** (modo DD) o `dd`. |
| **4** | Arranca desde el USB. Usuario `archivist`, contraseña `live`. |
| **5** | Servidores: abre `http://<ip>:8731` desde otro equipo. Escritorios: menú *HomeTempleOS*. |

<details>
<summary><b>Unir las partes y comprobar el hash</b></summary>

**Linux / macOS**

```bash
cat hometempleos-server-media-2.0.0-amd64.iso.part* > hometempleos-server-media-2.0.0-amd64.iso
sha256sum -c hometempleos-server-media-2.0.0-amd64.iso.sha256
```

**Windows** (`cmd`)

```bat
copy /b hometempleos-server-media-2.0.0-amd64.iso.part00 + hometempleos-server-media-2.0.0-amd64.iso.part01 hometempleos-server-media-2.0.0-amd64.iso
certutil -hashfile hometempleos-server-media-2.0.0-amd64.iso SHA256
```

</details>

> [!NOTE]
> Si el equipo tiene *Secure Boot* y la ISO no arranca, desactívalo en la BIOS.
> Guía detallada: [Instalación](wiki/Instalacion.md).

---

## Servidores

Las tres ediciones de servidor llevan el mismo sistema. Cambia qué apps salen
activadas por defecto en la **página de configuración** (`http://<ip>:8731`),
desde la que se puede activar cualquier app de las otras pilas.

<details open>
<summary><b>Página de configuración <code>:8731</code></b></summary>

| Pestaña | Qué hace |
|---|---|
| **Apps** | activa o desactiva cada app y la despliega con un clic (Docker Compose) |
| **Conectar** | auto-conecta Prowlarr → Sonarr/Radarr/Lidarr, qBittorrent, FlareSolverr y Bazarr; listas IPTV; Tracker Studio; bot de Telegram; Samba |
| **Ajustes** | carpeta de datos (`/DATA`), zona horaria, modo ligero, CPU antigua, Jellyfin (URL y API key), puertos |

Incluye la wiki en `:8731/wiki/` y la Guía de Jellyfin en `:8731/jellyfin-docs/`,
adaptada al servidor con sus direcciones reales. Más en
[Página de configuración](wiki/Servidor-configuracion.md).

</details>

<details>
<summary><b>media</b>: Jellyfin y descargas automáticas</summary>

| App | Puerto | Para qué |
|---|:-:|---|
| Jellyfin | 8096 | ver películas, series y música en tele, móvil o navegador |
| Jellyseerr | 5055 | pedir una película o serie y que se encargue de todo |
| Sonarr / Radarr / Lidarr | 8989 / 7878 / 8686 | buscar, descargar y ordenar series, películas y música |
| Prowlarr | 9696 | gestionar indexadores |
| qBittorrent | 8080 | cliente de descargas |
| FlareSolverr | 8191 | indexadores protegidos por Cloudflare |
| Bazarr | 6767 | subtítulos automáticos |
| Dispatcharr | 9191 | IPTV: listas públicas (iptv-org, Free-TV) y meowtv |
| Tracker Studio | 4747 | catálogo de música no publicada y biblioteca para Jellyfin |

Ver [Edición media](wiki/Servidor-media.md) e [IPTV](wiki/IPTV.md).

</details>

<details>
<summary><b>nas</b>: fotos, carpetas y copias</summary>

| App | Puerto | Para qué |
|---|:-:|---|
| Immich | 2283 | copia automática de fotos y vídeos del móvil, caras, búsqueda |
| File Browser | 8085 | explorador web de `/DATA` |
| Syncthing | 8384 | sincronizar carpetas entre equipos sin nube |
| Duplicati | 8200 | copias de seguridad cifradas |
| Scrutiny | 8086 | salud de los discos (SMART) |
| Samba | — | carpetas compartidas en la red |

Ver [Edición NAS](wiki/Servidor-nas.md).

</details>

<details>
<summary><b>companion</b>: ayudante ligero</summary>

Las apps de media **sin Jellyfin** (vive en otra máquina) y sin CasaOS, con modo
de poca memoria y zram ajustado. Avisa al Jellyfin remoto para refrescar la
biblioteca y puede conectarse a un Tracker Studio remoto. Ver
[Edición companion](wiki/Companion.md).

</details>

<details>
<summary><b>Extras en todos los servidores</b></summary>

- **Bot de Telegram**: estado, reinicios, despliegues, peticiones a Jellyseerr y avisos. Ver [Telegram](wiki/Telegram.md).
- **meowtv**: las cámaras de meow.camera como canales IPTV.
- **CasaOS** (nas y media) instalado sin internet, con tienda de apps propia (Automatic Ripping Machine…).
- Docker + Compose, Samba/NFS y Cockpit.

</details>

---

## Escritorios

<details open>
<summary><b>desktop (archivist)</b>: digitalizar y conservar medios</summary>

| Tarea | Herramientas |
|---|---|
| Ripear CD | whipper, cyanrip, Asunder, Flacon |
| DVD / Blu-ray | HandBrake, MakeMKV (primer arranque), lsdvd, dvdisaster |
| Capturar cintas | OBS Studio, vrecord, QCTools |
| Control de calidad | Sonic Visualiser, Spek, MediaInfo, MediaConch |
| Etiquetado y biblioteca | MusicBrainz Picard, beets, Tracker Studio, tinyMediaManager (primer arranque) |
| Edición | Audacity, Kdenlive |
| Documentos | Calibre, gscan2pdf + Tesseract, PDF Arranger |
| IPTV | M3U Editor + IPTV Player |

Trae la Guía de Jellyfin offline y marcadores por carpeta (Música, Cine y TV,
Discos y ripeo, Preservación AV…). Ver [Escritorio archivist](wiki/Escritorio-archivist.md).

</details>

<details open>
<summary><b>device</b>: preservar software y dispositivos</summary>

| Área | Herramientas |
|---|---|
| iPhone / iPad / iPod | libimobiledevice (`hometempleos-idevice`), Legacy iOS Kit e Internal Plus, SkankPhone (iPhone OS 1 en QEMU), Purpleproject offline |
| Android | adb/fastboot (`hometempleos-android`, extraer APK), scrcpy, Android Toolkit, Heimdall, apktool |
| Forense consentido | MVT, bulk_extractor, Guymager, The Sleuth Kit |
| Máquinas virtuales | QEMU/KVM + virt-manager, macOS con OSX-KVM (`hometempleos-macos-vm`), DOSBox, 86Box (Flathub) |
| Software antiguo | unar, HFS/UDF/FAT, Greaseweazle y FluxEngine (disquetes), siegfried |
| Discos | ddrescue, dvdisaster, GParted, fsarchiver, dc3dd |

Conserva las herramientas de DVD y forense de discos. Ver
[Escritorio device](wiki/Escritorio-device.md).

</details>

> [!IMPORTANT]
> Las herramientas de móviles y forense son para dispositivos **propios** o con
> **consentimiento** de su dueño. Ver [Aviso legal](wiki/Legal.md).

---

## Base común

Todas las ediciones comparten un núcleo de preservación por línea de comandos:

`ddrescue` · `dvdisaster` · `cd-paranoia` · `whipper` · `HandBrakeCLI` · `ffmpeg` ·
`flac` · `mediainfo` · `mediaconch` · `rawcooked` · `bagit` · `hashdeep` ·
`exiftool` · `mkvtoolnix` · `ccextractor`

Además:

- **Wiki offline** en `/usr/share/hometempleos/wiki`.
- **Espejo offline de [FMHY](https://fmhy.net)** en <http://localhost:8730>.
- **Marcadores por defecto** en Firefox según la edición ([lista](wiki/Marcadores.md)).
- `hometempleos-version` muestra la edición, la versión y el build.

> [!NOTE]
> `libdvdcss`, MakeMKV y las claves AACS/BD+ **no** van en la ISO. `sudo hometempleos-setup`
> ofrece instalarlas en el primer arranque. Ver [docs/LEGAL.md](docs/LEGAL.md).

---

## Documentación

La wiki completa está en [`wiki/`](wiki/README.md) (en español) y viaja dentro de
cada ISO.

| Empezar | Servidores | Escritorios | Preservación |
|---|---|---|---|
| [Qué edición elegir](wiki/Ediciones.md) | [Página de configuración](wiki/Servidor-configuracion.md) | [Escritorio archivist](wiki/Escritorio-archivist.md) | [Flujos de preservación](wiki/Flujos-de-preservacion.md) |
| [Instalación](wiki/Instalacion.md) | [Edición media](wiki/Servidor-media.md) | [Escritorio device](wiki/Escritorio-device.md) | [Aviso legal](wiki/Legal.md) |
| [Versiones](wiki/Versiones.md) | [IPTV](wiki/IPTV.md) | [Tracker Studio](wiki/Tracker-Studio.md) | [Problemas frecuentes](wiki/Problemas-frecuentes.md) |
| [Compilar](wiki/Compilar.md) | [Edición NAS](wiki/Servidor-nas.md) | [Marcadores](wiki/Marcadores.md) | |
| | [Edición companion](wiki/Companion.md) | | |
| | [Bot de Telegram](wiki/Telegram.md) | | |

Documentación técnica (en inglés): [BUILD](docs/BUILD.md) · [APPS](docs/APPS.md) ·
[VERSIONING](docs/VERSIONING.md) · [LEGAL](docs/LEGAL.md) · [stacks](stacks/README.md).

La **Guía de Jellyfin** en español es de [SrJea/jellyfindocs](https://github.com/SrJea/jellyfindocs)
y va incluida en los servidores y en desktop.

---

## Versiones

Cada edición tiene su propia versión semántica; la plataforma común (sistema de
compilación, página de configuración, wiki) lleva la suya. La fuente de verdad es
[`settings/versions.env`](settings/versions.env).

| Plataforma | nas | media | companion | desktop | device |
|:-:|:-:|:-:|:-:|:-:|:-:|
| **2.1.0** “Birthday girl” | 2.1.0 | 2.1.0 | 2.1.0 | 2.1.0 | 1.0.0 |

> [!NOTE]
> Estas son las versiones del código actual. La release publicada,
> [v2.0.0](https://github.com/SrJea/HomeTempleOS/releases/latest), contiene las cinco
> ediciones compiladas como 2.0.0; las 2.1.0 / 1.0.0 saldrán en la próxima compilación.

Las releases se etiquetan `v<plataforma>` cuando incluyen todas las ediciones y
`<edición>-v<versión>` cuando solo una. Novedades en el [CHANGELOG](CHANGELOG.md);
política completa en [docs/VERSIONING.md](docs/VERSIONING.md).

---

## Compilar

Necesita Linux con **Docker** o una shell root de **Debian/WSL**; `build.sh` detecta cuál.

```bash
./build.sh nas         # servidor NAS
./build.sh media       # servidor media
./build.sh companion   # servidor ligero para un Jellyfin remoto
./build.sh server      # las tres ediciones de servidor
./build.sh desktop     # escritorio archivist
./build.sh device      # escritorio device
./build.sh all         # todas
```

Las ISOs salen en `out/`. También se pueden compilar en GitHub Actions (workflow
`build-iso`), que las sube a una release. Detalles: [Compilar](wiki/Compilar.md) y
[docs/BUILD.md](docs/BUILD.md).

<details>
<summary><b>Branding</b></summary>

El logo de arranque, los fondos, los temas de GRUB/Plymouth y el logo del panel se
generan desde una sola imagen, [`branding/src/boot-logo.png`](branding/src/), con
[`branding/build-assets.sh`](branding/build-assets.sh). Plantillas `.svg` en
[`branding/templates/`](branding/templates/).

</details>

---

## Estructura del repositorio

```
hometempleos/
├── build.sh                 punto de entrada (Docker o nativo)
├── auto/                    scripts auto de live-build
├── settings/                ajustes *.env; versions.env = versiones
├── profiles/
│   ├── common/              paquetes, hooks y archivos comunes
│   ├── server/              piezas de servidor (CasaOS, ARM, Samba…)
│   ├── desktop/             base XFCE + apps archivist, instalador Calamares
│   └── desktop-device/      capa de la edición device
├── branding/                logo, fondos, temas y plantillas
├── casaos-fork/             instalador offline de CasaOS + tienda de apps
├── stacks/                  pilas docker compose (nas, media)
├── setup-app/               página de configuración :8731 + bot de Telegram
├── apps/                    M3U Editor, Tracker Studio, SkankPhone, Guía de Jellyfin
├── first-boot/              libdvdcss, MakeMKV, comprobación de lectores
├── wiki/                    wiki offline (Markdown) + build-wiki.py
├── site/                    web de GitHub Pages + build-site.py
├── fmhy-offline/            espejo offline de fmhy.net
└── docs/                    documentación técnica
```

---

## Aviso legal y licencia

- Los scripts del proyecto son **MIT** ([`LICENSE`](LICENSE)). El software de
  terceros incluido mantiene su propia licencia.
- HomeTempleOS no está afiliado a Debian, IceWhale/CasaOS, FMHY ni Apple.
- Descifrar discos o usar firmware de Apple depende de la ley de tu país: lee el
  [Aviso legal](wiki/Legal.md) antes de usarlos.

<div align="center">
<sub>HomeTempleOS · plataforma 2.1.0 “Birthday girl”</sub>
</div>
