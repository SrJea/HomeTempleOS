document.getElementById("content-clients").innerHTML = `
<h1 class="page-title">Clientes disponibles</h1>
<p>Jellyfin tiene clientes para prácticamente todas las plataformas. Todos son gratuitos.</p>

<table class="wikitable">
<thead><tr><th>Plataforma</th><th>Cliente recomendado</th><th>Notas</th></tr></thead>
<tbody>
<tr><td><b>Navegador</b></td><td>Jellyfin Web</td><td>Incluido en el servidor. Cualquier navegador moderno</td></tr>
<tr><td><b>Android</b></td><td>Jellyfin para Android</td><td>Play Store</td></tr>
<tr><td><b>iOS / iPadOS</b></td><td>Swiftfin</td><td>App Store. Cliente nativo en Swift, muy recomendado</td></tr>
<tr><td><b>macOS</b></td><td>Jellyfin Media Player</td><td>Basado en mpv. jellyfin.org/downloads</td></tr>
<tr><td><b>Android TV</b></td><td>Jellyfin para Android TV</td><td>Interfaz optimizada para mando a distancia</td></tr>
<tr><td><b>Apple TV</b></td><td>Swiftfin para tvOS</td><td>Requiere tvOS 15+</td></tr>
<tr><td><b>Kodi</b></td><td>Plugin Jellyfin para Kodi</td><td>Integración completa</td></tr>
<tr><td><b>Windows / Linux</b></td><td>Jellyfin Media Player</td><td>Basado en mpv</td></tr>
<tr><td><b>Roku</b></td><td>Jellyfin para Roku</td><td>Roku Channel Store</td></tr>
<tr><td><b>Samsung / LG TV</b></td><td>Jellyfin Web</td><td>Tizen y webOS</td></tr>
</tbody></table>

<div class="notice note"><b>macOS:</b> Para ejecutar el <i>servidor</i> en Mac, consulta la sección <a data-page="install">Instalación</a>. Jellyfin Media Player es el cliente de reproducción recomendado.</div>

<div class="page-nav"><span><a data-page="plugins">← Plugins</a></span><span><a data-page="troubleshoot">Resolución de problemas →</a></span></div>
<div class="page-categories">Categorías: <a data-page="install">Instalación</a> | <a data-page="plugins">Plugins</a></div>
`;
