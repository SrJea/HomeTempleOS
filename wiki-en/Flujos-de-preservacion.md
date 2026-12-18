# Preservation workflows

Tried-and-tested recipes for the usual cases. The general idea, the one used for archives and
libraries (NDSA levels): **exact copy → check → identify → describe
→ keep several copies → verify over time**.

## Audio CD {#cd-de-audio}

An exact copy verified against AccurateRip:

```bash
whipper drive analyze        # once per drive: detects the offset and the cache
whipper cd rip               # FLAC + log + cue, verified with AccurateRip
```

Alternative: `cyanrip`. With a graphical tool: Asunder or Sound Juicer (no AccurateRip verification).
Afterwards, tag with **Picard** (MusicBrainz) and check with **Spek** that it isn't
a "lossless" made from an MP3.

## DVD and Blu-ray {#dvd-y-blu-ray}

- Unencrypted video DVD: `dvdbackup -M -i /dev/sr0 -o ~/DVD` (full copy) or
  an image: `ddrescue -b 2048 /dev/sr0 disc.iso disc.map`.
- Encrypted DVD/BD: switch on *DVD/BD decryption* with `sudo hometempleos-setup` and use
  **MakeMKV** (titles to MKV without recompressing). Read the [legal notice](Legal.md).
- For a lightweight version: HandBrake on the MKV. Always keep the original.
- Identify the edition with [dvdcompare](https://www.dvdcompare.net) and check the
  image against [Redump](http://redump.org) if it is a data or game disc.

## Disc with errors {#disco-con-errores}

```bash
ddrescue -n -b 2048 /dev/sr0 disc.iso disc.map    # quick pass
ddrescue -d -r3 -b 2048 /dev/sr0 disc.iso disc.map # retries on the damaged parts
ddrescueview disc.map                              # see what is missing
```

The `.map` lets you resume and combine reads from several drives. For CD/DVD
made with `dvdisaster`, recover using its error-correction data.

## Hard disks and memory cards (forensic image)

1. Connect the disk **read-only** if you can (a write blocker).
2. **Guymager**: right-click the disk → *Acquire image* → E01 format, with
   MD5/SHA-256 hashes. Or in the terminal: `dcfldd if=/dev/sdX of=disk.img hash=sha256`.
3. See what is inside without mounting: `disktype disk.img`, `mmls disk.img`, `fls`.
4. Content report: `brunnhilde.py -d disk.img report disk` (formats with
   siegfried, viruses with ClamAV, personal data with bulk_extractor).
5. Mount an E01 to explore it: `xmount --in ewf disk.E01 /mnt/img`.

## Floppy disks

With a **Greaseweazle** (or FluxEngine) you read the magnetic flux, which works for
any format (PC, Amiga, Mac, Atari…):

```bash
gw info                                   # check the Greaseweazle
gw read disk.scp                          # raw flux, always keep it
gw convert --format=ibm.1440 disk.scp disk.img   # usable image (PC 1.44 MB)
```

Guide: [Archive Team — Rescuing Floppy Disks](https://wiki.archiveteam.org/index.php/Rescuing_Floppy_Disks).

## Old software

- Installers: `innoextract setup.exe`, `unshield x data1.cab`,
  `cabextract file.cab`, `msiextract installer.msi`.
- Mac/Amiga/DOS archives: `lsar file` (list), `unar file` (extract).
- Rare CD images: `ccd2iso`, `mdf2iso`, `nrg2iso`, `bchunk image.bin image.cue output`.
- Run: DOSBox, ScummVM, MAME, Hatari, FS-UAE, 86Box or a VM in virt-manager.
- Identify unknown formats with `sf file` (siegfried, PRONOM registry).

## Phones

- iPhone: `idevicebackup2 backup --full <folder>` or *iPhone / iPad (iDevice)*.
- Android: *Android (adb) → Extract the APKs* and *Copy /sdcard*.
- Consensual security check: MVT.

See [Desktop: phones and software](Escritorio-device.md).

## Websites {#sitios-web}

```bash
wget --mirror --page-requisites --convert-links --adjust-extension \
     --warc-file=site --warc-cdx https://example.org/
warcio check site.warc.gz
```

Open the `.warc.gz` in [ReplayWeb.page](https://replayweb.page) (it runs in the
browser, without uploading anything). For video: `yt-dlp --write-info-json --write-subs URL`.

## VHS and DV tapes {#cintas-vhs-y-dv}

- **DV/MiniDV** over FireWire: `dvgrab -format raw -rewind tape-` and analyse with
  `dvrescue`.
- **VHS/Hi8/Betamax** with a capture card: OBS (or vrecord if you have a Blackmagic),
  saving as FFV1 inside MKV (lossless): recipe at
  [ffmprovisr](https://amiaopensource.github.io/ffmprovisr/).
- Check the capture with **QCTools** and validate with `mediaconch`.

## Integrity and copies {#integridad-y-copias}

1. **Package** with BagIt: `bagit.py --sha256 folder/` (manifest with hashes).
2. **Check** later: `bagit.py --validate folder/`, or `hashdeep -r`.
3. **3-2-1**: three copies, two media, one away from home (borg, restic, rclone,
   Duplicati on the NAS).
4. **Review** every so often that the copies open and the hashes match.

References: [NDSA Levels](https://ndsa.org/publications/levels-of-digital-preservation/),
[COPTR](https://coptr.digipres.org), [BitCurator](https://bitcurator.github.io/documentation/).
