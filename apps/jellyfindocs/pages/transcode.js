document.getElementById("content-transcode").innerHTML = `
<h1 class="page-title">Transcodificación</h1>
<p>La transcodificación convierte el vídeo en tiempo real a un formato que el cliente puede reproducir. Jellyfin intenta siempre el <i>direct play</i> primero. La transcodificación solo ocurre cuando es estrictamente necesaria.</p>

<h2>Tipos de reproducción</h2>
<table class="wikitable">
<thead><tr><th>Modo</th><th>Descripción</th><th>CPU del servidor</th></tr></thead>
<tbody>
<tr><td><b>Direct play</b></td><td>El cliente reproduce el archivo sin modificarlo</td><td>~0%</td></tr>
<tr><td><b>Direct stream</b></td><td>El contenedor se remultiplexa pero el vídeo no se recodifica</td><td>Bajo</td></tr>
<tr><td><b>Transcodificación SW</b></td><td>El vídeo se recodifica por CPU</td><td>~80–100% por stream 1080p</td></tr>
<tr><td><b>Transcodificación HW</b></td><td>El vídeo se recodifica por GPU</td><td>~5–15% por stream 1080p</td></tr>
</tbody></table>
<div class="notice warn"><b>4K HDR sin GPU:</b> La conversión HDR→SDR es inviable sin aceleración hardware, incluso en CPUs de gama alta.</div>

<h2>Intel QSV en Docker</h2>
<p>Añade al <code>docker-compose.yml</code>:</p>
<pre><span class="val">devices</span>:
  - /dev/dri/renderD128:/dev/dri/renderD128
<span class="val">group_add</span>:
  - <span class="str">"109"</span></pre>
<p>Luego en Jellyfin: <b>Administrador → Transcodificación → Intel QuickSync (QSV)</b>.</p>

<h2>NVIDIA en Docker</h2>
<pre>sudo apt install nvidia-container-toolkit -y && sudo systemctl restart docker</pre>
<pre><span class="val">deploy</span>:
  <span class="val">resources</span>:
    <span class="val">reservations</span>:
      <span class="val">devices</span>:
        - <span class="kw">driver</span>: nvidia
          <span class="kw">count</span>: 1
          <span class="kw">capabilities</span>: [gpu]</pre>
<div class="notice note"><b>Sin coste:</b> La aceleración hardware es completamente gratuita en Jellyfin, a diferencia de Plex (requiere Plex Pass) o Emby (requiere Emby Premiere).</div>

<div class="page-nav"><span><a data-page="scrapers-workflow">← Flujo de trabajo</a></span><span><a data-page="users">Usuarios →</a></span></div>
<div class="page-categories">Categorías: <a data-page="plugins">Plugins</a> | <a data-page="clients">Clientes</a></div>
`;
