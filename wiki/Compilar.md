# Compilar las ISOs

## En tu equipo

Hace falta Linux con Docker, un Debian con `live-build` como root, o Windows con
WSL (distro `Debian`). `build.sh` elige solo.

```bash
./build.sh nas         # meimeios-server-nas-<v>-amd64.iso
./build.sh media
./build.sh companion
./build.sh server      # las tres de servidor
./build.sh desktop     # meimeios-desktop-xfce-<v>-amd64.iso
./build.sh device      # meimeios-desktop-device-<v>-amd64.iso
./build.sh all         # todas
```

Las ISOs quedan en `out/` con su `.sha256`. Tarda 20-70 minutos por edición la
primera vez (luego reutiliza caché).

Variables útiles: `MEIMEIOS_SKIP_FMHY=1` (sin espejo FMHY), `MEIMEIOS_SKIP_MVT=1`,
`MEIMEIOS_PREBAKE_IMAGES=1` (imágenes de contenedores dentro de la ISO),
`MEIMEIOS_VERSION=x.y.z` (forzar versión). Lista completa en
[docs/BUILD.md](https://github.com/SrJea/meimeios/blob/main/docs/BUILD.md).

## En GitHub (Actions)

*Actions → build-iso → Run workflow*:

| Opción | Qué hace |
|---|---|
| `editions` | lista JSON de ediciones, p. ej. `["device"]` |
| `publish` | `true` publica la release al terminar |
| `latest` | marcarla como la última release del repositorio |
| `publish_tag` | publicar además un borrador que ya exista |

La etiqueta sale de `settings/versions.env`: `v<plataforma>` con todas las
ediciones, `<edición>-v<versión>` con una sola. Ver [Versiones](Versiones.md).

## Sacar una versión nueva

1. Sube en `settings/versions.env` la plataforma y las ediciones que cambian.
2. Pasa las notas de `Unreleased` del CHANGELOG a la versión nueva.
3. Commit y *Run workflow* con `publish: true`.

## Esta wiki

Está en `wiki/` (Markdown). Al compilar, `wiki/build-wiki.py` la convierte a HTML
en `/usr/share/meimeios/wiki` de cada ISO. Para verla en tu equipo:

```bash
python3 wiki/build-wiki.py /tmp/wiki && xdg-open /tmp/wiki/index.html
```

## Web (GitHub Pages)

`site/build-site.py` genera la web: portada con las ediciones y versiones, esta
wiki en `/wiki/` y la Guía de Jellyfin en `/jellyfin/`. El workflow `pages` la
publica en la rama `gh-pages` cada vez que cambian la wiki, la guía, el sitio o
las versiones. Para activarla (una vez): *Settings → Pages → Deploy from a
branch → `gh-pages` / (root)*. Queda en `https://srjea.github.io/meimeios/`.

GitHub Pages en un repositorio privado necesita GitHub Pro (o hacerlo público);
la web publicada es pública en cualquier caso.

Para verla en tu equipo:

```bash
python3 site/build-site.py /tmp/site && python3 -m http.server -d /tmp/site 8000
```
