document.getElementById("content-media-habits").innerHTML = `
<h1 class="page-title">Hábitos de organización de medios</h1>
<p>La forma en que se estructuran los archivos determina directamente la calidad de los metadatos que Jellyfin puede obtener. Una nomenclatura correcta desde el principio evita horas de correcciones posteriores.</p>

<div class="toc"><div class="toc-title">Contenidos</div><ol>
<li><a>Estructura raíz</a></li>
<li><a>Nomenclatura</a></li>
<li><a>Qué hacer y qué evitar</a></li>
<li><a>Subcarpetas de extras</a></li>
</ol></div>

<h2>Estructura raíz</h2>
<p>Cada tipo de contenido debe tener su propia carpeta raíz y su propia biblioteca en Jellyfin. Mezclando tipos se pierde la asignación automática de scrapers.</p>
<div class="file-tree"><span class="ft-d">/media/</span>
├── <span class="ft-d">peliculas/</span>         <span class="ft-c"># biblioteca tipo "Películas"</span>
├── <span class="ft-d">series/</span>            <span class="ft-c"># biblioteca tipo "Series de TV"</span>
├── <span class="ft-d">musica/</span>            <span class="ft-c"># biblioteca tipo "Música"</span>
├── <span class="ft-d">anime/</span>             <span class="ft-c"># biblioteca separada — usa AniDB como scraper</span>
├── <span class="ft-d">fotos/</span>
└── <span class="ft-d">documentales/</span>      <span class="ft-c"># opcional, subtipo de películas</span></div>
<div class="notice note"><b>Anime:</b> Merece una biblioteca separada con AniDB como fuente de metadatos. TMDB clasifica el anime de forma inconsistente y mezcla temporadas de forma errónea.</div>

<h2>Nomenclatura</h2>
<p>Las reglas de nomenclatura de Jellyfin son las mismas que las de Plex y Emby. Si ya tienes una biblioteca organizada para alguno de ellos, funcionará sin cambios.</p>
<ul style="font-family:var(--font-ui);font-size:0.88rem;padding-left:1.5rem;margin:0.5rem 0">
  <li>Incluir siempre el <b>año entre paréntesis</b> en películas y álbumes para evitar colisiones con remakes o reediciones.</li>
  <li>El nombre del <b>archivo de vídeo</b> debe coincidir con el nombre de la carpeta que lo contiene.</li>
  <li>Evitar los caracteres <code>: / \\ ? * " | &lt; &gt;</code> en nombres de archivo. Causan problemas en Windows, Samba y algunos sistemas de archivos.</li>
  <li>Nunca dejar archivos sueltos en la raíz de la biblioteca — cada película en su propia subcarpeta.</li>
</ul>

<h2>Qué hacer y qué evitar</h2>
<div class="do-dont">
<div class="dd good">
  <div class="dd-title">✓ Correcto</div>
  <div class="dd-item">Donda (2021)/Donda (2021).mkv</div>
  <div class="dd-item">Breaking Bad S01E01 - Pilot.mkv</div>
  <div class="dd-item">Vultures 1 (2024)/01 - Stars.flac</div>
  <div class="dd-item">poster.jpg en la carpeta del título</div>
</div>
<div class="dd bad">
  <div class="dd-title">✗ Evitar</div>
  <div class="dd-item">donda.2021.REPACK.mkv (suelto)</div>
  <div class="dd-item">Breaking.Bad.1x01.mkv (sin carpeta)</div>
  <div class="dd-item">KanyeWest_Vultures.flac (sin estructura)</div>
  <div class="dd-item">Película: Subtítulo (dos puntos)</div>
</div>
</div>

<h2>Subcarpetas de extras reconocidas</h2>
<p>Jellyfin detecta estas subcarpetas dentro de la carpeta de un título y las muestra como contenido especial:</p>
<div class="file-tree"><span class="ft-d">Runaway (2010)/</span>
├── <span class="ft-c">Runaway (2010).mkv</span>
├── <span class="ft-d">behind the scenes/</span>    <span class="ft-c"># making of, BTS</span>
├── <span class="ft-d">featurettes/</span>          <span class="ft-c"># reportajes cortos</span>
├── <span class="ft-d">trailers/</span>
├── <span class="ft-d">interviews/</span>
└── <span class="ft-d">deleted scenes/</span></div>

<div class="page-nav"><span><a data-page="setup-wizard">← Asistente</a></span><span><a data-page="media-movies">Películas →</a></span></div>
<div class="page-categories">Categorías: <a data-page="media-movies">Películas</a> | <a data-page="media-series">Series</a> | <a data-page="media-music">Música</a></div>
`;
