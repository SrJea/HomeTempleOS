# IPTV

## Dispatcharr (servidor media / companion)

Dispatcharr (puerto 9191) gestiona listas M3U y guías EPG y las sirve a Jellyfin
como si fueran canales de TV.

1. Despliega Dispatcharr y crea el usuario admin en su web la primera vez.
2. En la página de configuración, **Conectar → IPTV**: marca las listas que
   quieras, escribe el usuario y la contraseña de Dispatcharr (no se guardan) y
   pulsa *Añadir a Dispatcharr*.
3. En Jellyfin: *Panel → TV en directo* → añade un sintonizador **M3U** con
   `http://<ip>:9191/output/m3u` y una guía **XMLTV** con
   `http://<ip>:9191/output/epg` (o un sintonizador HDHomeRun en
   `http://<ip>:9191/hdhr/`). La tarjeta de la página te muestra las URLs exactas.

### Listas incluidas (todas opcionales)

| Lista | Qué es |
|---|---|
| Cámaras de comederos de gatos | [meowtv](#meowtv): las cámaras de meow.camera como canales |
| iptv-org: España | los canales públicos de España de [iptv-org](https://github.com/iptv-org/iptv) |
| iptv-org: todo el mundo | miles de canales; pesado para equipos pequeños |
| Free-TV | lista curada con enlaces estables y en HD ([Free-TV/IPTV](https://github.com/Free-TV/IPTV)) |

Son listas de canales de emisión libre recopiladas por esos proyectos; algunos
canales pueden no estar disponibles desde tu país.

## meowtv

App opcional del servidor (puerto 8095, apagada por defecto) que convierte las
cámaras de [meow.camera](https://meow.camera) en una lista M3U con guía XMLTV. Actívala
en *Apps* y luego marca "Cámaras de comederos de gatos" en *Conectar → IPTV*.

## En el escritorio

En la edición desktop hay **M3U Editor** e **IPTV Player** (menú *HomeTempleOS →
Play & Inspect*): editar, unir, comprobar y ordenar listas M3U, y ver canales.
