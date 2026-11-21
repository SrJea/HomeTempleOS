# Asistente de configuración

La primera vez que entras en la página de un servidor (`http://<ip>:8731`)
aparece un asistente, al estilo del de un Mac recién estrenado. Hace una
pregunta por pantalla y deja el servidor funcionando con las apps que elijas.
Todo lo que decidas aquí se puede cambiar después en la
[página de configuración](Servidor-configuracion.md).

![Instalación en cuatro pasos](img/instalacion.svg)

## Paso 1: bienvenida

Muestra la edición, la versión, la dirección IP y la memoria del equipo. Pulsa
**Empezar**.

![Bienvenida](img/asistente-1-bienvenida.png)

## Paso 2: contraseña

Elige una contraseña para la página de configuración (mínimo 6 caracteres) y
repítela. La de fábrica, `live`, la conoce cualquiera; por eso el asistente no
deja seguir sin cambiarla. Si ya la habías cambiado, este paso solo te lo
confirma.

![Contraseña](img/asistente-2-contrasena.png)

> **Consejo:** usa una frase fácil de recordar y difícil de adivinar, por ejemplo
> tres palabras sin relación y un número. Guárdala en tu gestor de contraseñas.

## Paso 3: qué quieres hacer

Marca todo lo que te interese. Cada opción instala y conecta varias apps:

| Opción | Apps que instala | Para qué |
|---|---|---|
| Series y películas | Jellyfin, Jellyseerr, Sonarr, Radarr, Prowlarr, qBittorrent, Bazarr, FlareSolverr | ver y pedir series y películas, con subtítulos |
| Música | Jellyfin, Lidarr, Prowlarr, qBittorrent | tu discoteca en Jellyfin |
| Televisión | Jellyfin, Dispatcharr | canales IPTV con guía |
| Fotos del móvil | Immich | copia automática de fotos y vídeos |
| Tu nube | Nextcloud | archivos, calendario y contactos |
| Carpetas compartidas | File Browser, Syncthing | archivos desde el navegador y sincronización |
| Copias de seguridad | Duplicati, Scrutiny | copias cifradas y salud de los discos |
| Domótica | Home Assistant | luces, enchufes y sensores |
| IA local | Ollama + Open WebUI | un chat de IA privado |

Las opciones que ya estaban activas salen marcadas. Si el equipo tiene poca
memoria para la IA local, el asistente te avisa. En la edición **NAS** solo
aparecen *Fotos del móvil*, *Tu nube*, *Carpetas compartidas* y *Copias de
seguridad*.

![Qué quieres hacer](img/asistente-3-que-quieres.png)

## Paso 4: casi listo

Revisa la **zona horaria** y la **carpeta de datos** (por defecto `/DATA`, donde
se guardan películas, fotos, copias y la configuración de las apps). Normalmente
no hay que tocar nada. Además, en la edición Server:

- **Mi Jellyfin está en otro equipo**: si ya tienes Jellyfin en otra máquina,
  márcalo y escribe su dirección. Este servidor solo buscará y descargará para
  él. Ver [Jellyfin en otro equipo](Jellyfin-en-otro-equipo.md).
- **Modo ligero**: menos procesos y memoria limitada por app. Viene marcado en
  equipos de 4 GB o menos.

Debajo verás la lista de apps que se van a instalar. Pulsa **Instalar**.

![Casi listo](img/asistente-4-casi-listo.png)

## Paso 5: instalación

El servidor descarga y arranca las apps. La primera vez tarda unos minutos,
según tu conexión (Immich, Nextcloud o la IA local descargan varios cientos de
MB). Puedes ver el progreso en directo.

## Paso 6: todo listo

Aparecen los accesos a cada app con su puerto. Guarda la página en favoritos y
pulsa **Ir al panel**.

![Todo listo](img/asistente-5-listo.png)

## Preguntas frecuentes

**¿Puedo saltarme el asistente?** Sí: *Configurar a mano* lo cierra y te lleva
al panel. No vuelve a aparecer.

**¿Y si me equivoco?** En la pestaña *Apps* puedes activar o desactivar
cualquier app y pulsar *Guardar y desplegar*. Desactivar una app no borra sus
datos.

**La instalación ha terminado con errores.** Lo más habitual es que no haya
internet o que una descarga se haya cortado. Las apps que arrancaron ya
funcionan; vuelve a pulsar *Guardar y desplegar* en el panel. Ver
[Problemas frecuentes](Problemas-frecuentes.md).
