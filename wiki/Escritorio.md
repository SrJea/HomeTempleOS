# El escritorio

La edición **Desktop** (gratuita) tiene un entorno pensado para que cualquiera
que haya usado un Mac se sienta en casa: **barra
de menús arriba**, **dock abajo** y botones de las ventanas **a la izquierda**.
Por debajo es XFCE, un escritorio ligero que funciona bien en equipos de varios
años.

![Esquema del escritorio](img/escritorio.svg)

## La barra de menús

| Zona | Qué hay |
|---|---|
| izquierda | el menú **HomeTempleOS** (todas las aplicaciones, ajustes, apagar) y el nombre de la ventana activa |
| derecha | iconos de red, sonido, batería y avisos; fecha y hora; menú de sesión (bloquear, suspender, reiniciar, apagar, cerrar sesión) |

Las apps propias de cada edición están agrupadas en el submenú
**HomeTempleOS** del menú principal.

## El dock

El dock aparece abajo y se esconde cuando una ventana lo tapa; acerca el ratón
al borde inferior para mostrarlo.

| Icono | Abre |
|---|---|
| Archivos | el explorador de archivos (Thunar) |
| Navegador | Firefox |
| Terminal | la terminal |
| App principal | la que elijas en la bienvenida (HandBrake, OBS, Tracker Studio, iPhone/iPad, virt-manager…) |
| Wiki | esta wiki, sin internet |
| Ajustes | el gestor de configuración |
| ventanas abiertas | a la derecha de la separación, una por programa |

Para añadir un programa al dock: clic derecho sobre el dock → *Panel →
Añadir elementos nuevos → Lanzador*. Para quitar uno: clic derecho sobre el
icono → *Eliminar*.

## Ventanas

- Los tres botones de la esquina superior izquierda **cierran**, **minimizan** y
  **maximizan**, como en macOS.
- Doble clic en la barra de título: maximizar o restaurar.
- Arrastra una ventana contra el borde de la pantalla para que ocupe la mitad.

## Atajos de teclado útiles

| Atajo | Acción |
|---|---|
| `Alt` + `F2` | ejecutar un programa por su nombre |
| `Ctrl` + `Alt` + `T` | abrir la terminal |
| `Alt` + `Tab` | cambiar de ventana |
| `Ctrl` + `Alt` + `L` | bloquear la pantalla |
| `Impr Pant` | captura de pantalla |

Se pueden cambiar en *Ajustes → Teclado → Atajos de aplicaciones*.

## Apariencia

El tema es **WhiteSur** con iconos en el verde de HomeTempleOS y la letra
**Inter**. Se cambia en *Ajustes → Apariencia* (tema e iconos) y *Ajustes →
Gestor de ventanas* (bordes). El fondo, en clic derecho sobre el escritorio →
*Configuración del escritorio*.

![Fondo de escritorio](img/fondo-de-escritorio.jpg)

## Instalar más programas

- **Install extra apps (Flathub)**, en el menú HomeTempleOS: instala de una vez
  los programas recomendados que Debian no trae.
- Cualquier programa de Debian: terminal, `sudo apt install <programa>`.

## La bienvenida: ¿para qué usas este equipo?

La primera vez que inicias sesión en un sistema instalado aparece una lista con
los usos posibles (digitalizar discos, capturar vídeo, música, vídeos y webs,
móviles, máquinas virtuales, software antiguo). Marca los tuyos y HomeTempleOS:

- pone en el dock la app principal del primer uso que elijas;
- te ofrece instalar los programas extra de esos usos (desde Flathub).

Todas las herramientas siguen en el menú, elijas lo que elijas. Puedes repetirla
cuando quieras: menú *HomeTempleOS → Bienvenida*.

## Probar antes de instalar

Si arrancas desde el USB, aparece una ventana de bienvenida con dos opciones:
**Seguir probando** o **Instalar HomeTempleOS**. El icono *Instalar HomeTempleOS*
queda en el escritorio para cuando te decidas. Ver [Instalación](Instalacion.md).
