# Tracker Studio

Suite **local** para catalogar, conservar y compartir material musical no lanzado oficialmente (unreleased, snippets, stems, sesiones, versiones alternativas...), inspirada en [yetracker.cc](https://yetracker.cc/) y en los trackers de Google Sheets de la comunidad.

Crea tu propio tracker en tu PC, rellénalo con fichas y archivos de audio, genera letras con Whisper, expórtalo a Excel, comparte archivos con un clic y publícalo como web en Vercel.

## Uso rápido

Requisitos: **Node.js 18+**. Opcionales: **ffmpeg** (duración, info técnica, letras incrustadas) y **Python 3.9+** (Whisper local).

- **Windows sin instalar nada**: `TrackerStudio.exe` (se genera con `npm run build:exe` en `dist/`). Es un único archivo con todo dentro; al abrirlo arranca y abre el navegador. Los datos se guardan en una carpeta `data/` junto al `.exe`, así que puedes llevarlo en un pendrive.
- **Windows con Node.js**: doble clic en `iniciar.bat` (instala dependencias la primera vez y abre el navegador).
- **macOS / Linux**: `./iniciar.sh`
- Manual: `npm install` y `npm start` → <http://localhost:4747>
- **Docker** (servidor, acceso desde otros equipos con contraseña): ver [Docker](#docker).

Whisper local: *Ajustes → Instalar* crea un entorno aislado en `.whisper-env` con `faster-whisper`. El modelo se descarga en la primera transcripción. También puedes usar la API de OpenAI o Groq (*Ajustes → Whisper*).

Publicar: crea un token en <https://vercel.com/account/tokens>, pégalo en *Ajustes → Vercel* y pulsa **Publicar** dentro del tracker.

Tus datos viven en `data/` (un `project.json` por tracker + carpeta `media/`). Haz copia de esa carpeta o usa *Exportar → Copia de seguridad (.json)*. Nada se borra de verdad: lo eliminado va a `data/trash/`.

| Atajo | Acción |
|---|---|
| `/` | Buscar |
| `Espacio` | Reproducir / pausar (en la pestaña *Sincronizar*: marcar línea) |
| `Alt + ←/→` | Pista anterior / siguiente |
| `Ctrl + S` | Guardar la ficha abierta |
| `Esc` | Cerrar panel o ventana |

## Docker

Imagen autónoma: Node, ffmpeg y Whisper local (faster-whisper) incluidos.

```bash
cp .env.example .env        # pon TRACKER_PASSWORD (obligatoria)
docker compose up -d --build
```

Abre `http://<ip-del-equipo>:4747` (usuario: cualquiera, contraseña: la de `.env`). Todo se guarda en `./tracker-data` (trackers, audios, sitios generados y modelos de Whisper).

| Variable | Para qué |
|---|---|
| `TRACKER_PASSWORD` | **Obligatoria.** Contraseña del editor. Sin ella el editor rechaza las conexiones remotas. |
| `TRACKER_PUBLIC_URL` | URL con la que otros llegan al servidor; se usa en los enlaces `/s/…` de compartir. |
| `TRACKER_PORT` | Puerto del anfitrión (por defecto 4747). |
| `TRACKER_DATA_DIR` | Carpeta del anfitrión para los datos (por defecto `./tracker-data`). |
| `PUID` / `PGID` | Usuario y grupo dueños de esa carpeta (el contenedor no corre como root). |
| `WITH_WHISPER` | `false` = imagen mucho más ligera, sin Whisper local (la API de OpenAI/Groq sigue disponible). |

Sin compose: `docker build -t tracker-studio .` y `docker run -d -p 4747:4747 -e TRACKER_PASSWORD=... -v ./tracker-data:/data tracker-studio`.

Otras variables (también sirven fuera de Docker): `PORT`, `TRACKER_HOME` (base de `data/`, `sites/` y `.whisper-env`), `TRACKER_DATA`, `TRACKER_SITES`, `TRACKER_WHISPER_ENV`, `TRACKER_BIND`.

> El resto del documento es la especificación completa (requisitos, modelo de datos, API, decisiones técnicas verificadas y pendientes).

---

## 1. Requisitos del usuario (resumen)

1. Herramienta tipo **Ye Tracker** (misma experiencia visual y de navegación).
2. Programa que permita **crear trackers localmente** (varios trackers/artistas).
3. **Exportar a XLSX** (y también importar desde XLSX, p. ej. trackers de Google Sheets descargados).
4. **Subir a Vercel fácilmente** (publicación con un botón).
5. **Compartir archivos fácilmente**.
6. **Buscador sencillo** (título, notas, nombres alternativos...).
7. **Crear letras con Whisper** y **incrustarlas** (en la ficha y en el propio archivo de audio).
8. **Enviar la web a un NAS / servidor "companion" / servidor multimedia**.
9. **Conectar fácilmente la biblioteca con Jellyfin**.
10. En general: una **suite para la conservación** fácil de material no lanzado oficialmente.

---

## 2. Referencia visual (yetracker.cc)

Tema oscuro, dos columnas:

**Barra lateral izquierda**
- Nombre de la app / tracker arriba, con iconos (ajustes, tema).
- Desplegable de **sección**: `Unreleased`, `Released`, `Stems`, `Samples`, `Misc` (editables por tracker).
- Lista de **eras** con portada cuadrada, nombre y nº de entradas (p. ej. "Graduation · 104 entries"). Primera entrada: **All Eras**. La era activa se resalta con una barra de color de acento (rosa).

**Zona principal**
- Barra superior: buscador *"Search all tracks (title, notes, alt names)..."*, filtros desplegables **Availability** y **Quality** (multi-selección), contador `mostrados / total` a la derecha.
- Cabecera de tabla: `Track | Length | Availability | Quality | Dates`.
- Cada fila:
  - **Título** en negrita + icono de enlace permanente (copia URL a la pista).
  - **Subtítulo** en gris: `(with X) (feat. Y) (prod. Z)`.
  - Punto de color + nombre de la era.
  - **Notas** en párrafo (ancho máx. ~560 px).
  - **Enlaces** en color de acento con icono ↗ mostrando el dominio (`imgur.gg`, `facebook.com`...).
  - Columnas: duración (`2:56`), badge de disponibilidad (`Full` verde, `Snippet` morado, `Confirmed` gris...), badge de calidad (`Low Quality` naranja, `Recording`, `Not Available` gris...), fechas (`Leaked Apr 22, 2009`).

Valores por defecto (editables por tracker, cada uno con su color):
- **Availability**: OG File, Full, Tagged, Partial, Snippet, Stem Bounce, Beat Only, Confirmed, Rumored, Conflicting Sources.
- **Quality**: Lossless, CD Quality, High Quality, Low Quality, Recording, Not Available.

---

## 3. Arquitectura propuesta

- **Backend**: Node.js ≥ 18 + Express. Sin base de datos: un `project.json` por tracker (escritura atómica: escribir `.tmp` y renombrar; cola de escrituras por tracker).
- **Frontend**: SPA en HTML/CSS/JS sin paso de build (o framework ligero). **El mismo código** sirve en modo editor (local) y en modo **solo lectura** para la web publicada (`window.__STATIC__ = true` + `data.json`).
- **Dependencias npm**: `express`, `multer` (subidas), `exceljs` (XLSX).
- **Herramientas externas opcionales**: `ffmpeg`/`ffprobe` (duración, info técnica, incrustar letras), Python 3.9+ con `faster-whisper` (Whisper local).
- Arranque con doble clic: `iniciar.bat` (Windows) / `npm start`; abre `http://localhost:4747`.
- **Docker**: `Dockerfile` + `docker-compose.yml` para ejecutar la app completa en un NAS (Synology, Unraid, TrueNAS...) con volumen `./data`.

### Estructura en disco

```
tracker-studio/
  server.js
  lib/            store.js, media.js, whisper.js, jobs.js, share.js, xlsx.js, site.js, vercel.js, library.js
  scripts/        transcribe.py
  public/         index.html, css/app.css, js/app.js
  data/
    settings.json
    projects/<id>/project.json
    projects/<id>/media/<fileId>.<ext>     ← audios (nombre original guardado en el JSON)
    projects/<id>/covers/<eraId>.<ext>
    trash/                                  ← nada se borra de verdad
  sites/<slug>/   ← web estática generada
  .whisper-env/   ← venv aislado para faster-whisper
```

---

## 4. Modelo de datos

```jsonc
// Project (tracker)
{
  "id": "a1b2c3d4",
  "name": "Ye Tracker", "artist": "Kanye West", "description": "",
  "accent": "#e24a7c",
  "sections": [{ "id": "s1", "name": "Unreleased" }],
  "availabilityOptions": [{ "name": "Full", "color": "#4ade80" }],
  "qualityOptions": [{ "name": "Lossless", "color": "#22d3ee" }],
  "eras": [{ "id": "e1", "name": "Graduation", "color": "#8b5cf6", "years": "2006–2007", "description": "", "cover": "e1.jpg" }],
  "tracks": [ /* Track */ ],
  "shares": [{ "token": "...", "trackId": "...", "fileId": "...", "createdAt": "..." }],
  "publish": { "slug": "", "sitePath": "", "libraryPath": "" },
  "createdAt": "...", "updatedAt": "..."
}

// Track (ficha)
{
  "id": "t1", "sectionId": "s1", "eraId": "e1",
  "title": "187th", "subtitle": "(with The Chicago Outfit) (prod. Kanye West)",
  "altNames": ["One Eight Seven"], "tags": [],
  "notes": "Song recorded in 1996...",
  "length": "2:56", "fileDate": "1996", "leakDate": "2009-04-22",
  "availability": "Full", "quality": "Low Quality",
  "links": [{ "url": "https://imgur.gg/...", "label": "" }],
  "starred": false,          // ⭐ best-of
  "ai": false,               // 🤖 hecha con IA (fakes / voces generadas)
  "private": false,          // se excluye al publicar
  "files": [{
    "id": "f1", "name": "187th (1996 demo).mp3", "stored": "f1.mp3", "size": 4200000,
    "sha256": "…",           // integridad y detección de duplicados
    "duration": 176.2, "info": { "codec": "mp3", "sampleRate": 44100, "channels": 2, "bitDepth": 0, "bitrate": 192000 },
    "addedAt": "..."
  }],
  "lyrics": { "text": "...", "lrc": "[00:12.40]...", "source": "whisper-local:small", "updatedAt": "..." },
  "lyricsHistory": [ /* versiones anteriores de la letra (máx. 10) */ ],
  "createdAt": "...", "updatedAt": "..."
}
```

Principio de conservación: **los archivos originales nunca se modifican**. Toda exportación con etiquetas/letras genera una copia. Borrar = mover a `data/trash`.

---

## 5. Funcionalidades

### 5.1 Gestión de trackers
- Pantalla de inicio con tarjetas de trackers (portada, nombre, nº de pistas/archivos). Crear, abrir, eliminar (a papelera).
- Ajustes del tracker: nombre, artista, descripción, color de acento, secciones (añadir/renombrar/reordenar), opciones de Availability y Quality con color. Renombrar una opción migra las pistas que la usan.
- Eras: crear/editar/reordenar/eliminar, color, años, descripción y **portada** (subida de imagen).

### 5.2 Fichas (pistas)
- Crear/editar/eliminar en un panel lateral (drawer) con todos los campos del modelo. `Ctrl+S` guarda, `Esc` cierra.
- **Subida masiva**: arrastrar varios audios → una ficha por archivo (título desde el nombre de archivo, duración vía ffprobe, era/sección elegidas).
- Arrastrar audios sobre una ficha para adjuntarlos. Varios archivos por ficha (versiones, stems...).
- Al subir: calcular SHA-256 y **avisar de duplicados** si ya existe en el tracker; leer info técnica con ffprobe y rellenar la duración si está vacía.
- "Copiar como texto": ficha formateada estilo tracker para pegar en Discord/foros.
- Enlace permanente a cada pista (`#/p/<id>?t=<trackId>`).

### 5.3 Buscador y filtros
- Búsqueda instantánea sin distinguir mayúsculas ni tildes, varias palabras con AND, sobre título, subtítulo, nombres alternativos, notas, etiquetas **y letras**.
- Filtros multi-selección Availability / Quality, filtro por era y sección, solo ⭐, solo con audio, solo con letra.
- Orden: era (por defecto, luego título), título, fecha de leak, recientes.
- Renderizado incremental (scroll infinito) para aguantar 10.000+ fichas con fluidez.
- Atajo `/` para enfocar el buscador.

### 5.4 Reproductor
- Barra inferior persistente: portada de la era, título, anterior/play/siguiente, barra de progreso, volumen. Cola = lista filtrada actual (solo fichas con audio). `Espacio` = play/pausa.
- Panel de **letra sincronizada** (LRC) con la línea activa resaltada; clic en una línea salta a ese momento.
- Servir audio con soporte de `Range` (búsqueda en el audio).

### 5.5 Letras con Whisper
- Botón "Transcribir" en cada archivo → modal: motor, idioma (auto/es/en/...), modelo y *prompt* inicial opcional (nombres propios, jerga).
- **Motor local**: `faster-whisper` en un **venv aislado** (`.whisper-env`) instalable con un botón desde Ajustes (crea el venv y hace `pip install faster-whisper`). Modelos: tiny, base, small, medium, large-v3, large-v3-turbo. Intentar GPU (`device=auto`) y caer a CPU `int8`. `vad_filter=True`, `condition_on_previous_text=False`. El script emite JSON por líneas (`log`/`progress`/`result`) y el servidor lo expone como tarea con progreso.
- **Motor API** compatible con OpenAI (`POST {base}/audio/transcriptions`, `response_format=verbose_json`, `timestamp_granularities[]=segment`): OpenAI (`whisper-1`) o Groq (`https://api.groq.com/openai/v1`, `whisper-large-v3`). Antes de enviar, comprimir con ffmpeg a mono 16 kHz 48 kbps (límite de 25 MB).
- Resultado → segmentos partidos por frases → se guarda en la ficha como **LRC + texto plano** (la versión anterior pasa a `lyricsHistory`).
- Editor de letra: pestañas LRC / texto, y **sincronización manual** ("tap-sync": reproducir y pulsar una tecla para marcar el tiempo de cada línea).
- **Incrustar** la letra (siempre en una copia, "Descargar con letra"):
  - **MP3**: ffmpeg con `-metadata lyrics=` **NO** crea un marco `USLT` real (escribe `TXXX:USLT`, verificado). Hay que insertar a mano un marco **ID3v2.3 `USLT`** (codificación UTF-16 con BOM, idioma `XXX`, descriptor vacío) tras la cabecera ID3 y actualizar el tamaño *syncsafe*. Normalizar antes con `ffmpeg -map 0 -c copy -id3v2_version 3 -write_id3v1 0`.
  - **M4A/ALAC**: `-metadata lyrics=` → átomo `©lyr` (verificado).
  - **FLAC/OGG/Opus**: comentario Vorbis `LYRICS=`.
  - **WAV/AIFF**: sin etiqueta; se entrega `.lrc` aparte.
- Descargar `.lrc` suelto.

### 5.6 Compartir archivos
Modal "Compartir" por archivo:
- **Red local (LAN)**: genera un token → página pública `http://<ip-lan>:4747/s/<token>` con reproductor, letra y botón de descarga. Mostrar todas las IPs LAN con botón copiar. Se puede revocar.
- **catbox.moe** (permanente, ≤ 200 MB, anónimo o con *userhash*): `POST https://catbox.moe/user/api.php` (`reqtype=fileupload`, `fileToUpload`).
- **litterbox** (temporal 1h/12h/24h/72h, ≤ 1 GB): `POST https://litterbox.catbox.moe/resources/internals/api.php` (`reqtype=fileupload`, `time`, `fileToUpload`).
- Opción "Añadir el enlace a la ficha". Historial de enlaces compartidos por archivo.

### 5.7 Exportar / importar
- **XLSX** (exceljs): una hoja por sección con columnas estilo tracker `Era | Name | Notes | Track Length | File Date | Leak Date | Available Length | Quality | Link(s)`; filas de cabecera de era coloreadas con el color de la era; celda *Name* = título + subtítulo + nombres alternativos en líneas; enlaces como hipervínculos. Hoja extra "Eras".
- **Importar XLSX**: mapeo difuso de cabeceras (era, name/title, notes, length, file date, leak date, available/availability, quality, links), ignorando filas de cabecera de era y filas vacías; la celda *Name* se divide en título (1ª línea) y subtítulo (resto). Las eras se crean automáticamente. Leer bien celdas de texto enriquecido, hipervínculos, fórmulas y fechas.
- **Backup JSON** completo del tracker (exportar/importar).

### 5.8 Publicar en Vercel
- Modal "Publicar": *slug* (minúsculas, números y guiones), casilla "incluir audios" (mostrar tamaño total; Vercel Hobby limita el tamaño de subida, por defecto solo enlaces), las fichas `private` se excluyen.
- Genera la web estática en `sites/<slug>/`: `index.html` (modo solo lectura), `css/`, `js/`, `data.json` saneado (sin tokens de compartir ni rutas locales), `covers/`, `media/` opcional.
- Despliegue vía **API REST de Vercel** (sin necesidad de CLI), con token de <https://vercel.com/account/tokens> y `teamId` opcional:
  1. Por cada archivo: `POST https://api.vercel.com/v2/files` con `x-vercel-digest: <sha1>` y el binario.
  2. `POST https://api.vercel.com/v13/deployments` con `{ name, target: "production", files: [{ file, sha, size }], projectSettings: { framework: null } }`.
  3. Sondear `GET /v13/deployments/<id>` hasta `READY` y mostrar la URL (`<slug>.vercel.app`) y el log.
- Alternativa: "Abrir carpeta del sitio" para subirlo a mano (Netlify Drop, GitHub Pages, cualquier hosting estático).

### 5.9 Enviar a NAS / servidor companion / servidor multimedia
- **Web estática a carpeta de red**: "Enviar sitio a…" copia `sites/<slug>/` a una ruta configurable (unidad mapeada, ruta UNC `\\NAS\web\tracker`, carpeta montada). Copia incremental (solo archivos cambiados). Sirve para `Web Station` de Synology, nginx, Caddy, etc.
- **App completa en el NAS**: `Dockerfile` + `docker-compose.yml` (puerto 4747, volumen `./data:/app/data`, ffmpeg incluido en la imagen, Whisper opcional). Instrucciones para Synology Container Manager / Unraid / TrueNAS / Portainer.
- Opcional: subida por SFTP a un servidor (host, usuario, ruta; clave SSH) como tercer destino.

### 5.10 Biblioteca para Jellyfin
- "Exportar biblioteca" a una carpeta (local o del NAS) con estructura que Jellyfin reconoce:
  ```
  <destino>/<Artista>/<Era> [<Sección>]/01 - Título.mp3
                                        01 - Título.lrc     ← letra sincronizada (Jellyfin 10.9+)
                                        folder.jpg          ← portada de la era
  ```
- Cada audio es una **copia etiquetada** con ffmpeg: `title`, `artist`, `album_artist`, `album` (era), `genre` (sección, p. ej. "Unreleased"), `track`, `date`, `comment` (availability/quality/notas) y la letra incrustada (misma lógica que 5.5).
- **Sincronización incremental** con un manifiesto `.tracker-studio.json` en el destino: solo copia lo nuevo/cambiado, y si una ficha se renombra o se mueve de era, borra únicamente los archivos que la propia app creó.
- **Conexión con Jellyfin**: en Ajustes, URL del servidor + API key (Panel → API Keys). Tras exportar, llamar a `POST {url}/Library/Refresh` con cabecera `X-Emby-Token: <key>` para que la biblioteca se actualice sola. Botón "Probar conexión" (`GET {url}/System/Info`).
- Instrucciones en la UI: crear en Jellyfin una biblioteca de tipo **Música** apuntando a la carpeta destino.

### 5.11 Ajustes globales
Whisper (motor, modelo, dispositivo, ruta de Python, URL base + API key + modelo de la API, estado e instalación), Vercel (token, team), catbox (*userhash*), Jellyfin (URL, API key), destinos NAS por defecto, IPs LAN detectadas. Estado de herramientas: ffmpeg ✓/✗, Python ✓/✗, faster-whisper ✓/✗.

---

## 6. API del servidor (referencia)

| Método | Ruta | Descripción |
|---|---|---|
| GET/POST | `/api/projects` | Listar / crear trackers |
| GET/PUT/DELETE | `/api/projects/:pid` | Obtener / actualizar metadatos / mover a papelera |
| POST/PUT/DELETE | `/api/projects/:pid/eras[/:eid]` | CRUD de eras (+ `/cover`, `/reorder`) |
| POST/PUT/DELETE | `/api/projects/:pid/tracks[/:tid]` | CRUD de fichas |
| POST | `/api/projects/:pid/bulk` | Subida masiva (una ficha por archivo) |
| POST/DELETE | `/api/projects/:pid/tracks/:tid/files[/:fid]` | Adjuntar / quitar archivos |
| GET | `/api/projects/:pid/tracks/:tid/files/:fid/download?lyrics=1` | Descargar original o copia con letra |
| POST | `/api/projects/:pid/tracks/:tid/transcribe` | Lanzar Whisper → `jobId` |
| POST | `/api/projects/:pid/tracks/:tid/files/:fid/share` | `lan` / `catbox` / `litterbox` |
| GET | `/api/projects/:pid/export.xlsx` · `export.json` | Exportaciones |
| POST | `/api/import/xlsx` · `/api/import/json` | Importaciones |
| POST | `/api/projects/:pid/site/build` · `/deploy` · `/send` | Web estática, Vercel, NAS |
| POST | `/api/projects/:pid/library/export` | Biblioteca Jellyfin (+ refresh) |
| GET | `/api/jobs/:id` | Progreso y log de tareas largas |
| GET/PUT | `/api/settings` · GET `/api/system` · POST `/api/system/install-whisper` | Ajustes y estado |
| GET | `/media/:pid/...` | Audio/portadas (con `Range`) |
| GET | `/s/:token` · `/s/:token/file` | Página pública de archivo compartido |

---

## 7. Seguridad

- El servidor escucha en `0.0.0.0` para permitir los enlaces LAN, pero **solo las peticiones desde localhost** pueden usar el editor y la API; desde la red local únicamente se accede a `/s/:token`.
- Comprobar además la cabecera `Host` (`localhost`, `127.0.0.1`, `[::1]`) en `/api` para evitar *DNS rebinding*.
- Validar IDs (`^[A-Za-z0-9_-]+$`) y usar `path.basename` en cualquier nombre de archivo para evitar *path traversal*.
- Las claves (Vercel, API Whisper, Jellyfin) se guardan solo en `data/settings.json` local y nunca se incluyen en la web publicada ni en exportaciones.
- Modo Docker/NAS: añadir contraseña opcional (variable de entorno) porque ahí el editor sí se expone en la red.

---

## 8. Criterios de aceptación

- [ ] Crear un tracker, eras con portada y 3 fichas; se ve como en la captura de yetracker.cc.
- [ ] Importar un tracker de Google Sheets exportado como `.xlsx` y buscar en él (10.000 filas fluidas).
- [ ] Exportar a `.xlsx` y abrirlo en Excel con hojas por sección y eras coloreadas.
- [ ] Subir 20 audios de golpe → 20 fichas con duración; aviso al subir un duplicado.
- [ ] Transcribir un audio con Whisper local (tras instalar desde Ajustes) y ver la letra sincronizada en el reproductor.
- [ ] "Descargar con letra" de un MP3 → la letra aparece en un reproductor que lea `USLT` (foobar2000, MusicBee, Jellyfin).
- [ ] Compartir por LAN desde otro dispositivo y por catbox; el enlace se añade a la ficha.
- [ ] Publicar en Vercel con un clic y abrir la URL en el móvil (modo solo lectura, buscador y filtros funcionando).
- [ ] Enviar el sitio a una carpeta de red del NAS y servirlo desde allí.
- [ ] Exportar la biblioteca a la carpeta de Jellyfin; Jellyfin la refresca sola y muestra álbumes por era, portadas y letras.
- [ ] `docker compose up` en un NAS levanta la app completa con los datos persistentes.

---

## 9. Instrucciones para la siguiente IA que toque esto

Reglas de distribución por ediciones del producto (obligatorias):

| Edición | ¿Incluye Tracker Studio? |
|---|---|
| **Desktop** | **Sí, obligatorio.** Debe venir incluido sí o sí. |
| **Server** | **Sí**, pero **solo** la edición Server (además de Desktop). |
| **NAS** | **Sí** (servidor NAS de meimeios; la versión anterior de esta tabla decía "No" por error). |
| **Companion** | **No por defecto.** Ver abajo. |

Companion:
- La Companion **debe tener una opción para conectarse fácilmente** a un Tracker Studio que esté corriendo en un Desktop o en un Server (p. ej. introducir/descubrir la dirección del equipo y abrir/usar el tracker remoto).
- **Opcionalmente** se puede **instalar** Tracker Studio también en la Companion, pero **nunca como opción por defecto**: tiene que ser una acción explícita del usuario.

Además:
- Las secciones **5.9 (NAS / servidor companion / multimedia)** y **5.10 (Jellyfin)** quedan como especificación **pendiente**: el usuario pidió expresamente **no implementarlas todavía**.
- Al conectar la Companion a un Desktop/Server hay que revisar la sección 7 (Seguridad): ahora el editor solo acepta peticiones desde `localhost`, así que el acceso remoto necesitará autenticación (token o contraseña) antes de abrirse a la red.

---

## 10. Estado de la implementación

**Implementado y probado** (septiembre 2026):

- Trackers, secciones, eras con portada y color, opciones de Availability/Quality editables con migración al renombrar.
- Interfaz estilo yetracker.cc (sidebar de eras, buscador, filtros, columnas, badges de color), adaptable a móvil, tema claro/oscuro.
- Fichas con o sin archivos (Confirmed, Rumored…), marca ⭐ destacada y 🤖 hecha con IA (filtros "Solo IA" / "Ocultar IA", se conserva en XLSX y web publicada).
- Fichas completas con panel de edición, subida masiva, varios archivos por ficha, SHA-256 y aviso de duplicados, info técnica con ffprobe.
- Buscador sin tildes sobre título, subtítulo, alias, notas, etiquetas, letras y nombres de archivo; filtros; 4 órdenes; renderizado incremental.
- Reproductor con cola, panel de letra sincronizada (clic para saltar), Media Session.
- Whisper local (faster-whisper en venv aislado, instalable desde la app) y por API (OpenAI/Groq); guarda LRC + texto e historial de versiones.
- Editor de letra (LRC / texto) y sincronización manual con Espacio.
- Descarga de copia con letra incrustada (USLT real en MP3, `©lyr` en M4A, `LYRICS` en FLAC/OGG) y descarga `.lrc`.
- Compartir: enlaces LAN con página propia (revocables), catbox.moe y litterbox; opción de añadir el enlace a la ficha.
- XLSX: exportación con hojas por sección y eras coloreadas; importación con mapeo difuso de cabeceras (ida y vuelta verificada).
- Backup JSON (exportar/importar).
- Web estática de solo lectura (mismo `app.js`) y despliegue directo a Vercel por su API REST; opción de generar la carpeta.
- Seguridad: editor solo en `localhost` + comprobación de `Host`; la LAN solo ve `/s/<token>`.

- Ejecutable de Windows (`npm run build:exe`, @yao-pkg/pkg 6.6.0 fijado porque las versiones nuevas requieren Node ≥ 20.19): probado arrancando desde una carpeta vacía (interfaz, subida, XLSX, web estática y Whisper).
- Docker autónomo (`Dockerfile`, `docker-compose.yml`, `.env.example`): modo con contraseña, `/healthz` y URL pública probados fuera de Docker; `docker compose config` validado. **La imagen aún no se ha construido ni arrancado** (Docker Desktop no estaba disponible al hacerlo): primera tarea al tocar esto.

**Pendiente (no implementar sin que el usuario lo pida):**

- 5.9 NAS / servidor companion / multimedia: integración con esas ediciones. (El Docker autónomo de arriba es independiente y sí existe; según la sección 9, la edición NAS no debe incluir Tracker Studio.)
- ~~5.10 Biblioteca Jellyfin~~: implementada en la copia de meimeios (`lib/library.js`, *Exportar → Biblioteca para Jellyfin*).
- Integración con las ediciones Desktop / Server / Companion (ver sección 9).
- **Sin probar todavía**: el despliegue real en Vercel (necesita el token del usuario) y las subidas reales a catbox/litterbox. El código sigue sus APIs públicas, pero hay que verificarlo en uso real.
