document.getElementById("content-scrapers-video").innerHTML = `
<h1 class="page-title">Scrapers de vídeo</h1>
<p>Se configuran en <b>Administrador → Bibliotecas → Proveedor de metadatos</b>. Se pueden activar varios y establecer un orden de prioridad.</p>

<h2>TheMovieDB (TMDB)</h2>
<p>Base de datos colaborativa con soporte en más de 40 idiomas. Es la fuente principal y más completa para películas y series. Proporciona pósters, backdrops, sinopsis, reparto, tráilers y clasificación por edades.</p>
<div class="notice note"><b>Ejemplo:</b> Al añadir <i>Runaway (2010)</i>, TMDB lo identifica por nombre y año y descarga el póster del cortometraje de Ye, la descripción y los créditos automáticamente.</div>
<p>Cobertura: <span class="tag blue">Películas</span><span class="tag blue">Series</span>&nbsp; Coste: <span class="tag green">Gratis</span></p>

<h2>TheTVDB</h2>
<p>Especializado en series de televisión. Tiene mejor cobertura que TMDB para series antiguas o de nicho. Incluye información detallada de cada episodio: título, sinopsis y fecha de emisión.</p>
<p>Requiere una API key gratuita registrándose en <a href="https://thetvdb.com" target="_blank">thetvdb.com</a>.</p>
<p>Cobertura: <span class="tag blue">Series</span>&nbsp; Coste: <span class="tag green">Gratis con API key</span></p>

<h2>AniDB / AniList</h2>
<p>Fuentes especializadas en anime. Se activan a través de plugins de la comunidad. Permiten identificar series de anime que TMDB o TheTVDB clasifican mal o tienen con metadatos incompletos.</p>
<div class="notice warn"><b>Recomendación:</b> Crea una biblioteca separada para anime con AniDB como fuente exclusiva, en vez de mezclarlo con las series generales.</div>
<p>Cobertura: <span class="tag teal">Anime</span>&nbsp; Coste: <span class="tag green">Plugin gratuito</span></p>

<div class="page-nav"><span><a data-page="scrapers">← Visión general</a></span><span><a data-page="scrapers-audio">Scrapers de audio →</a></span></div>
<div class="page-categories">Categorías: <a data-page="scrapers">Scrapers</a> | <a data-page="scrapers-audio">Audio</a></div>
`;
