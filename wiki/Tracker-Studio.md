# Tracker Studio

Catálogo local de música no publicada oficialmente (unreleased, snippets, stems,
sesiones, versiones alternativas), al estilo de los "trackers" de la comunidad.
Proyecto: [SrJea/tracker-studio](https://github.com/SrJea/tracker-studio).

- fichas por era y sección, con audios, notas, enlaces, disponibilidad y calidad;
- buscador (título, alias, notas, letras) y filtros;
- letras con **Whisper** (local o por API de OpenAI/Groq), sincronizadas (LRC);
- exportar/importar **XLSX** (trackers de Google Sheets), copias JSON;
- compartir archivos (red local, catbox, litterbox) y publicar una web en Vercel;
- **biblioteca para Jellyfin** en un clic.

## Dónde está

| Edición | Cómo |
|---|---|
| Desktop | menú *HomeTempleOS → Tag & Library → Tracker Studio*; se abre en el navegador (`http://localhost:4747`) |
| Server | app del servidor (puerto 4747), activada; contraseña en *Ajustes* |
| Server (*Jellyfin en otro equipo*) | apagada; *Conectar → Tracker Studio* enlaza con el de otro equipo |
| NAS | no viene |

En el escritorio, los datos están en `~/.local/share/hometempleos/tracker-studio`.

## Usarlo desde otro equipo

En el escritorio el editor solo acepta el propio equipo. Para usarlo desde un
servidor u otro PC: menú *Tracker Studio: abrir a la red* (pide una contraseña y
lo arranca al iniciar sesión). *Tracker Studio: solo este equipo* lo vuelve a cerrar.
En el servidor (edición Server) ya está abierto con contraseña (usuario: cualquiera).

## Biblioteca para Jellyfin

*Exportar → Biblioteca para Jellyfin* copia cada pista con audio a:

```
<carpeta>/<Artista>/<Era> [<Sección>]/01 - Título.mp3
                                     01 - Título.lrc   letra sincronizada
                                     folder.jpg        portada de la era
```

- copias con etiquetas y la letra incrustada; los originales no se tocan;
- al repetir, solo copia lo que cambió y quita lo que sobra, pero solo archivos
  que creó él (nunca pisa archivos tuyos);
- con URL y API key de Jellyfin, **crea la biblioteca de música** si no existe y
  la actualiza.

| Dónde | Carpeta | Jellyfin |
|---|---|---|
| servidor media | `/DATA/Media/Tracker-Studio` | automático si pusiste la API key en *Ajustes* de la página (Jellyfin del mismo servidor) |
| Jellyfin en otra máquina | la misma, compartida por Samba | pon también *Esa carpeta vista desde Jellyfin* en Tracker Studio → Ajustes → Jellyfin |
| escritorio | `~/Música/Tracker Studio` por defecto | URL, API key y carpeta en Tracker Studio → Ajustes → Jellyfin |

*Probar conexión* comprueba la URL y la API key antes de exportar.
