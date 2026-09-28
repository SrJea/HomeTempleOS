document.getElementById("content-scrapers-audio").innerHTML = `
<h1 class="page-title">Scrapers de audio</h1>
<p>Para bibliotecas de música, Jellyfin usa MusicBrainz como fuente principal de metadatos, complementada con imágenes de portada desde Cover Art Archive y Last.fm.</p>

<h2>MusicBrainz</h2>
<p>Base de datos de música de código abierto mantenida por la comunidad. Proporciona metadatos detallados: artistas, álbumes, géneros, fechas y créditos de producción.</p>
<div class="notice note"><b>Ejemplo:</b> Con MusicBrainz, <i>My Beautiful Dark Twisted Fantasy</i> se identifica con su fecha exacta de lanzamiento, los créditos de cada pista y la portada oficial de manera automática.</div>
<p>Cobertura: <span class="tag purple">Música</span>&nbsp; Coste: <span class="tag green">Gratis</span></p>

<h2>Cover Art Archive</h2>
<p>Proyecto vinculado a MusicBrainz que almacena portadas en alta resolución. Jellyfin lo consulta automáticamente para obtener imágenes de calidad.</p>
<p>Coste: <span class="tag green">Gratis</span></p>

<h2>Last.fm</h2>
<p>Complementa a MusicBrainz con imágenes de artista y biografías. También puede usarse para scrobbling automático a través del plugin Last.fm de Jellyfin.</p>
<p>Coste: <span class="tag green">Gratis con cuenta</span></p>

<h2>Limitaciones con unreleased</h2>
<p>Los proyectos inéditos de Ye como <i>So Help Me God</i>, <i>Lost Yeezus</i> (Yeezus II era) o <i>Yhandi</i> no tienen entradas en MusicBrainz porque nunca fueron publicados oficialmente. Para estos casos:</p>
<ul style="font-family:var(--font-ui);font-size:0.88rem;padding-left:1.5rem;margin:0.5rem 0">
  <li>Edita las etiquetas ID3 manualmente con un editor como <a href="https://www.mp3tag.de" target="_blank">Mp3tag</a> o <a data-page="scrapers-tools">Beets</a> antes de importar a Jellyfin.</li>
  <li>Añade un archivo <code>album.nfo</code> en la carpeta del álbum con los metadatos básicos.</li>
  <li>Las imágenes <code>cover.jpg</code> locales en la carpeta del álbum siempre tienen prioridad.</li>
</ul>

<div class="page-nav"><span><a data-page="scrapers-video">← Scrapers de vídeo</a></span><span><a data-page="scrapers-tools">Herramientas externas →</a></span></div>
<div class="page-categories">Categorías: <a data-page="scrapers">Scrapers</a> | <a data-page="scrapers-video">Vídeo</a> | <a data-page="scrapers-tools">Herramientas</a></div>
`;
