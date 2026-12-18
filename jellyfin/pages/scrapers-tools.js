document.getElementById("content-scrapers-tools").innerHTML = `
<h1 class="page-title">Herramientas externas de scraping</h1>
<p>Se usan <i>antes</i> de añadir el contenido a Jellyfin. Organizan y renombran archivos, generan archivos <code>.nfo</code> y descargan imágenes locales que Jellyfin detecta automáticamente con prioridad sobre los scrapers remotos.</p>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">Filebot — renombrado en lote</div><div class="acc-hsub">Películas · Series · Anime · 19 USD pago único</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>Consulta TMDB, TheTVDB y AniDB para renombrar y organizar archivos en la estructura correcta. Muy fiable para procesar descargas en lote con expresiones personalizadas.</p>
<pre><span class="cm"># Renombrar carpeta de películas consultando TMDB</span>
filebot -rename /media/sin_organizar \\
  --db TheMovieDB \\
  --format "<span class="str">{n} ({y})/{n} ({y})</span>" \\
  --lang es</pre>
<p>Filebot renombraría <code>kanye.concert.2022.mkv</code> a <code>Ye Live at Chicago (2022)/Ye Live at Chicago (2022).mkv</code>.</p>
</div></div>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">tinyMediaManager — GUI de metadatos</div><div class="acc-hsub">Películas · Series · Versión básica gratis</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>Aplicación de escritorio con interfaz gráfica para gestionar metadatos. Genera archivos NFO compatibles con Jellyfin, Kodi y Emby. Permite editar cualquier campo manualmente y descargar imágenes de múltiples fuentes.</p>
</div></div>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">Beets — gestión de música</div><div class="acc-hsub">Música · Código abierto</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>Herramienta de línea de comandos que consulta MusicBrainz para corregir etiquetas ID3, renombrar archivos y descargar portadas. Especialmente útil para colecciones grandes con etiquetas inconsistentes.</p>
<pre><span class="cm"># Importar y etiquetar una carpeta</span>
beet import /descargas/musica/ye/</pre>
<div style="margin-top:8px" class="notice warn"><b>Unreleased:</b> Para tracks de <i>Lost Yeezus</i>, <i>So Help Me God</i> o demos del <i>Yeezus II</i> era que no están en MusicBrainz, usa Beets en modo <code>--nowrite</code> para organizar la estructura sin modificar etiquetas, y edita manualmente después.</div>
</div></div>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">Radarr / Sonarr — automatización completa</div><div class="acc-hsub">Películas (Radarr) · Series (Sonarr) · Código abierto</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>Gestores automatizados de películas y series. Monitorizan lanzamientos, gestionan descargas y organizan los archivos con la nomenclatura correcta antes de que lleguen a Jellyfin. Incluyen integración directa vía webhook para que Jellyfin escanee automáticamente tras cada descarga.</p>
<div class="notice tip" style="margin-top:8px"><b>Stack habitual:</b> Radarr + Sonarr + Jellyfin es la combinación más usada en homelabs. Radarr descarga, renombra y mueve; Jellyfin detecta el cambio vía webhook.</div>
</div></div>

<div class="page-nav"><span><a data-page="scrapers-audio">← Scrapers de audio</a></span><span><a data-page="scrapers-workflow">Flujo de trabajo →</a></span></div>
<div class="page-categories">Categorías: <a data-page="scrapers">Scrapers</a> | <a data-page="scrapers-workflow">Flujo de trabajo</a></div>
`;
