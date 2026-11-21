"use strict";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
let S = null;          // last /api/state
let dirty = false;     // app toggles changed but not saved
let jobTimer = null;

async function call(path, body) {
  const r = await fetch(path, body === undefined ? {} : {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { showLogin(); throw new Error("auth"); }
  if (!r.ok && j.error) throw new Error(j.error);
  return j;
}

function showLogin() { $("#app").hidden = true; $("#login").hidden = false; $("#loginPw").focus(); }

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const r = await fetch("/api/login", { method: "POST", body: JSON.stringify({ password: $("#loginPw").value }) });
  if (r.ok) { $("#login").hidden = true; load(); }
  else $("#loginErr").textContent = "Contraseña incorrecta";
});

const fmtBytes = (n) => {
  const u = ["B", "KB", "MB", "GB", "TB"]; let i = 0;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n < 10 && i ? 1 : 0)} ${u[i]}`;
};
const STATUS = { running: "en marcha", partial: "a medias", stopped: "parado", absent: "sin desplegar", "docker-off": "docker parado" };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

async function load() {
  try { S = await call("/api/state"); } catch { return; }
  $("#app").hidden = false;
  $("#ver").textContent = [S.version, S.codename && `“${S.codename.replace(/-/g, " ")}”`].filter(Boolean).join(" ");
  $("#sub").textContent = `edición ${S.edition_name} · configuración del servidor`;
  const facts = [`IP <b>${esc(S.ip)}</b>`];
  if (S.memory) facts.push(`RAM: <b>${fmtBytes(S.memory.available)}</b> libres de ${fmtBytes(S.memory.total)}`);
  if (S.disk) facts.push(`${esc(S.disk.path)}: <b>${fmtBytes(S.disk.free)}</b> libres de ${fmtBytes(S.disk.total)}`);
  facts.push(S.docker ? "Docker <b>OK</b>" : "Docker <b>parado</b>");
  $("#facts").innerHTML = facts.map((f) => `<span class="fact">${f}</span>`).join("");
  $("#pwWarn").hidden = !S.default_password;
  if (!dirty) renderStacks();
  renderSettings();
  renderConnect();
  if (S.job.running || jobTimer) pollJob();
  if (!S.onboarded && window.Wizard && !Wizard.seen) Wizard.open();
}

function renderStacks() {
  // edition's own stack first
  const order = Object.keys(S.stacks).sort((a, b) => (a === S.edition_stack ? -1 : b === S.edition_stack ? 1 : 0));
  $("#stacks").innerHTML = order.map((st) => {
    const apps = S.apps.filter((a) => a.stack === st);
    return `<div class="card" data-stack="${st}">
      <div class="stack-head">
        <div><h2>${esc(S.stacks[st].name)}${st === S.edition_stack ? "" : ' <span class="muted" style="font-size:.8em">(opcional)</span>'}</h2>
          <p class="muted">${esc(S.stacks[st].desc)}</p></div>
        <div class="stack-actions">
          <button class="btn primary" data-deploy="${st}">Guardar y desplegar</button>
          <button class="btn" data-update="${st}" title="Descarga las versiones nuevas de las apps activadas y las reinicia">Actualizar</button>
          <button class="btn" data-stop="${st}">Parar todo</button>
        </div>
      </div>
      <div class="apps">${apps.map(appCard).join("")}</div>
    </div>`;
  }).join("");
}

function appCard(a) {
  const url = `http://${location.hostname}:${a.port}`;
  const link = a.link && a.status === "running" ? `<a href="${url}" target="_blank" rel="noopener">Abrir ↗</a>` : "";
  return `<div class="app ${a.enabled ? "" : "off"}">
    <div class="avatar" aria-hidden="true">${esc(a.name[0])}</div>
    <h3>${esc(a.name)}</h3>
    <label class="switch" title="Activar ${esc(a.name)}"><input type="checkbox" data-app="${a.id}" data-stack="${a.stack}" ${a.enabled ? "checked" : ""}><span></span></label>
    <p>${esc(a.desc)}</p>
    <div class="meta"><span><i class="dot ${a.status}"></i>${STATUS[a.status] || a.status}</span>
      <span class="muted">:${a.port}</span>${link}</div>
  </div>`;
}

