document.getElementById("content-media-movies").innerHTML = `
<h1 class="page-title">Organización de películas</h1>
<p>Cada película debe estar en su propia carpeta. El año entre paréntesis es imprescindible para que TMDB identifique correctamente el contenido y no asigne metadatos de otra película con el mismo nombre.</p>
<div class="file-tree"><span class="ft-d">Películas/</span>
├── <span class="ft-d">Runaway (2010)/</span>              <span class="ft-c"># cortometraje de Ye, 35 min</span>
│   ├── <span class="ft-c">Runaway (2010).mkv</span>
│   ├── <span class="ft-c">poster.jpg</span>
│   └── <span class="ft-c">fanart.jpg</span>
├── <span class="ft-d">Donda (2021)/</span>
│   └── <span class="ft-c">Donda (2021).mkv</span>
├── <span class="ft-d">Yeezus The Concert Film (2013)/</span>
│   ├── <span class="ft-c">Yeezus The Concert Film (2013).mkv</span>
│   └── <span class="ft-c">Yeezus The Concert Film (2013).es.srt</span>
└── <span class="ft-d">College Dropout Behind the Scenes (2004)/</span>
    └── <span class="ft-c">College Dropout Behind the Scenes (2004).mkv</span></div>

<h2>Imágenes locales reconocidas</h2>
<p>Las imágenes locales tienen prioridad sobre las descargadas de TMDB. Si el scraper asigna una portada incorrecta, basta con dejar un <code>poster.jpg</code> en la carpeta del título.</p>
<table class="wikitable">
<thead><tr><th>Archivo</th><th>Uso</th></tr></thead>
<tbody>
<tr><td><code>poster.jpg</code></td><td>Cartel principal (ratio 2:3)</td></tr>
<tr><td><code>fanart.jpg</code></td><td>Imagen de fondo (backdrop)</td></tr>
<tr><td><code>thumb.jpg</code></td><td>Miniatura horizontal</td></tr>
<tr><td><code>logo.png</code></td><td>Logo del título (fondo transparente)</td></tr>
<tr><td><code>movie.nfo</code></td><td>Metadatos en formato NFO (Kodi-compatible)</td></tr>
</tbody></table>

<div class="page-nav"><span><a data-page="media-habits">← Hábitos</a></span><span><a data-page="media-series">Series →</a></span></div>
<div class="page-categories">Categorías: <a data-page="media-habits">Hábitos</a> | <a data-page="media-series">Series</a></div>
`;
