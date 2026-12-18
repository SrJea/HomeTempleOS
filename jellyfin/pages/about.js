document.getElementById("content-about").innerHTML = `
<h1 class="page-title">Sobre este proyecto</h1>

<div class="toc"><div class="toc-title">Contenidos</div><ol>
  <li><a>Justificación</a></li>
  <li><a>Objetivos</a></li>
  <li><a>Bibliografía y fuentes</a></li>
</ol></div>

<h2>Justificación</h2>

<p>En un mundo donde cada vez menos cosas son nuestras y pasan a convertirse en servicios, un programa y herramientas para reclamarlas es necesario. ¿Porque en qué mundo se ve normal pagar 10 suscripciones y que quiten tu serie sin previo aviso? ¿O que un DVD no nos permita guardar la película en nuestro escritorio? Este conjunto de herramientas es necesario para un entorno donde la gente se haya hartado, como es mi caso, donde para ver un programa no voy a pagar 6 servicios distintos.</p>

<p>Frente a ese modelo, existe una alternativa libre y de código abierto: <b>Jellyfin</b>, un servidor multimedia autoalojado que permite centralizar, gestionar y reproducir tu colección desde cualquier dispositivo, sin depender de ninguna plataforma externa y sin coste de licencia.</p>

<p>Este proyecto documenta además cómo obtener ese contenido: desde páginas de descarga y herramientas de ripping hasta cómo extraer una película de un DVD físico que ya has comprado y tienes en casa, algo que debería ser un derecho básico y que sin embargo requiere saltarse restricciones técnicas artificiales.</p>

<p>Técnicamente, la configuración de un servidor Jellyfin cubre contenidos del módulo directamente aplicables: instalación de servicios en Linux, Docker, configuración de red, permisos de sistema de archivos y acceso remoto.</p>

<h2>Objetivos</h2>

<h3>Objetivo general</h3>
<p>Diseñar, implementar y documentar un servidor multimedia doméstico basado en Jellyfin sobre Ubuntu Server, accesible desde la red local y desde el exterior, como demostración práctica de competencias en administración de sistemas y servicios de red.</p>

<h3>Objetivos específicos</h3>
<table class="wikitable">
<thead><tr><th>Nº</th><th>Objetivo</th><th>Relación con el módulo</th></tr></thead>
<tbody>
<tr><td>O1</td><td>Instalar y configurar Jellyfin en Ubuntu Server mediante Docker Compose</td><td>Administración de sistemas, contenedores</td></tr>
<tr><td>O2</td><td>Organizar una biblioteca multimedia siguiendo convenciones de nomenclatura estándar</td><td>Gestión de sistemas de archivos</td></tr>
<tr><td>O3</td><td>Configurar el acceso remoto seguro mediante proxy inverso Nginx con certificado SSL</td><td>Servicios de red, seguridad</td></tr>
<tr><td>O4</td><td>Integrar listas IPTV en formato M3U para la recepción de televisión en directo</td><td>Protocolos de red, streaming</td></tr>
<tr><td>O5</td><td>Configurar la transcodificación por hardware para optimizar el rendimiento del servidor</td><td>Administración de sistemas, optimización</td></tr>
<tr><td>O6</td><td>Elaborar documentación técnica en formato wiki accesible y reutilizable</td><td>Documentación técnica</td></tr>
<tr><td>O7</td><td>Producir tutoriales en vídeo que demuestren los procedimientos de configuración</td><td>Comunicación técnica</td></tr>
</tbody>
</table>

<h2>Bibliografía y fuentes</h2>

<h3>Documentación oficial</h3>
<table class="wikitable">
<thead><tr><th>Recurso</th><th>URL</th><th>Consulta</th></tr></thead>
<tbody>
<tr><td>Jellyfin — Documentación oficial</td><td><a href="https://jellyfin.org/docs/" target="_blank">jellyfin.org/docs</a></td><td>2025–2026</td></tr>
<tr><td>Jellyfin — Notas de versión 10.11.x</td><td><a href="https://github.com/jellyfin/jellyfin/releases" target="_blank">github.com/jellyfin/jellyfin/releases</a></td><td>Abril 2026</td></tr>
<tr><td>Docker — Documentación oficial</td><td><a href="https://docs.docker.com/" target="_blank">docs.docker.com</a></td><td>2025–2026</td></tr>
<tr><td>Ubuntu Server — Documentación oficial</td><td><a href="https://ubuntu.com/server/docs" target="_blank">ubuntu.com/server/docs</a></td><td>2025–2026</td></tr>
<tr><td>Nginx — Documentación oficial</td><td><a href="https://nginx.org/en/docs/" target="_blank">nginx.org/en/docs</a></td><td>2025–2026</td></tr>
</tbody>
</table>

<h3>Comunidad y foros</h3>
<table class="wikitable">
<thead><tr><th>Recurso</th><th>URL</th></tr></thead>
<tbody>
<tr><td>Foro oficial de Jellyfin</td><td><a href="https://forum.jellyfin.org/" target="_blank">forum.jellyfin.org</a></td></tr>
<tr><td>r/jellyfin — Reddit</td><td><a href="https://www.reddit.com/r/jellyfin/" target="_blank">reddit.com/r/jellyfin</a></td></tr>
<tr><td>r/selfhosted — Reddit</td><td><a href="https://www.reddit.com/r/selfhosted/" target="_blank">reddit.com/r/selfhosted</a></td></tr>
<tr><td>FMHY — Free Media Heck Yeah</td><td><a href="https://fmhy.net/" target="_blank">fmhy.net</a></td></tr>
<tr><td>selfhosting.sh — Guías de Docker</td><td><a href="https://selfhosting.sh/apps/jellyfin/" target="_blank">selfhosting.sh/apps/jellyfin</a></td></tr>
</tbody>
</table>

<h3>Herramientas utilizadas en el proyecto</h3>
<table class="wikitable">
<thead><tr><th>Herramienta</th><th>Versión</th><th>Uso en el proyecto</th></tr></thead>
<tbody>
<tr><td>Jellyfin Server</td><td>10.11.8</td><td>Servidor multimedia principal</td></tr>
<tr><td>Docker / Docker Compose</td><td>27.x</td><td>Contenerización del servidor</td></tr>
<tr><td>Ubuntu Server</td><td>24.04 LTS</td><td>Sistema operativo del servidor</td></tr>
<tr><td>Nginx</td><td>1.24.x</td><td>Proxy inverso y SSL</td></tr>
<tr><td>Radarr / Sonarr</td><td>5.x / 4.x</td><td>Gestión automatizada de biblioteca</td></tr>
<tr><td>Filebot</td><td>5.x</td><td>Renombrado y organización de archivos</td></tr>
<tr><td>yt-dlp</td><td>2026.x</td><td>Descarga de contenido web</td></tr>
<tr><td>JDownloader 2</td><td>2.x</td><td>Gestión de descargas</td></tr>
<tr><td>qBittorrent</td><td>5.x</td><td>Cliente BitTorrent</td></tr>
<tr><td>Mp3tag</td><td>3.x</td><td>Edición de metadatos de audio</td></tr>
</tbody>
</table>

<div class="page-categories">Categorías: <a data-page="intro">Introducción</a> | <a data-page="install">Instalación</a></div>
`;
