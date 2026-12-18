// HomeTempleOS adaptation of the Jellyfin guide (apps/jellyfindocs, by SrJea).
// Loaded after the guide's own pages. It never edits the guide's text: it adds
// a "Jellyfin en HomeTempleOS" page, "En este servidor" notices on the pages where
// HomeTempleOS does things its own way, and — when the guide is opened from a
// HomeTempleOS server (:8731/jellyfin-docs/) — swaps the example address
// 192.168.1.X / localhost:8096 for this server's real one.
(function () {
  "use strict";

  var onServer = /^https?:$/.test(location.protocol) && location.pathname.indexOf("/jellyfin-docs/") === 0;
  // published website (GitHub Pages): the wiki sits next to the guide at ../wiki/
  var onWeb = /^https?:$/.test(location.protocol) && !onServer;
  var ctx = {
    onServer: onServer,
    onWeb: onWeb,
    host: onServer ? location.hostname : "<ip-del-servidor>",
    setup: onServer ? location.protocol + "//" + location.host : "http://<ip-del-servidor>:8731",
    wiki: onServer ? "/wiki/" : onWeb ? "../wiki/" : "file:///usr/share/hometempleos/wiki/",
    edition: "", editionName: "", ports: {}, enabled: [], jellyfinUrl: "", dataRoot: "/DATA"
  };

  function port(app, def) { return ctx.ports[app] || def; }
  function url(app, def) { return "http://" + ctx.host + ":" + port(app, def); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function a(href, text) {
    if (href.indexOf("<ip-del-servidor>") >= 0)   // desktop copy: nothing to link to
      return text.replace(/<ip-del-servidor>/g, "&lt;ip-del-servidor&gt;");
    var ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "";
    return '<a href="' + esc(href) + '"' + ext + ">" + text + "</a>";
  }
  function code(s) { return "<code>" + esc(s) + "</code>"; }
  function wiki(page, text) { return a(ctx.wiki + page + ".html", text); }
  function companion() { return ctx.edition === "companion"; }
  function jfHere() { return !companion() && (!ctx.enabled.length || ctx.enabled.indexOf("jellyfin") >= 0); }
  function jfAddress() { return companion() ? (ctx.jellyfinUrl || "la URL de tu Jellyfin (Ajustes)") : url("jellyfin", 8096); }
  function media(sub) { return ctx.dataRoot + "/Media" + (sub ? "/" + sub : ""); }

  // ---------------------------------------------------------------- notices
  var NOTES = {
    intro: function () {
      return ["tip", "Esta copia de la guía viene con hometempleos. Empieza por " +
        '<a data-page="hometempleos">Jellyfin en HomeTempleOS</a>: en este servidor Jellyfin ya está preparado y ' +
        "no hace falta instalar ni configurar a mano lo que la guía explica para otros sistemas."];
    },
    install: function () {
      if (companion()) {
        return ["tip", "<b>En este servidor (companion):</b> Jellyfin no se instala aquí; vive en otro equipo. " +
          "Pon su dirección y su API key en " + a(ctx.setup + "/#settings", "Ajustes") +
          " y pulsa <i>Auto-conectar</i>. Esta página sirve para instalarlo en ese otro equipo."];
      }
      return ["tip", "<b>En HomeTempleOS no hay que instalar nada:</b> abre la " + a(ctx.setup, "página de configuración") +
        " → <i>Apps</i> → activa <b>Jellyfin</b> → <i>Guardar y desplegar</i>. Queda en " + a(url("jellyfin", 8096), url("jellyfin", 8096)) +
        ". El contenedor ya lleva la configuración en " + code(ctx.dataRoot + "/AppData/jellyfin/config") +
        ", los medios en " + code("/data/Media") + " (solo lectura) y la aceleración por GPU si el equipo la tiene. " +
        "Lo de abajo es para instalar Jellyfin en otros sistemas."];
    },
    "setup-wizard": function () {
      return ["note", "<b>En este servidor:</b> al crear las bibliotecas usa estas carpetas (así las ve el contenedor):" +
        '<div class="tbl-wrap"><table class="wikitable"><tr><th>Biblioteca</th><th>Carpeta en Jellyfin</th><th>En el disco</th></tr>' +
        "<tr><td>Películas</td><td>" + code("/data/Media/Movies") + "</td><td>" + code(media("Movies")) + "</td></tr>" +
        "<tr><td>Series</td><td>" + code("/data/Media/TV Shows") + "</td><td>" + code(media("TV Shows")) + "</td></tr>" +
        "<tr><td>Música</td><td>" + code("/data/Media/Music") + "</td><td>" + code(media("Music")) + "</td></tr>" +
        "<tr><td>Tracker Studio</td><td>" + code("/data/Media/Tracker-Studio") + "</td><td>la crea Tracker Studio al exportar</td></tr>" +
        "</table></div>Después crea una API key (<i>Panel → Claves API</i>) y ponla en " + a(ctx.setup + "/#settings", "Ajustes") +
        " para que Sonarr, Radarr y Lidarr refresquen la biblioteca solos."];
    },
    "media-habits": function () {
      return ["note", "<b>En este servidor</b> las carpetas ya existen: " + code(media("Movies")) + ", " + code(media("TV Shows")) +
        " y " + code(media("Music")) + ". Sonarr, Radarr y Lidarr guardan lo descargado con los nombres que esta guía recomienda. " +
        "Para copiar tus propios archivos usa la carpeta compartida " + code("\\\\" + ctx.host + "\\Media") +
        " (" + wiki("Servidor-nas", "Samba") + ") o File Browser."];
    },
    "media-movies": function () {
      return ["note", "<b>En este servidor:</b> las películas van en " + code(media("Movies")) + ". " +
        (ctx.enabled.indexOf("radarr") >= 0 || !ctx.enabled.length ? "Radarr (" + a(url("radarr", 7878), "abrir") + ") las importa y renombra así automáticamente." : "")];
    },
    "media-series": function () {
      return ["note", "<b>En este servidor:</b> las series van en " + code(media("TV Shows")) + ". " +
        (ctx.enabled.indexOf("sonarr") >= 0 || !ctx.enabled.length ? "Sonarr (" + a(url("sonarr", 8989), "abrir") + ") crea las carpetas <i>Serie/Season 01</i> por ti." : "")];
    },
    "media-music": function () {
      return ["note", "<b>En este servidor:</b> la música va en " + code(media("Music")) + ". Lidarr (desactivado por defecto, " +
        "actívalo en Apps) la descarga y etiqueta; en el escritorio HomeTempleOS tienes Picard y beets para etiquetar a mano, y " +
        "Tracker Studio exporta su catálogo a " + code(media("Tracker-Studio")) + "."];
    },
    scrapers: function () {
      return ["note", "<b>En este servidor</b> los subtítulos los descarga <b>Bazarr</b> (" + a(url("bazarr", 6767), "abrir") +
        "), conectado a Sonarr y Radarr con <i>Auto-conectar</i>."];
    },
    "scrapers-tools": function () {
      return ["note", "<b>En HomeTempleOS:</b> Picard, beets, puddletag y Kid3 vienen en el escritorio (archivist); " +
        "tinyMediaManager se activa con " + code("sudo hometempleos-setup") + " y MediaElch con su instalador del primer arranque."];
    },
    transcode: function () {
      return ["tip", "<b>En este servidor</b> la GPU se pasa sola al contenedor: si el equipo tiene " + code("/dev/dri") +
        " (Intel/AMD), la página de configuración lo añade al desplegar. En Jellyfin, <i>Panel → Reproducción → Transcodificación</i>: " +
        "elige <b>VAAPI</b> (o <b>Intel QuickSync</b>) con el dispositivo " + code("/dev/dri/renderD128") + ". " +
        (companion() ? "La companion no transcodifica: eso lo hace el equipo donde está Jellyfin." :
          "En equipos con poca RAM activa <i>Modo ligero</i> en Ajustes.")];
    },
    "live-tv": function () {
      var d = url("dispatcharr", 9191);
      return ["tip", "<b>En este servidor</b> ya tienes <b>Dispatcharr</b> (" + a(d, d) + "). En Jellyfin añade un sintonizador " +
        "<b>M3U</b> con " + code(d + "/output/m3u") + " y una guía <b>XMLTV</b> con " + code(d + "/output/epg") +
        " (o HDHomeRun en " + code(d + "/hdhr/") + "). Las listas se añaden desde " + a(ctx.setup + "/#connect", "Conectar → IPTV") +
        " — ver " + wiki("IPTV", "IPTV en la wiki") + "."];
    },
    users: function () {
      return ["note", "<b>En este servidor</b> los usuarios piden películas y series desde <b>Jellyseerr</b> (" +
        a(url("jellyseerr", 5055), "abrir") + ") o con " + code("/buscar") + " en el " + wiki("Telegram", "bot de Telegram") + "."];
    },
    plugins: function () {
      return ["note", "<b>En este servidor</b> los plugins se guardan en " + code(ctx.dataRoot + "/AppData/jellyfin/config/plugins") +
        ". Para reiniciar Jellyfin tras instalar uno: " + a(ctx.setup, "página de configuración") + " → <i>Guardar y desplegar</i>, " +
        code("docker restart jellyfin") + " o " + code("/reiniciar jellyfin") + " en Telegram."];
    },
    clients: function () {
      return ["note", "<b>Dirección del servidor para los clientes:</b> " + code(jfAddress()) +
        ". Para verlo fuera de casa no abras puertos en el router: usa una VPN (WireGuard, Tailscale)."];
    },
    sources: function () {
      return ["note", "<b>En este servidor</b> el flujo automático es Jellyseerr → Sonarr/Radarr → Prowlarr → qBittorrent → " +
        code(media()) + " → Jellyfin (" + wiki("Servidor-media", "cómo encaja") + "). Para tus discos, el escritorio HomeTempleOS " +
        "trae whipper, MakeMKV y HandBrake (" + wiki("Flujos-de-preservacion", "flujos de preservación") + ")."];
    },
    "music-metadata": function () {
      return ["note", "<b>En HomeTempleOS:</b> Lidarr para descargas, Picard/beets en el escritorio para etiquetar, y " +
        "Tracker Studio (" + a(url("tracker-studio", 4747), "abrir") + ") para música no publicada con su " +
        wiki("Tracker-Studio", "biblioteca para Jellyfin") + "."];
    },
    troubleshoot: function () {
      return ["warn", "<b>En este servidor, antes de nada:</b> mira el estado en la " + a(ctx.setup, "página de configuración") +
        " (Apps) y el registro del contenedor con " + code("docker logs jellyfin") + ". Si no ve archivos, la biblioteca debe apuntar a " +
        code("/data/Media/…") + " (no a " + code(media()) + ") y los archivos deben ser del usuario de " + code("PUID/PGID") +
        " (Ajustes). Al pedir ayuda incluye " + code("hometempleos-version") + ". Más en " + wiki("Problemas-frecuentes", "problemas frecuentes") + "."];
    }
  };

  function renderNotes() {
    Object.keys(NOTES).forEach(function (id) {
      var body = document.getElementById("content-" + id);
      if (!body) return;
      var old = body.querySelector(".mm-note");
      if (old) old.remove();
      var n = NOTES[id]();
      if (!n || !n[1]) return;
      var div = document.createElement("div");
      div.className = "notice " + n[0] + " mm-note";
      div.innerHTML = n[1];
      var title = body.querySelector(".page-title");
      if (title && title.nextSibling) body.insertBefore(div, title.nextSibling);
      else body.insertBefore(div, body.firstChild);
    });
  }

  // ---------------------------------------------------------------- page
  function renderPage() {
    var body = document.getElementById("content-hometempleos");
    if (!body) return;
    var apps = [
      ["Jellyfin", "jellyfin", 8096, "ver películas, series, música y TV"],
      ["Jellyseerr", "jellyseerr", 5055, "pedir películas y series"],
      ["Sonarr", "sonarr", 8989, "series: buscar, descargar, renombrar"],
      ["Radarr", "radarr", 7878, "películas"],
      ["Lidarr", "lidarr", 8686, "música (desactivado por defecto)"],
      ["Prowlarr", "prowlarr", 9696, "indexadores"],
      ["qBittorrent", "qbittorrent", 8080, "descargas"],
      ["Bazarr", "bazarr", 6767, "subtítulos"],
      ["Dispatcharr", "dispatcharr", 9191, "TV en directo (IPTV) para Jellyfin"],
      ["Tracker Studio", "tracker-studio", 4747, "música no publicada + biblioteca para Jellyfin"]
    ];
    var rows = apps.map(function (x) {
      var on = !ctx.enabled.length || ctx.enabled.indexOf(x[1]) >= 0;
      return "<tr><td>" + x[0] + "</td><td>" + (on ? a(url(x[1], x[2]), ":" + port(x[1], x[2])) : '<span class="cm">desactivada</span>') +
        "</td><td>" + x[3] + "</td></tr>";
    }).join("");
    var where = ctx.onServer
      ? "Estás viendo la guía desde tu servidor HomeTempleOS" + (ctx.editionName ? " (edición <b>" + esc(ctx.editionName) + "</b>" + (ctx.version ? " " + esc(ctx.version) : "") + ")" : "") + ": los enlaces llevan a sus apps."
      : ctx.onWeb
        ? "Estás viendo la versión web de la guía: cambia " + code("<ip-del-servidor>") + " por la IP de tu servidor HomeTempleOS " +
          "(desde el propio servidor, en " + code("http://<ip>:8731/jellyfin-docs/") + ", los enlaces ya van a sus apps)."
        : "Estás viendo la copia del escritorio: cambia " + code("<ip-del-servidor>") + " por la IP de tu servidor hometempleos.";
    body.innerHTML =
      '<h1 class="page-title">Jellyfin en HomeTempleOS</h1>' +
      "<p>" + where + " Esta guía (de SrJea) explica Jellyfin en general; aquí está lo que cambia en hometempleos. " +
      "En cada página verás recuadros <b>«En este servidor»</b> con lo específico.</p>" +
      (companion()
        ? '<div class="notice warn"><b>Edición companion:</b> Jellyfin no corre en este equipo; este servidor le busca, descarga ' +
          "y subtitula el contenido. Pon la URL y la API key de tu Jellyfin en " + a(ctx.setup + "/#settings", "Ajustes") +
          " y comparte " + code(media()) + " con él (" + wiki("Companion", "cómo") + ").</div>"
        : "") +
      "<h2>Puesta en marcha</h2>" +
      '<div class="steps">' +
      '<div class="step"><div class="step-body"><b>Activar y desplegar</b><br>' + a(ctx.setup, "Página de configuración") +
        " → <i>Apps</i> → Jellyfin (y las demás que quieras) → <i>Guardar y desplegar</i>.</div></div>" +
      '<div class="step"><div class="step-body"><b>Asistente de Jellyfin</b><br>Abre ' + a(jfAddress(), esc(jfAddress())) +
        ', crea el administrador y las bibliotecas con las carpetas de <a data-page="setup-wizard">esta tabla</a>.</div></div>' +
      '<div class="step"><div class="step-body"><b>API key</b><br>En Jellyfin, <i>Panel → Claves API</i>; pégala en ' +
        a(ctx.setup + "/#settings", "Ajustes → Jellyfin") + ".</div></div>" +
      '<div class="step"><div class="step-body"><b>Conectar todo</b><br>' + a(ctx.setup + "/#connect", "Conectar → Auto-conectar") +
        ": Prowlarr, Sonarr, Radarr, qBittorrent, Bazarr y los avisos a Jellyfin quedan enlazados.</div></div>" +
      "</div>" +
      "<h2>Apps de este servidor</h2>" +
      '<div class="tbl-wrap"><table class="wikitable"><tr><th>App</th><th>Dirección</th><th>Para qué</th></tr>' + rows + "</table></div>" +
      "<h2>Dónde está cada cosa</h2>" +
      '<div class="tbl-wrap"><table class="wikitable"><tr><th>Qué</th><th>Ruta</th></tr>' +
      "<tr><td>Configuración de Jellyfin</td><td>" + code(ctx.dataRoot + "/AppData/jellyfin/config") + "</td></tr>" +
      "<tr><td>Caché (se puede borrar)</td><td>" + code(ctx.dataRoot + "/AppData/jellyfin/cache") + "</td></tr>" +
      "<tr><td>Medios (en Jellyfin: " + code("/data/Media") + ", solo lectura)</td><td>" + code(media()) + "</td></tr>" +
      "<tr><td>Descargas</td><td>" + code(ctx.dataRoot + "/Downloads") + "</td></tr>" +
      "<tr><td>Definición del contenedor</td><td>" + code("/opt/hometempleos/stacks/media/compose.yml") + "</td></tr>" +
      "<tr><td>Tus cambios al contenedor</td><td>" + code("/etc/hometempleos/stacks/media.override.yml") + "</td></tr>" +
      "</table></div>" +
      "<h2>Actualizar Jellyfin</h2>" +
      "<pre>docker pull docker.io/jellyfin/jellyfin:latest</pre>" +
      "<p>y después <i>Guardar y desplegar</i> en la página de configuración (recrea el contenedor con la imagen nueva; " +
      "la configuración y las bibliotecas se conservan). Haz antes copia de " + code(ctx.dataRoot + "/AppData/jellyfin") + ".</p>" +
      "<h2>Más</h2><ul>" +
      "<li>" + wiki("Servidor-media", "Edición media") + " y " + wiki("Servidor-configuracion", "página de configuración") + " en la wiki de HomeTempleOS</li>" +
      "<li>" + wiki("IPTV", "IPTV con Dispatcharr") + " · " + wiki("Telegram", "bot de Telegram") + " · " + wiki("Tracker-Studio", "Tracker Studio") + "</li>" +
      '<li><a data-page="intro">Introducción de la guía</a> para todo lo demás de Jellyfin</li></ul>';
  }

  // ------------------------------------------------ swap the example address
  var swapped = false;
  function swapAddresses() {
    // only once, only on a server that runs Jellyfin itself (not companion)
    if (!ctx.onServer || swapped || !jfHere()) return;
    swapped = true;
    var jf = ctx.host + ":" + port("jellyfin", 8096);
    document.querySelectorAll(".page-body").forEach(function (body) {
      var w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null);
      var n;
      while ((n = w.nextNode())) {
        if (n.parentNode.closest && n.parentNode.closest(".mm-note")) continue;
        var t = n.nodeValue;
        var t2 = t.replace(/192\.168\.1\.X/g, ctx.host).replace(/localhost:8096/g, jf);
        if (t2 !== t) n.nodeValue = t2;
      }
    });
  }

  // ---------------------------------------------------------------- wiring
  function addPageAndLink() {
    var ref = document.getElementById("intro");
    if (ref && !document.getElementById("hometempleos")) {
      var page = document.createElement("div");
      page.id = "hometempleos";
      page.className = "wiki-page";
      page.style.display = "none";
      page.innerHTML = '<div class="page-header"><div class="page-tabs"><span class="page-tab active">Artículo</span></div></div>' +
        '<div class="page-body" id="content-hometempleos"></div>';
      ref.parentNode.insertBefore(page, ref);
    }
    // way back to the HomeTempleOS site / setup page (look: theme.css)
    var side = document.getElementById("mw-sidebar");
    if (side && !side.querySelector(".ht-back")) {
      var back = document.createElement("a");
      back.className = "ht-back";
      back.href = ctx.onServer ? ctx.setup + "/" : ctx.onWeb ? "../" : "#hometempleos";
      back.innerHTML = '<img src="hometempleos/logo.png" alt="" onerror="this.remove()">' +
        (ctx.onServer ? "Página de configuración" : "HomeTempleOS");
      if (back.getAttribute("href") !== "#hometempleos") side.insertBefore(back, side.firstChild);
    }
    var first = document.querySelector("#mw-sidebar .sidebar-section");
    if (first && !document.querySelector('.sidebar-link[data-page="hometempleos"]')) {
      var sec = document.createElement("div");
      sec.className = "sidebar-section";
      sec.innerHTML = '<div class="sidebar-section-title">HomeTempleOS</div>' +
        '<a class="sidebar-link" data-page="hometempleos">Jellyfin en HomeTempleOS</a>';
      first.parentNode.insertBefore(sec, first);
    }
    // land on the HomeTempleOS page unless a page was asked for
    if (!location.hash) history.replaceState(null, "", "#hometempleos");
  }

  function renderAll() { renderPage(); renderNotes(); }

  addPageAndLink();
  renderAll();
  if (ctx.onServer && window.fetch) {
    // the example-address swap waits for the server info (edition, Jellyfin port)
    fetch("/api/public", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (d) {
        ctx.edition = d.edition || ""; ctx.editionName = d.edition_name || ""; ctx.version = d.version || "";
        ctx.ports = d.ports || {}; ctx.enabled = d.enabled || []; ctx.jellyfinUrl = d.jellyfin_url || "";
        ctx.dataRoot = (d.data_root || "/DATA").replace(/\/$/, "");
        renderAll();
      }
      swapAddresses();
    }).catch(swapAddresses);
  }
})();
