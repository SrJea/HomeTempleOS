# Wiki de HomeTempleOS

![HomeTempleOS](img/wordmark.png)

**HomeTempleOS** es el sistema operativo de los equipos de **HomeLab Temple**:
servidores y ordenadores reacondicionados que convierten cualquier casa en un
pequeño centro de datos propio. Está basado en Debian 13 ("trixie") y reúne,
ya configurado, todo lo necesario para ver tus series y películas en cualquier
pantalla, guardar las fotos del móvil, tener tu propia nube, automatizar la
casa, usar una IA privada y conservar a largo plazo tus discos, cintas,
programas y dispositivos.

> **Tus series, tus datos, tu servidor.** Sin suscripciones, sin anuncios y sin
> que nadie decida por ti qué desaparece del catálogo.

Esta wiki es la documentación oficial. La misma wiki viene **dentro de cada
equipo** y funciona sin internet:

- en los servidores: `http://<ip-del-servidor>:8731/wiki/`;
- en los escritorios: menú *HomeTempleOS → Wiki*, el icono de la wiki en el dock
  o el marcador *HomeTempleOS Wiki (offline)* de Firefox.

![Cómo encaja un servidor HomeTempleOS en casa](img/como-funciona.svg)

## Por dónde empezar

| Si… | Lee |
|---|---|
| acabas de recibir tu equipo | [Primeros pasos](Primeros-pasos.md) |
| quieres saber qué edición elegir | [Ediciones](Ediciones.md) |
| vas a instalarlo tú en otro equipo | [Instalación](Instalacion.md) |
| es la primera vez que abres la página del servidor | [Asistente de configuración](Asistente.md) |
| buscas una palabra que no conoces | [Glosario](Glosario.md) |

## Servidores

| Página | Contenido |
|---|---|
| [Página de configuración](Servidor-configuracion.md) | activar apps, desplegar, actualizar, ajustes |
| [Series, películas y música](Servidor-media.md) | Jellyfin, Jellyseerr, Sonarr, Radarr, Lidarr, Prowlarr… |
| [Televisión (IPTV)](IPTV.md) | Dispatcharr, listas públicas, guía de programación |
| [Fotos, archivos y copias](Servidor-nas.md) | Immich, Samba, Syncthing, Duplicati, File Browser, Scrutiny |
| [Hogar: nube, domótica e IA](Hogar.md) | Nextcloud, Home Assistant, IA local |
| [Edición companion](Companion.md) | un equipo pequeño que ayuda a un Jellyfin en otra máquina |
| [Bot de Telegram](Telegram.md) | controlar el servidor desde el móvil |
| [Guía de Jellyfin](https://jellyfindocs.netlify.app/#intro) | guía en español de SrJea, también offline en `:8731/jellyfin-docs/` |

## Escritorios

| Página | Contenido |
|---|---|
| [El escritorio](Escritorio.md) | barra superior, dock, ventanas, atajos de teclado |
| [Escritorio archivist](Escritorio-archivist.md) | ripear CD/DVD/Blu-ray, cintas, control de calidad, etiquetado |
| [Escritorio device](Escritorio-device.md) | móviles iOS/Android, forense, máquinas virtuales, software antiguo |
| [Tracker Studio](Tracker-Studio.md) | catálogo de música no publicada y biblioteca para Jellyfin |
| [Marcadores por defecto](Marcadores.md) | qué trae el navegador en cada edición |

## Cuidar tu equipo

| Página | Contenido |
|---|---|
| [Seguridad y mantenimiento](Seguridad-y-mantenimiento.md) | contraseñas, actualizaciones, copias 3-2-1, acceso desde fuera |
| [Flujos de preservación](Flujos-de-preservacion.md) | recetas paso a paso: discos, CD, DVD, cintas, disquetes, web |
| [Problemas frecuentes](Problemas-frecuentes.md) | lo que suele fallar y cómo arreglarlo |
| [Garantía y soporte](Garantia-y-soporte.md) | garantía, devoluciones, borrado de discos, cómo pedir ayuda |
| [Aviso legal](Legal.md) | DRM, licencias, dispositivos propios |

## Referencia

| Página | Contenido |
|---|---|
| [Versiones](Versiones.md) | qué versión tienes y cómo se numeran |
| [Glosario](Glosario.md) | términos técnicos explicados |
| [Compilar las ISOs](Compilar.md) | para desarrolladores: `build.sh`, GitHub Actions, la web |

## Nuestros valores

- **Control total** sobre tu hardware y tus servicios: nada depende de una
  empresa externa para funcionar.
- **Transparencia**: todo el código está en
  [GitHub](https://github.com/SrJea/HomeTempleOS), sin letra pequeña.
- **Educar más que vender**: te acompañamos y te explicamos cómo funciona, para
  que puedas entenderlo, cambiarlo y arreglarlo tú.
