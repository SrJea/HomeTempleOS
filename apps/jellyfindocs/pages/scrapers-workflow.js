document.getElementById("content-scrapers-workflow").innerHTML = `
<h1 class="page-title">Flujo de trabajo recomendado</h1>
<p>La combinación óptima depende de si se prefiere automatización completa o control manual. A continuación se describen los dos enfoques más comunes.</p>

<h2>Stack automatizado</h2>
<div class="steps">
<div class="step"><div class="step-body"><b>Radarr / Sonarr</b> monitoriza lanzamientos, descarga y renombra los archivos con la nomenclatura correcta antes de moverlos a la carpeta final.</div></div>
<div class="step"><div class="step-body"><b>Jellyfin</b> recibe la señal vía webhook, escanea la biblioteca y descarga metadatos desde TMDB o TheTVDB automáticamente.</div></div>
<div class="step"><div class="step-body"><b>tinyMediaManager</b> para correcciones manuales cuando la detección automática falla en contenido de nicho o lanzamientos muy recientes.</div></div>
<div class="step"><div class="step-body"><b>Beets</b> para la biblioteca de música: corrige etiquetas ID3 antes de que Jellyfin lea los archivos.</div></div>
</div>

<h2>Flujo manual</h2>
<div class="steps">
<div class="step"><div class="step-body"><b>Filebot</b> renombra las descargas en lote con la estructura correcta.</div></div>
<div class="step"><div class="step-body"><b>Jellyfin</b> escanea manualmente y descarga metadatos.</div></div>
<div class="step"><div class="step-body"><b>tinyMediaManager</b> para ajustar lo que no quedó bien.</div></div>
</div>

<div class="notice warn"><b>Música:</b> Pasa siempre los archivos por Beets antes de añadir la colección a Jellyfin. Las etiquetas ID3 incorrectas causan problemas de agrupación de artistas difíciles de corregir después.</div>

<div class="page-nav"><span><a data-page="scrapers-tools">← Herramientas externas</a></span><span><a data-page="transcode">Transcodificación →</a></span></div>
<div class="page-categories">Categorías: <a data-page="scrapers">Scrapers</a> | <a data-page="transcode">Transcodificación</a></div>
`;
