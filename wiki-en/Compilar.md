# Building the ISOs

## On your machine

You need Linux with Docker, a Debian with `live-build` as root, or Windows with
WSL (`Debian` distro). `build.sh` picks by itself.

```bash
./build.sh server      # hometempleos-server-<v>-amd64.iso
./build.sh nas         # hometempleos-nas-<v>-amd64.iso
./build.sh desktop     # hometempleos-desktop-<v>-amd64.iso
./build.sh all         # all three
```

The ISOs end up in `out/` with their `.sha256`. It takes 20-70 minutes per edition the
first time (afterwards it reuses the cache).

Useful variables: `HOMETEMPLEOS_SKIP_FMHY=1` (no FMHY mirror), `HOMETEMPLEOS_SKIP_MVT=1`,
`HOMETEMPLEOS_PREBAKE_IMAGES=1` (container images inside the ISO),
`HOMETEMPLEOS_VERSION=x.y.z` (force a version). Full list in
[docs/BUILD.md](https://github.com/SrJea/HomeTempleOS/blob/main/docs/BUILD.md).

## On GitHub (Actions)

*Actions → build-iso → Run workflow*:

| Option | What it does |
|---|---|
| `editions` | JSON list of editions, e.g. `["nas"]` |
| `publish` | `true` publishes the release when done |
| `latest` | mark it as the repository's latest release |
| `publish_tag` | also publish a draft that already exists |

The tag comes from `settings/versions.env`: `v<platform>` with all the
editions, `<edition>-v<version>` with just one. See [Versions](Versiones.md).

## Cutting a new version

1. In `settings/versions.env` raise the platform and the editions that change.
2. Move the CHANGELOG's `Unreleased` notes to the new version.
3. Commit and *Run workflow* with `publish: true`.

## This wiki

It lives in `wiki/` (Markdown, Spanish) and `wiki-en/` (English, the web only). When building,
`wiki/build-wiki.py` converts the Spanish one to HTML
in `/usr/share/hometempleos/wiki` of every ISO. To see it on your machine:

```bash
python3 wiki/build-wiki.py /tmp/wiki && xdg-open /tmp/wiki/index.html
```

## Website (GitHub Pages)

`site/build-site.py` generates the website, in Spanish and English (`/en/`): the home page with the
editions, the app catalogue, the guides, the downloads page with the release tracker, this
wiki at `/wiki/` and `/en/wiki/`, and the Jellyfin Guide at `/jellyfin/`. The `pages` workflow
publishes it to the `gh-pages` branch every time the wiki, the guide, the site or
the versions change, and on every release. To enable it (once): *Settings → Pages → Deploy from a
branch → `gh-pages` / (root)*. It ends up at `https://srjea.github.io/HomeTempleOS/`.

GitHub Pages on a private repository needs GitHub Pro (or making it public);
the published website is public in any case.

To see it on your machine:

```bash
python3 site/build-site.py /tmp/site && python3 -m http.server -d /tmp/site 8000
```
