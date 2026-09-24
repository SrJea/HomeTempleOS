# meimeios — brand asset spec

Every `.svg` in this folder is a **sized, guided canvas**. Open it in Inkscape,
Figma, Illustrator or Boxy SVG. Each file has a layer/group called **`GUIDES`**
(dashed amber lines, dimension labels, safe areas) — **delete or hide it before
exporting**.

## Palette

| Role | Hex | Notes |
|---|---|---|
| Ink (background) | `#14151A` | near-black, all dark surfaces |
| Ink soft | `#20222B` | gradient partner for Ink |
| Paper (foreground) | `#F4F1EA` | text / logo on dark |
| Amber (accent) | `#E8A33D` | one accent only; guides use this too |
| OK green | `#5BBF7B` | status only |
| Alert red | `#E5484D` | status only |

Type: **DejaVu Sans** / Inter for UI parity (DejaVu ships in the image). Wordmark
is lowercase: `meimeios`.

## Assets

| # | Template | Canvas (px) | Export to | Format | Notes |
|---|---|---|---|---|---|
| 1 | `boot-logo.svg` | 1024×1024 | `../src/boot-logo.png` | PNG, alpha | **the master.** Everything else is generated from this by `build-assets.sh`. Transparent bg, subject inside the safe circle. |
| 2 | `logo-horizontal.svg` | 1200×300 | `dist/logo-horizontal.png` + keep `.svg` | PNG/SVG, alpha | mark + `meimeios` wordmark. Docs, README, dashboard header. |
| 3 | `icon-favicon.svg` | 512×512 | `dist/icon-512.png`, `dist/favicon.ico` (16/32/48) | PNG/ICO | app icon, browser favicon. Bold, legible at 16px. |
| 4 | `plymouth-splash.svg` | 1920×1080 | reference only | — | shows how the generated Plymouth screen looks; tweak `build-assets.sh` gradient/scale to match. |
| 5 | `grub-background.svg` | 1920×1080 | `dist/grub-background.png` → `profiles/*/config/bootloaders/grub-pc/splash.png` | PNG, ≤256 colors | keep centre-left clear: the boot menu list renders there. |
| 6 | `isolinux-splash.svg` | 640×480 | `dist/isolinux-splash.png` → `.../bootloaders/isolinux/splash.png` | **PNG8, ≤14 significant colors** | BIOS text menu overlays the bottom ~5 lines. Big flat shapes only. |
| 7 | `wallpaper.svg` | 3840×2160 | `dist/wallpaper.png` → `/usr/share/backgrounds/meimeios/wallpaper.png` | PNG/JPG | 16:9. Subtle — icons sit on top. Focal point dead centre. |
| 8 | `greeter-background.svg` | 1920×1080 | `dist/greeter.png` → `/usr/share/backgrounds/meimeios/greeter.png` | PNG/JPG | **lower third must stay quiet** — the LightDM login form is there. |
| 9 | `casaos-dashboard-logo.svg` | 320×80 | `dist/casaos-logo.png` | PNG, alpha | drops into the CasaOS fork header in place of the CasaOS wordmark. |
| 10 | `iso-cover.svg` | 1400×1400 | `dist/iso-cover.png` | PNG | release page art, printable USB-stick label, social card square. |
| 11 | `repo-banner.svg` | 1280×640 | `dist/repo-banner.png` | PNG | GitHub “social preview” image. |

## Workflow

```
edit template  →  hide GUIDES layer  →  export PNG at 1× to branding/dist/
```

Only **#1 (`boot-logo.svg` → `src/boot-logo.png`)** is required. Provide the others
to override what the pipeline auto-generates: `build-assets.sh` uses a file from
`branding/dist/` if present, otherwise it derives one from the master.
