# Seguridad y mantenimiento

Un servidor en casa es tuyo, y cuidarlo también. Esta página reúne las
costumbres que lo mantienen seguro y en forma. Ninguna lleva más de unos
minutos.

## Contraseñas

| Qué | Cómo se cambia | De fábrica |
|---|---|---|
| Página de configuración (`:8731`) | el asistente la pide; después *Ajustes* o el aviso amarillo | `live` |
| Usuario del sistema (consola, SSH, Cockpit) | terminal: `passwd` | `archivist` / `live` |
| Cada app (Jellyfin, Nextcloud, Immich…) | dentro de cada app | la eliges tú la primera vez |
| Samba (carpetas compartidas) | *Conectar → Samba* | la eliges tú |

> **Importante:** cambia la contraseña del usuario del sistema con `passwd` el
> primer día. El acceso por SSH está activado para poder administrar el servidor
> sin pantalla.

## Actualizaciones

### Las apps

En la [página de configuración](Servidor-configuracion.md), cada grupo de apps
tiene el botón **Actualizar**: descarga las versiones nuevas de las apps
activadas y las reinicia. Tus datos y ajustes se conservan.

Recomendación: una vez al mes, o cuando una app avise de que hay versión nueva.

### El sistema

Debian publica correcciones de seguridad con frecuencia. Para aplicarlas:

```bash
sudo apt update && sudo apt upgrade
```

**Cockpit** (`https://<ip>:9090`, usuario `archivist`) permite además ver el
estado del equipo, los registros y los discos, y reiniciar o apagar.

### Una versión nueva de HomeTempleOS

Las versiones nuevas se publican en
[GitHub](https://github.com/SrJea/HomeTempleOS/releases) con la lista de
novedades. Ver [Versiones](Versiones.md).

## Copias de seguridad: la regla 3-2-1

Un disco puede fallar sin avisar. La regla clásica para no perder nada:

- **3** copias de lo importante (el original y dos copias);
- en **2** soportes distintos (por ejemplo, el servidor y un disco USB);
- **1** de ellas fuera de casa (un disco en casa de un familiar o una nube cifrada).

En HomeTempleOS:

1. Activa **Copias de seguridad** en el asistente o en *Apps* (Duplicati y
   Scrutiny).
2. Abre **Duplicati** (`:8200`) → *Añadir copia de seguridad*: origen
   `/source/Photos` y `/source/Documents` (o lo que quieras; `/source` es tu
   carpeta `/DATA`), destino `/backups` (la carpeta `/DATA/Backups`; para que
   sea otro soporte, monta ahí un segundo disco) o un servicio en la nube, con
   contraseña de cifrado.
3. Prográmala (por ejemplo, cada noche a las 3:00) y haz una **restauración de
   prueba** de un archivo para comprobar que funciona.
4. **Scrutiny** (`:8086`) vigila la salud de los discos (SMART) y te avisa antes
   de que fallen.

Más detalles en [Fotos, archivos y copias](Servidor-nas.md).

> **Las fotos del móvil no son una copia** si solo están en el servidor: son el
> original. Por eso conviene que Immich y Nextcloud entren en la copia de
> Duplicati.

## Acceder desde fuera de casa

**No abras puertos del router a internet** para entrar en las apps: es la vía
más común de ataque. Usa una **VPN**, que crea un túnel cifrado entre tu móvil y
tu casa:

- **WireGuard** o **Tailscale** (gratuito para uso personal): se instalan en el
  servidor y en el móvil, y las apps se ven como si estuvieras en casa.
- Algunos routers traen un servidor VPN propio (WireGuard u OpenVPN).

Con la VPN activa, usa las mismas direcciones de siempre (`http://<ip>:8096`…).

## Energía y apagado

- Apaga el servidor desde Cockpit (*Apagar*) o con `sudo poweroff`, no
  desenchufándolo.
- Un **SAI** protege los discos de los cortes de luz.
- Un servidor de uso doméstico típico consume entre 10 y 40 W en reposo.

## Privacidad

- Las apps funcionan dentro de tu red; nada se envía a HomeLab Temple.
- Internet solo se usa para descargar contenido, actualizar y lo que tú
  configures (copias en la nube, indexadores, etc.).
- La IA local y Home Assistant funcionan sin conexión a servicios externos.
