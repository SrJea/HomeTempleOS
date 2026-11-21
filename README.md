<div align="center">

<img src="branding/src/icon-1024.png" alt="" width="128">

<img src="branding/src/wordmark.png" alt="HomeTempleOS" width="440">

# HomeTempleOS

**El sistema de los servidores reacondicionados de HomeLab Temple. Tus series, tus datos, tu servidor.**

[![Plataforma](https://img.shields.io/badge/plataforma-3.0.0-4e6a3b)](docs/VERSIONING.md)
[![Debian](https://img.shields.io/badge/Debian-13_trixie-a80030?logo=debian&logoColor=white)](https://www.debian.org/releases/trixie/)
[![Arquitectura](https://img.shields.io/badge/arquitectura-amd64-555)](#compilar)
[![Arranque](https://img.shields.io/badge/arranque-BIOS_%2B_UEFI-555)](wiki/Instalacion.md)
[![Licencia](https://img.shields.io/badge/licencia-MIT-2ea043)](LICENSE)

[**Descargar**](https://github.com/SrJea/HomeTempleOS/releases/latest) ·
[Wiki completa](wiki/README.md) ·
[Guía de Jellyfin](https://github.com/SrJea/jellyfindocs) ·
[Web](https://srjea.github.io/HomeTempleOS/) ·
[Guía en PDF](docs/booklet/HomeTempleOS-guia.pdf) ·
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

HomeTempleOS es el sistema operativo, basado en Debian 13, de los equipos
reacondicionados de **HomeLab Temple**. Reúne, ya configurado, todo lo necesario
para ver tus series y películas en cualquier pantalla, guardar las fotos del móvil,
tener tu propia nube, automatizar la casa, usar una IA privada y conservar a largo
plazo tus discos, cintas, programas y dispositivos.

- **Tres ediciones**: Server, NAS y Desktop (gratuita), todas con un selector que prepara el equipo para lo que vayas a hacer.
- **Fácil como un Mac**: instalación guiada, asistente de configuración en el primer
  arranque y escritorio con barra de menús arriba y dock abajo.
- **Hogar**: Nextcloud, Home Assistant e IA local, con un clic en cualquier servidor.
- **Funciona sin internet**: la wiki, la guía de Jellyfin y un espejo de FMHY van dentro de cada ISO.
- **Sin terminal si no quieres**: los servidores se manejan desde una página web (`:8731`) y los escritorios desde el menú *HomeTempleOS*.
- **Una ISO híbrida** (BIOS + UEFI) que arranca desde USB en modo live o se instala en el disco.

> [!TIP]
> ¿No sabes cuál elegir? Consulta la [tabla rápida](wiki/Ediciones.md#tabla-rapida) de la wiki.

---

## Ediciones

| Edición | Versión | Para qué | Selector | ISO |
|---|:-:|---|---|---|
| [**Server**](wiki/Ediciones.md#server) | 3.0.0 | el servidor para todo: multimedia, IPTV, fotos, nube, domótica, IA local; también ayudante de un Jellyfin remoto | asistente en `:8731` | `hometempleos-server-<ver>-amd64.iso` |
| [**NAS**](wiki/Servidor-nas.md) | 3.0.0 | guardar y compartir: fotos del móvil, carpetas, sincronización, copias, Nextcloud | asistente en `:8731` (solo NAS) | `hometempleos-nas-<ver>-amd64.iso` |
| [**Desktop**](wiki/Escritorio.md) | 3.0.0 | escritorio gratuito tipo macOS: discos, cintas, música, móviles, software antiguo | bienvenida al iniciar sesión | `hometempleos-desktop-<ver>-amd64.iso` |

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
cat hometempleos-server-3.0.0-amd64.iso.part* > hometempleos-server-3.0.0-amd64.iso
sha256sum -c hometempleos-server-3.0.0-amd64.iso.sha256
```

**Windows** (`cmd`)

```bat
copy /b hometempleos-server-3.0.0-amd64.iso.part00 + hometempleos-server-3.0.0-amd64.iso.part01 hometempleos-server-3.0.0-amd64.iso
certutil -hashfile hometempleos-server-3.0.0-amd64.iso SHA256
```

</details>

> [!NOTE]
> Si el equipo tiene *Secure Boot* y la ISO no arranca, desactívalo en la BIOS.
> Guía detallada: [Instalación](wiki/Instalacion.md).

---

## Servidores

**Server** trae todas las apps; **NAS** solo las de almacenamiento y Nextcloud. En
las dos, la primera visita a `http://<ip>:8731` abre un asistente que pregunta qué
quieres hacer (series, música, televisión, fotos, nube, carpetas, copias, domótica,
IA local) e instala y conecta las apps. En Server, *Mi Jellyfin está en otro
equipo* lo convierte en un ayudante ligero, y en equipos de 4 GB o menos se ajusta
solo la memoria.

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
<summary><b>Multimedia</b> (Server): Jellyfin y descargas automáticas</summary>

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

Ver [Series, películas y música](wiki/Servidor-media.md), [IPTV](wiki/IPTV.md) y [Jellyfin en otro equipo](wiki/Jellyfin-en-otro-equipo.md).

</details>

<details>
<summary><b>Fotos, carpetas y copias</b> (NAS y Server)</summary>

| App | Puerto | Para qué |
|---|:-:|---|
| Immich | 2283 | copia automática de fotos y vídeos del móvil, caras, búsqueda |
| File Browser | 8085 | explorador web de `/DATA` |
| Syncthing | 8384 | sincronizar carpetas entre equipos sin nube |
| Duplicati | 8200 | copias de seguridad cifradas |
| Scrutiny | 8086 | salud de los discos (SMART) |
| Samba | — | carpetas compartidas en la red |

Ver [Fotos, archivos y copias](wiki/Servidor-nas.md).

</details>

<details>
<summary><b>Extras en todos los servidores</b></summary>

- **Bot de Telegram**: estado, reinicios, despliegues, peticiones a Jellyseerr y avisos. Ver [Telegram](wiki/Telegram.md).
- **meowtv**: las cámaras de meow.camera como canales IPTV.
- **CasaOS** instalado sin internet, con tienda de apps propia (Automatic Ripping Machine…).
- Docker + Compose, Samba/NFS y Cockpit.

</details>

---

## Desktop (edición gratuita)

Se distribuye gratis. Reúne las herramientas de preservación de medios y de
móviles y software; la bienvenida del primer inicio de sesión pregunta para qué
lo vas a usar, pone tu app principal en el dock y ofrece los programas extra.

<details open>
<summary><b>Medios</b>: digitalizar y conservar</summary>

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
Discos y ripeo, Preservación AV…). Ver [Escritorio: medios](wiki/Escritorio-archivist.md).

</details>

<details open>
<summary><b>Móviles y software</b></summary>

| Área | Herramientas |
|---|---|
| iPhone / iPad / iPod | libimobiledevice (`hometempleos-idevice`), Legacy iOS Kit e Internal Plus, SkankPhone (iPhone OS 1 en QEMU), Purpleproject offline |
| Android | adb/fastboot (`hometempleos-android`, extraer APK), scrcpy, Android Toolkit, Heimdall, apktool |
| Forense consentido | MVT, bulk_extractor, Guymager, The Sleuth Kit |
| Máquinas virtuales | QEMU/KVM + virt-manager, macOS con OSX-KVM (`hometempleos-macos-vm`), DOSBox, 86Box (Flathub) |
| Software antiguo | unar, HFS/UDF/FAT, Greaseweazle y FluxEngine (disquetes), siegfried |
| Discos | ddrescue, dvdisaster, GParted, fsarchiver, dc3dd |

Conserva las herramientas de DVD y forense de discos. Ver
[Escritorio: móviles y software](wiki/Escritorio-device.md).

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
| [Qué edición elegir](wiki/Ediciones.md) | [Página de configuración](wiki/Servidor-configuracion.md) | [Escritorio: medios](wiki/Escritorio-archivist.md) | [Flujos de preservación](wiki/Flujos-de-preservacion.md) |
| [Instalación](wiki/Instalacion.md) | [Series, películas y música](wiki/Servidor-media.md) | [Escritorio: móviles y software](wiki/Escritorio-device.md) | [Aviso legal](wiki/Legal.md) |
| [Versiones](wiki/Versiones.md) | [IPTV](wiki/IPTV.md) | [Tracker Studio](wiki/Tracker-Studio.md) | [Problemas frecuentes](wiki/Problemas-frecuentes.md) |
| [Compilar](wiki/Compilar.md) | [Fotos, archivos y copias](wiki/Servidor-nas.md) | [Marcadores](wiki/Marcadores.md) | |
| | [Jellyfin en otro equipo](wiki/Jellyfin-en-otro-equipo.md) | | |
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

| Plataforma | Server | NAS | Desktop |
|:-:|:-:|:-:|:-:|
| **3.0.0** | 3.0.0 | 3.0.0 | 3.0.0 |

> [!NOTE]
> Estas son las versiones del código actual. La última release publicada es la
> v2.1.0, todavía con el nombre *meimeios*; la 3.0.0 (HomeTempleOS) saldrá en la
> próxima compilación.

Las releases se etiquetan `v<plataforma>` cuando incluyen todas las ediciones y
`<edición>-v<versión>` cuando solo una. Novedades en el [CHANGELOG](CHANGELOG.md);
política completa en [docs/VERSIONING.md](docs/VERSIONING.md).

---

## Compilar

Necesita Linux con **Docker** o una shell root de **Debian/WSL**; `build.sh` detecta cuál.

```bash
./build.sh server      # Server
./build.sh nas         # NAS
./build.sh desktop     # Desktop (gratuita)
./build.sh all         # las tres
```

Las ISOs salen en `out/`. También se pueden compilar en GitHub Actions (workflow
`build-iso`), que las sube a una release. Detalles: [Compilar](wiki/Compilar.md) y
[docs/BUILD.md](docs/BUILD.md).

<details>
<summary><b>Branding</b></summary>

El menú de arranque, Plymouth, los fondos, la pantalla de inicio de sesión y el logo
de CasaOS se generan con [`branding/build-assets.sh`](branding/build-assets.sh) a
partir del icono y el wordmark de [`branding/src/`](branding/src/) (SVG vectoriales,
tipografía Montserrat). Colores: verde `#4E6A3B`, verde oscuro `#22311A`, tinta `#1F2A1C`.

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
│   └── desktop/             Desktop: XFCE tipo macOS, herramientas de medios y de móviles/software, instalador
├── branding/                logo, fondos, temas y plantillas
├── casaos-fork/             instalador offline de CasaOS + tienda de apps
├── stacks/                  pilas docker compose (media, nas, home)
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
<sub>HomeTempleOS · plataforma 3.0.0 · HomeLab Temple</sub>
</div>
