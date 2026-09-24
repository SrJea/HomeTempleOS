# branding/src/photos/  — Mei Mei photo pool

Drop **Mei Mei** photos here (`.jpg` / `.jpeg` / `.png` / `.webp`). The build turns
them into wallpapers, the LightDM greeter, the GRUB menu background and the
Plymouth boot screen. Text baked onto images is **Comic Neue** (the free Comic
Sans MS look-alike; the real font isn't redistributable).

### How they're used

| Where | Which photo |
|---|---|
| Default desktop / CasaOS wallpaper | `../wallpaper.png` if present, else the first photo |
| Extra desktop wallpapers (`wall-01.jpg` … up to 12), XFCE slideshow (off by default) | **all** photos here, alphabetical |
| Default wallpaper | `wall-01.jpg` (first alphabetically — name your favourite `00-*.jpg`) |
| LightDM login background | first photo whose filename contains `costume`, `disfraz`, `pirate`, `santa`, `hat`, `wizard`, `cowboy`, `bee`, `shark` … otherwise the first photo |
| GRUB / Plymouth / isolinux | first photo |
| The round logo / favicon | `../boot-logo.png` if present, else the first photo (centre-cropped to a circle) |

### Tips

- Costume shots read best on the login screen — name them e.g.
  `mei-mei-pirate-costume.jpg`, `10-mei-mei-santa.jpg`.
- Landscape / roughly 16:9 crops best for wallpaper; portraits get centre-cropped.
- ≥ 1920 px on the long edge.
- Nothing here? The build falls back to a Comic Neue “mei mei” text screen — still
  boots fine.
- Hand-made finals go in `../dist/` (see `../templates/00-SPEC.md`) and override
  the generated versions.
