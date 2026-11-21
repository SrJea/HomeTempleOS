"use strict";
// First-run assistant, in the spirit of macOS Setup Assistant: one question per
// screen, big friendly choices, everything else keeps its sensible default.
// Uses app.js globals: $, call, esc, S, load, fmtBytes.
const Wizard = (() => {
  // what people want -> the apps that do it (only apps this ISO ships are used)
  const GOALS = [
    { id: "series", name: "Series y películas", desc: "Tu propio Netflix: Jellyfin en la tele, el móvil y el navegador, y descargas automáticas.",
      apps: ["jellyfin", "jellyseerr", "sonarr", "radarr", "prowlarr", "qbittorrent", "bazarr", "flaresolverr"], color: "#4e6a3b" },
    { id: "musica", name: "Música", desc: "Tu discoteca ordenada y en Jellyfin, con portadas y letras.",
      apps: ["jellyfin", "lidarr", "prowlarr", "qbittorrent"], color: "#6b5b3b" },
    { id: "tv", name: "Televisión", desc: "Canales IPTV en Jellyfin con guía de programación.",
      apps: ["jellyfin", "dispatcharr"], color: "#3b5b6b" },
    { id: "fotos", name: "Fotos del móvil", desc: "Copia automática de fotos y vídeos, con caras y búsqueda (Immich).",
      apps: ["immich"], color: "#6b3b52" },
    { id: "nube", name: "Tu nube", desc: "Archivos, calendario y contactos en tu casa (Nextcloud).",
      apps: ["nextcloud"], color: "#3b4f6b" },
    { id: "archivos", name: "Carpetas compartidas", desc: "Explorador web y sincronización entre tus equipos.",
      apps: ["filebrowser", "syncthing"], color: "#5b6b3b" },
    { id: "copias", name: "Copias de seguridad", desc: "Copias cifradas y avisos si un disco empieza a fallar.",
      apps: ["duplicati", "scrutiny"], color: "#6b4a3b" },
    { id: "domotica", name: "Domótica", desc: "Luces, enchufes y sensores sin depender de la nube (Home Assistant).",
      apps: ["homeassistant"], color: "#c28a2f" },
    { id: "ia", name: "IA local", desc: "Un chat de IA que funciona en tu servidor; nada sale de casa.",
      apps: ["open-webui"], color: "#3b6b5e", ram: 12 },
  ];
  const STEPS = ["welcome", "password", "goals", "basics", "install", "done"];
  let step = 0, chosen = new Set(), basics = {}, pw = "", seen = false, polling = null;

  const appIds = () => new Set(S.apps.map((a) => a.id));
  // "Jellyfin en otro equipo": this box only searches and downloads for it
  const goalApps = (g) => g.apps.filter((a) => appIds().has(a) && !(basics.remote && a === "jellyfin"));
  const goals = () => GOALS.filter((g) => goalApps(g).length);
  const ramGB = () => (S.memory ? S.memory.total / 2 ** 30 : 0);

  function open() {
    seen = true; Wizard.seen = true;
    const on = new Set(S.apps.filter((a) => a.enabled).map((a) => a.id));
    chosen = new Set(goals().filter((g) => goalApps(g).every((a) => on.has(a))).map((g) => g.id));
    basics = { tz: S.settings.tz, data_root: S.settings.data_root, remote: !!S.settings.jellyfin_url,
               jellyfin_url: S.settings.jellyfin_url || "", low_memory: !!S.settings.low_memory };
    step = 0; render(); $("#wizard").hidden = false;
  }
  function close(done) {
    clearTimeout(polling);
    $("#wizard").hidden = true;
    if (done) call("/api/onboarded", { done: true }).catch(() => {}).then(load);
  }

  const icon = (g) => `<span class="wiz-icon" style="background:${g.color}">${esc(g.name[0])}</span>`;
  const screens = {
    welcome: () => `
      <img src="logo.png" alt="" class="wiz-logo" onerror="this.remove()">
      <h1 id="wizTitle">Bienvenido a HomeTempleOS</h1>
      <p class="wiz-lead">Tus series, tus datos, tu servidor.</p>
      <p class="muted">Vamos a dejarlo listo en unos pocos pasos: una contraseña, qué quieres hacer con él
        y listo. Todo se puede cambiar después.</p>
      <p class="wiz-facts">Edición <b>${esc(S.edition_name)}</b>${S.version ? ` · versión ${esc(S.version)}` : ""}
        · IP <b>${esc(S.ip)}</b>${S.memory ? ` · ${fmtBytes(S.memory.total)} de RAM` : ""}</p>`,
    password: () => `
      <h1 id="wizTitle">Elige una contraseña</h1>
      <p class="muted">Protege esta página de configuración. La de fábrica (<code>live</code>) la conoce todo el mundo.</p>
      ${S.default_password ? `
      <label class="wiz-field">Contraseña nueva<input type="password" id="wizPw" autocomplete="new-password" value="${esc(pw)}"></label>
      <label class="wiz-field">Repítela<input type="password" id="wizPw2" autocomplete="new-password" value="${esc(pw)}"></label>
      <p class="err" id="wizErr"></p>` : `<p class="wiz-ok">Ya tienes una contraseña propia. Puedes seguir.</p>`}`,
    goals: () => `
      <h1 id="wizTitle">¿Qué quieres hacer con tu servidor?</h1>
      <p class="muted">Elige todo lo que te interese. Instalamos y conectamos las apps por ti.</p>
      <div class="wiz-goals">${goals().map((g) => `
        <button type="button" class="wiz-goal${chosen.has(g.id) ? " on" : ""}" data-goal="${g.id}" aria-pressed="${chosen.has(g.id)}">
          ${icon(g)}<span><b>${esc(g.name)}</b><small>${esc(g.desc)}${g.ram && ramGB() && ramGB() < g.ram
            ? ` <em>Este equipo tiene ${Math.round(ramGB())} GB; irá lenta.</em>` : ""}</small></span>
        </button>`).join("")}</div>`,
    basics: () => `
      <h1 id="wizTitle">Casi listo</h1>
      <p class="muted">Lo hemos rellenado por ti; normalmente no hay que tocar nada.</p>
      <label class="wiz-field">Zona horaria<input id="wizTz" value="${esc(basics.tz)}"></label>
      <label class="wiz-field">Carpeta de datos (películas, fotos, copias…)<input id="wizRoot" value="${esc(basics.data_root)}"></label>
      ${usesJellyfin() ? `
      <label class="wiz-check"><input type="checkbox" id="wizRemote" ${basics.remote ? "checked" : ""}>
        <span><b>Mi Jellyfin está en otro equipo</b><small>Este servidor solo busca y descarga para él; Jellyfin no se instala aquí.</small></span></label>
      <label class="wiz-field" id="wizJfBox" ${basics.remote ? "" : "hidden"}>Dirección de ese Jellyfin<input id="wizJf" placeholder="http://192.168.1.20:8096" value="${esc(basics.jellyfin_url)}"></label>` : ""}
      <label class="wiz-check"><input type="checkbox" id="wizLite" ${basics.low_memory ? "checked" : ""}>
        <span><b>Modo ligero</b><small>Para equipos de 2 a 4 GB: menos procesos y memoria limitada por app.${ramGB() && ramGB() <= 4.4 ? " Recomendado en este equipo." : ""}</small></span></label>
      <p class="muted">Se van a instalar: <b id="wizList">${esc(appNames())}</b>.</p>`,
    install: () => `
      <h1 id="wizTitle">Instalando…</h1>
      <p class="muted">Descargando y arrancando las apps. La primera vez tarda unos minutos, según tu conexión.</p>
      <div class="wiz-bar"><span></span></div>
      <pre class="wiz-log" id="wizLog"></pre>`,
    done: () => {
      const on = S.apps.filter((a) => a.enabled && a.link);
      return `
      <img src="logo.png" alt="" class="wiz-logo" onerror="this.remove()">
      <h1 id="wizTitle">Todo listo</h1>
      <p class="muted">Tus apps ya están funcionando. Guarda esta página en favoritos: <code>http://${esc(S.ip)}:8731</code></p>
      <div class="wiz-links">${on.map((a) => `<a class="wiz-link" target="_blank" rel="noopener"
        href="http://${esc(S.ip)}:${a.port}/"><b>${esc(a.name)}</b><small>:${a.port}</small></a>`).join("") || "<p>No has elegido ninguna app.</p>"}</div>
      <p class="muted">¿Primeros pasos? La <a href="/wiki/" target="_blank" rel="noopener">wiki</a> lo explica todo, sin internet.</p>`;
    },
  };
  const usesJellyfin = () => goals().some((g) => chosen.has(g.id) && g.apps.includes("jellyfin")) && appIds().has("jellyfin");
  const appNames = () => selectedApps().map((a) => S.apps.find((x) => x.id === a).name).join(", ") || "nada";
  function selectedApps() {
    const out = new Set();
    goals().filter((g) => chosen.has(g.id)).forEach((g) => goalApps(g).forEach((a) => out.add(a)));
    return [...out];
  }

  function render() {
    const name = STEPS[step];
    $("#wizBody").innerHTML = screens[name]();
    $("#wizDots").innerHTML = STEPS.map((_, i) => `<span class="${i === step ? "on" : i < step ? "past" : ""}"></span>`).join("");
    $("#wizBack").hidden = step === 0 || name === "install" || name === "done";
    $("#wizSkip").hidden = name === "install" || name === "done";
    const next = $("#wizNext");
    next.hidden = name === "install";
    next.textContent = { welcome: "Empezar", basics: "Instalar", done: "Ir al panel" }[name] || "Continuar";
    if (name === "goals") $$(".wiz-goal").forEach((b) => b.addEventListener("click", () => {
      chosen.has(b.dataset.goal) ? chosen.delete(b.dataset.goal) : chosen.add(b.dataset.goal);
      b.classList.toggle("on"); b.setAttribute("aria-pressed", chosen.has(b.dataset.goal));
    }));
    const rem = $("#wizRemote");
    if (rem) rem.addEventListener("change", () => {
      basics.remote = rem.checked; $("#wizJfBox").hidden = !rem.checked;
      $("#wizList").textContent = appNames();
    });
    const first = $("#wizBody input"); if (first) first.focus();
  }

  async function next() {
    const name = STEPS[step];
    try {
      if (name === "password" && S.default_password) {
        pw = $("#wizPw").value;
        if (pw.length < 6) throw new Error("Mínimo 6 caracteres");
        if (pw !== $("#wizPw2").value) throw new Error("Las dos contraseñas no coinciden");
        await call("/api/password", { password: pw });
        S.default_password = false;
      }
      if (name === "basics") {
        basics.tz = $("#wizTz").value.trim(); basics.data_root = $("#wizRoot").value.trim();
        basics.low_memory = $("#wizLite").checked;
        const rem = $("#wizRemote");
        basics.remote = !!(rem && rem.checked);
        let jf = basics.remote ? $("#wizJf").value.trim() : "";
        if (basics.remote && !jf) throw new Error("Escribe la dirección de tu Jellyfin, por ejemplo http://192.168.1.20:8096");
        if (jf && !/^https?:\/\//.test(jf)) jf = "http://" + jf;
        const sel = new Set(selectedApps()), enabled = {};
        for (const st of Object.keys(S.stacks))
          enabled[st] = S.apps.filter((a) => a.stack === st && (sel.has(a.id) || (a.enabled && !goalOwned(a.id)))).map((a) => a.id);
        await call("/api/settings", { tz: basics.tz, data_root: basics.data_root, low_memory: basics.low_memory,
                                      jellyfin_url: jf, enabled });
        step++; render(); return install();
      }
      if (name === "done") return close(true);
    } catch (e) {
      const err = $("#wizErr"); if (err) err.textContent = e.message; else alert(e.message);
      return;
    }
    step++; render();
  }
  // apps that some goal controls; others (e.g. Tracker Studio) keep their state
  const goalOwned = (id) => GOALS.some((g) => g.apps.includes(id));

  async function install() {
    try { await call("/api/deploy-all", {}); } catch (e) { $("#wizLog").textContent = e.message; }
    const tick = async () => {
      let j; try { j = await call("/api/log"); } catch { return; }
      const pre = $("#wizLog");
      if (pre) { pre.textContent = j.log.slice(-12).join("\n"); pre.scrollTop = pre.scrollHeight; }
      if (j.running) { polling = setTimeout(tick, 1500); return; }
      S = await call("/api/state");
      if (j.ok) { step++; render(); }
      else {
        $("#wizTitle").textContent = "Algo no ha ido bien";
        $("#wizBody > .muted").textContent = "Las apps que hayan arrancado ya funcionan. Revisa el registro y vuelve a "
          + "pulsar «Guardar y desplegar» en el panel; si no hay internet, conéctalo primero.";
        $(".wiz-bar").remove();
        const n = $("#wizNext"); n.hidden = false; n.textContent = "Ir al panel"; n.onclick = () => close(true);
      }
    };
    tick();
  }

  $("#wizNext").addEventListener("click", () => { if (!$("#wizNext").onclick) next(); });
  $("#wizBack").addEventListener("click", () => { if (step > 0) { step--; render(); } });
  $("#wizSkip").addEventListener("click", () => close(true));
  document.addEventListener("keydown", (e) => {
    if (!$("#wizard").hidden && e.key === "Enter" && e.target.tagName !== "BUTTON") { e.preventDefault(); $("#wizNext").click(); }
  });
  return { open, seen };
})();
window.Wizard = Wizard;
