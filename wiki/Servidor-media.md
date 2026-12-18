# Series, películas y música

El centro multimedia de la edición **Server**: Jellyfin y descargas automáticas.
Se activa marcando *Series y películas*, *Música* o *Televisión* en el
[asistente](Asistente.md), y se maneja desde la
[página de configuración](Servidor-configuracion.md).

## Las apps y cómo encajan

| App | Qué hace |
|---|---|
| **Jellyfin** (8096) | ves tus películas, series y música en tele, móvil o navegador |
| **Jellyseerr** (5055) | pides una película/serie y se encarga de todo |
| **Sonarr** (8989) / **Radarr** (7878) / **Lidarr** (8686) | buscan, descargan y ordenan series, películas y música |
| **Prowlarr** (9696) | gestiona los indexadores y se los pasa a Sonarr/Radarr/Lidarr |
| **qBittorrent** (8080) | el cliente de descargas |
| **FlareSolverr** (8191) | para indexadores protegidos por Cloudflare |
| **Bazarr** (6767) | subtítulos automáticos |
| **Dispatcharr** (9191) | IPTV — ver [IPTV](IPTV.md) |
| **Tracker Studio** (4747) | catálogo de música no publicada — ver [Tracker Studio](Tracker-Studio.md) |

Flujo: pides algo en Jellyseerr → Sonarr/Radarr lo buscan con los indexadores de
Prowlarr → qBittorrent lo descarga en `/DATA/Downloads` → se mueve (con enlace
duro, sin ocupar el doble) a `/DATA/Media/Movies` o `/DATA/Media/TV Shows` →
Jellyfin lo muestra.

## Puesta en marcha

1. **Apps → Guardar y desplegar** (la primera vez tarda: descarga imágenes).
2. **Conectar → Auto-conectar**: crea las carpetas raíz, añade qBittorrent,
   une Prowlarr con los *arr, registra FlareSolverr y conecta Bazarr.
3. En **Prowlarr** añade tus indexadores; se copian solos a Sonarr/Radarr/Lidarr.
4. En **Jellyfin**, primer asistente: crea bibliotecas apuntando a `/data/Media/Movies`,
   `/data/Media/TV Shows` y `/data/Media/Music`.
5. Crea una API key en Jellyfin (*Panel → Claves API*), ponla en
   **Ajustes → Jellyfin** y vuelve a pulsar *Auto-conectar*: desde entonces cada
   descarga refresca la biblioteca sola.
6. En **Jellyseerr**, su asistente te pide conectar con Jellyfin (usa
   `http://<ip>:8096`).

La contraseña temporal de qBittorrent (usuario `admin`) aparece en *Conectar*;
cámbiala en su web.

## Guía de Jellyfin

Para todo lo que es Jellyfin en sí (bibliotecas, usuarios, clientes, transcodificación…)
está la **Guía de Jellyfin** de SrJea ([jellyfindocs](https://jellyfindocs.netlify.app/#intro)):
instalación, organización de películas/series/música, scrapers, transcodificación,
TV en directo, usuarios, plugins, clientes y solución de problemas, con un asistente
de preguntas. Esta copia está **adaptada a HomeTempleOS**: empieza en *Jellyfin en HomeTempleOS*
(pasos, enlaces a las apps de tu servidor, rutas) y cada página tiene recuadros
«En este servidor» con lo que cambia aquí. Viene dentro del servidor y se abre sin internet en
`http://<ip>:8731/jellyfin-docs/` (enlace *Guía de Jellyfin* arriba a la derecha de la
página de configuración).

## Carpetas

```
/DATA
├── Media/Movies, Media/TV Shows, Media/Music   bibliotecas
├── Media/Tracker-Studio                        biblioteca de Tracker Studio
├── Downloads/<categoría>                       descargas de qBittorrent
└── AppData/<app>/                              configuración de cada app
```

## Consejos

- **Poca RAM**: activa *Modo ligero* en Ajustes, o usa [Jellyfin en otro equipo](Jellyfin-en-otro-equipo.md).
- **Aceleración de vídeo**: si el equipo tiene GPU Intel/AMD, la página pasa
  `/dev/dri` a Jellyfin sola; actívala en Jellyfin (*Panel → Reproducción*).
- **Ver desde fuera de casa**: no abras los puertos a internet; usa una VPN
  (WireGuard, Tailscale).
