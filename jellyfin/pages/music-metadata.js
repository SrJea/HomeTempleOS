document.getElementById("content-music-metadata").innerHTML = `
<h1 class="page-title">Música fuera del streaming — metadatos manuales</h1>

<div class="toc"><div class="toc-title">Contenidos</div><ol>
  <li><a>Por qué falla la detección automática</a></li>
  <li><a>Entender las etiquetas ID3</a></li>
  <li><a>Herramientas para editar etiquetas</a></li>
  <li><a>Archivos NFO para álbumes</a></li>
  <li><a>Imágenes locales</a></li>
  <li><a>Casos prácticos</a></li>
  <li><a>Flujo de trabajo recomendado</a></li>
</ol></div>

<p>Una parte importante de cualquier colección de música existe fuera de las plataformas de streaming: grabaciones en directo, demos, bootlegs, rips de vinilo, álbumes de distribución limitada, material inédito o discografías de artistas que nunca publicaron en digital. Para este tipo de contenido, los scrapers automáticos de Jellyfin (MusicBrainz, Last.fm) no encuentran nada. La solución es preparar los metadatos manualmente antes de importar.</p>

<h2>Por qué falla la detección automática</h2>
<p>MusicBrainz solo contiene álbumes publicados oficialmente. Si el contenido no tiene una entrada en su base de datos, el scraper devuelve resultados vacíos o asigna metadatos de otro álbum con nombre similar. Esto ocurre con:</p>
<ul style="font-family:var(--font-ui);font-size:0.88rem;padding-left:1.5rem;margin:0.5rem 0;line-height:1.8">
  <li>Grabaciones en directo no oficiales (bootlegs)</li>
  <li>Demos y versiones previas a la publicación</li>
  <li>Rips de casetes, vinilos o CD de distribución local</li>
  <li>Álbumes de artistas independientes sin presencia en bases de datos</li>
  <li>Bandas sonoras de producciones pequeñas</li>
  <li>Proyectos cancelados o material inédito filtrado</li>
  <li>Recopilaciones o mixtapes caseras</li>
</ul>
<div class="notice note"><b>Prioridad de metadatos en Jellyfin:</b> Las etiquetas ID3 del archivo y los archivos <code>.nfo</code> locales siempre tienen prioridad sobre los scrapers remotos. Si están bien rellenos, Jellyfin nunca necesita consultar MusicBrainz.</div>

<h2>Entender las etiquetas ID3</h2>
<p>Las etiquetas ID3 son metadatos incrustados dentro del archivo de audio. Jellyfin las lee directamente al importar. Los campos más importantes son:</p>
<table class="wikitable">
<thead><tr><th>Etiqueta</th><th>Descripción</th><th>Relevancia en Jellyfin</th></tr></thead>
<tbody>
<tr><td><code>TITLE</code></td><td>Nombre de la pista</td><td>Nombre que aparece en la biblioteca</td></tr>
<tr><td><code>ARTIST</code></td><td>Artista principal</td><td>Agrupación en la vista de artistas</td></tr>
<tr><td><code>ALBUMARTIST</code></td><td>Artista del álbum</td><td>Crítico para agrupar álbumes correctamente. Sin esto, cada archivo puede aparecer como álbum separado</td></tr>
<tr><td><code>ALBUM</code></td><td>Nombre del álbum</td><td>Agrupación en la vista de álbumes</td></tr>
<tr><td><code>DATE</code> / <code>YEAR</code></td><td>Año de publicación</td><td>Orden cronológico en la discografía</td></tr>
<tr><td><code>TRACKNUMBER</code></td><td>Número de pista</td><td>Orden de reproducción dentro del álbum</td></tr>
<tr><td><code>DISCNUMBER</code></td><td>Número de disco</td><td>Necesario en álbumes dobles o triples</td></tr>
<tr><td><code>GENRE</code></td><td>Género musical</td><td>Filtrado por género en la biblioteca</td></tr>
<tr><td><code>COMMENT</code></td><td>Notas libres</td><td>Visible en los detalles del elemento</td></tr>
</tbody></table>
<div class="notice warn"><b><code>ALBUMARTIST</code> es la etiqueta más importante.</b> Si no está presente o difiere entre pistas, Jellyfin puede crear álbumes fantasma o dividir un álbum en múltiples entradas separadas.</div>

<h2>Herramientas para editar etiquetas</h2>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)">
  <div><div class="acc-htitle">Mp3tag — editor visual multiplataforma</div><div class="acc-hsub">Windows, macOS, Linux (Wine) · Gratis</div></div>
  <span class="acc-arrow">▶</span>
</div>
<div class="acc-body">
  <p>La opción más cómoda para ediciones puntuales. Interfaz de tabla que permite editar varios archivos a la vez. Soporta MP3, FLAC, OGG, OPUS, AAC, WMA y más.</p>
  <p>Flujo habitual: arrastra la carpeta del álbum → selecciona todos los archivos → rellena <code>ALBUMARTIST</code>, <code>ALBUM</code> y <code>DATE</code> en la columna izquierda → guarda.</p>
  <p>También permite buscar y descargar portadas desde Amazon, Discogs y otras fuentes directamente desde la interfaz.</p>
</div>
</div>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)">
  <div><div class="acc-htitle">MusicBrainz Picard — etiquetado por huella de audio</div><div class="acc-hsub">Windows, macOS, Linux · Código abierto</div></div>
  <span class="acc-arrow">▶</span>
</div>
<div class="acc-body">
  <p>Analiza la huella acústica (fingerprint) del archivo de audio y busca coincidencias en MusicBrainz. Útil cuando se tienen archivos sin etiquetas pero con buena calidad de audio — funciona incluso si el nombre del archivo es incorrecto.</p>
  <p>Limitación: solo encuentra lo que está en MusicBrainz. Para material inédito o grabaciones no oficiales, no encontrará nada y habrá que recurrir a edición manual.</p>
</div>
</div>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)">
  <div><div class="acc-htitle">Beets — etiquetado por línea de comandos</div><div class="acc-hsub">Linux, macOS · Código abierto</div></div>
  <span class="acc-arrow">▶</span>
</div>
<div class="acc-body">
  <p>Potente para colecciones grandes. Consulta MusicBrainz por defecto pero acepta edición manual con el flag <code>--nowrite</code> para solo organizar la estructura sin modificar etiquetas existentes.</p>
  <pre><span class="cm"># Importar sin sobrescribir etiquetas existentes</span>
beet import --nowrite /musica/bootlegs/

<span class="cm"># Modificar una etiqueta específica en toda una carpeta</span>
beet modify albumartist="Nombre Artista" album="Nombre Álbum" /path/</pre>
</div>
</div>

<div class="acc">
<div class="acc-head" onclick="toggleAcc(this)">
  <div><div class="acc-htitle">ffmpeg — edición desde terminal</div><div class="acc-hsub">Todas las plataformas · Código abierto</div></div>
  <span class="acc-arrow">▶</span>
</div>
<div class="acc-body">
  <p>Para casos simples o automatización en scripts. Permite añadir o modificar etiquetas sin recodificar el audio.</p>
  <pre><span class="cm"># Añadir metadatos a un archivo FLAC</span>
ffmpeg -i entrada.flac -c copy \\
  -metadata artist="Artista" \\
  -metadata album="Álbum (2003)" \\
  -metadata date="2003" \\
  -metadata track="01" \\
  salida.flac

<span class="cm"># Procesar varios archivos en lote (bash)</span>
for f in *.flac; do
  ffmpeg -i "$f" -c copy -metadata albumartist="Artista" "tagged_$f"
done</pre>
</div>
</div>

<h2>Archivos NFO para álbumes</h2>
<p>Un archivo <code>album.nfo</code> en la carpeta del álbum permite definir metadatos completos que Jellyfin leerá directamente, ignorando cualquier scraper. Es el método más explícito y fiable para contenido sin presencia en bases de datos.</p>

<h3>Estructura mínima</h3>
<pre>&lt;album&gt;
  &lt;title&gt;Nombre del Álbum&lt;/title&gt;
  &lt;artist&gt;Nombre del Artista&lt;/artist&gt;
  &lt;year&gt;2003&lt;/year&gt;
  &lt;genre&gt;Hip-Hop&lt;/genre&gt;
  &lt;review&gt;Descripción libre del álbum o contexto.&lt;/review&gt;
&lt;/album&gt;</pre>

<h3>Estructura completa</h3>
<pre>&lt;album&gt;
  &lt;title&gt;Live at Fabric, London (Bootleg 2004)&lt;/title&gt;
  &lt;artist&gt;Nombre del Artista&lt;/artist&gt;
  &lt;albumartist&gt;Nombre del Artista&lt;/albumartist&gt;
  &lt;year&gt;2004&lt;/year&gt;
  &lt;genre&gt;Electronic&lt;/genre&gt;
  &lt;label&gt;Autoeditado&lt;/label&gt;
  &lt;review&gt;Grabación no oficial del set completo en Fabric, Londres.
  Registrada con grabadora Roland R-05. Setlist reconstruido
  por fans a partir de varios sources.&lt;/review&gt;
&lt;/album&gt;</pre>
<div class="notice tip"><b>NFO vs etiquetas ID3:</b> En la práctica, las etiquetas ID3 son suficientes para la mayoría de campos. El NFO es especialmente útil para el campo <code>review</code> (descripción/sinopsis), que no tiene equivalente directo en ID3 estándar.</div>

<h2>Imágenes locales</h2>
<p>Para la portada del álbum, Jellyfin busca en este orden de prioridad:</p>
<table class="wikitable">
<thead><tr><th>Archivo</th><th>Uso</th></tr></thead>
<tbody>
<tr><td><code>cover.jpg</code> / <code>cover.png</code></td><td>Portada del álbum. Prioridad máxima</td></tr>
<tr><td><code>folder.jpg</code></td><td>Alternativa reconocida por compatibilidad con reproductores antiguos</td></tr>
<tr><td><code>front.jpg</code></td><td>Otra alternativa reconocida</td></tr>
<tr><td>Etiqueta <code>COVERART</code> incrustada</td><td>Portada dentro del archivo de audio. Jellyfin la extrae automáticamente</td></tr>
</tbody></table>
<p>Se recomienda incluir siempre un <code>cover.jpg</code> externo en la carpeta aunque el archivo ya tenga la portada incrustada — es más fácil de reemplazar si la imagen es de baja resolución.</p>

<h2>Casos prácticos</h2>

<h3>Bootleg — grabación en directo no oficial</h3>
<div class="file-tree"><span class="ft-d">Música/</span>
└── <span class="ft-d">Artista/</span>
    └── <span class="ft-d">Live at Fabric London (Bootleg 2004)/</span>
        ├── <span class="ft-c">01 - Track 1.flac</span>
        ├── <span class="ft-c">02 - Track 2.flac</span>
        ├── <span class="ft-c">cover.jpg</span>       <span class="ft-c"># foto del evento o diseño propio</span>
        └── <span class="ft-c">album.nfo</span>       <span class="ft-c"># descripción del origen de la grabación</span></div>
<p>Etiquetas mínimas recomendadas en cada <code>.flac</code>: <code>ARTIST</code>, <code>ALBUMARTIST</code>, <code>ALBUM</code>, <code>DATE</code>, <code>TRACKNUMBER</code>.</p>

<h3>Demo o maqueta</h3>
<div class="file-tree"><span class="ft-d">Música/</span>
└── <span class="ft-d">Banda Local/</span>
    └── <span class="ft-d">Maqueta 2001 [Cassette Rip]/</span>
        ├── <span class="ft-c">01 - Cancion 1.mp3</span>
        ├── <span class="ft-c">02 - Cancion 2.mp3</span>
        └── <span class="ft-c">cover.jpg</span>       <span class="ft-c"># foto de la caratula de la cinta</span></div>

<h3>Rip de vinilo</h3>
<div class="file-tree"><span class="ft-d">Música/</span>
└── <span class="ft-d">Artista/</span>
    └── <span class="ft-d">Nombre Álbum (1987) [Vinyl Rip]/</span>
        ├── <span class="ft-c">01 - Cara A - Track 1.flac</span>
        ├── <span class="ft-c">02 - Cara A - Track 2.flac</span>
        ├── <span class="ft-c">03 - Cara B - Track 1.flac</span>
        ├── <span class="ft-c">cover.jpg</span>       <span class="ft-c"># scan de la portada original</span>
        └── <span class="ft-c">album.nfo</span></div>
<div class="notice tip"><b>Calidad del rip:</b> Para vinilos, guarda en FLAC a 24-bit/96kHz si tu hardware lo permite. Jelllyfin lo sirve sin problema y siempre puedes transcodificar a calidades menores para clientes con ancho de banda limitado.</div>

<h3>Material inédito con varios snippets o versiones</h3>
<div class="file-tree"><span class="ft-d">Música/</span>
└── <span class="ft-d">Artista/</span>
    └── <span class="ft-d">Proyecto Inedito [Unreleased 2012]/</span>
        ├── <span class="ft-c">01 - Titulo Cancion [V1].flac</span>
        ├── <span class="ft-c">02 - Titulo Cancion [V2 Demo].flac</span>
        ├── <span class="ft-c">03 - Otra Cancion [Snippet].flac</span>
        ├── <span class="ft-c">cover.jpg</span>
        └── <span class="ft-c">album.nfo</span>       <span class="ft-c"># describe el contexto del proyecto</span></div>
<p>Convención útil: añadir <code>[V1]</code>, <code>[V2]</code>, <code>[Demo]</code>, <code>[Snippet]</code> al final del título en la etiqueta <code>TITLE</code> para distinguir versiones en la vista de Jellyfin.</p>

<h2>Flujo de trabajo recomendado</h2>
<div class="steps">
<div class="step"><div class="step-body"><b>Organiza la estructura de carpetas</b> antes de tocar las etiquetas. Sigue la convención <code>Artista/Álbum (año)/pistas</code>. Véase <a data-page="media-music">Organización de música</a>.</div></div>
<div class="step"><div class="step-body"><b>Abre Mp3tag</b> y arrastra la carpeta del álbum. Selecciona todos los archivos. Rellena al menos: <code>ALBUMARTIST</code>, <code>ALBUM</code>, <code>DATE</code> y <code>TRACKNUMBER</code> en la barra lateral izquierda.</div></div>
<div class="step"><div class="step-body"><b>Añade una portada</b>. Desde Mp3tag: clic derecho en la zona de imagen → <i>Add Cover</i>. O deja un <code>cover.jpg</code> en la carpeta.</div></div>
<div class="step"><div class="step-body"><b>Crea un <code>album.nfo</code></b> si quieres añadir descripción o contexto sobre el álbum. Opcional pero recomendable para bootlegs y material inédito.</div></div>
<div class="step"><div class="step-body"><b>Copia los archivos a la biblioteca</b> de Jellyfin y fuerza un escaneo: <b>Administrador → Bibliotecas → Escanear archivos de medios</b>.</div></div>
<div class="step"><div class="step-body"><b>Verifica el resultado</b> en la biblioteca. Si algo aparece mal agrupado, el problema es casi siempre la etiqueta <code>ALBUMARTIST</code>. Corrígela y vuelve a escanear.</div></div>
</div>

<div class="page-nav"><span><a data-page="live-tv">← Live TV</a></span><span><a data-page="troubleshoot">Resolución de problemas →</a></span></div>
<div class="page-categories">Categorías: <a data-page="media-music">Organización música</a> | <a data-page="scrapers-audio">Scrapers audio</a> | <a data-page="scrapers-tools">Herramientas</a></div>
`;
