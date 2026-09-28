# Versioning

meimeios uses [Semantic Versioning](https://semver.org/) at two levels. The single
source of truth is [`settings/versions.env`](../settings/versions.env).

## Platform version

The shared base every edition is built from: build system, setup page, branding,
docs and wiki. A release containing **every** edition is tagged `v<platform>` on
GitHub (for example `v2.1.0`). The codename (`birthday-girl`) belongs to the
platform's major line.

## Edition versions

Each ISO has its own version, because the editions change at different speeds:

| Edition | Variable | ISO name |
|---|---|---|
| nas | `MEIMEIOS_VERSION_NAS` | `meimeios-server-nas-<v>-amd64.iso` |
| media | `MEIMEIOS_VERSION_MEDIA` | `meimeios-server-media-<v>-amd64.iso` |
| companion | `MEIMEIOS_VERSION_COMPANION` | `meimeios-server-companion-<v>-amd64.iso` |
| desktop (archivist) | `MEIMEIOS_VERSION_DESKTOP` | `meimeios-desktop-xfce-<v>-amd64.iso` |
| device | `MEIMEIOS_VERSION_DEVICE` | `meimeios-desktop-device-<v>-amd64.iso` |

The installed system reports it in `/etc/os-release` (`VERSION_ID`,
`IMAGE_VERSION`, `BUILD_ID`), `/etc/meimeios/build.env` and `meimeios-version`.

### When to bump

Bump only the editions whose ISO content changed; others keep their number.

| Change | Bump | Examples |
|---|---|---|
| Incompatible: data layout, removed app, config that needs migrating | **MAJOR** | moving `/DATA` paths, dropping an edition's main app |
| New app, feature or tool, new setup-page option | **MINOR** | Tracker Studio in media, new bookmarks/tools |
| Fix without new behaviour | **PATCH** | a launcher bug, a wrong package name |

A change to the platform (build system, shared setup page, wiki) bumps the
platform version, plus each edition whose image actually changes because of it.

## Builds and tags

- Every image carries a **build id** (`MEIMEIOS_BUILD`): the short commit, with
  `-dirty` if the tree had uncommitted changes. It is not part of the version.
- `build-iso` workflow tags:
  - all editions → `v<platform>`
  - one edition → `<edition>-v<version>` (e.g. `device-v1.0.0`)
  - a subset → `v<platform>-partial.<build>`
  - if that tag is already a **published** release, the run gets
    `-build.<build>` appended instead of overwriting it.
- One-off local override: `MEIMEIOS_VERSION=2.1.1-rc1 ./build.sh nas`.

## Release checklist

1. Edit `settings/versions.env` (platform + the editions that changed).
2. Move the `Unreleased` notes in `CHANGELOG.md` under the new version heading.
3. Commit, then run *Actions → build-iso* (optionally `publish: true`).

## History

Builds published before this scheme are named after their commit:
`meimeios-2.0.0-build-770625b` is **2.0.0** of nas/media/companion/desktop, and
`meimeios-2.0.0-build-d8983f6` was a **preview of device** (pre-1.0.0).
