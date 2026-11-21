# Wiki de HomeTempleOS

HomeTempleOS es un sistema basado en Debian 13 para **conservar a largo plazo**
música, películas, fotos, discos, software y dispositivos. Esta wiki explica
cada edición, cada herramienta y los flujos de trabajo habituales.

La misma wiki viene **dentro de cada ISO** y funciona sin internet:

- en los escritorios: menú *HomeTempleOS → Wiki*, o el marcador *HomeTempleOS Wiki (offline)*
  de Firefox (`file:///usr/share/hometempleos/wiki/index.html`);
- en los servidores: `http://<ip-del-servidor>:8731/wiki/` (página de configuración).

## Empezar

| | |
|---|---|
| [Qué edición elegir](Ediciones.md) | nas, media, companion, desktop, device |
| [Instalación](Instalacion.md) | descargar, unir las partes de la ISO, grabar el USB, primer arranque |
| [Versiones](Versiones.md) | qué versión tienes y cómo se numeran |

## Servidores

| | |
|---|---|
| [Página de configuración (:8731)](Servidor-configuracion.md) | apps, desplegar, ajustes, contraseña |
| [Edición media](Servidor-media.md) | Jellyfin, Sonarr, Radarr, Prowlarr, qBittorrent, Jellyseerr… |
| [Guía de Jellyfin](https://jellyfindocs.netlify.app/#intro) | guía de SrJea, también offline en cada servidor (`:8731/jellyfin-docs/`) y en desktop |
| [IPTV](IPTV.md) | Dispatcharr, listas públicas, meowtv |
| [Edición NAS](Servidor-nas.md) | Immich, Samba, Syncthing, Duplicati, File Browser, Scrutiny |
| [Edición companion](Companion.md) | equipo pequeño que ayuda a un Jellyfin remoto |
| [Bot de Telegram](Telegram.md) | controlar el servidor desde el móvil |

## Escritorios

| | |
|---|---|
| [Escritorio (archivist)](Escritorio-archivist.md) | ripear CD/DVD/BD, cintas, control de calidad, etiquetado |
| [Escritorio device](Escritorio-device.md) | móviles iOS/Android, forense, emulación, software antiguo |
| [Tracker Studio](Tracker-Studio.md) | catálogo de música no publicada y biblioteca para Jellyfin |
| [Marcadores por defecto](Marcadores.md) | qué trae Firefox en cada edición |

## Preservación

| | |
|---|---|
| [Flujos de preservación](Flujos-de-preservacion.md) | recetas paso a paso: discos, CD, DVD, disquetes, web, copias |
| [Aviso legal](Legal.md) | DRM, licencias de Apple, dispositivos propios |
| [Problemas frecuentes](Problemas-frecuentes.md) | lo que suele fallar y cómo arreglarlo |

## Para desarrolladores

| | |
|---|---|
| [Compilar las ISOs](Compilar.md) | `build.sh`, GitHub Actions, publicar releases |
