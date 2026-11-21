# HomeTempleOS — legal notes

Not legal advice. Laws vary by country; you are responsible for your use.

## What ships in the ISO

Only Debian packages (their own free/non-free licenses) and this repo's scripts
(MIT). No DRM-circumvention code is in the image.

## What is deliberately left out of the ISO

| Component | Why | How you get it |
|---|---|---|
| **libdvdcss** | CSS descrambling; distributing it is restricted in some jurisdictions (e.g. US DMCA §1201). Not in Debian main. | `sudo hometempleos-enable-drm` → Debian's `libdvd-pkg` **builds it locally** from VideoLAN source. |
| **MakeMKV** | Proprietary; license does not allow redistribution. | `hometempleos-enable-drm` fetches + builds from makemkv.com. Free beta key required. |
| **AACS / BD+ keys** (Blu-ray) | Same as above, stronger. | Not provided. `libaacs`/`libbdplus` are present but need a key database you supply. |
| **Widevine / streaming DRM tools** | Purpose-built circumvention of access controls on commercial content. | Not provided in any form. |

`hometempleos-enable-drm` shows a consent prompt and records `/etc/hometempleos/optin-drm`
before doing anything.

## Intended use

Preservation and format-shifting of material you **own**, that is **in the public
domain**, or that you are **authorised** to copy (e.g. an institution exercising a
library/archive exception). Ripping rental or borrowed media, and downloading
DRM-protected streams, is outside that intent.

## Bundled FMHY mirror

`/opt/hometempleos/fmhy` is a static build of the **open-source** wiki at
`github.com/fmhy/edit` (a directory of links and commentary — it hosts no
copyrighted media). It is mirrored, not modified. Following links from it is your
responsibility.

## Trademarks

"Debian" is a trademark of SPI. "CasaOS" is a trademark of IceWhale. HomeTempleOS is
an independent project and is not affiliated with or endorsed by them or by FMHY.
