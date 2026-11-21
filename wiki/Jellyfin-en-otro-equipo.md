# Jellyfin en otro equipo

Un servidor HomeTempleOS puede trabajar **para un Jellyfin que está en otra
máquina**: busca, descarga, subtitula y gestiona la televisión IPTV, y avisa a
ese Jellyfin para que actualice su biblioteca. Es ideal para un PC viejo o
pequeño (2-4 GB de RAM).

## Cómo activarlo

En el [asistente de configuración](Asistente.md), paso *Casi listo*, marca
**Mi Jellyfin está en otro equipo** y escribe su dirección
(`http://192.168.1.20:8096`). Con eso:

- Jellyfin no se instala en este equipo;
- Sonarr, Radarr y Lidarr avisan al Jellyfin remoto tras cada descarga;
- si el equipo tiene 4 GB o menos, el asistente propone el **Modo ligero**
  (menos procesos y memoria limitada por app) y el sistema usa memoria
  comprimida (zram) automáticamente.

Si ya pasaste el asistente: **Ajustes → Jellyfin**, pon la URL y la API key, y
desactiva Jellyfin en *Apps*.

## Conectar con el Jellyfin remoto

1. En el Jellyfin remoto crea una API key (*Panel → Claves API*).
2. En **Ajustes → Jellyfin** pon su URL y la API key.
3. Pulsa **Conectar → Auto-conectar**: Sonarr/Radarr/Lidarr avisarán a ese
   Jellyfin tras cada descarga.

El Jellyfin remoto tiene que **ver** las carpetas `/DATA/Media` de este equipo:

- compártelas desde aquí con Samba (**Conectar → Samba**, carpeta `Media`) y
  añádelas en el Jellyfin remoto, **o**
- monta aquí la carpeta de medios del servidor Jellyfin y apunta *Carpeta de
  datos* a ella.

Para configurar el propio Jellyfin: *Guía de Jellyfin* en `http://<ip>:8731/jellyfin-docs/`.

## Tracker Studio remoto

**Conectar → Tracker Studio**: escribe la dirección del equipo que lo tiene
(un escritorio u otro servidor) o pulsa *Buscar en la red*. Si quieres tenerlo
también en esta máquina, actívalo en *Apps*. Ver [Tracker Studio](Tracker-Studio.md).