function enabledMap() {
  const m = {};
  for (const st of Object.keys(S.stacks)) m[st] = [];
  $$("input[data-app]").forEach((i) => i.checked && m[i.dataset.stack].push(i.dataset.app));
  return m;
}

$("#stacks").addEventListener("change", (e) => {
  if (!e.target.matches("input[data-app]")) return;
  dirty = true;
  e.target.closest(".app").classList.toggle("off", !e.target.checked);
});

$("#stacks").addEventListener("click", async (e) => {
  const d = e.target.dataset;
  try {
    if (d.deploy) {
      await call("/api/settings", { enabled: enabledMap() });
      dirty = false;
      await startJob("/api/deploy", { stack: d.deploy });
    } else if (d.update) {
      if (!confirm("¿Buscar y aplicar versiones nuevas de las apps activadas? Se reiniciarán un momento; tus datos se conservan.")) return;
      await startJob("/api/update", { stack: d.update });
    } else if (d.stop) {
      if (!confirm("¿Parar todos los contenedores de este stack? Los datos no se borran.")) return;
      await startJob("/api/stop", { stack: d.stop });
    }
  } catch (err) { if (err.message !== "auth") alert(err.message); }
});

function renderSettings() {
  const f = $("#setForm");
  if (f.contains(document.activeElement)) return;
  for (const [k, v] of Object.entries(S.settings)) {
    const el = f.elements[k];
    if (!el) continue;
    if (el.type === "checkbox") el.checked = !!v; else el.value = v;
  }
  f.elements.jellyfin_api_key.placeholder = S.jellyfin_api_key_set ? "(guardada, sin cambios)" : "sin configurar";
  $("#tsSettings").hidden = !S.tracker.available;
  f.elements.tracker_password.value = S.tracker.password || "";
  $("#ports").innerHTML = S.apps.map((a) =>
    `<label>${esc(a.name)}<input type="number" min="1" max="65535" name="port:${a.port_var}" value="${a.port}"></label>`).join("");
}

$("#setForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, body = { ports: {} };
  for (const el of f.elements) {
    if (!el.name) continue;
    if (el.name.startsWith("port:")) body.ports[el.name.slice(5)] = Number(el.value);
    else if (el.type === "checkbox") body[el.name] = el.checked;
    else body[el.name] = el.value;
  }
  try { await call("/api/settings", body); $("#setMsg").textContent = "Guardado. Vuelve a desplegar para aplicarlo."; load(); }
  catch (err) { $("#setMsg").textContent = err.message; }
});

$("#pwForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  try { await call("/api/password", { password: e.target.elements.password.value }); $("#pwMsg").textContent = "Cambiada."; e.target.reset(); load(); }
  catch (err) { $("#pwMsg").textContent = err.message; }
});

