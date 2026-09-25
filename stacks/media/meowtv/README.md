# meowtv 🐱📺

Convierte las cámaras de comederos para gatos callejeros de [meow.camera](https://meow.camera/) en canales IPTV para [Dispatcharr](https://github.com/Dispatcharr/Dispatcharr) (o cualquier cliente IPTV: Jellyfin, Plex, TiviMate, VLC…).

- **Playlist M3U** que se regenera sola cada 12 h con los comederos destacados y populares (y los que tú añadas).
- **EPG XMLTV personalizado**: bloques por franjas del día en la hora local del comedero (madrugada, mañana, tarde y noche), con suscriptores, comidas servidas, nivel de pienso y premios, y temperatura del dispositivo.
- **Proxy HLS con keep-alive**: las cámaras solo emiten mientras alguien las mira. Cada vez que Dispatcharr pide el stream, el servicio le avisa a meow.camera, igual que hace la web, para que la cámara siga encendida.
- **Números de canal estables** entre actualizaciones. Los comederos que salen de las listas se conservan unos días para que no desaparezcan y vuelvan cada dos por tres.

## Arranque

```bash
git clone <este repo> meowtv && cd meowtv
docker compose up -d --build
```

Comprueba que funciona en `http://<host>:8080/`: devuelve un JSON con el estado, el número de canales y las URLs.

## En Dispatcharr

1. **M3U & EPG Manager → Add M3U**
   - URL: `http://<host>:8080/playlist.m3u`
   - Refresh interval: `12` horas
2. **Add EPG** → tipo *XMLTV*
   - URL: `http://<host>:8080/epg.xml`
3. Crea los canales desde los streams del grupo *Meow Camera* y asígnales el EPG. Los `tvg-id` (`meow.<id>.<cámara>`) coinciden, así que el emparejamiento automático funciona.

> Si Dispatcharr corre en Docker en la misma máquina, lo más limpio es meter `meowtv` en la misma red (en `docker-compose.yml` hay un bloque `networks` comentado para eso) y usar `http://meowtv:8080`. Si no, usa la IP del host.
>
> Las URLs de los streams dentro de la M3U se construyen con la dirección desde la que se pidió la playlist. Si no te cuadra (proxy inverso, etc.), fija `BASE_URL`.

## Endpoints

| Ruta | Qué hace |
|---|---|
| `/` o `/status` | Estado en JSON (canales, última actualización, errores, qué se está viendo) |
| `/playlist.m3u` | Playlist M3U |
| `/epg.xml` | Guía XMLTV |
| `/live/<id>/<front\|top\|rear>.m3u8` | Stream HLS con keep-alive |
| `/refresh` | Fuerza una actualización ahora |
| `/health` | Healthcheck |

Además, cada actualización deja `playlist.m3u`, `epg.xml` y `state.json` en `./data`.

## Configuración (variables de entorno)

| Variable | Por defecto | Descripción |
|---|---|---|
| `REFRESH_HOURS` | `12` | Cada cuánto se regenera la lista |
| `SOURCES` | `featured,top` | Listas de meow.camera: `featured` (destacados), `top` (populares), `random` ("gatos con hambre", cambia mucho) |
| `EXTRA_IDS` | | IDs que quieres siempre, separados por comas. El ID es el número tras `#` en `https://meow.camera/#<id>`. No cuentan para `MAX_CHANNELS` |
| `EXCLUDE_IDS` | | IDs que no quieres nunca |
| `VIEWS` | `front` | Cámaras por comedero: `front`, `top`, `rear`. Cada una es un canal. Muchos comederos solo tienen la frontal |
| `MAX_CHANNELS` | `0` | Límite de comederos (0 = sin límite) |
| `KEEP_DAYS` | `7` | Días que se conserva un comedero después de salir de las listas |
| `FETCH_DETAILS` | `true` | Pide estadísticas de cada comedero para el EPG (lento por el límite de 60 peticiones/min de la API) |
| `LANGUAGE` | `es` | `es` o `en` (EPG y nombres de grupo) |
| `NAME_STYLE` | `translated` | `translated`, `english` u `original` (chino) |
| `GROUP_PREFIX` | `Meow Camera` | Prefijo de los grupos |
| `CHANNEL_START` | `1` | Primer número de canal |
| `LOGO_URL` | logo de meow.camera | Logo para los comederos sin imagen propia |
| `EPG_HOURS` | `48` | Horas de guía hacia delante |
| `EPG_BLOCK_HOURS` | `6` | Duración de cada "programa" (1, 2, 3, 4, 6, 8, 12 o 24) |
| `STREAM_MODE` | `proxy` | `proxy` = pasa por meowtv con keep-alive; `direct` = URLs de la CDN sin keep-alive |
| `PROXY_SEGMENTS` | `false` | `true` = también los segmentos de vídeo pasan por meowtv (útil si el cliente no llega a la CDN) |
| `PING_INTERVAL` | `10` | Segundos entre avisos de "estoy mirando" mientras un canal está en uso |
| `WARMUP_SECONDS` | `25` | Cuánto espera a que una cámara despierte antes de devolver 503 |
| `BASE_URL` | auto | URL pública del servicio, p. ej. `http://192.168.1.10:8080` |
| `LOG_LEVEL` | `INFO` | `DEBUG` para ver pings y errores de la API |

## Limitaciones

- Depende de la API no oficial de meow.camera y de la CDN de Hello Street Cat. Si cambian, puede romperse.
- Las cámaras no emiten 24/7: cuando la cámara está apagada o el backend falla, el canal devuelve 503 y Dispatcharr lo marcará como caído. Suele volver solo.
- Las estadísticas del EPG son una foto del momento de la actualización, no datos en directo.
