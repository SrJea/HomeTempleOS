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
  $("#sub").textContent = `edición ${S.stacks[S.edition].name} · configuración del servidor`;
  const facts = [`IP <b>${esc(S.ip)}</b>`];
  if (S.disk) facts.push(`${esc(S.disk.path)}: <b>${fmtBytes(S.disk.free)}</b> libres de ${fmtBytes(S.disk.total)}`);
  facts.push(S.docker ? "Docker <b>OK</b>" : "Docker <b>parado</b>");
  $("#facts").innerHTML = facts.map((f) => `<span class="fact">${f}</span>`).join("");
  $("#pwWarn").hidden = !S.default_password;
  if (!dirty) renderStacks();
  renderSettings();
  renderConnect();
  if (S.job.running || jobTimer) pollJob();
}

function renderStacks() {
  // edition's own stack first
  const order = Object.keys(S.stacks).sort((a, b) => (a === S.edition ? -1 : b === S.edition ? 1 : 0));
  $("#stacks").innerHTML = order.map((st) => {
    const apps = S.apps.filter((a) => a.stack === st);
    return `<div class="card" data-stack="${st}">
      <div class="stack-head">
        <div><h2>${esc(S.stacks[st].name)}${st === S.edition ? "" : ' <span class="muted" style="font-size:.8em">(opcional)</span>'}</h2>
          <p class="muted">${esc(S.stacks[st].desc)}</p></div>
        <div class="stack-actions">
          <button class="btn primary" data-deploy="${st}">Guardar y desplegar</button>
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
    } else if (d.stop) {
      if (!confirm("¿Parar todos los contenedores de este stack? Los datos no se borran.")) return;
      await startJob("/api/stop", { stack: d.stop });
    }
  } catch (err) { if (err.message !== "auth") alert(err.message); }
});

function renderSettings() {
  const f = $("#setForm");
  if (f.contains(document.activeElement)) return;
  for (const [k, v] of Object.entries(S.settings)) if (f.elements[k]) f.elements[k].value = v;
  $("#ports").innerHTML = S.apps.map((a) =>
    `<label>${esc(a.name)}<input type="number" min="1" max="65535" name="port:${a.port_var}" value="${a.port}"></label>`).join("");
}

$("#setForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, body = { ports: {} };
  for (const el of f.elements) {
    if (!el.name) continue;
    if (el.name.startsWith("port:")) body.ports[el.name.slice(5)] = Number(el.value);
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
  $$("[data-deploy],[data-stop],#wireBtn").forEach((b) => (b.disabled = j.running));
  if (j.running) jobTimer = setTimeout(pollJob, 1200);
  else { jobTimer = null; load(); }
}
$("#jobClose").addEventListener("click", () => { $("#job").hidden = true; });

$("#tabs").addEventListener("click", (e) => switchTab(e.target.dataset.tab));
$("#pwWarn").addEventListener("click", (e) => e.target.dataset.tab && switchTab(e.target.dataset.tab));
function switchTab(t) {
  if (!t) return;
  $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
  $$("main > section").forEach((s) => (s.hidden = s.id !== `tab-${t}`));
}

load();
setInterval(() => { if (!jobTimer && !document.hidden) load(); }, 10000);