function renderConnect() {
  const app = (id) => S.apps.find((a) => a.id === id) || {};
  // a Jellyfin on another machine can't use "localhost": give it the LAN IP
  const host = /^(localhost|127\.|\[?::1\]?$)/.test(location.hostname) && S.ip ? S.ip : location.hostname;
  const jf = S.settings.jellyfin_url;
  $("#jfHint").innerHTML = (jf
    ? `Jellyfin: <code>${esc(jf)}</code> ${S.jellyfin_api_key_set ? "(con API key)" : "— falta la API key en Ajustes"}.`
    : (app("jellyfin").enabled ? "" : "Sin Jellyfin configurado: ponlo en Ajustes para que se refresque solo tras cada descarga.")) +
    (S.docs && S.docs.jellyfin ? ` <a href="/jellyfin-docs/" target="_blank" rel="noopener">Guía de Jellyfin (offline)</a>` : "");
  $("#jfDocsLink").hidden = !(S.docs && S.docs.jellyfin);
  const d = app("dispatcharr"), m = app("meowtv");
  $("#iptvCard").hidden = !d.enabled && !m.enabled;
  $("#iptvHint").innerHTML = d.enabled
    ? `En Jellyfin → Panel → TV en directo añade un sintonizador <b>M3U</b> con
       <code>http://${esc(host)}:${d.port}/output/m3u</code> y una guía <b>XMLTV</b> con
       <code>http://${esc(host)}:${d.port}/output/epg</code> (o un sintonizador HDHomeRun en
       <code>http://${esc(host)}:${d.port}/hdhr/</code>).`
    : "";
  const dReady = d.enabled && d.status === "running";
  $("#listsForm").hidden = !dReady;
  const lbox = $("#iptvLists");
  if (!lbox.querySelector("input")) {
    lbox.insertAdjacentHTML("beforeend", Object.entries(S.iptv_lists).map(([k, l]) =>
      `<label title="${esc(l.m3u)}"><input type="checkbox" name="list" value="${k}"> ${esc(l.desc)}</label>`).join(""));
  }
  const meowBox = lbox.querySelector('input[value="meowtv"]');
  if (meowBox) { meowBox.disabled = !(m.enabled && m.status === "running"); if (meowBox.disabled) meowBox.checked = false; }
  $("#meowHint").innerHTML = !dReady
    ? "Despliega Dispatcharr para añadirle listas desde aquí."
    : `Usa el usuario admin que creaste en la web de Dispatcharr (no se guarda).` +
      (m.enabled ? ` Estado de meowtv: <a href="http://${esc(host)}:${m.port}/" target="_blank" rel="noopener">:${m.port}</a>`
                 : " La lista de gatos necesita la app meowtv (desactivada; actívala en Apps).");
  renderTracker(host, app("tracker-studio"), app);
  const tg = S.telegram;
  $("#tgActions").hidden = !tg.configured;
  $("#tgForm").elements.token.placeholder = tg.configured ? "(guardado; pega otro para cambiarlo)" : "123456789:AA...";
  $("#tgState").innerHTML = !tg.configured ? "Sin bot configurado."
    : `Bot ${tg.username ? `<b>@${esc(tg.username)}</b>` : ""} ${tg.running ? "conectado" : "sin conexión"}` +
      (tg.error ? ` <span class="err">(${esc(tg.error)})</span>` : "") +
      `. Chats vinculados: <b>${tg.chats}</b>. Para vincular otro, envíale:
       <code>/vincular ${esc(tg.pair_code)}</code>` +
      (tg.chats ? ". Pulsa Auto-conectar para que Sonarr/Radarr/Lidarr avisen por aquí." : "");
  $("#qbitPw").innerHTML = S.qbit_password
    ? `Contraseña temporal de qBittorrent (usuario <code>admin</code>): <code>${esc(S.qbit_password)}</code> — cámbiala en su web.`
    : "";
  const smb = S.samba || {};
  const shares = ["DATA", "Media", "Photos", "Documents", "Backups"];
  if (!smb.available) { $("#smbState").textContent = "Samba no está instalado en este sistema."; $("#smbForm").hidden = true; return; }
  $("#smbState").innerHTML = smb.shares && smb.shares.length
    ? `Compartiendo <b>${smb.shares.map(esc).join(", ")}</b> para <b>${esc(smb.user || "")}</b>. Desde Windows: <code>\\\\${esc(S.ip)}\\${esc(smb.shares[0])}</code>`
    : "Aún no hay carpetas compartidas.";
  const box = $("#smbShares");
  if (!box.querySelector("input")) {
    box.insertAdjacentHTML("beforeend", shares.map((s) =>
      `<label><input type="checkbox" name="share" value="${s}" ${(smb.shares || ["Media", "Photos", "Documents"]).includes(s) ? "checked" : ""}> ${s}</label>`).join(""));
  }
}

