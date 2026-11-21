# Problemas frecuentes

## La ISO no arranca

- Comprueba el hash (ver [Instalación](Instalacion.md#2-unir-las-partes-y-comprobar)):
  una parte mal descargada es lo más común.
- Desactiva *Secure Boot* en la BIOS.
- Graba el USB en modo imagen (DD) o con Ventoy.

## El instalador falla con "Package 'grub-pc' has no installation candidate"

Pasaba en las ISOs de escritorio 2.0.0: el instalador (Calamares) intentaba
descargar GRUB, no lo encontraba y fallaba con
`/etc/default/grub: No such file or directory`. Desde desktop 2.1.0 y device
1.0.0 los paquetes de GRUB (BIOS y UEFI) van dentro de la ISO y la instalación
funciona sin red.

Con una ISO 2.0.0 la solución es usar una ISO más nueva. Mientras tanto, la
sesión live funciona igual desde el USB.

## El asistente terminó con errores

Casi siempre es la conexión: la primera instalación descarga varios GB. Comprueba
que el servidor tiene internet y pulsa **Guardar y desplegar** en la pila que
falló. Las apps que ya arrancaron siguen funcionando.

## Nextcloud dice "dominio no de confianza"

Entra por la IP del servidor (`http://<ip>:8090`). Si usas otro nombre, añádelo a
`trusted_domains` en `/DATA/AppData/nextcloud/html/config/config.php`.

## Home Assistant no abre en el puerto que puse

Home Assistant usa la red del propio servidor y siempre escucha en el **8123**;
el puerto de la página no le afecta.

## La IA local va muy lenta

Es normal en equipos sin tarjeta gráfica: usa un modelo más pequeño (ver
[Hogar](Hogar.md#ia-local)). Con menos de 16 GB de RAM, elige modelos de 3 mil
millones de parámetros o menos.

## No encuentro la IP del servidor

En la consola del servidor inicia sesión (`archivist` / `live` en modo live) y
mira el mensaje de bienvenida, o ejecuta `hostname -I`. También suele aparecer en
la lista de dispositivos del router.

## La página de configuración no carga

```bash
sudo systemctl status hometempleos-setup
sudo journalctl -u hometempleos-setup -n 50
```

## Una app no arranca o sale "sin desplegar"

- Vuelve a pulsar *Guardar y desplegar* y mira el registro que aparece.
- `docker ps -a` y `docker logs <app>` en la consola.
- Sin internet, la primera vez no se pueden descargar las imágenes.

## Jellyfin no ve las películas

Las bibliotecas tienen que apuntar a `/data/Media/...` (ruta *dentro* del
contenedor), no a `/DATA/Media`.

## Sonarr/Radarr no descargan

- ¿Añadiste indexadores en **Prowlarr**? Luego *Auto-conectar* otra vez.
- Si un indexador está tras Cloudflare, activa **FlareSolverr** y vuelve a auto-conectar.

## El bot de Telegram no contesta

- Envíale `/vincular <código>` con el código que muestra la tarjeta.
- El servidor necesita salida a internet hacia `api.telegram.org`.

## "Remote 'flathub' found in multiple installations"

Corregido desde desktop 2.0.0. Si lo ves en una instalación antigua, responde `2`
(user) o reinstala con `flatpak install --user`.

## Un programa de la wiki no está

Algunos paquetes se instalan solo si existen en Debian en el momento de crear la
ISO. Comprueba con `command -v <programa>`; suele poder instalarse con
`sudo apt install <paquete>` o desde *Install extra apps (Flathub)*.

## El iPhone no aparece

Desbloquéalo, acepta *Confiar en este ordenador* y prueba otro cable/puerto.
`idevice_id -l` debe listarlo. Si no: `sudo systemctl restart usbmuxd`.

## adb dice "unauthorized"

Acepta el aviso de depuración USB en el teléfono. `adb kill-server && adb devices`.

## Informar de un fallo

Incluye la salida de `hometempleos-version` en
[github.com/SrJea/HomeTempleOS/issues](https://github.com/SrJea/HomeTempleOS/issues).
