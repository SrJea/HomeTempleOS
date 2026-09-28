document.getElementById("content-intro").innerHTML = `
<h1 class="page-title">Jellyfin</h1>
<div class="toc"><div class="toc-title">Contenidos</div>
<ol>
  <li><a data-page="intro">Descripción</a></li>
  <li><a data-page="intro">Comparativa</a></li>
  <li><a data-page="intro">Arquitectura</a></li>
</ol></div>
<p><b>Jellyfin</b> es un servidor multimedia libre y de <a href="https://github.com/jellyfin/jellyfin" target="_blank">código abierto</a> que permite organizar, gestionar y reproducir en streaming colecciones de películas, series, música y fotos desde cualquier dispositivo conectado a la red local o a internet. No requiere cuenta externa, no incluye telemetría y todas sus funciones son gratuitas, incluida la transcodificación por hardware.</p>
<p>El proyecto nació en 2018 como bifurcación de <i>Emby</i> cuando este adoptó un modelo parcialmente de pago. Desde entonces se mantiene íntegramente por voluntarios bajo licencia GPL-2.0 y no tiene ninguna relación comercial con Emby LLC.</p>
<div class="clearfix"></div>
<h2>Comparativa con alternativas</h2>
<table class="wikitable">
<thead><tr><th>Característica</th><th>Jellyfin</th><th>Plex</th><th>Emby</th></tr></thead>
<tbody>
<tr><td>Precio</td><td><b>Gratis</b></td><td>Freemium</td><td>Freemium</td></tr>
<tr><td>Código abierto</td><td><b>Sí — GPL-2.0</b></td><td>No</td><td>No</td></tr>
<tr><td>Transcodificación hardware</td><td><b>Gratis</b></td><td>Requiere Plex Pass (~120 USD)</td><td>Requiere Emby Premiere</td></tr>
<tr><td>Cuenta externa obligatoria</td><td><b>No</b></td><td>Sí</td><td>Sí</td></tr>
<tr><td>Telemetría</td><td><b>Ninguna</b></td><td>Sí</td><td>Sí</td></tr>
<tr><td>Plugins de comunidad</td><td><b>Libre</b></td><td>Muy limitado</td><td>Limitado</td></tr>
</tbody></table>
<h2>Arquitectura</h2>
<p>Jellyfin sigue un modelo <b>cliente-servidor</b>. El servidor centraliza el contenido y corre en una máquina local o en un servidor doméstico. Los clientes —navegador, aplicación móvil, televisión— se conectan a él a través de la red.</p>
<p>Cuando el archivo de vídeo es compatible con el cliente, se sirve directamente sin intervención del servidor (<i>direct play</i>). En caso contrario, el servidor convierte el archivo en tiempo real (<i>transcodificación</i>), proceso que puede acelerarse mediante GPU.</p>
<div class="notice note"><b>Versión actual:</b> 10.11.8 (abril 2026). Consulta las <a href="https://jellyfin.org/posts/" target="_blank">notas de la versión</a> antes de actualizar.</div>
<h2>Recursos externos</h2>
<p><a href="https://jellyfin.org/docs/" target="_blank">Documentación oficial</a> · <a href="https://github.com/jellyfin/jellyfin" target="_blank">GitHub</a> · <a href="https://forum.jellyfin.org/" target="_blank">Foro</a> · <a href="https://reddit.com/r/jellyfin" target="_blank">r/jellyfin</a> · <a href="https://matrix.to/#/#jellyfin:matrix.org" target="_blank">Matrix</a></p>
<div class="page-nav"><span></span><span><a data-page="install">Instalación →</a></span></div>
<div class="page-categories">Categorías: <a data-page="install">Instalación</a> | <a data-page="media-habits">Organización</a> | <a data-page="scrapers">Metadatos</a></div>
`;
