# Flujos de preservación

Recetas probadas para los casos habituales. La idea general, la de los archivos y
bibliotecas (niveles NDSA): **copia exacta → comprobar → identificar → describir
→ guardar varias copias → verificar con el tiempo**.

## CD de audio

Copia exacta verificada contra AccurateRip:

```bash
whipper drive analyze        # una vez por lectora: detecta el offset y la caché
whipper cd rip               # FLAC + log + cue, verificado con AccurateRip
```

Alternativa: `cyanrip`. En gráfico: Asunder o Sound Juicer (sin verificación AccurateRip).
Después, etiqueta con **Picard** (MusicBrainz) y comprueba con **Spek** que no es
un "lossless" hecho desde MP3.

## DVD y Blu-ray

- DVD de vídeo sin cifrar: `dvdbackup -M -i /dev/sr0 -o ~/DVD` (copia completa) o
  imagen: `ddrescue -b 2048 /dev/sr0 disco.iso disco.map`.
- DVD/BD cifrados: activa *DVD/BD decryption* con `sudo hometempleos-setup` y usa
  **MakeMKV** (títulos a MKV sin recomprimir). Lee el [aviso legal](Legal.md).
- Para una versión ligera: HandBrake sobre el MKV. Guarda siempre el original.
- Identifica la edición con [dvdcompare](https://www.dvdcompare.net) y comprueba la
  imagen contra [Redump](http://redump.org) si es un disco de datos o juego.

## Disco con errores

```bash
ddrescue -n -b 2048 /dev/sr0 disco.iso disco.map    # pasada rápida
ddrescue -d -r3 -b 2048 /dev/sr0 disco.iso disco.map # reintentos en lo dañado
ddrescueview disco.map                               # ver qué falta
```

El `.map` permite retomar y combinar lecturas de varias lectoras. Para CD/DVD
creados con `dvdisaster`, recupera con sus datos de corrección.

## Discos duros y memorias (imagen forense)

1. Conecta el disco **en solo lectura** si puedes (bloqueador de escritura).
2. **Guymager**: clic derecho sobre el disco → *Acquire image* → formato E01, con
   hashes MD5/SHA-256. O en terminal: `dcfldd if=/dev/sdX of=disco.img hash=sha256`.
3. Mira qué hay dentro sin montar: `disktype disco.img`, `mmls disco.img`, `fls`.
4. Informe de contenido: `brunnhilde.py -d disco.img informe disco` (formatos con
   siegfried, virus con ClamAV, datos personales con bulk_extractor).
5. Montar un E01 para explorarlo: `xmount --in ewf disco.E01 /mnt/img`.

## Disquetes

Con un **Greaseweazle** (o FluxEngine) se lee el flujo magnético, que sirve para
cualquier formato (PC, Amiga, Mac, Atari…):

```bash
gw info                                   # comprobar el Greaseweazle
gw read disco.scp                         # flujo crudo, guárdalo siempre
gw convert --format=ibm.1440 disco.scp disco.img   # imagen utilizable (PC 1,44 MB)
```

Guía: [Archive Team — Rescuing Floppy Disks](https://wiki.archiveteam.org/index.php/Rescuing_Floppy_Disks).

## Software antiguo

- Instaladores: `innoextract setup.exe`, `unshield x data1.cab`,
  `cabextract archivo.cab`, `msiextract instalador.msi`.
- Archivos de Mac/Amiga/DOS: `lsar archivo` (ver), `unar archivo` (extraer).
- Imágenes de CD raras: `ccd2iso`, `mdf2iso`, `nrg2iso`, `bchunk imagen.bin imagen.cue salida`.
- Ejecutar: DOSBox, ScummVM, MAME, Hatari, FS-UAE, 86Box o una VM en virt-manager.
- Identifica formatos desconocidos con `sf archivo` (siegfried, registro PRONOM).

## Móviles

- iPhone: `idevicebackup2 backup --full <carpeta>` o *iPhone / iPad (iDevice)*.
- Android: *Android (adb) → Extraer los APK* y *Copiar /sdcard*.
- Revisión de seguridad consentida: MVT.

Ver [Escritorio device](Escritorio-device.md).

## Sitios web

```bash
wget --mirror --page-requisites --convert-links --adjust-extension \
     --warc-file=sitio --warc-cdx https://ejemplo.org/
warcio check sitio.warc.gz
```

Abre el `.warc.gz` en [ReplayWeb.page](https://replayweb.page) (funciona en el
navegador, sin subir nada). Para vídeo: `yt-dlp --write-info-json --write-subs URL`.

## Cintas VHS y DV

- **DV/MiniDV** por FireWire: `dvgrab -format raw -rewind cinta-` y analiza con
  `dvrescue`.
- **VHS/Hi8/Betamax** con capturadora: OBS (o vrecord si tienes Blackmagic),
  guardando en FFV1 dentro de MKV (sin pérdida): receta en
  [ffmprovisr](https://amiaopensource.github.io/ffmprovisr/).
- Revisa la captura con **QCTools** y valida con `mediaconch`.

## Integridad y copias

1. **Empaqueta** con BagIt: `bagit.py --sha256 carpeta/` (manifiesto con hashes).
2. **Comprueba** más adelante: `bagit.py --validate carpeta/`, o `hashdeep -r`.
3. **3-2-1**: tres copias, dos soportes, una fuera de casa (borg, restic, rclone,
   Duplicati en el NAS).
4. **Revisa** cada cierto tiempo que las copias abren y los hashes cuadran.

Referencias: [NDSA Levels](https://ndsa.org/publications/levels-of-digital-preservation/),
[COPTR](https://coptr.digipres.org), [BitCurator](https://bitcurator.github.io/documentation/).
