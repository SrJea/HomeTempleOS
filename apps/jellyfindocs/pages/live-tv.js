document.getElementById("content-live-tv").innerHTML = `
<h1 class="page-title">Live TV y DVR</h1>

<div class="toc"><div class="toc-title">Contenidos</div><ol>
  <li><a>Requisitos</a></li>
  <li><a>Tipos de sintonizador</a></li>
  <li><a>Configurar HDHomeRun</a></li>
  <li><a>Configurar IPTV con M3U</a></li>
  <li><a>Guía de programación (EPG)</a></li>
  <li><a>DVR — grabación</a></li>
  <li><a>Problemas frecuentes</a></li>
  <li><a>Tutorial en vídeo</a></li>
</ol></div>

<p>Jellyfin incluye soporte nativo para televisión en directo y grabación (DVR) completamente gratis, sin suscripciones ni licencias adicionales. Soporta sintonizadores de red como <b>HDHomeRun</b>, listas <b>IPTV en formato M3U</b> y guías de programación en formato <b>XMLTV</b>.</p>

<h2>Requisitos</h2>
<p>Para usar Live TV en Jellyfin se necesita al menos uno de los siguientes:</p>
<table class="wikitable">
<thead><tr><th>Opción</th><th>Descripción</th><th>Coste aproximado</th></tr></thead>
<tbody>
<tr><td><b>Antena TDT + sintonizador USB</b></td><td>Recibe canales en abierto por antena. Requiere soporte de drivers en Linux</td><td>20–50 €</td></tr>
<tr><td><b>HDHomeRun</b></td><td>Sintonizador de red. Se conecta al router y Jellyfin lo detecta automáticamente. La opción más fiable</td><td>80–150 €</td></tr>
<tr><td><b>Lista M3U (IPTV)</b></td><td>Proveedor de IPTV o lista pública. No requiere hardware. Calidad variable según proveedor</td><td>Gratis o por suscripción</td></tr>
</tbody></table>
<div class="notice note"><b>Docker + HDHomeRun:</b> Configura el contenedor en modo de red <code>host</code>. Jellyfin necesita conectarse a un puerto UDP que cambia dinámicamente y el modo bridge lo bloquea.</div>

<h2>Tipos de sintonizador</h2>
<p>En <b>Administrador → Live TV → Tuner Devices → +</b> se elige el tipo:</p>
<table class="wikitable">
<thead><tr><th>Tipo</th><th>Cuándo usarlo</th></tr></thead>
<tbody>
<tr><td><b>HDHomeRun</b></td><td>Sintonizador de red Silicon Dust. Se detecta automáticamente en la red local</td></tr>
<tr><td><b>M3U Tuner</b></td><td>Lista IPTV en formato M3U/M3U8. Puede ser una URL remota o un archivo local</td></tr>
<tr><td><b>Otros (plugins)</b></td><td>Backends adicionales como Tvheadend, disponibles como plugins de la comunidad</td></tr>
</tbody></table>

<h2>Configurar HDHomeRun</h2>
<div class="steps">
<div class="step"><div class="step-body"><b>Detección automática</b> — en Administrador → Live TV → Tuner Devices → + → clic en <i>Detect My Devices</i>. Jellyfin busca sintonizadores en la red.</div></div>
<div class="step"><div class="step-body"><b>Si no se detecta automáticamente</b>, selecciona <i>HDHomeRun</i> como tipo e introduce la IP del dispositivo: <code>http://192.168.1.X</code></div></div>
<div class="step"><div class="step-body"><b>Canales favoritos</b> — si el HDHomeRun añade canales no deseados (señales débiles, canales de pago sin suscripción), activa la opción <i>Restrict to channels marked as favorite</i> y márcalos desde la web de HDHomeRun.</div></div>
<div class="step"><div class="step-body"><b>Aceleración hardware</b> — activa <i>Allow hardware transcoding</i> si el dispositivo lo soporta. No todos los modelos HDHomeRun lo incluyen.</div></div>
</div>

<h2>Configurar IPTV con M3U</h2>
<p>Selecciona <b>M3U Tuner</b> y rellena los campos:</p>
<table class="wikitable">
<thead><tr><th>Campo</th><th>Descripción</th></tr></thead>
<tbody>
<tr><td><b>File or URL</b></td><td>URL remota de la lista (<code>http://proveedor.com/lista.m3u8</code>) o ruta local (<code>/media/lista.m3u</code>)</td></tr>
<tr><td><b>User Agent</b></td><td>Cabecera HTTP personalizada. Algunos proveedores la requieren para autenticar la petición</td></tr>
<tr><td><b>Simultaneous stream limit</b></td><td>Máximo de canales simultáneos. <code>0</code> = ilimitado. Útil para no sobrecargar el proveedor</td></tr>
<tr><td><b>Auto-loop live streams</b></td><td>Activa solo si los streams se cortan. Reintenta automáticamente la conexión</td></tr>
</tbody></table>

<h3>Formato de una lista M3U válida</h3>
<pre>#EXTM3U
#EXTINF:-1 tvg-id="la1.es" tvg-name="La 1" tvg-logo="https://logos.tv/la1.png" group-title="España",La 1
http://stream.proveedor.com/la1/index.m3u8

#EXTINF:-1 tvg-id="la2.es" tvg-name="La 2" tvg-logo="https://logos.tv/la2.png" group-title="España",La 2
http://stream.proveedor.com/la2/index.m3u8

#EXTINF:-1 tvg-id="antena3.es" tvg-name="Antena 3" group-title="España",Antena 3
http://stream.proveedor.com/antena3/index.m3u8</pre>
<p>El campo <code>tvg-id</code> es el que Jellyfin usa para asociar automáticamente el canal con la guía de programación (EPG). Si no coincide, habrá que mapearlo manualmente.</p>

<h2>Guía de programación (EPG)</h2>
<p>La guía de programación muestra qué se emite en cada canal y es necesaria para programar grabaciones. Se configura en <b>Administrador → Live TV → TV Guide Data Providers → +</b>.</p>
<table class="wikitable">
<thead><tr><th>Proveedor</th><th>Descripción</th><th>Coste</th></tr></thead>
<tbody>
<tr><td><b>XMLTV</b></td><td>Formato estándar de guías de programación. Acepta URL remota o archivo local. La opción más común con IPTV</td><td>Gratis (depende de la fuente)</td></tr>
<tr><td><b>Schedules Direct</b></td><td>Servicio de EPG de alta calidad para canales de EE.UU. y Canadá</td><td>~25 USD/año</td></tr>
</tbody></table>
<div class="notice tip"><b>XMLTV con IPTV español:</b> Muchos proveedores IPTV incluyen una URL de EPG en formato XMLTV junto con la lista M3U. Si no, existen generadores públicos como <a href="https://epgshare01.online" target="_blank">epgshare01.online</a> para canales europeos. Tras añadir el proveedor, ve a <i>Map Channels</i> para asociar cada canal de la lista M3U con su entrada de guía correspondiente.</div>

<h3>Mapeo de canales</h3>
<p>Después de añadir un proveedor de guía, hay que mapear cada canal:</p>
<div class="steps">
<div class="step"><div class="step-body">Administrador → Live TV → Guide Data Providers → editar el proveedor → <b>Map Channels</b></div></div>
<div class="step"><div class="step-body">Para cada canal de la lista M3U, busca su correspondencia en la guía y selecciónala</div></div>
<div class="step"><div class="step-body">Si el <code>tvg-id</code> de la lista M3U coincide exactamente con el identificador de la guía XMLTV, el mapeo se hace automáticamente</div></div>
</div>

<h2>DVR — grabación</h2>
<p>Una vez configurado el sintonizador y la guía, Jellyfin puede grabar programas directamente al almacenamiento del servidor. Las grabaciones aparecen automáticamente en la biblioteca bajo <i>Recordings</i>.</p>

<h3>Configurar la ruta de grabación</h3>
<p>En <b>Administrador → Live TV → Recording Path</b> define dónde se guardan los archivos. Se recomienda un disco con suficiente espacio libre — una hora de TDT en HD ocupa entre 2 y 4 GB.</p>

<h3>Programar una grabación</h3>
<div class="steps">
<div class="step"><div class="step-body">Abre la guía de programación desde el menú principal → <b>Live TV → Guide</b></div></div>
<div class="step"><div class="step-body">Haz clic sobre un programa → <b>Record</b> para grabar ese episodio, o <b>Record Series</b> para grabar todos los episodios futuros automáticamente</div></div>
<div class="step"><div class="step-body">Las grabaciones en curso y programadas son visibles en <b>Live TV → Recordings → Scheduled</b></div></div>
</div>
<div class="notice note"><b>Grabaciones de series:</b> La opción <i>Record Series</i> requiere que la guía EPG identifique correctamente el programa. Si la guía tiene datos incompletos, algunas grabaciones pueden no activarse.</div>


<h2>Tutorial en vídeo</h2>

<div class="video-wrap">
  <video controls preload="metadata" poster="tutorial_m3u_thumb.jpg">
    <source src="tutorial_m3u.mp4" type="video/mp4">
    Tu navegador no soporta el reproductor de vídeo HTML5.
  </video>
  <div class="video-caption">Añadir lista M3U en Jellyfin · 3 min 40 s</div>
</div>

<style>
.video-wrap { margin: 0.8rem 0; }
.video-wrap video {
  width: 100%;
  max-width: 720px;
  display: block;
  border: 1px solid var(--border-light);
  background: #000;
}
.video-caption {
  font-family: var(--font-ui);
  font-size: 0.76rem;
  color: var(--text-soft);
  margin-top: 4px;
  font-style: italic;
}
</style>

<h2>Problemas frecuentes</h2>
<table class="wikitable">
<thead><tr><th>Problema</th><th>Causa probable</th><th>Solución</th></tr></thead>
<tbody>
<tr><td>HDHomeRun no aparece en la detección</td><td>Docker en modo bridge bloquea el UDP de discovery</td><td>Cambia el contenedor a <code>network_mode: host</code></td></tr>
<tr><td>La guía aparece vacía</td><td>El mapeo de canales no está completo</td><td>Ir a Map Channels y asociar cada canal manualmente</td></tr>
<tr><td>El stream se corta cada pocos minutos</td><td>Algunos proveedores IPTV requieren reconexión periódica</td><td>Activar <i>Auto-loop live streams</i> en la configuración del sintonizador</td></tr>
<tr><td>Canales sin logo</td><td>La lista M3U no incluye <code>tvg-logo</code></td><td>Editar la lista M3U manualmente o usar un editor como <a href="https://github.com/iptv-org/iptv" target="_blank">iptv-org</a></td></tr>
<tr><td>Las grabaciones fallan</td><td>Sin espacio en disco o ruta de grabación incorrecta</td><td>Verificar la ruta en Administrador → Live TV → Recording Path</td></tr>
</tbody></table>

<div class="page-nav"><span><a data-page="plugins">← Plugins</a></span><span><a data-page="music-metadata">Música fuera del streaming →</a></span></div>
<div class="page-categories">Categorías: <a data-page="plugins">Plugins</a> | <a data-page="clients">Clientes</a></div>
`;
