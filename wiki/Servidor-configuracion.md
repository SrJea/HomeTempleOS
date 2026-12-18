# Página de configuración (`:8731`)

Es la forma sencilla de manejar un servidor HomeTempleOS: `http://<ip>:8731`.
Contraseña inicial `live`; la página insiste hasta que la cambias. La primera
vez se abre el [asistente de configuración](Asistente.md).

![Página de configuración](img/setup-apps.png)

## Pestaña Apps

Cada pila (Media, NAS, Hogar) tiene sus apps con un interruptor. Activa o
desactiva y pulsa **Guardar y desplegar**: se descargan las imágenes que falten y
arrancan los contenedores. Las apps que apagas se paran y se eliminan (los datos
quedan). **Actualizar** descarga las versiones nuevas de las apps activadas y las
reinicia. **Parar todo** apaga la pila entera.

Cada tarjeta muestra el estado (en marcha / sin desplegar) y un enlace *Abrir*.

Puertos por defecto:

| App | Puerto | App | Puerto |
|---|---|---|---|
| Jellyfin | 8096 | Immich | 2283 |
| Sonarr | 8989 | File Browser | 8085 |
| Radarr | 7878 | Syncthing | 8384 |
| Lidarr | 8686 | Duplicati | 8200 |
| Prowlarr | 9696 | Scrutiny | 8086 |
| Bazarr | 6767 | Tracker Studio | 4747 |
| qBittorrent | 8080 | meowtv | 8095 |
| FlareSolverr | 8191 | Dispatcharr | 9191 |
| Jellyseerr | 5055 | Nextcloud | 8090 |
| Home Assistant | 8123 (fijo) | IA local (Open WebUI) | 3000 |

## Pestaña Conectar

![Pestaña Conectar](img/setup-connect.png)

- **Auto-conectar** (media): une Prowlarr con Sonarr/Radarr/Lidarr, añade
  qBittorrent como cliente, crea las carpetas raíz, registra FlareSolverr y
  conecta Bazarr. Se puede repetir sin duplicar nada. Ver [media](Servidor-media.md).
- **IPTV**: listas para Dispatcharr. Ver [IPTV](IPTV.md).
- **Tracker Studio**: dirección y contraseña; con *Jellyfin en otro equipo*, conectar con el de otro. Ver
  [Tracker Studio](Tracker-Studio.md).
- **Bot de Telegram**: ver [Telegram](Telegram.md).
- **Samba**: usuario y carpetas compartidas. Ver [NAS](Servidor-nas.md).

## Pestaña Ajustes

![Pestaña Ajustes](img/setup-settings.png)

| Ajuste | Para qué |
|---|---|
| Carpeta de datos | por defecto `/DATA`; dentro se crean `Media/`, `Downloads/`, `Photos/`, `Documents/`, `Backups/`, `AppData/` |
| Zona horaria, PUID/PGID | usuario dueño de los archivos que crean los contenedores |
| Modo ligero | menos procesos y memoria limitada por app (equipos de 2-4 GB) |
| CPU antigua | Dispatcharr con NumPy compatible con CPUs sin AVX |
| Jellyfin: URL y API key | Sonarr/Radarr/Lidarr y Tracker Studio avisan a Jellyfin para refrescar la biblioteca |
| Contraseña de Tracker Studio | la del editor web (usuario: cualquiera) |
| Puertos | cambia el puerto de cualquier app |

Los cambios se aplican al volver a desplegar la pila.

## Wiki y guía de Jellyfin

Sin necesidad de internet ni de iniciar sesión:

- esta wiki: `http://<ip>:8731/wiki/`
- la Guía de Jellyfin (jellyfindocs, de SrJea): `http://<ip>:8731/jellyfin-docs/`

Los dos enlaces están arriba a la derecha de la página.

## Archivos que escribe

| Ruta | Qué |
|---|---|
| `/etc/hometempleos/setup.json` | ajustes (permisos 0600) |
| `/etc/hometempleos/stacks/<pila>.env` | variables para docker compose |
| `/etc/hometempleos/stacks/<pila>.override.yml` | tuyo, opcional: cualquier cambio a compose |
| `/etc/hometempleos/setup-password` | contraseña de la página |

A mano:

```bash
docker compose -p hometempleos-media --env-file /etc/hometempleos/stacks/media.env \
    -f /opt/hometempleos/stacks/media/compose.yml up -d
```
