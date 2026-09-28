document.getElementById("content-plugins").innerHTML = `
<h1 class="page-title">Plugins</h1>
<p>Los plugins amplían las funcionalidades de Jellyfin. Se instalan desde <b>Administrador → Plugins → Catálogo</b>. El servidor debe reiniciarse tras instalar un plugin.</p>

<table class="wikitable">
<thead><tr><th>Plugin</th><th>Función</th></tr></thead>
<tbody>
<tr><td><b>Intro Skipper</b></td><td>Detecta y salta automáticamente carátulas y créditos en series</td></tr>
<tr><td><b>Jellyscrub</b></td><td>Miniaturas de previsualización al pasar por la barra de progreso</td></tr>
<tr><td><b>Open Subtitles</b></td><td>Búsqueda y descarga automática de subtítulos</td></tr>
<tr><td><b>TMDb Box Sets</b></td><td>Agrupa sagas de películas en colecciones automáticamente</td></tr>
<tr><td><b>Playback Reporting</b></td><td>Estadísticas detalladas de reproducción por usuario</td></tr>
<tr><td><b>Trakt</b></td><td>Sincroniza el historial de visualización con Trakt.tv</td></tr>
<tr><td><b>Last.fm</b></td><td>Scrobbling automático de música</td></tr>
</tbody></table>

<div class="notice warn"><b>Aviso:</b> Los plugins de la comunidad no son mantenidos por el equipo de Jellyfin. Verifica la compatibilidad con la versión instalada antes de instalarlos.</div>

<div class="page-nav"><span><a data-page="users">← Usuarios</a></span><span><a data-page="clients">Clientes →</a></span></div>
<div class="page-categories">Categorías: <a data-page="users">Usuarios</a> | <a data-page="clients">Clientes</a></div>
`;
