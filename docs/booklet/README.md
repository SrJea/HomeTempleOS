# Booklet: HomeTempleOS · Guía de uso

The user guide that ships with every HomeLab Temple machine: 24 A5 pages
(a multiple of 4, so it prints as a folded, stapled booklet), in Spanish.

| File | What |
|---|---|
| `booklet.html` | the source: one `<section class="page">` per page; fonts from `branding/fonts`, images from `wiki/img` and `img/` |
| `build.mjs` | renders it to PDF with Playwright/Chromium: `node docs/booklet/build.mjs [chromium]` |
| `HomeTempleOS-guia.pdf` | the result, also published on the website (`/booklet/`) |
| `img/` | booklet-only images (QR codes to the wiki and the repository, cropped login) |

Each page has a fixed size: after editing, rebuild and check that nothing runs
into the footer.
