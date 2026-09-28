document.getElementById("content-scrapers").innerHTML = `
<h1 class="page-title">Scrapers de metadatos</h1>
<p>Los scrapers buscan y descargan automáticamente información sobre el contenido: pósters, sinopsis, reparto, fecha de lanzamiento y puntuaciones. Pueden ser proveedores integrados en Jellyfin o herramientas externas que preparan los archivos antes de añadirlos a la biblioteca.</p>
<p>Los scrapers integrados se configuran en <b>Administrador → Bibliotecas → Proveedor de metadatos</b>, con opción de activar varios y establecer un orden de prioridad. Las imágenes y archivos <code>.nfo</code> locales siempre tienen prioridad sobre los scrapers remotos.</p>

<h2>Tipos de scrapers</h2>
<table class="wikitable">
<thead><tr><th>Scraper</th><th>Tipo</th><th>Contenido</th></tr></thead>
<tbody>
<tr><td><a data-page="scrapers-video">TheMovieDB (TMDB)</a></td><td>Integrado</td><td>Películas, series</td></tr>
<tr><td><a data-page="scrapers-video">TheTVDB</a></td><td>Integrado</td><td>Series de TV</td></tr>
<tr><td><a data-page="scrapers-audio">MusicBrainz</a></td><td>Integrado</td><td>Música</td></tr>
<tr><td><a data-page="scrapers-video">AniDB</a></td><td>Plugin</td><td>Anime</td></tr>
<tr><td><a data-page="scrapers-tools">Filebot</a></td><td>Externo</td><td>Películas, series, anime</td></tr>
<tr><td><a data-page="scrapers-tools">tinyMediaManager</a></td><td>Externo</td><td>Películas, series</td></tr>
<tr><td><a data-page="scrapers-tools">Beets</a></td><td>Externo</td><td>Música</td></tr>
<tr><td><a data-page="scrapers-tools">Radarr / Sonarr</a></td><td>Externo</td><td>Películas, series</td></tr>
</tbody></table>

<p>Para el flujo de trabajo completo combinando herramientas véase <a data-page="scrapers-workflow">Flujo de trabajo recomendado</a>.</p>

<div class="page-nav"><span><a data-page="media-music">← Música</a></span><span><a data-page="scrapers-video">Scrapers de vídeo →</a></span></div>
<div class="page-categories">Categorías: <a data-page="scrapers-video">Vídeo</a> | <a data-page="scrapers-audio">Audio</a> | <a data-page="scrapers-tools">Herramientas</a></div>
`;
