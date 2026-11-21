# Ediciones

HomeTempleOS tiene tres ediciones. Todas comparten la base (Debian 13 "trixie",
wiki sin internet, instalación guiada) y todas tienen un **selector** que
pregunta para qué vas a usar el equipo y lo prepara solo.

| Edición | Para qué | Selector | Versión |
|---|---|---|---|
| **Server** | el servidor de casa para todo: series y películas, música, televisión, fotos, nube, domótica, IA local, copias | [asistente de configuración](Asistente.md) en `:8731` | 3.0.0 |
| **NAS** | guardar y compartir: fotos del móvil, carpetas, sincronización, copias de seguridad y tu nube | asistente en `:8731`, solo con opciones de NAS | 3.0.0 |
| **Desktop** | ordenador de escritorio gratuito para conservar discos, cintas, música, móviles y software antiguo | bienvenida en el primer inicio de sesión | 3.0.0 |

## Server

El servidor completo. Trae todas las apps y el asistente instala solo las que
elijas, así que el mismo sistema sirve para cosas muy distintas:

- **Centro multimedia**: Jellyfin para ver series, películas y música en la tele,
  con descargas automáticas, subtítulos y televisión IPTV. Ver
  [Series, películas y música](Servidor-media.md) e [IPTV](IPTV.md).
- **Ayudante de otro Jellyfin**: en un equipo pequeño (2-4 GB), marca *Mi
  Jellyfin está en otro equipo* y solo buscará y descargará para él. Ver
  [Jellyfin en otro equipo](Jellyfin-en-otro-equipo.md).
- **Nube y hogar**: Nextcloud, Home Assistant e IA local. Ver
  [Hogar](Hogar.md).
- **Fotos y copias**: Immich, Samba, Syncthing, Duplicati. Ver
  [Fotos, archivos y copias](Servidor-nas.md).

En equipos con 4 GB de memoria o menos, el sistema se ajusta solo para gastar
menos y el asistente propone el *Modo ligero*.

## NAS

Para quien solo quiere guardar y compartir, sin nada más. La página y el
asistente solo ofrecen:

- **Immich**: copia automática de las fotos y vídeos del móvil.
- **Nextcloud**: archivos, calendario y contactos.
- **File Browser**, **Syncthing** y **Samba**: carpetas compartidas y sincronizadas.
- **Duplicati** y **Scrutiny**: copias de seguridad y salud de los discos.

Ver [Fotos, archivos y copias](Servidor-nas.md).

## Desktop (gratuito)

La edición de escritorio se distribuye **gratis**; no se vende con los equipos.
Tiene escritorio tipo macOS y reúne dos juegos de herramientas:

- **Medios**: ripear CD, DVD y Blu-ray, capturar cintas, control de calidad,
  etiquetado, Tracker Studio. Ver [Escritorio: medios](Escritorio-archivist.md).
- **Móviles y software**: copias de iPhone y Android propios, análisis forense
  consentido, máquinas virtuales, emuladores, disquetes y software antiguo. Ver
  [Escritorio: móviles y software](Escritorio-device.md).

La primera vez que inicias sesión, la **bienvenida** te pregunta para qué vas a
usarlo, pone tu app principal en el dock y te ofrece los programas extra. Ver
[El escritorio](Escritorio.md).

## Tabla rápida

| Quiero… | Edición |
|---|---|
| ver mis películas y series en la tele | Server |
| que se descarguen solas las series que sigo | Server |
| un equipo pequeño que descargue para mi Jellyfin | Server (*Jellyfin en otro equipo*) |
| guardar las fotos del móvil en casa | NAS o Server |
| tener mi propia nube (archivos, calendario, contactos) | NAS o Server |
| domótica o una IA privada | Server |
| ripear mi colección de CD/DVD o digitalizar cintas | Desktop |
| hacer copia de un iPhone o Android, o rescatar uno antiguo | Desktop |
| arrancar software de DOS, Mac OS antiguo o disquetes | Desktop |
