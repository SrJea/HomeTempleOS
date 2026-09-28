# Edición companion

Para un PC viejo o pequeño (2-4 GB de RAM, era DDR3) que trabaja **para un
Jellyfin que está en otra máquina**: busca, descarga, subtitula y gestiona IPTV.

## Qué cambia respecto a media

- no lleva CasaOS: la interfaz es la [página de configuración](Servidor-configuracion.md);
- Jellyfin, FlareSolverr y Lidarr vienen apagados;
- *Modo ligero* activado: menos procesos y memoria limitada por app;
- memoria comprimida (zram, lz4, 75 %) y ajustes del kernel para poca RAM;
- Tracker Studio no se instala por defecto: se conecta al de otro equipo.

## Conectar con el Jellyfin remoto

1. En el Jellyfin remoto crea una API key (*Panel → Claves API*).
2. En **Ajustes → Jellyfin** pon su URL (`http://192.168.1.20:8096`) y la API key.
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
(escritorio o servidor media) o pulsa *Buscar en la red*. Si quieres tenerlo
también en esta máquina, actívalo en *Apps*. Ver [Tracker Studio](Tracker-Studio.md).
