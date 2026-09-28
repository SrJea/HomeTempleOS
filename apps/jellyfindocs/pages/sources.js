document.getElementById("content-sources").innerHTML = `<h1 class="page-title">Dónde obtener medios</h1>
<p>Recopilación de fuentes, herramientas y gestores útiles para conseguir contenido y añadirlo a tu biblioteca de Jellyfin. Organizado por tipo de contenido.</p>
<div class="notice warn"><b>Aviso legal:</b> Esta página es de carácter informativo. El usuario es responsable de cumplir la legislación vigente en su país en materia de derechos de autor.</div>

<div class="toc"><div class="toc-title">Contenidos</div><ol>
  <li><a>Series y películas en castellano</a></li>
  <li><a>Anime</a></li>
  <li><a>Idioma original / internacional</a></li>
  <li><a>Herramientas de descarga — línea de comandos</a></li>
  <li><a>Herramientas de ripping y sniffing</a></li>
  <li><a>Gestores de descarga con interfaz</a></li>
  <li><a>Clientes torrent</a></li>
  <li><a>Seguridad y privacidad</a></li>
</ol></div>

<h2>Series y películas en castellano</h2>
<table class="wikitable">
<thead><tr><th>Fuente</th><th>Tipo</th><th>Descripción</th><th>Notas</th></tr></thead>
<tbody>
<tr><td><b>HDFull</b></td><td>Descarga directa</td><td>Gran variedad de series actualizadas en castellano y alta resolución.</td><td>Requiere cuenta. Descarga capítulo por capítulo.</td></tr>
<tr><td><b>Cuevana</b></td><td>Streaming / descarga</td><td>Buena opción para películas que no aparecen en HDFull.</td><td>Mayormente doblaje latino.</td></tr>
<tr><td><b>Telegram</b></td><td>Canales</td><td>Canales y grupos con contenido muy variado y actualizado.</td><td>Irregular, pero cómodo una vez encuentras los canales adecuados.</td></tr>
<tr><td><b>Elitetorrent</b></td><td>Torrent</td><td>Uno de los trackers en castellano más conocidos. Buen catálogo de series y películas dobladas.</td><td>Requiere VPN en algunos países.</td></tr>
<tr><td><b>DonTorrent</b></td><td>Torrent</td><td>Alternativa a Elitetorrent. Rápido y con buen catálogo español.</td><td>Dominio cambia con frecuencia.</td></tr>
<tr><td><b>Mejortorrent</b></td><td>Torrent</td><td>Enfocado en contenido español. Incluye películas, series y documentales.</td><td>Requiere resolver captcha para descargar.</td></tr>
</tbody></table>

<h2>Anime</h2>
<table class="wikitable">
<thead><tr><th>Fuente</th><th>Tipo</th><th>Descripción</th><th>Notas</th></tr></thead>
<tbody>
<tr><td><b>Animeonline.ninja</b></td><td>Descarga directa</td><td>Temporadas completas en castellano. Solo series oficialmente dobladas.</td><td>Requiere JDownloader 2 para descarga masiva.</td></tr>
<tr><td><b>AnimeKai</b></td><td>Streaming</td><td>Sub y dub, auto-next, buena calidad de imagen. Recomendado por FMHY.</td><td>En inglés. Bueno para contenido sin doblaje español.</td></tr>
<tr><td><b>HiAnime</b></td><td>Streaming</td><td>Gran catálogo con hard subs. Interfaz limpia.</td><td>En inglés.</td></tr>
<tr><td><b>Nyaa.si</b></td><td>Torrent</td><td>El tracker de anime de referencia. Rips de alta calidad, incluidos BD rips.</td><td>Sin VPN. Bien mantenido por la comunidad.</td></tr>
<tr><td><b>SubsPlease</b></td><td>Torrent (en Nyaa)</td><td>Grupo de rips semanales de anime en curso con subs en inglés. Calidad consistente.</td><td>Solo inglés. Ideal para anime de temporada.</td></tr>
</tbody></table>
<div class="notice note"><b>Sobre el idioma:</b> Para anime sin doblaje oficial al castellano la única opción suelen ser subtítulos en inglés o doblaje latino. Se recomienda tener una <a data-page="media-habits">biblioteca de anime separada</a> en Jellyfin con AniDB como scraper.</div>

<h2>Idioma original / internacional</h2>
<table class="wikitable">
<thead><tr><th>Fuente</th><th>Tipo</th><th>Descripción</th><th>Notas</th></tr></thead>
<tbody>
<tr><td><b>YTS</b></td><td>Torrent</td><td>Películas en 4K y alta resolución, mayormente en idioma original. Buena calidad de imagen.</td><td>Solo películas. Orientado a cine.</td></tr>
<tr><td><b>RARBG (mirror)</b></td><td>Torrent</td><td>Mirrors del difunto RARBG. Rips de alta calidad verificados.</td><td>Usar mirrors como rarbgto.org o similares.</td></tr>
<tr><td><b>1337x</b></td><td>Torrent</td><td>Tracker generalista con buen catálogo de películas, series y música. Recomendado en r/piracy.</td><td>Verificar uploader antes de descargar.</td></tr>
<tr><td><b>The Pirate Bay</b></td><td>Torrent</td><td>El tracker más conocido. Catálogo enorme pero calidad variable.</td><td>Usar solo magnets verificados. VPN recomendada.</td></tr>
<tr><td><b>Archive.org</b></td><td>Descarga directa</td><td>Útil para series y películas antiguas, documentales y contenido de dominio público.</td><td>No siempre disponible. Velocidades bajas.</td></tr>
<tr><td><b>Rutracker</b></td><td>Torrent</td><td>Tracker ruso con catálogo enorme, incluyendo contenido raro y de nicho. Excelentes rips de música.</td><td>Requiere cuenta gratuita.</td></tr>
</tbody></table>

<h2>Herramientas de descarga — línea de comandos</h2>
<p>La mejor opción para descargar contenido de plataformas de streaming sin protección DRM fuerte. Todas son de código abierto.</p>
<div class="acc"><div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">yt-dlp — descarga de vídeo universal</div><div class="acc-hsub">Windows · macOS · Linux · Código abierto</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>La herramienta de referencia para descargar vídeos de más de 1.000 plataformas: YouTube, Vimeo, Twitch, Dailymotion, Twitter/X, Reddit, y muchas más. Fork activo de youtube-dl con muchas más funciones y actualizaciones frecuentes.</p>
<pre><span class="cm"># Descargar un vídeo en la mejor calidad disponible</span>
yt-dlp https://www.youtube.com/watch?v=URL

<span class="cm"># Descargar playlist completa</span>
yt-dlp -o "%(playlist_index)s-%(title)s.%(ext)s" URL_PLAYLIST

<span class="cm"># Descargar solo audio en MP3</span>
yt-dlp -x --audio-format mp3 URL

<span class="cm"># Descargar 1080p específicamente</span>
yt-dlp -f "bestvideo[height<=1080]+bestaudio" URL

<span class="cm"># Descargar con subtítulos en español</span>
yt-dlp --write-subs --sub-lang es URL</pre>
<p>El archivo descargado se puede importar directamente a Jellyfin siguiendo la <a data-page="media-habits">nomenclatura estándar</a>.</p>
</div></div>

<div class="acc"><div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">gallery-dl — imágenes y vídeos cortos</div><div class="acc-hsub">Windows · macOS · Linux · Código abierto</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>Especializado en galerías de imágenes y vídeos cortos. Soporta Instagram, Reddit, Twitter/X, Flickr, DeviantArt, Pixiv y muchos más. Muy útil para descargar colecciones de fotos para la biblioteca de Jellyfin.</p>
<pre><span class="cm"># Descargar galería completa de Instagram</span>
gallery-dl https://www.instagram.com/usuario/

<span class="cm"># Descargar subreddit (imágenes)</span>
gallery-dl https://www.reddit.com/r/nombre/</pre>
</div></div>

<div class="acc"><div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">streamlink — streams en directo a archivo</div><div class="acc-hsub">Windows · macOS · Linux · Código abierto</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>Extrae streams en directo de Twitch, YouTube Live, Dailymotion y otros y los guarda como archivo local o los redirige a un reproductor. Útil en combinación con Jellyfin Live TV.</p>
<pre><span class="cm"># Guardar stream de Twitch como archivo</span>
streamlink https://www.twitch.tv/canal best -o stream.mp4

<span class="cm"># Ver con VLC directamente</span>
streamlink --player vlc https://www.twitch.tv/canal best</pre>
</div></div>

<div class="acc"><div class="acc-head" onclick="toggleAcc(this)"><div><div class="acc-htitle">N_m3u8DL-RE — descargador de streams M3U8/MPD</div><div class="acc-hsub">Windows · Linux · Código abierto</div></div><span class="acc-arrow">▶</span></div>
<div class="acc-body">
<p>Descargador especializado en streams HLS (M3U8) y DASH (MPD). Más potente que yt-dlp para contenido en directo o streams con segmentación compleja. Soporta descarga de múltiples calidades simultáneamente.</p>
<pre><span class="cm"># Descargar stream M3U8</span>
N_m3u8DL-RE "https://servidor.com/stream/playlist.m3u8" --save-name pelicula

<span class="cm"># Seleccionar calidad específica</span>
N_m3u8DL-RE "URL" --select-video "height=1080"</pre>
<p>Muy útil para guardar contenido de Atresplayer, RTVE Play u otros servicios que sirven via HLS.</p>
</div></div>

<h2>Ripping de DVD y Blu-ray</h2>
<p>Si tienes una película en DVD o Blu-ray físico que ya has comprado, estas herramientas te permiten guardar una copia digital en tu biblioteca de Jellyfin.</p>
<table class="wikitable">
<thead><tr><th>Herramienta</th><th>Función</th><th>Notas</th></tr></thead>
<tbody>
<tr><td><b>MakeMKV</b></td><td>Extrae el contenido de DVDs y Blu-rays a un archivo MKV sin pérdida de calidad. La opción más sencilla y fiable.</td><td>Gratuito durante beta (lleva años en beta). Disponible para Windows, macOS y Linux.</td></tr>
<tr><td><b>HandBrake</b></td><td>Transcodifica el vídeo extraído a un formato más compacto (H.264/H.265). Útil si el MKV de MakeMKV ocupa demasiado.</td><td>Gratuito y de código abierto. Úsalo después de MakeMKV, no directamente sobre el disco.</td></tr>
<tr><td><b>DVD Decrypter / DVDFab</b></td><td>Alternativas para DVDs con protecciones CSS que MakeMKV no siempre maneja bien.</td><td>DVD Decrypter solo Windows. DVDFab tiene versión gratuita limitada.</td></tr>
</tbody></table>
<div class="notice note"><b>Flujo habitual:</b> MakeMKV extrae el disco → HandBrake comprime si hace falta → renombra con Filebot siguiendo la convención <code>Título (año)/Título (año).mkv</code> → importa a Jellyfin.</div>
<div class="notice warn"><b>Nota legal:</b> Eludir la protección de copia de un disco que posees es técnicamente ilegal en muchos países bajo leyes como la DMCA o la directiva europea de derechos de autor, aunque éticamente discutible cuando el contenido es tuyo. Cada usuario es responsable de conocer la legislación de su país.</div>

<h2>Herramientas de ripping y sniffing</h2>
<table class="wikitable">
<thead><tr><th>Herramienta</th><th>Función</th><th>Compatibilidad</th></tr></thead>
<tbody>
<tr><td><b>FetchV</b></td><td>Sniffer de streams M3U8 y descargador integrado. Útil para Atresplayer y sitios sin protección DRM fuerte.</td><td>No funciona con Netflix, Disney+ ni plataformas con Widevine.</td></tr>
<tr><td><b>SnifferTV</b></td><td>Extrae URLs M3U de canales en directo desde páginas web. Útil para construir listas IPTV.</td><td>Orientado a streams en vivo. Ver <a data-page="live-tv">Live TV y DVR</a>.</td></tr>
<tr><td><b>SquidWTF</b></td><td>Ripea música de Tidal, SoundCloud y Amazon Music.</td><td>Solo audio. Compatible con la biblioteca de música de Jellyfin.</td></tr>
<tr><td><b>Deemix</b></td><td>Descarga música de Deezer en FLAC y MP3. Metadatos automáticos incluidos.</td><td>Requiere cuenta Deezer (gratuita funciona con calidad limitada).</td></tr>
<tr><td><b>Spotify Downloader (spotdl)</b></td><td>Descarga canciones de Spotify buscándolas en YouTube Music. Etiquetas ID3 automáticas.</td><td>La calidad depende de la fuente de YouTube Music. Código abierto.</td></tr>
</tbody></table>
<h3>Tutorial en vídeo</h3>
<div class="video-wrap">
  <video controls preload="metadata" poster="tutorial_fetchv_thumb.jpg">
    <source src="tutorial_fetchv.mp4" type="video/mp4">
    Tu navegador no soporta el reproductor de vídeo HTML5.
  </video>
  <div class="video-caption">FetchV — extracción y descarga de streams M3U8 · 4 min 56 s</div>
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

<div class="notice tip"><b>Tras descargar música con estas herramientas:</b> El resultado puede llegar sin metadatos completos. Consulta la guía de <a data-page="music-metadata">música off-streaming</a> para etiquetarlo antes de importarlo a Jellyfin.</div>

<h2>Gestores de descarga con interfaz</h2>
<table class="wikitable">
<thead><tr><th>Herramienta</th><th>Función</th><th>Notas</th></tr></thead>
<tbody>
<tr><td><b>JDownloader 2</b></td><td>Gestor de descargas masivas. Facilita la descarga de temporadas completas, listas de vídeos de YouTube y contenido de múltiples fuentes simultáneamente.</td><td>Gratuito. Indispensable para HDFull y Animeonline.ninja. La interfaz de plugins gestiona la mayoría de servidores de descarga.</td></tr>
<tr><td><b>Free Download Manager (FDM)</b></td><td>Gestor de descargas con soporte torrent integrado, descarga de vídeos de YouTube y gestión de colas.</td><td>Gratuito. Más sencillo que JDownloader. Buena alternativa para uso ocasional.</td></tr>
<tr><td><b>Motrix</b></td><td>Gestor de descargas de código abierto con soporte para HTTP, BitTorrent y Magnet. Interfaz limpia.</td><td>Multiplataforma. Basado en aria2.</td></tr>
<tr><td><b>Yt-dlp-gui / Vividl</b></td><td>Interfaces gráficas para yt-dlp. Permiten usar yt-dlp sin línea de comandos.</td><td>Para usuarios que prefieren GUI sobre terminal.</td></tr>
</tbody></table>

<h2>Clientes torrent</h2>
<table class="wikitable">
<thead><tr><th>Cliente</th><th>Plataforma</th><th>Descripción</th></tr></thead>
<tbody>
<tr><td><b>qBittorrent</b></td><td>Windows · macOS · Linux</td><td>El más recomendado en r/piracy y FMHY. Código abierto, sin anuncios, con buscador integrado y cliente web para control remoto. Tiene interfaz web para controlarlo desde el mismo servidor que Jellyfin.</td></tr>
<tr><td><b>Deluge</b></td><td>Windows · macOS · Linux</td><td>Ligero y con sistema de plugins. Buena opción en servidores con pocos recursos.</td></tr>
<tr><td><b>Transmission</b></td><td>Windows · macOS · Linux</td><td>Extremadamente ligero. Muy usado en NAS y servidores headless. Interfaz web incluida.</td></tr>
<tr><td><b>rTorrent + ruTorrent</b></td><td>Linux</td><td>Combinación clásica para servidores. rTorrent en línea de comandos con ruTorrent como interfaz web. Alta personalización.</td></tr>
</tbody></table>
<div class="notice note"><b>Integración con Jellyfin:</b> qBittorrent y Transmission se pueden combinar con Radarr/Sonarr para automatizar completamente el proceso: Sonarr detecta el episodio, lo pasa al cliente torrent, lo descarga, lo renombra y Jellyfin lo recoge automáticamente. Ver <a data-page="scrapers-workflow">flujo de trabajo</a>.</div>

<h2>Seguridad y privacidad</h2>
<table class="wikitable">
<thead><tr><th>Herramienta</th><th>Función</th></tr></thead>
<tbody>
<tr><td><b>VPN</b></td><td>Imprescindible al usar torrents en la mayoría de países europeos. Recomendados por r/piracy: Mullvad, ProtonVPN, IVPN. Evitar VPNs gratuitas.</td></tr>
<tr><td><b>uBlock Origin</b></td><td>Bloqueador de anuncios imprescindible al navegar por sitios de piratería. Disponible para Chrome, Firefox y Edge.</td></tr>
<tr><td><b>VirusTotal</b></td><td>Analiza archivos descargados antes de abrirlos. Especialmente importante con ejecutables de sitios desconocidos.</td></tr>
</tbody></table>

<div class="page-nav"><span></span><span><a data-page="media-habits">Hábitos de organización →</a></span></div>
<div class="page-categories">Categorías: <a data-page="media-habits">Organización</a> | <a data-page="music-metadata">Música off-streaming</a> | <a data-page="live-tv">Live TV</a></div>`;
