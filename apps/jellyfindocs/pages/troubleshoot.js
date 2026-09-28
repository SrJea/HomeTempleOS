document.getElementById("content-troubleshoot").innerHTML = `
<h1 class="page-title">Resolución de problemas</h1>

<h2>El servidor no arranca</h2>
<pre><span class="cm"># Ver logs del servicio</span>
sudo journalctl -u jellyfin -n 100
<span class="cm"># En Docker</span>
docker compose logs -f jellyfin</pre>
<p>Verifica que el puerto 8096 no está en uso: <code>sudo ss -tlnp | grep 8096</code></p>

<h2>Los metadatos no se descargan</h2>
<div class="steps">
<div class="step"><div class="step-body">Comprueba la conexión a internet desde el servidor</div></div>
<div class="step"><div class="step-body">Verifica en <b>Administrador → Metadatos</b> que TMDB está activo</div></div>
<div class="step"><div class="step-body">Para títulos poco comunes, edita manualmente el ID de TMDB en los metadatos del elemento</div></div>
</div>

<h2>El contenido no aparece tras añadir archivos</h2>
<p>Fuerza un escaneo manual: <b>Administrador → Bibliotecas → Escanear archivos de medios</b>. Verifica que el nombre del archivo sigue la nomenclatura estándar y que Jellyfin tiene permisos de lectura sobre la carpeta.</p>

<h2>La transcodificación va muy lenta</h2>
<p>Sin aceleración hardware, incluso CPUs potentes pueden ser insuficientes para 4K o HDR. Activa QSV, NVENC o AMF según tu hardware (véase <a data-page="transcode">Transcodificación</a>).</p>

<h2>Error de permisos en Docker</h2>
<pre><span class="val">environment</span>:
  - <span class="str">PUID=1000</span>
  - <span class="str">PGID=1000</span></pre>
<p>El UID y GID deben coincidir con el usuario propietario de las carpetas de medios. Comprueba con <code>id tu_usuario</code>.</p>

<div class="page-nav"><span><a data-page="music-metadata">← Música off-streaming</a></span><span></span></div>
<div class="page-categories">Categorías: <a data-page="install">Instalación</a> | <a data-page="transcode">Transcodificación</a></div>
`;
