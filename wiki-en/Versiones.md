# Versions

## Which version do I have? {#que-version-tengo}

```bash
hometempleos-version
```

```
HomeTempleOS 1.0.0
  edition:  server
  platform: 1.0.0
  build:    1a2b3c4
```

Also in `/etc/os-release` and in the header of the setup page.

## How they are numbered

There are two levels, both with [semantic versioning](https://semver.org/)
(MAJOR.MINOR.PATCH):

- **Platform**: the common base (build system, setup page,
  wiki). A release with all the editions is tagged
  `v<platform>` on GitHub, for example `v1.0.0`.
- **Edition**: each ISO has its own and only goes up if its content changes:

| Edition | Current version |
|---|---|
| Server | 1.0.0 |
| NAS | 1.0.0 |
| Desktop | 1.0.0 |

Which number goes up:

- **MAJOR**: incompatible changes (data paths, apps that disappear).
- **MINOR**: new apps or features.
- **PATCH**: fixes.

The **build** (commit) identifies exactly which code the ISO came from; it is not
part of the version.

## History

| Version | What changed |
|---|---|
| **1.0.0** | first version under the **HomeTempleOS** name; three editions (Server, NAS and the free Desktop) with a selector; new brand, macOS-style desktop, guided installation, setup assistant, Home stack (Nextcloud, Home Assistant, local AI), *Update* button |
| 2.1.0 | per-edition versions, offline wiki, bookmarks, more preservation tools, Jellyfin guide, desktop installation without internet (published as *meimeios*) |
| 2.0.0 | three server editions, setup page, IPTV, Telegram bot, Tracker Studio (published as *meimeios*) |

Up to 2.1.0 the project was called **meimeios**. HomeTempleOS starts its
own numbering at 1.0.0: the paths changed (`/opt/hometempleos`,
`/etc/hometempleos`), as did the commands (`hometempleos-*`) and the variables
(`HOMETEMPLEOS_*`), and the five previous editions (nas, media, companion,
desktop, device) were merged into three. 1.0.0 comes after meimeios's
2.1.0.

Full history in the [CHANGELOG](https://github.com/SrJea/HomeTempleOS/blob/main/CHANGELOG.md);
detailed policy in [docs/VERSIONING.md](https://github.com/SrJea/HomeTempleOS/blob/main/docs/VERSIONING.md).
