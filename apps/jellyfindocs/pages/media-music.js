document.getElementById("content-media-music").innerHTML = `
<h1 class="page-title">Organización de música</h1>
<p>Las etiquetas ID3 del archivo tienen prioridad sobre el nombre del archivo. Aun así, una estructura de carpetas correcta facilita la detección cuando las etiquetas son incorrectas. Véase también <a data-page="scrapers-audio">Scrapers de audio</a> para corregir etiquetas con Beets antes de importar.</p>

<div class="file-tree"><span class="ft-d">Música/</span>
├── <span class="ft-d">Kanye West/</span>
│   ├── <span class="ft-d">The College Dropout (2004)/</span>
│   │   ├── <span class="ft-c">01 - Intro.flac</span>
│   │   ├── <span class="ft-c">02 - Spaceship.flac</span>
│   │   └── <span class="ft-c">cover.jpg</span>
│   ├── <span class="ft-d">My Beautiful Dark Twisted Fantasy (2010)/</span>
│   │   ├── <span class="ft-c">01 - Dark Fantasy.flac</span>
│   │   ├── <span class="ft-c">05 - Runaway.flac</span>
│   │   └── <span class="ft-c">cover.jpg</span>
│   ├── <span class="ft-d">Yeezus (2013)/</span>
│   │   ├── <span class="ft-c">01 - On Sight.flac</span>
│   │   └── <span class="ft-c">10 - Bound 2.flac</span>
│   └── <span class="ft-d">So Help Me God [Unreleased, 2015]/</span>  <span class="ft-c"># proyecto inédito</span>
│       ├── <span class="ft-c">01 - Wolves [V1].flac</span>
│       ├── <span class="ft-c">02 - All Day [Demo].flac</span>
│       └── <span class="ft-c">cover.jpg</span>
└── <span class="ft-dir">Ty Dolla Sign ft. Ye/</span>
    └── <span class="ft-d">Vultures 1 (2024)/</span>
        ├── <span class="ft-c">01 - Stars.flac</span>
        └── <span class="ft-c">03 - Carnival.flac</span></div>

<div class="notice tip"><b>Unreleased / Leaks:</b> Para proyectos inéditos como <i>So Help Me God</i> o <i>Lost Yeezus</i> que no tienen entrada en MusicBrainz, añade un archivo <code>album.nfo</code> con los metadatos manualmente o usa el editor de metadatos de tinyMediaManager.</div>

<h2>Formatos de audio soportados</h2>
<p>FLAC · MP3 · AAC · OGG · OPUS · WAV · WMA · ALAC</p>
<div class="notice tip"><b>Recomendación:</b> FLAC es el formato preferido para colecciones permanentes. Sin pérdida de calidad, compatible con todos los clientes de Jellyfin y con un tamaño razonable frente a WAV.</div>

<div class="page-nav"><span><a data-page="media-series">← Series</a></span><span><a data-page="scrapers">Scrapers de metadatos →</a></span></div>
<div class="page-categories">Categorías: <a data-page="media-habits">Hábitos</a> | <a data-page="scrapers-audio">Scrapers de audio</a></div>
`;
