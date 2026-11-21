# Versiones

## Qué versión tengo

```bash
hometempleos-version
```

```
hometempleos 2.1.0 (birthday-girl)
  edition:  server-media
  platform: 2.1.0
  build:    1a2b3c4
```

También en `/etc/os-release` y en la cabecera de la página de configuración.

## Cómo se numera

Hay dos niveles, los dos con [versionado semántico](https://semver.org/lang/es/)
(MAYOR.MENOR.PARCHE):

- **Plataforma**: la base común (sistema de construcción, página de
  configuración, wiki). Una release con todas las ediciones se etiqueta
  `v<plataforma>` en GitHub, por ejemplo `v2.1.0`.
- **Edición**: cada ISO tiene la suya y solo sube si cambia su contenido:

| Edición | Versión actual |
|---|---|
| nas | 2.1.0 |
| media | 2.1.0 |
| companion | 2.1.0 |
| desktop | 2.1.0 |
| device | 1.0.0 |

Qué número sube:

- **MAYOR**: cambios incompatibles (rutas de datos, apps que desaparecen).
- **MENOR**: apps o funciones nuevas.
- **PARCHE**: correcciones.

El **build** (commit) identifica exactamente de qué código salió la ISO; no forma
parte de la versión.

## Releases antiguas

| Release | Qué es |
|---|---|
| `hometempleos-2.0.0-build-770625b` | 2.0.0 de nas, media, companion y desktop |
| `hometempleos-2.0.0-build-d8983f6` | vista previa de device (antes de la 1.0.0) |

Historial completo en el [CHANGELOG](https://github.com/SrJea/HomeTempleOS/blob/main/CHANGELOG.md);
política detallada en [docs/VERSIONING.md](https://github.com/SrJea/HomeTempleOS/blob/main/docs/VERSIONING.md).
