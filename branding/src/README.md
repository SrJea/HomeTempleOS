# branding/src — HomeTempleOS brand masters

| File | What |
|---|---|
| `icon.svg` / `icon-1024.png` | app icon: green rounded square (`#4E6A3B`) with three white rack bars |
| `wordmark.svg` / `wordmark.png` | horizontal logo: bars + **HOMETEMPLE** (Montserrat 600) **OS** (Montserrat 300), dark ink `#1F2A1C` |
| `wordmark-light.svg` / `wordmark-light.png` | the same in white, for green or dark backgrounds |

The PNGs are rendered from the SVGs (text is outlined, no font needed to render
them). [`../build-assets.sh`](../build-assets.sh) turns them into every boot,
desktop and dashboard asset at build time: GRUB/isolinux splash, Plymouth theme,
wallpaper, login screen, CasaOS logo/favicon/background, `/usr/share/hometempleos/*`.

Colours: green `#4E6A3B`, light green `#5E7D49`, dark green `#22311A`, ink `#1F2A1C`.
Typeface: Montserrat (SIL OFL 1.1, `../fonts/`).

To replace a generated asset by hand, drop a PNG in `branding/dist/` with the
name `build-assets.sh` lists under *hand-made overrides*.
