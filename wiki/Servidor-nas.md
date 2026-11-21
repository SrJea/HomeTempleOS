# Fotos, archivos y copias

Guarda y comparte los archivos de casa. Son las apps de la edición **NAS**, y
también están en la edición **Server**. Todo desde la
[página de configuración](Servidor-configuracion.md).

| App | Puerto | Qué hace |
|---|---|---|
| **Immich** | 2283 | copia automática de fotos y vídeos del móvil, caras, búsqueda, álbumes |
| **File Browser** | 8085 | explorador web de `/DATA`: subir, bajar, compartir enlaces |
| **Syncthing** | 8384 | sincroniza carpetas entre tus equipos sin pasar por la nube |
| **Duplicati** | 8200 | copias de seguridad cifradas a un disco externo o a la nube |
| **Scrutiny** | 8086 | salud de los discos (SMART) con avisos antes de que fallen |
| **Samba** | — | carpetas compartidas en la red (Windows, macOS, Linux, TV) |

## Immich

1. Abre `http://<ip>:2283` y crea el usuario administrador.
2. En el móvil instala la app **Immich**, pon `http://<ip>:2283` y activa la copia
   de seguridad. Las fotos van a `/DATA/Photos`.

## Carpetas compartidas (Samba)

En **Conectar → Samba** eliges usuario, contraseña y qué carpetas compartir
(`DATA`, `Media`, `Photos`, `Documents`, `Backups`). Desde Windows:
`\\<ip>\Media`; desde macOS: *Finder → Ir → Conectar al servidor* →
`smb://<ip>/Media`.

## Copias de seguridad (regla 3-2-1)

Tres copias, en dos soportes distintos, una fuera de casa:

1. los datos en el NAS;
2. **Duplicati** a un disco USB externo (programada, cifrada);
3. **Duplicati** a un servicio en la nube, o un segundo disco que guardes en otro sitio.

Scrutiny te avisa cuando un disco empieza a degradarse: cámbialo antes de que falle.

## Otras apps

Todas las apps de la pila media (Jellyfin, etc.) están también aquí, en la tarjeta
"Media (opcional)". Tracker Studio no viene en esta edición.
