# branding/src/

Put **one** master image here and the whole boot/desktop/dashboard asset set is
generated from it by [`../build-assets.sh`](../build-assets.sh).

| File (first match wins) | What it should be |
|---|---|
| `boot-logo.png` | **preferred.** Square-ish, **transparent background**, subject centred, ≥ 1024×1024. |
| `boot-logo.jpg` / `.jpeg` | fallback if you only have a photo. It will be trimmed and padded; a solid/busy background will show. |

The pipeline auto-orients, trims empty margins, adds a 4% safety border and fits the
image into a 1024×1024 transparent canvas, then derives:

- Plymouth theme logo (512) + dark backdrop (1920×1080)
- GRUB background (1920×1080) and isolinux splash (640×480, quantised)
- XFCE wallpaper (3840×2160) and LightDM greeter background — *desktop edition*
- dashboard logo + favicon for the CasaOS fork — *server edition*
- `/usr/share/meimeios/logo.png`, `/usr/share/pixmaps/meimeios.png`

If this folder is empty the build uses a text placeholder — it will still produce a
bootable ISO, just an unbranded one.

### Using the cat photo as the boot logo

1. Save it here as `boot-logo.jpg` (or cut it out to transparent PNG → `boot-logo.png`).
2. For a clean look, open [`../templates/boot-logo.svg`](../templates/boot-logo.svg),
   drop the photo into the logo slot, mask it to the circle, export `boot-logo.png`.

### Wallpaper (desktop + server)

`wallpaper.png` (or `.jpg`) here is **the** background: the XFCE desktop on the
desktop edition and the CasaOS dashboard on the server editions. Artwork is used
as-is (cropped to 16:9, no darkening). Without it, the first photo in `photos/`
is used. The desktop slideshow over `photos/` is off by default so this one stays.

`casaos-wallpaper.png` optionally overrides it for CasaOS only. Big 16:9 images
fill the screen; small or square ones are placed sharp in the bottom-right corner
over a blurred copy of themselves. The next two photos in `photos/` become the
other choices in CasaOS' wallpaper picker. Hand-made overrides:
`../dist/wallpaper.png`, `../dist/casaos-wallpaper.png`.
