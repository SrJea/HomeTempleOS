document.getElementById("content-media-series").innerHTML = `
<h1 class="page-title">Organización de series</h1>
<p>El formato <code>S01E01</code> es obligatorio para la detección automática de temporada y episodio. Sin él, Jellyfin no puede asignar los metadatos del episodio.</p>

<h2>Serie completa — Breaking Bad</h2>
<div class="file-tree"><span class="ft-d">Series/</span>
└── <span class="ft-d">Breaking Bad/</span>
    ├── <span class="ft-d">Season 01/</span>
    │   ├── <span class="ft-c">Breaking Bad S01E01 - Pilot.mkv</span>
    │   ├── <span class="ft-c">Breaking Bad S01E02 - Cat's in the Bag.mkv</span>
    │   └── <span class="ft-c">Breaking Bad S01E07 - A No-Rough-Stuff-Type Deal.mkv</span>
    ├── <span class="ft-d">Season 02/</span>
    │   └── <span class="ft-c">Breaking Bad S02E01 - Seven Thirty-Seven.mkv</span>
    └── <span class="ft-d">Season 05/</span>
        ├── <span class="ft-c">Breaking Bad S05E01 - Live Free or Die.mkv</span>
        └── <span class="ft-c">Breaking Bad S05E16 - Felina.mkv</span></div>

<h2>Serie con especiales — The Office (US)</h2>
<div class="file-tree"><span class="ft-d">Series/</span>
└── <span class="ft-d">The Office (2005)/</span>
    ├── <span class="ft-d">Season 00/</span>             <span class="ft-c"># especiales — formato S00E01</span>
    │   └── <span class="ft-c">The Office (2005) S00E01 - The Office Revisited.mkv</span>
    ├── <span class="ft-d">Season 01/</span>
    │   └── <span class="ft-c">The Office (2005) S01E01 - Pilot.mkv</span>
    └── <span class="ft-d">Season 02/</span>
        └── <span class="ft-c">The Office (2005) S02E01 - The Dundies.mkv</span></div>

<h2>Miniserie — Chernobyl</h2>
<div class="file-tree"><span class="ft-d">Series/</span>
└── <span class="ft-d">Chernobyl (2019)/</span>
    └── <span class="ft-d">Season 01/</span>
        ├── <span class="ft-c">Chernobyl (2019) S01E01 - 1:23:45.mkv</span>
        ├── <span class="ft-c">Chernobyl (2019) S01E02 - Please Remain Calm.mkv</span>
        ├── <span class="ft-c">Chernobyl (2019) S01E03 - Open Wide, O Earth.mkv</span>
        ├── <span class="ft-c">Chernobyl (2019) S01E04 - The Happiness of All Mankind.mkv</span>
        └── <span class="ft-c">Chernobyl (2019) S01E05 - Vichnaya Pamyat.mkv</span></div>

<div class="notice note"><b>Especiales:</b> Van siempre en <code>Season 00/</code> con el formato <code>S00E01</code>. Jellyfin los muestra en una pestaña separada sin mezclarlos con las temporadas normales.</div>

<h2>Formatos de episodio soportados</h2>
<table class="wikitable">
<thead><tr><th>Formato</th><th>Ejemplo</th><th>Estado</th></tr></thead>
<tbody>
<tr><td><code>S01E01</code></td><td>Breaking Bad S01E01 - Pilot.mkv</td><td>✓ Recomendado</td></tr>
<tr><td><code>S01E01E02</code></td><td>Breaking Bad S01E01E02 - Doble episodio.mkv</td><td>✓ Episodios dobles</td></tr>
<tr><td><code>1x01</code></td><td>Breaking Bad 1x01 - Pilot.mkv</td><td>✓ Alternativo</td></tr>
<tr><td><code>101</code></td><td>Breaking Bad 101 - Pilot.mkv</td><td>⚠ Ambiguo</td></tr>
<tr><td><code>1.01</code></td><td>Breaking.Bad.1.01.mkv</td><td>✗ No recomendado</td></tr>
</tbody></table>

<div class="page-nav"><span><a data-page="media-movies">← Películas</a></span><span><a data-page="media-music">Música →</a></span></div>
<div class="page-categories">Categorías: <a data-page="media-habits">Hábitos</a> | <a data-page="media-music">Música</a></div>
`;
