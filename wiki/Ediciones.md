# Qué edición elegir

Todas comparten la base (Debian 13 "trixie", herramientas de preservación por
línea de comandos, wiki offline, espejo offline de FMHY). Cambia para qué está
pensado cada equipo.

| Edición | Para qué | Interfaz | Versión actual |
|---|---|---|---|
| **nas** | NAS doméstico: fotos del móvil, carpetas compartidas, copias | web (CasaOS + `:8731`) | 2.1.0 |
| **media** | servidor multimedia: Jellyfin, descargas automáticas, IPTV, Tracker Studio | web (CasaOS + `:8731`) | 2.1.0 |
| **companion** | PC viejo (2-4 GB, DDR3) que alimenta un Jellyfin en otra máquina | web (`:8731`, sin CasaOS) | 2.1.0 |
| **desktop** (archivist) | puesto de trabajo para digitalizar y conservar medios | escritorio XFCE | 2.1.0 |
| **device** | preservar software y dispositivos: móviles, forense, emulación | escritorio XFCE | 1.0.0 |

## Servidores

Las tres ediciones de servidor llevan el mismo sistema; lo que cambia es qué
apps salen activadas por defecto en la [página de configuración](Servidor-configuracion.md).
Desde ahí se puede activar cualquier app de la otra pila.

- **nas**: Immich, File Browser, Syncthing, Duplicati, Scrutiny y Samba. Ver [NAS](Servidor-nas.md).
- **media**: Jellyfin, Sonarr, Radarr, Prowlarr, Bazarr, qBittorrent, FlareSolverr,
  Jellyseerr, Dispatcharr y Tracker Studio. Ver [media](Servidor-media.md).
- **companion**: lo mismo que media pero sin Jellyfin (vive en otro equipo), sin
  CasaOS y con modo de poca memoria. Ver [companion](Companion.md).

## Escritorios

- **desktop (archivist)**: ripear CD/DVD/Blu-ray, capturar cintas, control de
  calidad de audio y vídeo, etiquetado, subtítulos, copias. Ver
  [Escritorio archivist](Escritorio-archivist.md).
- **device**: copias y extracción de apps de iPhone/Android que sean tuyos,
  restauración de iPhone antiguos, análisis forense consentido (MVT), máquinas
  virtuales (incluido macOS), emuladores, extracción de instaladores antiguos,
  disquetes. Conserva las herramientas de DVD y forense de discos. Ver
  [Escritorio device](Escritorio-device.md).

## Tabla rápida

| Quiero… | Edición |
|---|---|
| ver mis películas y series en la tele | media |
| que se descarguen solas las series que sigo | media (o companion + Jellyfin aparte) |
| guardar las fotos del móvil en casa | nas |
| ripear mi colección de CD/DVD | desktop |
| digitalizar cintas VHS/DV | desktop |
| hacer copia de un iPhone o Android | device |
| rescatar un iPhone/iPod antiguo | device |
| arrancar software de DOS, Mac OS antiguo o disquetes | device |
