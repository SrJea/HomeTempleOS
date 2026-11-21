# Ediciones

HomeTempleOS tiene cinco ediciones. Todas comparten la base (Debian 13 "trixie",
herramientas de preservación por línea de comandos, wiki offline, espejo offline
de FMHY); cambia para qué está pensado cada equipo.

| Edición | Para qué | Interfaz | Versión |
|---|---|---|---|
| **media** | servidor multimedia: series, películas, música, televisión | web (`:8731` + CasaOS) | 3.0.0 |
| **nas** | fotos del móvil, carpetas compartidas, sincronización y copias | web (`:8731` + CasaOS) | 3.0.0 |
| **companion** | PC pequeño (2-4 GB) que busca y descarga para un Jellyfin en otra máquina | web (`:8731`) | 3.0.0 |
| **desktop** (archivist) | digitalizar y conservar discos, cintas y música | escritorio tipo macOS | 3.0.0 |
| **device** | conservar software y dispositivos: móviles, forense, emulación | escritorio tipo macOS | 2.0.0 |

Las tres ediciones de servidor incluyen además la pila **Hogar**
([Nextcloud, Home Assistant e IA local](Hogar.md)), apagada hasta que la actives.

## Servidores

Los tres llevan el mismo sistema; cambia qué apps salen activadas por defecto.
Desde el [asistente](Asistente.md) o la
[página de configuración](Servidor-configuracion.md) puedes activar cualquier
app de cualquier pila.

- **media**: Jellyfin, Jellyseerr, Sonarr, Radarr, Prowlarr, Bazarr, qBittorrent,
  FlareSolverr, Dispatcharr y Tracker Studio. Ver [Series, películas y música](Servidor-media.md).
- **nas**: Immich, File Browser, Syncthing, Duplicati, Scrutiny y Samba. Ver
  [Fotos, archivos y copias](Servidor-nas.md).
- **companion**: lo mismo que media pero sin Jellyfin (vive en otro equipo), sin
  CasaOS y con modo de poca memoria. Ver [Companion](Companion.md).

## Escritorios

- **desktop (archivist)**: ripear CD/DVD/Blu-ray, capturar cintas, control de
  calidad de audio y vídeo, etiquetado, subtítulos, copias. Ver
  [Escritorio archivist](Escritorio-archivist.md).
- **device**: copias y extracción de apps de iPhone/Android que sean tuyos,
  restauración de iPhone antiguos, análisis forense consentido (MVT), máquinas
  virtuales (incluido macOS), emuladores, extracción de instaladores antiguos,
  disquetes. Conserva las herramientas de DVD y forense de discos. Ver
  [Escritorio device](Escritorio-device.md).

Los dos escritorios tienen el mismo entorno: [El escritorio](Escritorio.md).

## Tabla rápida

| Quiero… | Edición |
|---|---|
| ver mis películas y series en la tele | media |
| que se descarguen solas las series que sigo | media (o companion + Jellyfin aparte) |
| guardar las fotos del móvil en casa | nas |
| tener mi propia nube (archivos, calendario, contactos) | nas o media + Hogar |
| domótica o una IA privada | cualquier servidor + Hogar |
| ripear mi colección de CD/DVD | desktop |
| digitalizar cintas VHS/DV | desktop |
| hacer copia de un iPhone o Android | device |
| rescatar un iPhone/iPod antiguo | device |
| arrancar software de DOS, Mac OS antiguo o disquetes | device |
