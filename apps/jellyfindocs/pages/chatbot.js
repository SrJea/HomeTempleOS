// Jellyfin Wiki — chatbot flotante v2
(function () {

// ── NORMALIZACION ─────────────────────────────────────────────────────────────
function norm(s) {
  return s.toLowerCase()
    .replace(/[áàäâ]/g,'a').replace(/[éèëê]/g,'e')
    .replace(/[íìïî]/g,'i').replace(/[óòöô]/g,'o')
    .replace(/[úùüû]/g,'u').replace(/ñ/g,'n').replace(/ç/g,'c');
}
function tokens(s) {
  return norm(s).split(/[\s\-_.,;:!?¿¡()/\\]+/).filter(function(w){return w.length>2;});
}

// ── KB ────────────────────────────────────────────────────────────────────────
var KB = [
  {w:1,kw:["instalar","instalacion","docker","compose","ubuntu","linux","windows","macos","mac","homebrew","descargar jellyfin"],
   q:"\xbfC\xf3mo instalo Jellyfin?",
   a:"Opciones:<br><br><b>Docker Compose:</b> <code>docker compose up -d</code> con imagen <code>jellyfin/jellyfin:latest</code>.<br><b>Linux APT:</b> <code>sudo apt install jellyfin</code>.<br><b>Windows:</b> instalador <code>.exe</code> en jellyfin.org/downloads.<br><b>macOS:</b> <code>brew install jellyfin</code>.<br><br><a data-page='install'>\u2192 Gu\xeda completa</a>"},
  {w:1,kw:["puerto","8096","acceder","navegador","ip","url","localhost","abrir","direccion","entrar","como entro"],
   q:"\xbfA qu\xe9 direcci\xf3n accedo?",
   a:"<code>http://localhost:8096</code> desde el mismo PC.<br>Desde otro dispositivo en la red: <code>http://192.168.1.X:8096</code><br><br><a data-page='setup-wizard'>\u2192 Asistente de configuraci\xf3n</a>"},
  {w:1,kw:["asistente","wizard","primera vez","configurar","setup","pasos","empezar","inicio"],
   q:"\xbfQu\xe9 hago la primera vez?",
   a:"El asistente tiene 5 pasos:<br><ol style='margin:6px 0 0 1.1rem;line-height:1.7'><li>Idioma de la interfaz</li><li>Cuenta de administrador</li><li>A\xf1adir carpetas de medios</li><li>Idioma de metadatos</li><li>Acceso remoto</li></ol><a data-page='setup-wizard'>\u2192 Ver capturas</a>"},
  {w:1,kw:["metadatos","poster","sinopsis","imagen","portada","tmdb","no aparece","no descarga","miniatura","cartel","informacion pelicula","no sale info"],
   q:"Los metadatos no se descargan",
   a:"Causas habituales:<br><br>1. <b>Nombre incorrecto</b> \u2014 incluye el a\xf1o: <code>Donda (2021).mkv</code><br>2. <b>TMDB desactivado</b> \u2014 Administrador \u2192 Metadatos<br>3. <b>Sin internet</b> desde el servidor<br>4. <b>Contenido de nicho</b> \u2014 edita el ID de TMDB manualmente<br><br><a data-page='scrapers-video'>\u2192 Scrapers de v\xeddeo</a>"},
  {w:1,kw:["carpeta","estructura","organizar","nombre archivo","nomenclatura","formato nombre","renombrar","como llamar","directorio"],
   q:"\xbfC\xf3mo organizo las carpetas?",
   a:"<b>Pel\xedculas:</b> <code>T\xedtulo (a\xf1o)/T\xedtulo (a\xf1o).mkv</code><br><b>Series:</b> <code>Nombre/Season 01/S01E01 - Ep.mkv</code><br><b>M\xfasica:</b> <code>Artista/\xc1lbum (a\xf1o)/01 - Canci\xf3n.flac</code><br><br>Evita los dos puntos <code>:</code>.<br><a data-page='media-habits'>\u2192 H\xedbitos de organizaci\xf3n</a>"},
  {w:1,kw:["s01e01","temporada","episodio","season","episode","serie formato","numero episodio","detectar capitulo"],
   q:"\xbfQu\xe9 formato uso para series?",
   a:"Obligatorio: <code>S01E01</code><br><code>Breaking Bad S01E01 - Pilot.mkv</code><br>Especiales: <code>Season 00/ S00E01</code><br><a data-page='media-series'>\u2192 Organizaci\xf3n de series</a>"},
  {w:1,kw:["aceleracion","hardware","transcode","transcodificacion","lento","gpu","qsv","nvenc","nvidia","intel","4k","hdr","vaapi","va muy lento","lentisimo"],
   q:"\xbfC\xf3mo activo la aceleraci\xf3n hardware?",
   a:"<b>Intel QSV:</b> monta <code>/dev/dri/renderD128</code> \u2192 activa QSV en Administrador \u2192 Transcodificaci\xf3n.<br><b>NVIDIA:</b> instala <code>nvidia-container-toolkit</code> \u2192 pasa el dispositivo \u2192 selecciona NVENC.<br><br>Completamente <b>gratis</b> en Jellyfin.<br><a data-page='transcode'>\u2192 Gu\xeda de transcodificaci\xf3n</a>"},
  {w:1,kw:["remoto","externo","internet","fuera casa","nginx","proxy","router","tailscale","acceso externo","desde fuera","abrir puerto"],
   q:"\xbfC\xf3mo accedo desde fuera de casa?",
   a:"<b>Nginx + SSL:</b> proxy inverso al puerto 8096. Abre el 443 en el router.<br><b>Tailscale (m\xe1s f\xe1cil):</b> sin abrir puertos.<br><a data-page='setup-wizard'>\u2192 Paso 5 \u2014 Acceso remoto</a>"},
  {w:1,kw:["usuario","cuenta","crear usuario","perfil","familia","permiso","parental","nueva cuenta","anadir usuario"],
   q:"\xbfC\xf3mo creo cuentas de usuario?",
   a:"Administrador \u2192 Usuarios \u2192 Nueva cuenta.<br>Tipos: Administrador, Est\xe1ndar, Solo reproducci\xf3n, Sin acceso externo.<br><a data-page='users'>\u2192 Usuarios y permisos</a>"},
  {w:1,kw:["plugin","intro skipper","subtitulos","trakt","jellyscrub","catalogo","instalar plugin","mejores plugins"],
   q:"\xbfCu\xe1les son los plugins m\xe1s \xfatiles?",
   a:"<b>Intro Skipper</b> \u2014 salta car\xe1tulas<br><b>Jellyscrub</b> \u2014 miniaturas en barra de progreso<br><b>Open Subtitles</b> \u2014 subt\xedtulos autom\xe1ticos<br><b>TMDb Box Sets</b> \u2014 agrupa sagas<br><b>Trakt</b> \u2014 sincroniza historial<br><br>Administrador \u2192 Plugins \u2192 Cat\xe1logo.<br><a data-page='plugins'>\u2192 Todos los plugins</a>"},
  {w:1,kw:["cliente","app","movil","android","ios","iphone","tv","samsung","lg","kodi","swiftfin","smart tv","apple tv","ver en movil","ver en tele"],
   q:"\xbfQu\xe9 app uso en mi dispositivo?",
   a:"<b>Android:</b> Jellyfin para Android<br><b>iPhone/iPad:</b> Swiftfin<br><b>Apple TV:</b> Swiftfin para tvOS<br><b>Android TV:</b> Jellyfin para Android TV<br><b>Windows/macOS/Linux:</b> Jellyfin Media Player<br><b>Kodi:</b> Plugin Jellyfin<br><b>Samsung/LG TV:</b> Jellyfin Web<br><a data-page='clients'>\u2192 Lista completa</a>"},
  {w:1,kw:["live tv","directo","iptv","m3u","hdhomerun","tdt","antena","dvr","epg","canales","tv en directo","ver tele en directo"],
   q:"\xbfC\xf3mo configuro IPTV o TV en directo?",
   a:"<b>HDHomeRun:</b> detecci\xf3n autom\xe1tica en la red.<br><b>Lista M3U:</b> Administrador \u2192 Live TV \u2192 Tuner Devices \u2192 + \u2192 M3U Tuner.<br><b>EPG:</b> a\xf1ade proveedor XMLTV en Guide Data Providers.<br><a data-page='live-tv'>\u2192 Gu\xeda completa de Live TV</a>"},
  {w:1,kw:["bootleg","vinilo","casete","demo","inedito","sin metadatos","musica local","id3","etiqueta","mp3tag","etiquetar musica","musica sin info"],
   q:"Tengo m\xfasica sin metadatos",
   a:"Para bootlegs, vinilos y demos los scrapers no encuentran nada. Soluci\xf3n:<br>1. <b>Mp3tag</b> \u2014 rellena <code>ALBUMARTIST</code>, <code>ALBUM</code>, <code>DATE</code>, <code>TRACKNUMBER</code><br>2. <code>cover.jpg</code> en la carpeta del \xe1lbum<br>3. <code>album.nfo</code> para descripci\xf3n<br><a data-page='music-metadata'>\u2192 M\xfasica off-streaming</a>"},
  {w:1,kw:["yt-dlp","ytdlp","youtube dl","descargar youtube","descargar video","descargar twitch","descargador","terminal descarga","bajar de youtube"],
   q:"\xbfC\xf3mo descargo v\xeddeos con yt-dlp?",
   a:"<code>yt-dlp URL</code> \u2014 mejor calidad<br><code>yt-dlp -x --audio-format mp3 URL</code> \u2014 solo audio<br><code>yt-dlp --write-subs --sub-lang es URL</code> \u2014 con subt\xedtulos<br><br><a data-page='sources'>\u2192 Herramientas de descarga</a>"},
  {w:1,kw:["torrent","qbittorrent","cliente torrent","magnet","tracker","1337x","yts","rarbg","elitetorrent","dontorrent","bajar pelicula","descargar pelicula"],
   q:"\xbfQu\xe9 cliente torrent recomiendas?",
   a:"<b>qBittorrent</b>: c\xf3digo abierto, sin anuncios, con interfaz web.<br>Trackers recomendados: <b>1337x</b> y <b>YTS</b> (pel\xedculas). Verifica siempre el uploader.<br><a data-page='sources'>\u2192 Fuentes y clientes</a>"},
  {w:1,kw:["radarr","sonarr","automatizar","prowlarr","descarga automatica","automaticamente","bajar automaticamente","arr"],
   q:"\xbfC\xf3mo automatizo las descargas?",
   a:"Stack est\xe1ndar: <b>Radarr + Sonarr + qBittorrent + Jellyfin</b>:<br>1. Sonarr/Radarr monitoriza lanzamientos<br>2. Env\xeda el torrent a qBittorrent<br>3. Renombra y mueve a Jellyfin autom\xe1ticamente<br>4. Jellyfin lo detecta v\xeda webhook<br><a data-page='scrapers-workflow'>\u2192 Flujo de trabajo</a>"},
  {w:1,kw:["vpn","privacidad","mullvad","protonvpn","torrent seguro","ocultar","me pueden pillar","seguro","anonimo","me detectan","seguridad"],
   q:"\xbfNecesito VPN para descargar?",
   a:"Para torrents en Espa\xf1a se recomienda. Mejores opciones: <b>Mullvad</b>, <b>ProtonVPN</b>, <b>IVPN</b>. Evita las gratuitas.<br>Para descarga directa (JDownloader, yt-dlp) generalmente no es necesaria.<br><a data-page='sources'>\u2192 Seguridad y privacidad</a>"},
  {w:1,kw:["spotify","deemix","deezer","descargar spotify","descargar deezer","descargar musica","squidwtf","tidal","bajar spotify"],
   q:"\xbfC\xf3mo descargo m\xfasica de Spotify o Deezer?",
   a:"<b>spotdl</b> \u2014 Spotify v\xeda YouTube Music. Etiquetas autom\xe1ticas.<br><b>Deemix</b> \u2014 Deezer en FLAC.<br><b>SquidWTF</b> \u2014 Tidal, SoundCloud, Amazon Music.<br><a data-page='music-metadata'>\u2192 M\xfasica off-streaming</a>"},
  {w:1,kw:["dvd","bluray","rip","ripear","makemkv","handbrake","extraer dvd","copiar dvd","pelicula dvd","rippear disco"],
   q:"\xbfC\xf3mo extraigo una pel\xedcula de un DVD?",
   a:"<b>MakeMKV</b> \u2014 extrae DVD/Blu-ray a MKV sin p\xe9rdida. Gratuito (beta permanente).<br><b>HandBrake</b> \u2014 comprime el resultado si ocupa mucho.<br><br>Flujo: MakeMKV \u2192 HandBrake (opcional) \u2192 Filebot \u2192 Jellyfin.<br><a data-page='sources'>\u2192 Ripping de DVD</a>"},
  {w:1,kw:["backup","copia seguridad","migrar","restaurar","mover servidor","guardar configuracion"],
   q:"\xbfC\xf3mo hago backup?",
   a:"<code>docker compose stop jellyfin</code><br><code>tar -czf backup.tar.gz ./config</code><br><br>Para migrar: copia la carpeta <code>/config</code> al nuevo servidor."},
  {w:1,kw:["no aparece","no sale","no se ve","no detecta","biblioteca vacia","escanear","no encuentra","no lo detecta","no carga"],
   q:"Los archivos no aparecen en la biblioteca",
   a:"1. Administrador \u2192 Bibliotecas \u2192 <b>Escanear archivos</b><br>2. Verifica que el nombre sigue la nomenclatura est\xe1ndar<br>3. Comprueba permisos de lectura<br>4. Docker: verifica que el volumen est\xe1 montado<br><a data-page='troubleshoot'>\u2192 Resoluci\xf3n de problemas</a>"},
  {w:1,kw:["permiso","permission","denied","puid","pgid","sin permisos","no puede leer","error permiso"],
   q:"Error de permisos en Docker",
   a:"<code>environment:<br>&nbsp;&nbsp;- PUID=1000<br>&nbsp;&nbsp;- PGID=1000</code><br><br>El UID/GID debe coincidir con el propietario de las carpetas. Comp\xfaeba con <code>id tu_usuario</code>.<br><a data-page='troubleshoot'>\u2192 Resoluci\xf3n de problemas</a>"},
  {w:1,kw:["plex","emby","diferencia","comparar","vs","alternativa","mejor que plex","jellyfin vs"],
   q:"\xbfEn qu\xe9 se diferencia de Plex?",
   a:"Jellyfin: <b>100% gratis, c\xf3digo abierto</b> (GPL-2.0), sin cuenta externa, sin telem\xe9tria.<br>Plex: Plex Pass (~120 USD) para transcodificaci\xf3n HW.<br>Emby: Emby Premiere para funciones similares.<br><a data-page='intro'>\u2192 Comparativa completa</a>"},
  {w:1,kw:["dame la lista","lista m3u","descargar lista","lista iptv descarga","lista canales","m3u descarga"],
   q:"\xbfPuedes darme la lista M3U?",
   a:"Lista con +900 canales IPTV gratuitos:<br><br><a href='list.m3u' download='list.m3u'>\u2193 Descargar lista.m3u</a><br><br>Administrador \u2192 Live TV \u2192 Tuner Devices \u2192 + \u2192 M3U Tuner.<br><a data-page='live-tv'>\u2192 Gu\xeda Live TV</a>"},

  // ── LEGISLACION ESPANOLA ──────────────────────────────────────────────────
  {w:2,kw:["legal","ilegal","ley","legislacion","delito","multa","sancion","me pueden multar","es ilegal","pirateria legal","lpi","ley propiedad intelectual","spain","espana","descarga ilegal"],
   q:"\xbfEs ilegal descargar en Espa\xf1a?",
   a:"En Espa\xf1a la situaci\xf3n es compleja. La <b>Ley de Propiedad Intelectual (LPI)</b> distingue:<br><br><b>Descarga para uso privado:</b> tolerada bajo el concepto de \u201ccopia privada\u201d (art. 31 LPI), siempre que la fuente no sea \u201cmanifiestamente il\xedcita\u201d. Zona gris interpretable.<br><br><b>Compartir/subir contenido:</b> ilegal, puede acarrear sanciones civiles.<br><br><b>Torrents:</b> al descargar tambi\xe9n compartes (upload), lo que complica la situaci\xf3n. Se recomienda VPN.<br><br><b>En la pr\xe1ctica</b>, no existe ning\xfan caso de condena penal a un usuario dom\xe9stico en Espa\xf1a por descargas para uso privado.<br><a data-page='about'>\u2192 Justificaci\xf3n del proyecto</a>"},
  {w:2,kw:["copia privada","canon","uso personal","uso propio","solo para mi","privado","para uso personal"],
   q:"\xbfQu\xe9 es la copia privada?",
   a:"Reconocida en el <b>art. 31.2 de la LPI</b> espa\xf1ola. Permite copiar obras sin permiso si:<br><br>1. Es para <b>uso privado</b>, no comercial<br>2. La fuente es l\xedcita (punto debatido con webs de descarga)<br>3. <b>Sin eludir DRM</b> (protecci\xf3n de copia)<br><br>A cambio, los fabricantes de dispositivos pagan un <b>canon compensatorio</b> a la SGAE y similares."},
  {w:2,kw:["drm","proteccion copia","eludir proteccion","css","aacs","bypass drm","dvd protegido","saltarse proteccion"],
   q:"\xbfEs ilegal saltarse el DRM de un DVD que compr\xe9?",
   a:"T\xe9cnicamente <b>s\xed</b> en Espa\xf1a. El art. 160 LPI proh\xedbe eludir medidas tecnol\xf3gicas de protecci\xf3n.<br><br>En la pr\xe1ctica, <b>no existe ning\xfan caso de condena a un usuario particular</b> por hacer una copia privada de un disco comprado. Las acciones legales van contra fabricantes de herramientas, no contra usuarios.<br><br>La ley y la \xe9tica apuntan en direcciones opuestas aqu\xed."},
  {w:2,kw:["ley sinde","sgae","cedro","derechos autor","propiedad intelectual","copyright","directiva europea","bloqueo web","sinde"],
   q:"\xbfQu\xe9 es la Ley Sinde?",
   a:"La <b>Ley Sinde</b> (2011) cre\xf3 la Comisi\xf3n de Propiedad Intelectual, que puede ordenar el bloqueo de webs sin proceso penal previo.<br><br>Afecta a <b>plataformas y webs</b>, nunca a usuarios individuales. Su aplicaci\xf3n ha sido escasa y muchas webs bloqueadas operan con otros dominios."},
  {w:2,kw:["streaming ilegal","ver online","paginas ver peliculas","cuevana legal","hdfull legal","ver peliculas online","es ilegal ver streaming"],
   q:"\xbfEs ilegal ver pel\xedculas en webs de streaming?",
   a:"Zona gris en Espa\xf1a. La LPI no contempl\xf3 el streaming cuando se redact\xf3. La posici\xf3n mayoritaria es que ver sin descargar podr\xeda ampararse en la copia cach\xe9 efim\xe9ra del navegador.<br><br><b>No existe ning\xfan caso de condena a un usuario</b> en Espa\xf1a por ver streaming para uso personal."},
  {w:2,kw:["me han pillado","carta abogado","aviso legal","amenaza","demanda","carta bufete","email pirateria","me van a demandar","carta pirateria"],
   q:"Me ha llegado una carta por descargar, \xbfqu\xe9 hago?",
   a:"Las cartas a usuarios en Espa\xf1a son casi siempre de <b>bufetes que intentan cobrar extrajudicialmente</b> (100\u2013300\u20ac) aprovechando el desconocimiento.<br><br><b>No hay jurisprudencia de condenas penales</b> a usuarios dom\xe9sticos en Espa\xf1a. Estas cartas funcionan por intimidaci\xf3n.<br><br>Recomendado: no responder, no pagar, consultar con un abogado si escala. <b>Usar VPN</b> evita esta situaci\xf3n ya que los bufetes obtienen datos de IPs visibles en trackers."},
  {w:2,kw:["alternativa legal","netflix legal","hbo","disney","plataforma gratis","ver gratis legal","streaming legal","plataforma gratuita"],
   q:"\xbfD\xf3nde ver contenido legalmente y gratis?",
   a:"Plataformas <b>gratuitas y legales</b> disponibles en Espa\xf1a:<br><br><b>RTVE Play</b> \u2014 todo el cat\xe1logo de RTVE, sin registro.<br><b>Pluto TV</b> \u2014 canales en directo y VOD con anuncios.<br><b>Rakuten TV</b> \u2014 pel\xedculas gratis con anuncios.<br><b>Atresplayer / Mitele</b> \u2014 contenido de Antena 3 y Telecinco.<br><b>Tubi</b> \u2014 cat\xe1logo internacional con anuncios.<br><b>Archive.org</b> \u2014 dominio p\xfablico."},
  {w:2,kw:["dominio publico","obra libre","creative commons","contenido libre","sin derechos","musica libre","pelicula libre"],
   q:"\xbfD\xf3nde encuentro contenido de dominio p\xfablico?",
   a:"<b>Archive.org</b> \u2014 pel\xedculas, m\xfasica y libros sin derechos.<br><b>Musopen</b> \u2014 m\xfasica cl\xe1sica libre.<br><b>Free Music Archive</b> \u2014 m\xfasica Creative Commons.<br><b>Project Gutenberg</b> \u2014 libros en dominio p\xfablico.<br><br>En Espa\xf1a las obras pasan al dominio p\xfablico <b>70 a\xf1os</b> despu\xe9s de la muerte del autor."},
];

var INITIAL = [
  "\xbfC\xf3mo instalo Jellyfin?",
  "\xbfEs ilegal descargar en Espa\xf1a?",
  "\xbfC\xf3mo organizo las carpetas?",
  "\xbfQu\xe9 cliente torrent recomiendas?",
  "\xbfEs ilegal saltarse el DRM de un DVD?"
];

// ── POPUP ─────────────────────────────────────────────────────────────────────
var style = document.createElement("style");
style.textContent = [
  "#cb-btn{position:fixed;bottom:22px;right:22px;z-index:9000;width:46px;height:46px;border-radius:50%;background:var(--accent);border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.22);transition:background .15s}",
  "#cb-btn:hover{background:#2255aa}",
  "#cb-btn svg{width:22px;height:22px;fill:#fff;display:block}",
  "#cb-btn .cb-badge{position:absolute;top:0;right:0;width:10px;height:10px;border-radius:50%;background:#e53e3e;border:2px solid #fff;display:none}",
  "#cb-popup{position:fixed;bottom:76px;right:22px;z-index:9000;width:340px;height:500px;background:var(--surface);border:1px solid var(--border);display:flex;flex-direction:column;box-shadow:0 4px 18px rgba(0,0,0,.15);transition:opacity .15s,transform .15s;opacity:0;transform:translateY(8px) scale(.97);pointer-events:none}",
  "#cb-popup.open{opacity:1;transform:translateY(0) scale(1);pointer-events:auto}",
  "#cb-header{background:var(--accent);padding:9px 12px;display:flex;align-items:center;justify-content:space-between;flex-shrink:0}",
  "#cb-header span{font-family:var(--font-ui);font-size:.85rem;font-weight:600;color:#fff}",
  "#cb-close{background:none;border:none;cursor:pointer;color:rgba(255,255,255,.8);font-size:1.1rem;line-height:1;padding:0 2px}",
  "#cb-close:hover{color:#fff}",
  "#cb-log{flex:1;overflow-y:auto;padding:.7rem;display:flex;flex-direction:column;gap:8px;font-family:var(--font-ui);font-size:.83rem;background:var(--bg)}",
  ".cb-msg{display:flex;flex-direction:column;max-width:92%}",
  ".cb-msg.user{align-self:flex-end;align-items:flex-end}",
  ".cb-msg.bot{align-self:flex-start;align-items:flex-start}",
  ".cb-bbl{padding:6px 10px;border:1px solid var(--border-light);line-height:1.55}",
  ".cb-msg.user .cb-bbl{background:#dce9f5;border-color:#9fbfd8;color:#1a2a3a}",
  ".cb-msg.bot .cb-bbl{background:var(--surface);color:var(--text)}",
  ".cb-bbl a{color:var(--link);font-weight:600;text-decoration:underline;cursor:pointer;font-size:.82rem}",
  ".cb-bbl a:hover{color:var(--link-hover)}",
  ".cb-bbl code{font-family:var(--font-mono);font-size:.75rem;background:var(--bg);border:1px solid var(--border-light);padding:0 3px}",
  ".cb-time{font-size:.65rem;color:var(--text-muted);margin-top:2px}",
  "#cb-sugg{padding:6px 8px;border-top:1px solid var(--border-light);display:flex;flex-wrap:wrap;gap:4px;background:var(--surface);flex-shrink:0;min-height:34px}",
  ".cb-s{font-family:var(--font-ui);font-size:.72rem;padding:2px 8px;border:1px solid var(--border);background:var(--bg);color:var(--link);cursor:pointer;border-radius:2px}",
  ".cb-s:hover{background:#eaf3fb;border-color:var(--accent)}",
  "#cb-row{display:flex;border-top:1px solid var(--border);flex-shrink:0}",
  "#cb-inp{flex:1;font-family:var(--font-ui);font-size:.83rem;padding:7px 9px;border:none;outline:none;background:var(--surface);color:var(--text)}",
  "#cb-send{font-family:var(--font-ui);font-size:.78rem;font-weight:600;padding:7px 13px;border:none;border-left:1px solid var(--border);background:var(--accent);color:#fff;cursor:pointer;flex-shrink:0}",
  "#cb-send:hover{background:#2255aa}",
  ".cb-dots span{display:inline-block;width:5px;height:5px;background:var(--text-muted);border-radius:50%;margin:0 1px;animation:cbdot 1.2s infinite}",
  ".cb-dots span:nth-child(2){animation-delay:.2s}",
  ".cb-dots span:nth-child(3){animation-delay:.4s}",
  "@keyframes cbdot{0%,80%,100%{opacity:.2}40%{opacity:1}}",
  "@media(max-width:400px){#cb-popup{width:calc(100vw - 16px);right:8px;bottom:70px}}"
].join("");
document.head.appendChild(style);

var btn = document.createElement("button");
btn.id = "cb-btn"; btn.title = "Asistente FAQ";
btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.02 2 11c0 2.7 1.15 5.12 3 6.83V22l4.24-2.12A10.5 10.5 0 0012 20c5.52 0 10-4.02 10-9s-4.48-9-10-9zm1 14H11v-2h2v2zm0-4H11V7h2v5z"/></svg><span class="cb-badge" id="cb-badge"></span>';
document.body.appendChild(btn);

var popup = document.createElement("div");
popup.id = "cb-popup";
popup.innerHTML = [
  '<div id="cb-header"><span>Asistente de la wiki</span><button id="cb-close" title="Cerrar">\u00d7</button></div>',
  '<div id="cb-log"></div>',
  '<div id="cb-sugg"></div>',
  '<div id="cb-row"><input id="cb-inp" type="text" placeholder="Escribe tu pregunta\u2026" autocomplete="off"><button id="cb-send">Enviar</button></div>'
].join("");
document.body.appendChild(popup);

var log=document.getElementById("cb-log"),inp=document.getElementById("cb-inp"),
    send=document.getElementById("cb-send"),close=document.getElementById("cb-close"),
    badge=document.getElementById("cb-badge"),sugg=document.getElementById("cb-sugg");
var isOpen=false,greeted=false,unread=0;

// ── SCORING ───────────────────────────────────────────────────────────────────
function score(entry, rawQ) {
  var q  = norm(rawQ);
  var ws = tokens(rawQ);
  var h  = 0;
  entry.kw.forEach(function(kw) {
    var nkw = norm(kw);
    if (q.indexOf(nkw) !== -1)       { h += 4; return; }
    ws.forEach(function(w) {
      var nw = norm(w);
      if (nkw === nw)                          h += 3;
      else if (nkw.indexOf(nw)===0||nw.indexOf(nkw)===0) h += 2;
      else if (nkw.indexOf(nw)!==-1||nw.indexOf(nkw)!==-1) h += 1;
    });
  });
  var qn = norm(entry.q);
  ws.forEach(function(w){ if (qn.indexOf(norm(w))!==-1) h += 1; });
  return h * (entry.w || 1);
}

function findAnswer(q) {
  var best=null, bs=0;
  KB.forEach(function(e){ var s=score(e,q); if(s>bs){bs=s;best=e;} });
  if (bs >= 3) return best.a;
  return "No tengo respuesta para eso. Prueba: <i>instalar</i>, <i>metadatos</i>, <i>carpetas</i>, <i>torrent</i>, <i>ilegal</i>, <i>dvd</i>, <i>iptv</i>\u2026 o explora el men\xfa lateral.";
}

// ── UI HELPERS ────────────────────────────────────────────────────────────────
function ts(){ return new Date().toLocaleTimeString("es",{hour:"2-digit",minute:"2-digit"}); }

function addMsg(html, role) {
  var m=document.createElement("div"); m.className="cb-msg "+role;
  var b=document.createElement("div"); b.className="cb-bbl"; b.innerHTML=html;
  b.querySelectorAll("a[data-page]").forEach(function(a){
    a.addEventListener("click",function(e){
      e.preventDefault(); showPage(this.getAttribute("data-page")); togglePopup(false);
    });
  });
  var t=document.createElement("span"); t.className="cb-time"; t.textContent=ts();
  m.appendChild(b); m.appendChild(t); log.appendChild(m);
  log.scrollTop=log.scrollHeight;
  if(role==="bot"&&!isOpen){unread++;badge.style.display="block";badge.textContent=unread>9?"9+":unread;}
}
function showDots(){
  var m=document.createElement("div"); m.className="cb-msg bot"; m.id="cb-dots";
  m.innerHTML='<div class="cb-bbl cb-dots"><span></span><span></span><span></span></div>';
  log.appendChild(m); log.scrollTop=log.scrollHeight;
}
function removeDots(){ var d=document.getElementById("cb-dots"); if(d)d.remove(); }
function randSuggs(n){
  var pool=KB.map(function(e){return e.q;}),out=[],used={},t=0;
  while(out.length<n&&t++<300){var i=Math.floor(Math.random()*pool.length);if(!used[i]){used[i]=1;out.push(pool[i]);}}
  return out;
}
function renderSuggs(list){
  sugg.innerHTML="";
  list.forEach(function(q){
    var b=document.createElement("button"); b.className="cb-s"; b.textContent=q;
    b.addEventListener("click",function(){ask(q);}); sugg.appendChild(b);
  });
}
function ask(query){
  if(!query.trim())return;
  addMsg(query,"user"); inp.value=""; showDots();
  setTimeout(function(){removeDots();addMsg(findAnswer(query),"bot");renderSuggs(randSuggs(3));},280+Math.random()*220);
}
function togglePopup(forceOpen){
  isOpen=(forceOpen!==undefined)?forceOpen:!isOpen;
  popup.classList.toggle("open",isOpen);
  if(isOpen){
    unread=0; badge.style.display="none";
    setTimeout(function(){inp.focus();},150);
    if(!greeted){
      greeted=true;
      addMsg("Hola. Puedo responder preguntas sobre Jellyfin, descargas y legislaci\xf3n espa\xf1ola. \xbfEn qu\xe9 puedo ayudarte?","bot");
      renderSuggs(INITIAL);
    }
  }
}
btn.addEventListener("click",function(){togglePopup();});
close.addEventListener("click",function(){togglePopup(false);});
send.addEventListener("click",function(){ask(inp.value);});
inp.addEventListener("keydown",function(e){if(e.key==="Enter")ask(inp.value);});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&isOpen)togglePopup(false);});

})();
