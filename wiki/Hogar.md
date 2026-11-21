# Hogar: nube, domótica e IA local

La pila **Hogar** está en todos los servidores y viene apagada. Actívala desde
el [asistente](Asistente.md) o desde *Apps → Hogar* en la
[página de configuración](Servidor-configuracion.md).

| App | Dirección | Para qué | Memoria recomendada |
|---|---|---|---|
| Nextcloud | `http://<ip>:8090` | tu nube: archivos, calendario, contactos, fotos | 4 GB |
| Home Assistant | `http://<ip>:8123` | domótica sin depender de la nube | 2 GB |
| IA local | `http://<ip>:3000` | chat de IA privado (Ollama + Open WebUI) | 16 GB |

## Nextcloud: tu nube

Nextcloud es una alternativa a Google Drive, iCloud o Dropbox que vive en tu
servidor. Incluye base de datos (MariaDB) y caché (Valkey), ya conectadas.

### Primera vez

1. Abre `http://<ip>:8090`.
2. Elige un **usuario administrador** y una contraseña. La base de datos ya está
   rellenada: no cambies nada más.
3. Pulsa *Instalar*. Tarda un par de minutos.

### En el móvil y el ordenador

| Dispositivo | App | Qué hace |
|---|---|---|
| Android / iPhone | Nextcloud (tiendas oficiales) | ver archivos y subir fotos automáticamente |
| Windows / macOS / Linux | Nextcloud Desktop | sincroniza una carpeta del ordenador |
| Calendario y contactos | DAVx5 (Android) o la cuenta CalDAV/CardDAV de iOS | sincroniza con tu servidor |

En todas, la dirección del servidor es `http://<ip>:8090`.

> **Ejemplo:** crea en Nextcloud una carpeta *Familia*, compártela con los
> usuarios de tu casa y activa en el móvil la subida automática de la cámara.
> Las fotos quedan en tu servidor y no en una nube ajena.

Los datos de Nextcloud se guardan en `/DATA/AppData/nextcloud`.

> **Nota:** si entras con un nombre distinto a la IP (por ejemplo un dominio
> propio), Nextcloud lo rechaza como "dominio no de confianza". Añádelo en
> `config/config.php` (`trusted_domains`) o escríbenos.

## Home Assistant: domótica

Home Assistant controla luces, enchufes, termostatos, persianas, sensores y
cámaras de casi cualquier marca, y permite automatizarlos sin depender de
servidores externos.

### Primera vez

1. Abre `http://<ip>:8123` y crea tu cuenta.
2. Indica la ubicación de tu casa (para el amanecer, el tiempo…).
3. Home Assistant **descubre solo** muchos dispositivos de tu red (Chromecast,
   Philips Hue, televisores, impresoras…). Acepta los que quieras.

### Ejemplos de automatizaciones

| Cuando… | Entonces… |
|---|---|
| se pone el sol | enciende la luz del salón al 40 % |
| no hay nadie en casa (móviles fuera) | apaga todos los enchufes inteligentes |
| el sensor de la lavadora deja de consumir | te avisa en el móvil |
| son las 7:30 en día laborable | sube las persianas y enciende la cafetera |

Se crean en *Ajustes → Automatizaciones y escenas → Crear automatización*, con
un editor visual. La app **Home Assistant** (Android e iOS) te avisa y te deja
controlar la casa desde el móvil.

> **Nota técnica:** Home Assistant usa la red del propio servidor para encontrar
> dispositivos, así que siempre escucha en el puerto **8123** (no se puede
> cambiar desde la página). Para Zigbee o Z-Wave necesitas un adaptador USB;
> conéctalo al servidor y añádelo en *Ajustes → Dispositivos*.

Configuración en `/DATA/AppData/homeassistant`.

## IA local

Un chat de inteligencia artificial que funciona **dentro de tu servidor**: lo que
escribes no sale de casa. **Ollama** ejecuta los modelos y **Open WebUI** es la
página de chat, parecida a las de los servicios comerciales.

### Primera vez

1. Abre `http://<ip>:3000` y crea la cuenta de administrador (la primera que se
   registra lo es).
2. Descarga un modelo: icono de usuario → *Ajustes → Modelos* (o
   *Panel de administración → Ajustes → Modelos*) y escribe su nombre. La lista
   completa está en [ollama.com/library](https://ollama.com/library).
3. Elige el modelo arriba a la izquierda y empieza a escribir.

### Qué modelo elegir

| Memoria del servidor | Tamaño de modelo orientativo | Ejemplos |
|---|---|---|
| 8 GB | modelos de 1 a 3 mil millones de parámetros | `llama3.2:3b`, `qwen2.5:3b` |
| 16 GB | hasta unos 8 mil millones | `llama3.1:8b`, `mistral:7b` |
| 32 GB o más | 14 mil millones o más | `qwen2.5:14b` |

Funciona solo con el procesador; es más lento que un servicio en la nube, pero
privado y sin cuotas. Los modelos se guardan en `/DATA/AppData/ollama`.

> **Ejemplos de uso:** resumir un documento largo, corregir un texto, traducir,
> explicar un error de un programa o ayudarte a escribir una automatización de
> Home Assistant.

## Apagar o quitar una app

Desactiva su interruptor y pulsa *Guardar y desplegar*. La app se para, pero sus
datos se conservan en `/DATA/AppData/<app>` por si la vuelves a activar.