$("#smbForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  try {
    await startJob("/api/samba", { user: f.elements.user.value, password: f.elements.password.value,
      shares: $$("input[name=share]:checked", f).map((i) => i.value) });
    f.elements.password.value = "";
  } catch (err) { if (err.message !== "auth") alert(err.message); }
});

$("#listsForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target;
  const lists = $$("input[name=list]:checked", f).map((i) => i.value);
  if (!lists.length) { alert("Marca al menos una lista."); return; }
  try {
    await startJob("/api/dispatcharr-lists", { user: f.elements.user.value, password: f.elements.password.value, lists });
    f.elements.password.value = "";
  } catch (err) { if (err.message !== "auth") alert(err.message); }
});

// Tracker Studio: the one on this box, or a remote one (when Jellyfin lives on
// another machine this box is a helper and usually links to that one)
function renderTracker(host, t, app) {
  const ts = S.tracker, remote = !!S.settings.jellyfin_url && !t.enabled;
  $("#tsCard").hidden = !ts.available && !remote;
  $("#tsLocal").innerHTML = t.enabled
    ? `En este equipo: <a href="http://${esc(host)}:${t.port}/" target="_blank" rel="noopener">http://${esc(host)}:${t.port}</a>
       · usuario: cualquiera · contraseña: <code>${esc(ts.password)}</code> (cámbiala en Ajustes).` +
      (t.status === "running" ? "" : " Aún no está en marcha: despliega el stack media (la primera vez se construye, unos minutos).") +
      `<br>Biblioteca para Jellyfin: en Tracker Studio → Exportar → <i>Biblioteca para Jellyfin</i>. Se copia a
       <code>${esc(S.settings.data_root)}/Media/Tracker-Studio</code> y ` +
      (S.jellyfin_api_key_set && (S.settings.jellyfin_url || app("jellyfin").enabled)
        ? "se crea y actualiza sola la biblioteca de música en Jellyfin."
        : app("jellyfin").enabled
          ? "para que cree y actualice sola la biblioteca en Jellyfin, pon la API key de Jellyfin en Ajustes y vuelve a desplegar."
          : "para que cree y actualice sola la biblioteca, pon la URL y la API key de tu Jellyfin en Ajustes y vuelve a desplegar.") +
      (S.settings.jellyfin_url
        ? ` Como Jellyfin está en otra máquina, tiene que ver esa carpeta (compártela con Samba: <i>Media</i>) e indica cómo la ve en
           Tracker Studio → Ajustes → Jellyfin → <i>Esa carpeta vista desde Jellyfin</i>.` : "")
    : (remote && ts.available ? "No está instalado en este equipo (puedes activarlo en Apps si quieres); lo normal es conectarse al de otro equipo:" : "");
  $("#tsRemote").hidden = !remote;
  if (!remote) return;
  const f = $("#tsForm");
  if (!f.contains(document.activeElement)) f.elements.url.value = ts.remote_url || "";
  $("#tsState").innerHTML = ts.remote_url
    ? `Conectado a <a href="${esc(ts.remote_url)}/" target="_blank" rel="noopener"><b>${esc(ts.remote_url)}</b> ↗</a>
       (usuario: cualquiera, contraseña: la de ese equipo).`
    : "Sin conectar.";
}

