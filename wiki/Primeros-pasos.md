# Primeros pasos

Esta página es para quien acaba de recibir un equipo de HomeLab Temple con
HomeTempleOS ya instalado. Si vas a instalar el sistema tú, empieza por
[Instalación](Instalacion.md).

## 1. Qué hay en la caja

| Equipo | Contenido habitual |
|---|---|
| Servidor (Server o NAS) | el equipo, el cable de alimentación y un cable de red |

Todos los equipos llegan revisados, con los discos borrados de forma segura y
el sistema instalado y probado. Para saber qué edición y versión tienes, mira
[Versiones](Versiones.md#que-version-tengo).

## 2. Dónde colocarlo

- En un sitio ventilado, sin tapar las rejillas, y lejos de fuentes de calor.
- Un servidor puede ir junto al router: conéctalo **por cable de red** siempre
  que puedas. Es más rápido y más estable que el wifi para ver películas en 4K.
- Si guardas datos importantes, un **SAI** (sistema de alimentación
  ininterrumpida) evita que un corte de luz dañe los discos.

## 3. Encenderlo por primera vez

### Servidor

1. Conecta el cable de red al router y el de alimentación.
2. Pulsa el botón de encendido. A los dos o tres minutos el servidor ya está en
   la red. No necesita pantalla ni teclado.
3. Desde un ordenador, móvil o tablet de la misma red, abre el navegador y
   escribe la dirección del servidor seguida de `:8731`, por ejemplo
   `http://192.168.1.50:8731`.
4. Entra con la contraseña de fábrica `live`. Se abre el
   [asistente de configuración](Asistente.md), que te guía en cuatro pantallas.

> **¿Cuál es la dirección (IP)?** Mírala en la lista de dispositivos de tu
> router (aparece como **hometempleos**) o conecta una pantalla: se muestra al
> iniciar sesión en la consola. En la mayoría de redes también funciona
> `http://hometempleos.local:8731`.


## 4. Lo primero que conviene hacer

| Tarea | Dónde | Por qué |
|---|---|---|
| Cambiar la contraseña de la página del servidor | el asistente lo pide | la de fábrica la conoce todo el mundo |
| Cambiar la contraseña del usuario del sistema | terminal: `passwd` | protege el acceso por SSH y la consola |
| Elegir qué quieres hacer | asistente, paso 3 | instala y conecta las apps por ti |
| Guardar `http://<ip>:8731` en favoritos | navegador | es el panel de control de todo |
| Programar una copia de seguridad | [Seguridad y mantenimiento](Seguridad-y-mantenimiento.md) | un disco puede fallar |

## 5. Un ejemplo completo: tu propio "Netflix" en 15 minutos

1. En el asistente, marca **Series y películas** y pulsa *Instalar*.
2. Al terminar, abre **Jellyfin** (`:8096`), crea tu usuario y añade la
   biblioteca *Películas* apuntando a `/data/Media/Movies`.
3. Copia una película a la carpeta compartida *Media/Movies* desde tu ordenador
   (ver [Fotos, archivos y copias](Servidor-nas.md#carpetas-compartidas-samba))
   o pídela desde **Jellyseerr** (`:5055`).
4. En la tele, instala la app **Jellyfin** (Android TV, Fire TV, LG, Samsung,
   Apple TV…), escribe la dirección del servidor y entra con tu usuario.

Más detalles en [Series, películas y música](Servidor-media.md).

## 6. Si algo no va

- Consulta [Problemas frecuentes](Problemas-frecuentes.md).
- La página del servidor muestra el estado de cada app (*en marcha*, *parado*…).
- Escríbenos: [Garantía y soporte](Garantia-y-soporte.md).
