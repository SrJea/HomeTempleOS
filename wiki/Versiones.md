# Versiones

## Qué versión tengo

```bash
hometempleos-version
```

```
HomeTempleOS 1.0.0
  edition:  server
  platform: 1.0.0
  build:    1a2b3c4
```

También en `/etc/os-release` y en la cabecera de la página de configuración.

## Cómo se numera

Hay dos niveles, los dos con [versionado semántico](https://semver.org/lang/es/)
(MAYOR.MENOR.PARCHE):

- **Plataforma**: la base común (sistema de construcción, página de
  configuración, wiki). Una release con todas las ediciones se etiqueta
  `v<plataforma>` en GitHub, por ejemplo `v1.0.0`.
- **Edición**: cada ISO tiene la suya y solo sube si cambia su contenido:

| Edición | Versión actual |
|---|---|
| Server | 1.0.0 |
| NAS | 1.0.0 |
| Desktop | 1.0.0 |

Qué número sube:

- **MAYOR**: cambios incompatibles (rutas de datos, apps que desaparecen).
- **MENOR**: apps o funciones nuevas.
- **PARCHE**: correcciones.

El **build** (commit) identifica exactamente de qué código salió la ISO; no forma
parte de la versión.

## Historia

| Versión | Qué cambió |
|---|---|
| **1.0.0** | primera versión con el nombre **HomeTempleOS**; tres ediciones (Server, NAS y Desktop gratuita) con selector; marca nueva, escritorio tipo macOS, instalación guiada, asistente de configuración, pila Hogar (Nextcloud, Home Assistant, IA local), botón *Actualizar* |
| 2.1.0 | versiones por edición, wiki offline, marcadores, más herramientas de preservación, guía de Jellyfin, instalación de escritorio sin internet (publicado como *meimeios*) |
| 2.0.0 | tres ediciones de servidor, página de configuración, IPTV, bot de Telegram, Tracker Studio (publicado como *meimeios*) |

Hasta la 2.1.0 el proyecto se llamaba **meimeios**. HomeTempleOS empieza su
propia numeración en la 1.0.0: cambiaron las rutas (`/opt/hometempleos`,
`/etc/hometempleos`), los comandos (`hometempleos-*`) y las variables
(`HOMETEMPLEOS_*`), y las cinco ediciones anteriores (nas, media, companion,
desktop, device) se unificaron en tres. La 1.0.0 es posterior a la 2.1.0 de
meimeios.

Historial completo en el [CHANGELOG](https://github.com/SrJea/HomeTempleOS/blob/main/CHANGELOG.md);
política detallada en [docs/VERSIONING.md](https://github.com/SrJea/HomeTempleOS/blob/main/docs/VERSIONING.md).