async function trackerConnect(url) {
  try {
    const r = await call("/api/tracker/remote", { url });
    if (r.mode === "local") alert("Ese Tracker Studio solo acepta su propio equipo: ábrelo a la red allí (menú → Tracker Studio: abrir a la red) y vuelve a conectar.");
    load();
  } catch (err) { if (err.message !== "auth") alert(err.message); }
}
$("#tsForm").addEventListener("submit", (e) => { e.preventDefault(); trackerConnect(e.target.elements.url.value.trim()); });
$("#tsScan").addEventListener("click", async () => {
  const btn = $("#tsScan"), ul = $("#tsFound");
  btn.disabled = true; ul.innerHTML = "<li class=\"muted\">Buscando en la red…</li>";
  try {
    const r = await call("/api/tracker/discover", {});
    const found = r.found.filter((x) => !x.self);
    ul.innerHTML = found.length ? found.map((x) =>
      `<li><code>${esc(x.url)}</code> ` + (x.mode === "password"
        ? `<button class="btn small" data-url="${esc(x.url)}">Usar este</button>`
        : `<span class="muted">solo acepta su propio equipo: ábrelo a la red allí</span>`) + "</li>").join("")
      : "<li class=\"muted\">No se ha encontrado ninguno (¿está abierto y en la misma red?). Escribe la dirección a mano.</li>";
  } catch (err) { ul.innerHTML = ""; if (err.message !== "auth") alert(err.message); }
  btn.disabled = false;
});
$("#tsFound").addEventListener("click", (e) => { const u = e.target.dataset && e.target.dataset.url; if (u) trackerConnect(u); });

$("#tgForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const t = e.target.elements.token.value.trim();
  if (!t) return;
  try { await call("/api/telegram", { token: t }); e.target.reset(); load(); } catch (err) { if (err.message !== "auth") alert(err.message); }
});
$("#tgTest").addEventListener("click", async () => {
  try { await call("/api/telegram/test", {}); alert("Enviado."); } catch (err) { if (err.message !== "auth") alert(err.message); }
});
$("#tgUnlink").addEventListener("click", async () => {
  if (!confirm("¿Desvincular todos los chats? Tendrán que volver a enviar /vincular.")) return;
  try { await call("/api/telegram", { unlink: true }); load(); } catch (err) { if (err.message !== "auth") alert(err.message); }
});
$("#tgRemove").addEventListener("click", async () => {
  if (!confirm("¿Quitar el bot? Se borra el token.")) return;
  try { await call("/api/telegram", { token: "" }); load(); } catch (err) { if (err.message !== "auth") alert(err.message); }
});

$("#wireBtn").addEventListener("click", async () => {
  try { await startJob("/api/wire", {}); } catch (err) { if (err.message !== "auth") alert(err.message); }
});

async function startJob(path, body) {
  await call(path, body);
  $("#job").hidden = false;
  pollJob();
}

async function pollJob() {
  clearTimeout(jobTimer);
  let j; try { j = await call("/api/log"); } catch { return; }
  $("#job").hidden = false;
  $("#jobName").textContent = j.name;
  const st = $("#jobState");
  st.textContent = j.running ? "en curso…" : j.ok ? "hecho" : "con errores";
  st.className = "pill " + (j.running ? "" : j.ok ? "ok" : "bad");
  const pre = $("#jobLog"), atBottom = pre.scrollTop + pre.clientHeight >= pre.scrollHeight - 20;
  pre.textContent = j.log.join("\n");
  if (atBottom) pre.scrollTop = pre.scrollHeight;
  $$("[data-deploy],[data-update],[data-stop],#wireBtn").forEach((b) => (b.disabled = j.running));
  if (j.running) jobTimer = setTimeout(pollJob, 1200);
  else { jobTimer = null; load(); }
}
$("#jobClose").addEventListener("click", () => { $("#job").hidden = true; });

$("#tabs").addEventListener("click", (e) => { if (e.target.dataset.tab) switchTab(e.target.dataset.tab); });
$("#pwWarn").addEventListener("click", (e) => e.target.dataset.tab && switchTab(e.target.dataset.tab));
function switchTab(t) {
  if (!t || !$(`#tab-${t}`)) return;
  $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
  $$("main > section").forEach((s) => (s.hidden = s.id !== `tab-${t}`));
  history.replaceState(null, "", `#${t}`);
}
// deep links (#apps, #connect, #settings) - the offline docs link straight to a tab
switchTab(location.hash.slice(1));
window.addEventListener("hashchange", () => switchTab(location.hash.slice(1)));

load();
setInterval(() => { if (!jobTimer && !document.hidden) load(); }, 10000);
