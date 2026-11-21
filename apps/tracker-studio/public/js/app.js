/* Tracker Studio — interfaz. El mismo archivo funciona como editor local y como web publicada (solo lectura). */
(() => {
  'use strict';

  const STATIC = !!window.__STATIC__;
  const PAGE = 150;

  // ---------------------------------------------------------------- utilidades
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ts:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ts:' + k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
  };

  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20"/>',
    lyrics: '<path d="M4 6h16M4 12h10M4 18h7"/><circle cx="18" cy="17" r="2.5"/><path d="M20.5 17V10"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    export: '<path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
    rocket: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1zM12 15l-3-3a22 22 0 0 1 2-4A13 13 0 0 1 22 2c0 2.7-.8 7.5-6 11a22 22 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
  };
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24">${ICONS[n] || ''}</svg>`;
  const PLAY_SVG = '<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>';
  const PAUSE_SVG = '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  const PREV_SVG = '<svg class="i" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M6 5h2v14H6zM20 5v14L9 12z"/></svg>';
  const NEXT_SVG = '<svg class="i" viewBox="0 0 24 24" style="fill:currentColor;stroke:none"><path d="M16 5h2v14h-2zM4 5v14l11-7z"/></svg>';

  const fmtTime = (s) => {
    if (!isFinite(s) || s < 0) s = 0;
    s = Math.floor(s);
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}` : `${m}:${String(r).padStart(2, '0')}`;
  };
  const fmtSize = (b) => (b > 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  const fmtDate = (v) => {
    if (!v) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
      const d = new Date(v + 'T12:00:00');
      if (!isNaN(d)) return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
    }
    return v;
  };
  const domain = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
  const linkify = (html) => html.replace(/https?:\/\/[^\s<]+[^\s<.,;:)!?]/g, (u) => `<a href="${u}" target="_blank" rel="noopener">${u}</a>`);

  function parseLrc(lrc) {
    const out = [];
    for (const raw of String(lrc || '').split(/\r?\n/)) {
      const stamps = [...raw.matchAll(/\[(\d{1,3}):(\d{1,2}(?:[.:]\d{1,3})?)\]/g)];
      if (!stamps.length) continue;
      const text = raw.replace(/\[[^\]]*\]/g, '').trim();
      for (const m of stamps) out.push({ t: parseInt(m[1], 10) * 60 + parseFloat(m[2].replace(':', '.')), text });
    }
    return out.sort((a, b) => a.t - b.t);
  }
  const lrcStamp = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`; };
  const lrcToText = (lrc) => String(lrc || '').split(/\r?\n/).map((l) => l.replace(/\[[^\]]*\]/g, '').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();

  // ---------------------------------------------------------------- red
  async function api(method, url, body) {
    const opts = { method, headers: {} };
    if (body instanceof FormData) opts.body = body;
    else if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
    const res = await fetch(url, opts);
    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('json') ? await res.json() : await res.text();
    if (!res.ok) throw new Error((data && data.error) || data || res.statusText);
    return data;
  }

  function uploadForm(url, form, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', url);
      xhr.upload.onprogress = (e) => e.lengthComputable && onProgress && onProgress(e.loaded / e.total);
      xhr.onload = () => {
        let data; try { data = JSON.parse(xhr.responseText); } catch { data = { error: xhr.responseText }; }
        xhr.status < 300 ? resolve(data) : reject(new Error(data.error || `Error ${xhr.status}`));
      };
      xhr.onerror = () => reject(new Error('Error de red al subir'));
      xhr.send(form);
    });
  }

  function pollJob(id, onUpdate) {
    return new Promise((resolve, reject) => {
      const tick = async () => {
        try {
          const j = await api('GET', `api/jobs/${id}`);
          onUpdate && onUpdate(j);
          if (j.status === 'done') resolve(j.result);
          else if (j.status === 'error') reject(new Error(j.error));
          else setTimeout(tick, 800);
        } catch (e) { reject(e); }
      };
      tick();
    });
  }

  // ---------------------------------------------------------------- estado
  const S = {
    projects: [], project: null, eraMap: new Map(), sectionId: null, eraId: 'all',
    q: '', avail: new Set(), quality: new Set(), extra: new Set(), sort: store.get('sort', 'era'),
    list: [], rendered: 0, openId: null, settings: null, system: null,
  };
  const searchCache = new WeakMap();

  function indexProject() {
    const p = S.project;
    S.eraMap = new Map(p.eras.map((e, i) => [e.id, { ...e, order: i }]));
    if (!p.sections.some((s) => s.id === S.sectionId)) S.sectionId = p.sections[0] && p.sections[0].id;
    if (S.eraId !== 'all' && S.eraId !== 'none' && !S.eraMap.has(S.eraId)) S.eraId = 'all';
    document.documentElement.style.setProperty('--accent', p.accent || '#e24a7c');
  }
  const optColor = (kind, name) => {
    const o = (S.project[kind + 'Options'] || []).find((x) => x.name === name);
    return o ? o.color : '#9ca3af';
  };
  const mediaUrl = (pid, f) => (STATIC ? `media/${encodeURIComponent(f.stored)}` : `media/${pid}/media/${encodeURIComponent(f.stored)}`);
  const coverUrl = (pid, era) => (era && era.cover ? (STATIC ? `covers/${encodeURIComponent(era.cover)}` : `media/${pid}/covers/${encodeURIComponent(era.cover)}`) : '');
  const findTrack = (id) => S.project && S.project.tracks.find((t) => t.id === id);
  const playableFiles = (t) => (STATIC && !S.project.hasMedia ? [] : t.files || []);

  function searchKey(t) {
    let k = searchCache.get(t);
    if (!k) {
      k = norm([t.title, t.subtitle, (t.altNames || []).join(' '), t.notes, (t.tags || []).join(' '), t.lyrics ? t.lyrics.text || t.lyrics.lrc : '', (t.files || []).map((f) => f.name).join(' ')].join(' \u0001 '));
      searchCache.set(t, k);
    }
    return k;
  }

  function computeList() {
    const p = S.project;
    const terms = norm(S.q).split(/\s+/).filter(Boolean);
    const list = p.tracks.filter((t) => {
      if (t.sectionId !== S.sectionId) return false;
      if (S.eraId === 'none' ? S.eraMap.has(t.eraId) : S.eraId !== 'all' && t.eraId !== S.eraId) return false;
      if (S.avail.size && !S.avail.has(t.availability || '—')) return false;
      if (S.quality.size && !S.quality.has(t.quality || '—')) return false;
      if (S.extra.has('starred') && !t.starred) return false;
      if (S.extra.has('ai') && !t.ai) return false;
      if (S.extra.has('noai') && t.ai) return false;
      if (S.extra.has('audio') && !playableFiles(t).length) return false;
      if (S.extra.has('lyrics') && !(t.lyrics && (t.lyrics.text || t.lyrics.lrc))) return false;
      if (terms.length) { const k = searchKey(t); if (!terms.every((w) => k.includes(w))) return false; }
      return true;
    });
    const eraOrder = (t) => { const e = S.eraMap.get(t.eraId); return e ? e.order : 1e9; };
    const byTitle = (a, b) => a.title.localeCompare(b.title, 'es', { sensitivity: 'base', numeric: true });
    const cmp = {
      era: (a, b) => eraOrder(a) - eraOrder(b) || byTitle(a, b),
      title: byTitle,
      leak: (a, b) => (b.leakDate || '').localeCompare(a.leakDate || '') || byTitle(a, b),
      recent: (a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''),
    }[S.sort] || byTitle;
    S.list = list.sort(cmp);
  }

  // ---------------------------------------------------------------- toasts, menús y modales
  function toast(msg, type = '', ms = 3200) {
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.remove(), ms);
    return el;
  }
  const fail = (e) => toast(e.message || String(e), 'error', 6000);

  async function copyText(text, msg = 'Copiado') {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch { /* nada */ } ta.remove();
    }
    toast(msg, 'success');
  }

  document.addEventListener('click', (e) => {
    for (const dd of $$('.dd.open')) if (!dd.contains(e.target)) { dd.classList.remove('open'); $('.dd-menu', dd).classList.add('hidden'); }
  });
  function toggleDD(dd) {
    const open = !dd.classList.contains('open');
    for (const o of $$('.dd.open')) if (o !== dd) { o.classList.remove('open'); $('.dd-menu', o).classList.add('hidden'); }
    dd.classList.toggle('open', open);
    $('.dd-menu', dd).classList.toggle('hidden', !open);
  }

  const modalStack = [];
  function modal({ title, body = '', foot = '', wide = false, onClose } = {}) {
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.innerHTML = `<div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">
      <div class="modal-head"><h3>${esc(title)}</h3><button class="icon-btn" data-close title="Cerrar">${icon('x')}</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
    const m = { el: back, close() { back.remove(); modalStack.splice(modalStack.indexOf(m), 1); onClose && onClose(); } };
    back.addEventListener('mousedown', (e) => { if (e.target === back) m.close(); });
    $('[data-close]', back).onclick = () => m.close();
    $('#modal-root').appendChild(back);
    modalStack.push(m);
    const first = $('input:not([type=checkbox]):not([type=color]):not([type=file]), textarea, select', $('.modal-body', back));
    if (first) setTimeout(() => first.focus(), 30);
    return m;
  }
  function confirmDialog(text, { ok = 'Aceptar', danger = false, title = 'Confirmar' } = {}) {
    return new Promise((resolve) => {
      let answered = false;
      const m = modal({
        title, body: `<p style="margin:4px 0 8px;color:var(--text-2)">${esc(text)}</p>`,
        foot: `<button class="btn" data-no>Cancelar</button><button class="btn ${danger ? 'danger' : 'primary'}" data-yes>${esc(ok)}</button>`,
        onClose: () => !answered && resolve(false),
      });
      $('[data-no]', m.el).onclick = () => m.close();
      $('[data-yes]', m.el).onclick = () => { answered = true; m.close(); resolve(true); };
      setTimeout(() => $('[data-yes]', m.el).focus(), 40);
    });
  }
  function pickFiles({ accept = '', multiple = false } = {}) {
    return new Promise((resolve) => {
      const inp = $('#file-picker');
      inp.value = ''; inp.accept = accept; inp.multiple = multiple;
      inp.onchange = () => resolve([...inp.files]);
      inp.click();
    });
  }
  function dropzone(el, { accept, multiple = true, onFiles }) {
    el.addEventListener('click', async () => { const f = await pickFiles({ accept, multiple }); if (f.length) onFiles(f); });
    el.addEventListener('dragover', (e) => { e.preventDefault(); el.classList.add('over'); });
    el.addEventListener('dragleave', () => el.classList.remove('over'));
    el.addEventListener('drop', (e) => { e.preventDefault(); el.classList.remove('over'); const f = [...e.dataTransfer.files]; if (f.length) onFiles(f); });
  }

  // ---------------------------------------------------------------- tema
  function applyTheme(t) { document.documentElement.dataset.theme = t; store.set('theme', t); }
  applyTheme(store.get('theme', 'dark'));

  // ---------------------------------------------------------------- rutas
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const [pathPart, qs] = h.split('?');
    const params = new URLSearchParams(qs || '');
    const m = pathPart.match(/^p\/([A-Za-z0-9_-]+)/);
    return { pid: m ? m[1] : null, params };
  }
  function trackHash(tid) {
    const params = new URLSearchParams();
    if (S.sectionId && S.project.sections[0] && S.sectionId !== S.project.sections[0].id) params.set('s', S.sectionId);
    if (S.eraId !== 'all') params.set('e', S.eraId);
    if (tid) params.set('t', tid);
    const qs = params.toString();
    return STATIC ? `#/${qs ? '?' + qs : ''}` : `#/p/${S.project.id}${qs ? '?' + qs : ''}`;
  }
  const syncHash = () => S.project && history.replaceState(null, '', trackHash(S.openId));

  async function route() {
    const { pid, params } = parseHash();
    while (modalStack.length) modalStack[modalStack.length - 1].close();
    if (!STATIC && !pid) { S.project = null; closeDrawer(true); return renderHome(); }
    try {
      if (!STATIC && (!S.project || S.project.id !== pid)) {
        S.project = await api('GET', `api/projects/${pid}`);
        S.eraId = 'all'; S.q = ''; S.avail.clear(); S.quality.clear(); S.extra.clear(); S.sectionId = null;
      }
    } catch (e) { fail(e); location.hash = '#/'; return; }
    const tid = params.get('t');
    const t = tid && findTrack(tid);
    if (params.get('s')) S.sectionId = params.get('s');
    if (params.get('e')) S.eraId = params.get('e');
    if (t) S.sectionId = t.sectionId;
    indexProject();
    renderTracker();
    if (t) openTrack(t.id, { scroll: true });
  }
  window.addEventListener('hashchange', route);

  // ---------------------------------------------------------------- inicio (lista de trackers)
  async function renderHome() {
    document.title = 'Tracker Studio';
    document.documentElement.style.setProperty('--accent', '#e24a7c');
    const app = $('#app');
    app.innerHTML = `<div class="home">
      <div class="home-head">
        <div style="flex:1"><h1>Tracker Studio</h1><p>Cataloga, conserva y comparte material no lanzado oficialmente.</p></div>
        <button class="btn" data-a="settings">${icon('gear')} Ajustes</button>
        <button class="btn" data-a="import">${icon('upload')} Importar</button>
        <button class="btn primary" data-a="new">${icon('plus')} Nuevo tracker</button>
      </div>
      <div id="cards" class="cards"><div class="muted">Cargando…</div></div>
    </div>`;
    $('[data-a=new]', app).onclick = newProjectModal;
    $('[data-a=import]', app).onclick = importModal;
    $('[data-a=settings]', app).onclick = settingsModal;
    try { S.projects = await api('GET', 'api/projects'); } catch (e) { return fail(e); }
    const cards = $('#cards');
    if (!S.projects.length) {
      cards.outerHTML = `<div class="empty"><h3>Aún no tienes trackers</h3>
        <p>Crea uno desde cero o importa un tracker existente (XLSX de Google Sheets o copia de seguridad JSON).</p>
        <div class="row-flex" style="justify-content:center;margin-top:14px"><button class="btn" data-a="import2">${icon('upload')} Importar</button><button class="btn primary" data-a="new2">${icon('plus')} Nuevo tracker</button></div></div>`;
      $('[data-a=new2]').onclick = newProjectModal;
      $('[data-a=import2]').onclick = importModal;
      return;
    }
    cards.innerHTML = S.projects.map((p) => `<div class="card" data-id="${esc(p.id)}">
      <div class="card-cover" style="${p.cover ? `background-image:url('${esc(p.cover)}')` : ''}">${p.cover ? '' : esc((p.name || '?').slice(0, 2).toUpperCase())}</div>
      <div class="card-body"><h3>${esc(p.name)}</h3><div class="muted">${esc(p.artist || '—')}</div>
      <div class="muted" style="margin-top:6px">${p.tracks} pistas · ${p.eras} eras · ${p.files} archivos</div></div></div>`).join('');
    cards.onclick = (e) => { const c = e.target.closest('.card'); if (c) location.hash = `#/p/${c.dataset.id}`; };
  }

  function newProjectModal() {
    const m = modal({
      title: 'Nuevo tracker',
      body: `<div class="field"><label>Nombre</label><input class="input" name="name" placeholder="Ye Tracker"></div>
        <div class="field"><label>Artista</label><input class="input" name="artist" placeholder="Kanye West"></div>
        <div class="field"><label>Descripción</label><textarea class="textarea" name="description" rows="3"></textarea></div>`,
      foot: `<button class="btn" data-close2>Cancelar</button><button class="btn primary" data-ok>Crear</button>`,
    });
    $('[data-close2]', m.el).onclick = () => m.close();
    const go = async () => {
      try {
        const p = await api('POST', 'api/projects', { name: $('[name=name]', m.el).value, artist: $('[name=artist]', m.el).value, description: $('[name=description]', m.el).value });
        m.close(); location.hash = `#/p/${p.id}`;
      } catch (e) { fail(e); }
    };
    $('[data-ok]', m.el).onclick = go;
    $('[name=name]', m.el).addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  }

  function importModal() {
    const m = modal({
      title: 'Importar tracker',
      body: `<div class="section-title">Desde XLSX</div>
        <p class="hint">Sirve para trackers de Google Sheets (Archivo → Descargar → Microsoft Excel) o exportados desde aquí. Se reconocen las columnas Era, Name, Notes, Track Length, File Date, Leak Date, Available Length, Quality y Link(s). Cada hoja se convierte en una sección.</p>
        <div class="field"><label>Nombre del tracker (opcional)</label><input class="input" name="name" placeholder="Se usa el nombre del archivo"></div>
        <div class="dropzone" data-z="xlsx">Arrastra aquí un .xlsx o haz clic</div>
        <div class="section-title">Desde copia de seguridad (JSON)</div>
        <div class="dropzone" data-z="json">Arrastra aquí un .tracker.json o haz clic</div>
        <div class="progress hidden"><div></div></div>`,
    });
    const run = async (kind, file) => {
      const fd = new FormData();
      fd.append('file', file);
      if (kind === 'xlsx') fd.append('name', $('[name=name]', m.el).value);
      const bar = $('.progress', m.el); bar.classList.remove('hidden');
      try {
        const r = await uploadForm(`api/import/${kind}`, fd, (p) => { $('div', bar).style.width = p * 90 + '%'; });
        m.close();
        toast(`${r.imported} pistas importadas`, 'success');
        location.hash = `#/p/${r.id}`;
      } catch (e) { fail(e); bar.classList.add('hidden'); }
    };
    dropzone($('[data-z=xlsx]', m.el), { accept: '.xlsx', multiple: false, onFiles: (f) => run('xlsx', f[0]) });
    dropzone($('[data-z=json]', m.el), { accept: '.json', multiple: false, onFiles: (f) => run('json', f[0]) });
  }

  // ---------------------------------------------------------------- vista del tracker
  function renderTracker() {
    const p = S.project;
    document.title = p.name + (p.artist ? ` · ${p.artist}` : '');
    const app = $('#app');
    app.innerHTML = `<div class="layout">
      <aside class="sidebar">
        <div class="brand">
          ${STATIC ? '' : `<a class="back icon-btn" href="#/" title="Todos los trackers">${icon('back')}</a>`}
          <span class="name" title="${esc(p.name)}">${esc(p.name)}</span>
          <button class="icon-btn" data-a="theme" title="Tema claro/oscuro">${icon('sun')}</button>
          ${STATIC ? '' : `<button class="icon-btn" data-a="psettings" title="Ajustes del tracker">${icon('gear')}</button>`}
        </div>
        <div class="section-pick"><select id="section">${p.sections.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('')}</select></div>
        <div class="eras" id="eras"></div>
      </aside>
      <main class="main">
        <div class="topbar">
          <button class="icon-btn menu-btn" data-a="menu">${icon('menu')}</button>
          <div class="search">${icon('search')}<input id="q" placeholder="Buscar en todas las pistas (título, notas, alias, letras)…" value="${esc(S.q)}" autocomplete="off"></div>
          <div class="dd" id="dd-avail"></div>
          <div class="dd" id="dd-quality"></div>
          <div class="dd" id="dd-more"></div>
          <span class="count" id="count"></span>
          <span class="spacer"></span>
          ${STATIC ? '' : `
          <button class="btn" data-a="bulk" title="Crear una pista por archivo">${icon('upload')} Subir audio</button>
          <div class="dd" id="dd-export"><button class="btn" data-dd>${icon('export')} Exportar</button><div class="dd-menu right hidden">
            <a class="dd-item" href="api/projects/${p.id}/export.xlsx">${icon('file')} Hoja de cálculo (.xlsx)</a>
            <a class="dd-item" href="api/projects/${p.id}/export.json">${icon('file')} Copia de seguridad (.json)</a>
            <button class="dd-item" data-a="library">${icon('export')} Biblioteca para Jellyfin</button>
          </div></div>
          <button class="btn" data-a="publish">${icon('rocket')} Publicar</button>
          <button class="btn primary" data-a="new">${icon('plus')} Pista</button>`}
        </div>
        <div class="table" id="table">
          <div class="thead cols"><div>Pista</div><div>Duración</div><div>Disponibilidad</div><div>Calidad</div><div>Fechas</div></div>
          <div id="rows"></div>
        </div>
      </main>
    </div>`;
    $('#section').value = S.sectionId;
    $('#section').onchange = (e) => { S.sectionId = e.target.value; S.eraId = 'all'; syncHash(); refresh(); renderSidebar(); };
    const q = $('#q');
    let qt;
    q.oninput = () => { clearTimeout(qt); qt = setTimeout(() => { S.q = q.value; refresh(); }, 90); };
    app.querySelector('[data-a=theme]').onclick = () => applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
    app.querySelector('[data-a=menu]').onclick = () => document.body.classList.toggle('side-open');
    if (!STATIC) {
      app.querySelector('[data-a=psettings]').onclick = projectSettingsModal;
      app.querySelector('[data-a=bulk]').onclick = bulkModal;
      app.querySelector('[data-a=publish]').onclick = publishModal;
      app.querySelector('[data-a=new]').onclick = newTrack;
      const ex = $('#dd-export');
      $('[data-dd]', ex).onclick = () => toggleDD(ex);
      $('[data-a=library]', ex).onclick = () => { toggleDD(ex); libraryModal(); };
    }
    $('#table').addEventListener('click', onTableClick);
    renderSidebar();
    renderFilters();
    refresh();
  }

  function renderSidebar() {
    const p = S.project;
    const counts = new Map();
    let total = 0, orphan = 0;
    for (const t of p.tracks) {
      if (t.sectionId !== S.sectionId) continue;
      total++;
      if (S.eraMap.has(t.eraId)) counts.set(t.eraId, (counts.get(t.eraId) || 0) + 1); else orphan++;
    }
    const item = (id, name, n, cover, color, editable) => `<div class="era-item ${S.eraId === id ? 'active' : ''}" data-era="${esc(id)}">
      <div class="era-cover" style="${cover ? `background-image:url('${esc(cover)}')` : color ? `border-color:${color}` : ''}">${cover ? '' : esc(id === 'all' ? 'All' : name.slice(0, 2))}</div>
      <div class="era-meta"><div class="era-name">${esc(name)}</div><div class="era-count">${n} ${n === 1 ? 'entrada' : 'entradas'}</div></div>
      ${editable && !STATIC ? `<button class="icon-btn era-edit" data-edit="${esc(id)}" title="Editar era">${icon('edit')}</button>` : ''}</div>`;
    const html = [item('all', 'Todas las eras', total, '', '', false)];
    for (const e of p.eras) html.push(item(e.id, e.name, counts.get(e.id) || 0, coverUrl(p.id, e), e.color, true));
    if (orphan) html.push(item('none', 'Sin era', orphan, '', '', false));
    if (!STATIC) html.push(`<button class="btn ghost sm add-era" data-add-era>${icon('plus')} Nueva era</button>`);
    const box = $('#eras');
    box.innerHTML = html.join('');
    box.onclick = (e) => {
      const ed = e.target.closest('[data-edit]');
      if (ed) { e.stopPropagation(); return eraModal(ed.dataset.edit); }
      if (e.target.closest('[data-add-era]')) return eraModal(null);
      const it = e.target.closest('.era-item');
      if (!it) return;
      S.eraId = it.dataset.era;
      document.body.classList.remove('side-open');
      syncHash();
      renderSidebar();
      refresh();
      $('#table').scrollTop = 0;
    };
  }

  function renderFilters() {
    const p = S.project;
    const used = (key) => {
      const names = (p[key + 'Options'] || []).map((o) => o.name);
      for (const t of p.tracks) if (t[key] && !names.includes(t[key])) names.push(t[key]);
      return names;
    };
    const build = (id, label, key, set) => {
      const dd = $('#' + id);
      const names = used(key);
      dd.innerHTML = `<button class="btn dd-btn ${set.size ? 'on' : ''}" data-dd>${label}${set.size ? ` <span class="n">${set.size}</span>` : ''} ${icon('down')}</button>
        <div class="dd-menu ${dd.classList.contains('open') ? '' : 'hidden'}">
          ${names.map((n) => `<label class="dd-item"><input type="checkbox" class="check" value="${esc(n)}" ${set.has(n) ? 'checked' : ''} style="accent-color:var(--accent)"><span class="dot" style="background:${optColor(key, n)}"></span>${esc(n)}</label>`).join('')}
          <label class="dd-item"><input type="checkbox" value="—" ${set.has('—') ? 'checked' : ''} style="accent-color:var(--accent)"><span class="dot" style="background:var(--border-2)"></span><span class="muted">Sin valor</span></label>
          ${set.size ? '<div class="dd-sep"></div><div class="dd-item" data-clear>Limpiar filtro</div>' : ''}
        </div>`;
      $('[data-dd]', dd).onclick = () => toggleDD(dd);
      $('.dd-menu', dd).onchange = (e) => { e.target.checked ? set.add(e.target.value) : set.delete(e.target.value); refresh(); build(id, label, key, set); };
      const clr = $('[data-clear]', dd);
      if (clr) clr.onclick = () => { set.clear(); refresh(); build(id, label, key, set); };
    };
    build('dd-avail', 'Disponibilidad', 'availability', S.avail);
    build('dd-quality', 'Calidad', 'quality', S.quality);

    const more = $('#dd-more');
    const extras = [['starred', '★ Solo destacadas'], ['ai', '🤖 Solo IA'], ['noai', 'Ocultar IA'], ['audio', 'Con audio'], ['lyrics', 'Con letra']];
    const sorts = [['era', 'Orden: era'], ['title', 'Orden: título'], ['leak', 'Orden: fecha de leak'], ['recent', 'Orden: modificadas']];
    more.innerHTML = `<button class="btn dd-btn ${S.extra.size ? 'on' : ''}" data-dd>Más ${S.extra.size ? `<span class="n">${S.extra.size}</span>` : ''} ${icon('down')}</button>
      <div class="dd-menu ${more.classList.contains('open') ? '' : 'hidden'}">
        ${extras.map(([k, l]) => `<label class="dd-item"><input type="checkbox" data-extra="${k}" ${S.extra.has(k) ? 'checked' : ''} style="accent-color:var(--accent)">${l}</label>`).join('')}
        <div class="dd-sep"></div>
        ${sorts.map(([k, l]) => `<label class="dd-item"><input type="radio" name="sort" value="${k}" ${S.sort === k ? 'checked' : ''} style="accent-color:var(--accent)">${l}</label>`).join('')}
      </div>`;
    $('[data-dd]', more).onclick = () => toggleDD(more);
    $('.dd-menu', more).onchange = (e) => {
      const x = e.target.dataset.extra;
      if (x) {
        e.target.checked ? S.extra.add(x) : S.extra.delete(x);
        if (e.target.checked && (x === 'ai' || x === 'noai')) S.extra.delete(x === 'ai' ? 'noai' : 'ai'); // excluyentes
      }
      else { S.sort = e.target.value; store.set('sort', S.sort); }
      refresh(); renderFilters();
    };
  }

  function badge(kind, name) {
    if (!name) return '';
    const c = optColor(kind, name);
    return `<span class="badge" style="color:${c};border-color:${c}66;background:${c}14">${esc(name)}</span>`;
  }

  function rowHtml(t) {
    const era = S.eraMap.get(t.eraId);
    const files = playableFiles(t);
    const hasLyrics = t.lyrics && (t.lyrics.text || t.lyrics.lrc);
    const dates = [t.fileDate && `<div>Archivo <b>${esc(fmtDate(t.fileDate))}</b></div>`, t.leakDate && `<div>Leak <b>${esc(fmtDate(t.leakDate))}</b></div>`].filter(Boolean).join('');
    const playing = P.track && P.track.id === t.id;
    return `<div class="trow cols ${playing ? 'playing' : ''}" data-id="${esc(t.id)}">
      <div style="min-width:0">
        <div class="t-title">${t.starred ? '<span class="star">★</span>' : ''}${esc(t.title)}${t.ai ? '<span class="ai" title="Hecha con IA">🤖</span>' : ''}<a class="t-perma" data-act="perma" href="${esc(trackHash(t.id))}" title="Copiar enlace a esta pista">${icon('link')}</a></div>
        ${t.subtitle ? `<div class="t-sub">${esc(t.subtitle)}</div>` : ''}
        ${t.altNames && t.altNames.length ? `<div class="t-alt">También: ${esc(t.altNames.join(', '))}</div>` : ''}
        ${era ? `<div class="t-era"><i style="background:${esc(era.color)}"></i>${esc(era.name)}</div>` : ''}
        ${t.notes ? `<div class="t-notes clamp">${linkify(esc(t.notes))}</div>` : ''}
        ${t.links && t.links.length ? `<div class="t-links">${t.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || domain(l.url))}</a>`).join('')}</div>` : ''}
        ${files.length || hasLyrics || t.private ? `<div class="t-chips">
          ${files.length ? `<span class="chip play" data-act="play">▶ ${files.length > 1 ? files.length + ' archivos' : 'Reproducir'}</span>` : ''}
          ${hasLyrics ? `<span class="chip">${icon('lyrics')} Letra${t.lyrics.lrc ? ' sincronizada' : ''}</span>` : ''}
          ${t.private ? '<span class="chip">🔒 Privada</span>' : ''}</div>` : ''}
      </div>
      <div class="cells">
        <div class="cell len">${esc(t.length)}</div>
        <div class="cell">${badge('availability', t.availability)}</div>
        <div class="cell">${badge('quality', t.quality)}</div>
        <div class="cell t-dates">${dates}</div>
      </div>
    </div>`;
  }

  let observer;
  function refresh(keepCount = false) {
    if (!S.project || !$('#rows')) return;
    computeList();
    const total = S.project.tracks.filter((t) => t.sectionId === S.sectionId).length;
    $('#count').textContent = `${S.list.length} / ${total}`;
    const rows = $('#rows');
    const n = keepCount ? Math.max(S.rendered, PAGE) : PAGE;
    S.rendered = Math.min(n, S.list.length);
    if (!S.list.length) {
      rows.innerHTML = `<div class="no-results">${S.project.tracks.length ? 'No hay pistas que coincidan con la búsqueda o los filtros.' : STATIC ? 'Este tracker está vacío.' : 'Aún no hay pistas. Usa <b>+ Pista</b> o <b>Subir audio</b> para empezar.'}</div>`;
      return;
    }
    rows.innerHTML = S.list.slice(0, S.rendered).map(rowHtml).join('') + '<div class="more-sentinel"></div>';
    observeSentinel();
  }
  function renderMore() {
    if (S.rendered >= S.list.length) return;
    const next = S.list.slice(S.rendered, S.rendered + PAGE);
    S.rendered += next.length;
    $('.more-sentinel').insertAdjacentHTML('beforebegin', next.map(rowHtml).join(''));
  }
  function observeSentinel() {
    if (observer) observer.disconnect();
    const s = $('.more-sentinel');
    if (!s) return;
    observer = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) renderMore(); }, { root: $('#table'), rootMargin: '800px' });
    observer.observe(s);
  }
  function ensureRendered(id) {
    const idx = S.list.findIndex((t) => t.id === id);
    if (idx < 0) return null;
    while (S.rendered <= idx) renderMore();
    return $(`.trow[data-id="${CSS.escape(id)}"]`);
  }
  function updateRow(t) {
    searchCache.delete(t);
    const el = $(`.trow[data-id="${CSS.escape(t.id)}"]`);
    if (el) el.outerHTML = rowHtml(t);
  }

  function onTableClick(e) {
    const row = e.target.closest('.trow');
    if (!row) return;
    const act = e.target.closest('[data-act]');
    const id = row.dataset.id;
    if (act) {
      e.preventDefault();
      if (act.dataset.act === 'perma') {
        const url = location.href.split('#')[0] + trackHash(id);
        copyText(url, 'Enlace de la pista copiado');
      } else if (act.dataset.act === 'play') playTrack(findTrack(id));
      return;
    }
    if (e.target.closest('a[href]')) return;
    if (getSelection().toString()) return;
    openTrack(id);
  }

  // ---------------------------------------------------------------- panel de pista
  let D = null; // { track, draft, dirty, tab, sync }

  function trackAsText(t) {
    const era = S.eraMap.get(t.eraId);
    const lines = [`**${t.title}**${t.ai ? ' 🤖' : ''}${t.subtitle ? ' ' + t.subtitle : ''}`];
    if (t.altNames && t.altNames.length) lines.push(`Alias: ${t.altNames.join(', ')}`);
    lines.push([era && `Era: ${era.name}`, t.availability, t.quality, t.length].filter(Boolean).join(' · '));
    if (t.fileDate) lines.push(`Fecha de archivo: ${fmtDate(t.fileDate)}`);
    if (t.leakDate) lines.push(`Leak: ${fmtDate(t.leakDate)}`);
    if (t.notes) lines.push('', t.notes);
    if (t.links && t.links.length) lines.push('', ...t.links.map((l) => l.url));
    return lines.join('\n');
  }

  function openTrack(id, { scroll = false } = {}) {
    const t = findTrack(id);
    if (!t) return;
    if (D && D.dirty && D.track.id !== id && !window.confirm('Hay cambios sin guardar en la pista abierta. ¿Descartarlos?')) return;
    S.openId = id;
    syncHash();
    D = { track: t, draft: JSON.parse(JSON.stringify(t)), dirty: false, tab: STATIC || (t.lyrics && (t.lyrics.lrc || t.lyrics.text)) ? 'view' : 'text', sync: null };
    D.draft.lyrics = D.draft.lyrics || { text: '', lrc: '' };
    renderDrawer();
    if (scroll) {
      const row = ensureRendered(id);
      if (row) { row.scrollIntoView({ block: 'center' }); row.classList.add('flash'); }
    }
  }

  function closeDrawer(force = false) {
    if (!D) return true;
    if (!force && D.dirty && !window.confirm('Hay cambios sin guardar. ¿Cerrar sin guardar?')) return false;
    D = null;
    S.openId = null;
    $('#drawer-root').innerHTML = '';
    if (S.project) syncHash();
    return true;
  }

  function setDirty(v = true) {
    if (!D) return;
    D.dirty = v;
    const dot = $('#drawer-root .dirty-dot');
    if (dot) dot.classList.toggle('hidden', !v);
    const lbl = $('#drawer-root [data-dirty-label]');
    if (lbl) lbl.textContent = v ? 'Cambios sin guardar' : 'Guardado';
  }

  function renderDrawer() {
    if (!D) return;
    const root = $('#drawer-root');
    const scrollTop = $('.drawer-body', root) ? $('.drawer-body', root).scrollTop : 0;
    root.innerHTML = `<div class="drawer-backdrop"></div><aside class="drawer">
      <div class="drawer-head">
        <span class="title">${esc(D.track.title)}</span>
        <button class="icon-btn" data-a="copytext" title="Copiar ficha como texto">${icon('copy')}</button>
        ${STATIC ? '' : `<button class="icon-btn" data-a="delete" title="Eliminar pista">${icon('trash')}</button>`}
        <button class="icon-btn" data-a="close" title="Cerrar (Esc)">${icon('x')}</button>
      </div>
      <div class="drawer-body">${STATIC ? viewBody() : editBody()}</div>
      ${STATIC ? '' : `<div class="drawer-foot"><span class="dirty-dot ${D.dirty ? '' : 'hidden'}"></span><span class="muted" style="font-size:12px" data-dirty-label>${D.dirty ? 'Cambios sin guardar' : ''}</span><span class="spacer"></span>
        <button class="btn" data-a="close">Cerrar</button><button class="btn primary" data-a="save">Guardar <span class="faint" style="font-size:11px">Ctrl+S</span></button></div>`}
    </aside>`;
    $('.drawer-body', root).scrollTop = scrollTop;
    $('.drawer-backdrop', root).onclick = () => closeDrawer();
    $$('[data-a=close]', root).forEach((b) => { b.onclick = () => closeDrawer(); });
    $('[data-a=copytext]', root).onclick = () => copyText(trackAsText(STATIC ? D.track : D.draft), 'Ficha copiada');
    bindFilesAndLyrics(root);
    if (STATIC) return;

    $('[data-a=delete]', root).onclick = deleteTrack;
    $('[data-a=save]', root).onclick = saveTrack;
    const body = $('.drawer-body', root);
    body.addEventListener('input', (e) => {
      const n = e.target.name;
      if (!n) return;
      if (n === 'lrc') D.draft.lyrics.lrc = e.target.value;
      else if (n === 'lyricsText') D.draft.lyrics.text = e.target.value;
      else if (e.target.type === 'checkbox') D.draft[n] = e.target.checked;
      else if (n === 'altNames' || n === 'tags') D.draft[n] = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
      else if (n.startsWith('link-')) {
        const [, i, f] = n.split('-');
        D.draft.links[i][f] = e.target.value;
      } else D.draft[n] = e.target.value;
      setDirty();
    });
    $('[data-a=addlink]', root).onclick = () => { D.draft.links.push({ url: '', label: '' }); setDirty(); renderDrawer(); setTimeout(() => { const ins = $$('[name^=link-][name$=-url]', root); ins[ins.length - 1] && ins[ins.length - 1].focus(); }); };
    $$('[data-rmlink]', root).forEach((b) => { b.onclick = () => { D.draft.links.splice(+b.dataset.rmlink, 1); setDirty(); renderDrawer(); }; });
  }

  const opts = (list, value, empty = '—') => `<option value="">${empty}</option>` + list.map((o) => `<option value="${esc(o.value)}" ${o.value === value ? 'selected' : ''}>${esc(o.label)}</option>`).join('');
  const optsWithCurrent = (kind, value) => {
    const list = S.project[kind + 'Options'].map((o) => ({ value: o.name, label: o.name }));
    if (value && !list.some((o) => o.value === value)) list.push({ value, label: value });
    return opts(list, value);
  };

  function editBody() {
    const d = D.draft, p = S.project;
    return `
      <div class="field"><label>Título</label><input class="input" name="title" value="${esc(d.title)}" style="font-weight:700;font-size:15px"></div>
      <div class="field"><label>Subtítulo (feat., prod., with…)</label><input class="input" name="subtitle" value="${esc(d.subtitle)}" placeholder="(feat. …) (prod. …)"></div>
      <div class="grid-2">
        <div class="field"><label>Nombres alternativos (separados por comas)</label><input class="input" name="altNames" value="${esc((d.altNames || []).join(', '))}"></div>
        <div class="field"><label>Etiquetas</label><input class="input" name="tags" value="${esc((d.tags || []).join(', '))}" placeholder="OG, v2, CDQ…"></div>
      </div>
      <div class="grid-3">
        <div class="field"><label>Era</label><select class="select" name="eraId">${opts(p.eras.map((e) => ({ value: e.id, label: e.name })), d.eraId, 'Sin era')}</select></div>
        <div class="field"><label>Sección</label><select class="select" name="sectionId">${p.sections.map((s) => `<option value="${esc(s.id)}" ${s.id === d.sectionId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
        <div class="field"><label>Duración</label><input class="input" name="length" value="${esc(d.length)}" placeholder="3:14"></div>
      </div>
      <div class="grid-2">
        <div class="field"><label>Disponibilidad</label><select class="select" name="availability">${optsWithCurrent('availability', d.availability)}</select></div>
        <div class="field"><label>Calidad</label><select class="select" name="quality">${optsWithCurrent('quality', d.quality)}</select></div>
        <div class="field"><label>Fecha de archivo / grabación</label><input class="input" name="fileDate" value="${esc(d.fileDate)}" placeholder="2009-04-22, 2009, abr 2009…"></div>
        <div class="field"><label>Fecha de leak</label><input class="input" name="leakDate" value="${esc(d.leakDate)}" placeholder="AAAA-MM-DD"></div>
      </div>
      <div class="field"><label>Notas</label><textarea class="textarea" name="notes" rows="6">${esc(d.notes)}</textarea></div>
      <div class="field links-edit"><label>Enlaces</label>
        ${(d.links || []).map((l, i) => `<div class="link-row"><input class="input" name="link-${i}-url" value="${esc(l.url)}" placeholder="https://…"><input class="input" name="link-${i}-label" value="${esc(l.label)}" placeholder="Etiqueta (opcional)"><button class="icon-btn" data-rmlink="${i}" title="Quitar">${icon('x')}</button></div>`).join('')}
        <div><button class="btn sm" data-a="addlink">${icon('plus')} Añadir enlace</button></div>
      </div>
      <div class="row-flex" style="gap:18px">
        <label class="check"><input type="checkbox" name="starred" ${d.starred ? 'checked' : ''}> ★ Destacada</label>
        <label class="check"><input type="checkbox" name="ai" ${d.ai ? 'checked' : ''}> 🤖 Hecha con IA</label>
        <label class="check"><input type="checkbox" name="private" ${d.private ? 'checked' : ''}> 🔒 Privada (no se publica)</label>
      </div>
      ${filesBlock()}
      ${lyricsBlock()}
      ${d.missingFiles && d.missingFiles.length ? `<div class="callout warn" style="margin-top:18px">Archivos referenciados en la copia importada que no están en este equipo: ${esc(d.missingFiles.join(', '))}</div>` : ''}
      <p class="faint" style="font-size:11px;margin-top:24px">ID ${esc(d.id)} · creada ${esc(new Date(d.createdAt).toLocaleString('es-ES'))} · modificada ${esc(new Date(d.updatedAt).toLocaleString('es-ES'))}</p>`;
  }

  function viewBody() {
    const t = D.track;
    const era = S.eraMap.get(t.eraId);
    const dates = [t.fileDate && `Archivo: ${esc(fmtDate(t.fileDate))}`, t.leakDate && `Leak: ${esc(fmtDate(t.leakDate))}`].filter(Boolean).join(' · ');
    return `
      <h2 class="view-title">${t.starred ? '<span style="color:#facc15">★</span> ' : ''}${esc(t.title)}${t.ai ? ' <span title="Hecha con IA">🤖</span>' : ''}</h2>
      ${t.subtitle ? `<div class="t-sub" style="font-size:14px">${esc(t.subtitle)}</div>` : ''}
      ${t.altNames && t.altNames.length ? `<div class="t-alt">También: ${esc(t.altNames.join(', '))}</div>` : ''}
      ${era ? `<div class="t-era" style="font-size:13px"><i style="background:${esc(era.color)}"></i>${esc(era.name)}</div>` : ''}
      <div class="row-flex" style="margin-top:12px">${badge('availability', t.availability)} ${badge('quality', t.quality)} ${t.length ? `<span class="muted">${esc(t.length)}</span>` : ''}</div>
      ${dates ? `<div class="muted" style="font-size:12.5px;margin-top:8px">${dates}</div>` : ''}
      ${t.notes ? `<div class="t-notes" style="max-width:none;margin-top:16px">${linkify(esc(t.notes))}</div>` : ''}
      ${t.links && t.links.length ? `<div class="t-links">${t.links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label || domain(l.url))}</a>`).join('')}</div>` : ''}
      ${playableFiles(t).length ? filesBlock() : ''}
      ${t.lyrics && (t.lyrics.text || t.lyrics.lrc) ? lyricsBlock() : ''}`;
  }

  function filesBlock() {
    const t = D.track;
    const files = playableFiles(t);
    const hasLyrics = t.lyrics && (t.lyrics.text || t.lyrics.lrc);
    return `<div class="block"><div class="block-head"><h4>Archivos</h4></div>
      ${files.map((f) => {
        const info = f.info ? [f.info.codec, f.info.sampleRate && (f.info.sampleRate / 1000) + ' kHz', f.info.bitDepth && f.info.bitDepth + '-bit', f.info.bitrate && Math.round(f.info.bitrate / 1000) + ' kbps'].filter(Boolean).join(' · ') : '';
        const isPlaying = P.file && P.file.id === f.id;
        return `<div class="file" data-fid="${esc(f.id)}">
          <button class="icon-btn ${isPlaying ? 'on' : ''}" data-f="play" title="Reproducir">${isPlaying && !P.audio.paused ? '❚❚' : '▶'}</button>
          <div class="file-meta"><div class="file-name" title="${esc(f.name)}">${esc(f.name)}</div>
            <div class="file-info">${[f.duration && fmtTime(f.duration), fmtSize(f.size || 0), info].filter(Boolean).map(esc).join(' · ')}${f.sha256 ? ` · <span class="mono" title="SHA-256 ${esc(f.sha256)}">${esc(f.sha256.slice(0, 10))}…</span>` : ''}</div></div>
          <div class="file-actions">
            <a class="icon-btn" href="${STATIC ? mediaUrl(S.project.id, f) : `api/projects/${S.project.id}/tracks/${t.id}/files/${f.id}/download`}" download="${esc(f.name)}" title="Descargar original">${icon('download')}</a>
            ${STATIC ? '' : `
            ${hasLyrics ? `<a class="icon-btn" href="api/projects/${S.project.id}/tracks/${t.id}/files/${f.id}/download?lyrics=1" title="Descargar copia con la letra incrustada">${icon('lyrics')}</a>` : ''}
            <button class="icon-btn" data-f="transcribe" title="Generar letra con Whisper">${icon('mic')}</button>
            <button class="icon-btn" data-f="share" title="Compartir">${icon('share')}</button>
            <button class="icon-btn" data-f="delete" title="Quitar archivo (va a la papelera)">${icon('trash')}</button>`}
          </div></div>`;
      }).join('')}
      ${STATIC ? '' : `<div class="dropzone" data-drop>${icon('upload')} Arrastra audios aquí o haz clic para adjuntar</div>`}
    </div>`;
  }

  function lyricsBlock() {
    const L = STATIC ? D.track.lyrics || {} : D.draft.lyrics;
    const tabs = STATIC ? [] : [['view', 'Ver'], ['lrc', 'LRC'], ['text', 'Texto'], ['sync', 'Sincronizar']];
    let content = '';
    if (D.tab === 'view' || STATIC) {
      const lines = parseLrc(L.lrc);
      content = lines.length
        ? `<div class="lyrics-view">${lines.map((l) => `<div class="lp-line" style="font-size:14px;font-weight:500;color:var(--text-2)" data-seek="${l.t}"><span class="faint mono">${lrcStamp(l.t)}</span>  ${esc(l.text) || '♪'}</div>`).join('')}</div>`
        : `<div class="lyrics-view">${esc(L.text || lrcToText(L.lrc)) || '<span class="muted">Sin letra todavía.</span>'}</div>`;
    } else if (D.tab === 'lrc') {
      content = `<textarea class="textarea mono" name="lrc" rows="14" placeholder="[00:12.40]Primera línea&#10;[00:15.10]Segunda línea">${esc(L.lrc)}</textarea>
        <p class="hint">Formato LRC: <span class="mono">[mm:ss.xx]texto</span>. Es lo que usa el reproductor para resaltar la línea actual.</p>`;
    } else if (D.tab === 'text') {
      content = `<textarea class="textarea" name="lyricsText" rows="14" placeholder="Letra en texto plano">${esc(L.text)}</textarea>
        <div class="row-flex"><button class="btn sm" data-l="fromlrc">Rellenar desde el LRC</button></div>`;
    } else if (D.tab === 'sync') content = syncBody();
    const t = D.track;
    return `<div class="block"><div class="block-head"><h4>Letra</h4>
        ${tabs.length ? `<div class="tabs">${tabs.map(([k, l]) => `<button class="tab ${D.tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>` : ''}
        ${!STATIC && (t.files || []).length ? `<button class="btn sm" data-l="whisper">${icon('mic')} Whisper</button>` : ''}
        ${!STATIC && t.lyrics && (t.lyrics.lrc || t.lyrics.text) ? `<a class="icon-btn" href="api/projects/${S.project.id}/tracks/${t.id}/lrc" title="Descargar .lrc">${icon('download')}</a>` : ''}
      </div>${content}
      ${!STATIC && t.lyrics && t.lyrics.source ? `<p class="faint" style="font-size:11px">Origen: ${esc(t.lyrics.source)}${t.lyricsHistory && t.lyricsHistory.length ? ` · ${t.lyricsHistory.length} versión(es) anterior(es) guardada(s)` : ''}</p>` : ''}
    </div>`;
  }

  // Sincronización manual: se reproduce la pista y se marca cada línea con Espacio.
  function syncBody() {
    if (!D.sync) {
      const text = D.draft.lyrics.text || lrcToText(D.draft.lyrics.lrc);
      const old = parseLrc(D.draft.lyrics.lrc);
      D.sync = { lines: text.split('\n').filter((l) => l.trim()).map((l, i) => ({ text: l.trim(), t: old[i] && old[i].text === l.trim() ? old[i].t : null })), i: 0 };
    }
    const s = D.sync;
    if (!s.lines.length) return '<p class="hint">Escribe primero la letra en la pestaña <b>Texto</b> (o genera una con Whisper) y vuelve aquí para marcar los tiempos.</p>';
    return `<p class="hint">Reproduce la pista y pulsa <b>Espacio</b> (o el botón) al empezar cada línea. <b>Retroceso</b> deshace. Al terminar, pulsa <b>Aplicar al LRC</b> y guarda.</p>
      <div class="row-flex" style="margin-bottom:8px">
        <button class="btn sm" data-s="play">▶ Reproducir desde el inicio</button>
        <button class="btn sm primary" data-s="mark">Marcar línea</button>
        <button class="btn sm" data-s="undo">Deshacer</button>
        <span class="spacer"></span>
        <button class="btn sm" data-s="apply">Aplicar al LRC</button>
      </div>
      <div class="sync-lines">${s.lines.map((l, i) => `<div class="sync-line ${i === s.i ? 'cur' : ''} ${l.t != null ? 'done' : ''}" data-si="${i}"><span class="ts">${l.t != null ? lrcStamp(l.t) : '--:--.--'}</span><span>${esc(l.text)}</span></div>`).join('')}</div>`;
  }
  function syncMark() {
    const s = D && D.sync;
    if (!s || s.i >= s.lines.length) return;
    s.lines[s.i].t = P.audio.currentTime;
    s.i++;
    renderSyncLines();
  }
  function syncUndo() {
    const s = D && D.sync;
    if (!s || s.i === 0) return;
    s.i--;
    s.lines[s.i].t = null;
    renderSyncLines();
  }
  function renderSyncLines() {
    const box = $('#drawer-root .sync-lines');
    if (!box) return;
    const s = D.sync;
    $$('.sync-line', box).forEach((el, i) => {
      el.classList.toggle('cur', i === s.i);
      el.classList.toggle('done', s.lines[i].t != null);
      $('.ts', el).textContent = s.lines[i].t != null ? lrcStamp(s.lines[i].t) : '--:--.--';
    });
    const cur = $('.sync-line.cur', box);
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }

  function bindFilesAndLyrics(root) {
    const t = D.track;
    $$('.file', root).forEach((row) => {
      const f = t.files.find((x) => x.id === row.dataset.fid);
      row.onclick = (e) => {
        const b = e.target.closest('[data-f]');
        if (!b) return;
        const a = b.dataset.f;
        if (a === 'play') { if (P.file && P.file.id === f.id) togglePlay(); else playTrack(t, f.id); }
        else if (a === 'transcribe') transcribeModal(t, f.id);
        else if (a === 'share') shareModal(t, f);
        else if (a === 'delete') deleteFile(t, f);
      };
    });
    const drop = $('[data-drop]', root);
    if (drop) dropzone(drop, { accept: 'audio/*,video/*,.flac,.wav,.m4a,.mp3,.ogg,.opus,.aiff,.zip', onFiles: (files) => uploadToTrack(t, files) });
    $$('[data-tab]', root).forEach((b) => { b.onclick = () => { D.tab = b.dataset.tab; if (D.tab !== 'sync') D.sync = null; renderDrawer(); }; });
    $$('[data-seek]', root).forEach((el) => { el.onclick = () => { if (P.track && P.track.id === t.id) { P.audio.currentTime = +el.dataset.seek; P.audio.play(); } else if (playableFiles(t).length) playTrack(t, null, +el.dataset.seek); }; });
    const lw = $('[data-l=whisper]', root);
    if (lw) lw.onclick = () => transcribeModal(t, t.files[0] && t.files[0].id);
    const fl = $('[data-l=fromlrc]', root);
    if (fl) fl.onclick = () => { D.draft.lyrics.text = lrcToText(D.draft.lyrics.lrc); setDirty(); renderDrawer(); };
    $$('[data-s]', root).forEach((b) => {
      b.onclick = () => {
        const a = b.dataset.s;
        if (a === 'play') { if (P.track && P.track.id === t.id) { P.audio.currentTime = 0; P.audio.play(); } else playTrack(t); }
        else if (a === 'mark') syncMark();
        else if (a === 'undo') syncUndo();
        else if (a === 'apply') {
          const done = D.sync.lines.filter((l) => l.t != null);
          if (!done.length) return toast('Aún no has marcado ninguna línea');
          D.draft.lyrics.lrc = D.sync.lines.map((l) => (l.t != null ? `[${lrcStamp(l.t)}]` : '') + l.text).join('\n');
          if (!D.draft.lyrics.text) D.draft.lyrics.text = D.sync.lines.map((l) => l.text).join('\n');
          setDirty();
          D.tab = 'view'; D.sync = null;
          renderDrawer();
          toast('LRC actualizado. Recuerda guardar.', 'success');
        }
      };
    });
  }

  async function saveTrack() {
    if (!D) return;
    const d = D.draft;
    const body = {
      title: d.title, subtitle: d.subtitle, altNames: d.altNames, tags: d.tags, eraId: d.eraId, sectionId: d.sectionId,
      length: d.length, availability: d.availability, quality: d.quality, fileDate: d.fileDate, leakDate: d.leakDate,
      notes: d.notes, links: d.links.filter((l) => l.url.trim()), starred: d.starred, ai: !!d.ai, private: d.private,
    };
    const prevL = D.track.lyrics || { text: '', lrc: '' };
    if ((d.lyrics.text || '') !== (prevL.text || '') || (d.lyrics.lrc || '') !== (prevL.lrc || '')) body.lyrics = { text: d.lyrics.text, lrc: d.lyrics.lrc, source: 'manual' };
    try {
      const saved = await api('PUT', `api/projects/${S.project.id}/tracks/${D.track.id}`, body);
      replaceTrack(saved);
      D.track = saved;
      D.draft = JSON.parse(JSON.stringify(saved));
      D.draft.lyrics = D.draft.lyrics || { text: '', lrc: '' };
      setDirty(false);
      renderDrawer();
      toast('Guardado', 'success', 1500);
    } catch (e) { fail(e); }
  }

  function replaceTrack(t) {
    const p = S.project;
    const i = p.tracks.findIndex((x) => x.id === t.id);
    const old = p.tracks[i];
    if (i >= 0) p.tracks[i] = t; else p.tracks.push(t);
    if (P.track && P.track.id === t.id) { P.track = t; renderPlayer(); loadPlayerLyrics(); }
    const moved = !old || old.sectionId !== t.sectionId || old.eraId !== t.eraId || old.title !== t.title;
    if (moved) { renderSidebar(); refresh(true); } else { updateRow(t); }
  }

  async function newTrack() {
    try {
      const body = { sectionId: S.sectionId, title: 'Nueva pista' };
      if (S.eraMap.has(S.eraId)) body.eraId = S.eraId;
      const t = await api('POST', `api/projects/${S.project.id}/tracks`, body);
      replaceTrack(t);
      openTrack(t.id, { scroll: true });
      const inp = $('#drawer-root [name=title]');
      if (inp) { inp.focus(); inp.select(); }
    } catch (e) { fail(e); }
  }

  async function deleteTrack() {
    const t = D.track;
    if (!(await confirmDialog(`¿Eliminar "${t.title}"? Sus archivos se moverán a la papelera (data/trash).`, { ok: 'Eliminar', danger: true }))) return;
    try {
      await api('DELETE', `api/projects/${S.project.id}/tracks/${t.id}`);
      S.project.tracks = S.project.tracks.filter((x) => x.id !== t.id);
      closeDrawer(true);
      renderSidebar(); refresh(true);
      toast('Pista eliminada');
    } catch (e) { fail(e); }
  }

  async function uploadToTrack(t, files) {
    const fd = new FormData();
    for (const f of files) fd.append('files', f);
    const tt = toast(`Subiendo ${files.length} archivo(s)… 0%`, '', 600000);
    try {
      const r = await uploadForm(`api/projects/${S.project.id}/tracks/${t.id}/files`, fd, (p) => { tt.textContent = `Subiendo ${files.length} archivo(s)… ${Math.round(p * 100)}%`; if (p >= 1) tt.textContent = 'Analizando archivos…'; });
      tt.remove();
      mergeFiles(r.track);
      toast('Archivos añadidos', 'success');
      warnDuplicates(r.duplicates);
    } catch (e) { tt.remove(); fail(e); }
  }

  // Actualiza archivos/letra/enlaces sin pisar otros cambios sin guardar del borrador.
  function mergeFiles(server, fields = ['files', 'length', 'updatedAt']) {
    const i = S.project.tracks.findIndex((x) => x.id === server.id);
    if (i < 0) return;
    const cur = S.project.tracks[i];
    const next = { ...cur };
    for (const k of fields) next[k] = server[k];
    S.project.tracks[i] = next;
    updateRow(next);
    if (P.track && P.track.id === next.id) P.track = next;
    if (D && D.track.id === next.id) {
      D.track = next;
      for (const k of fields) if (k === 'lyrics') D.draft.lyrics = JSON.parse(JSON.stringify(next.lyrics || { text: '', lrc: '' })); else if (!(k === 'length' && D.dirty)) D.draft[k] = JSON.parse(JSON.stringify(next[k] ?? ''));
      renderDrawer();
    }
  }

  function warnDuplicates(dups) {
    if (!dups || !dups.length) return;
    const lines = dups.map((d) => `"${d.uploaded}" es idéntico a "${d.file}" (pista: ${d.title})`);
    modal({ title: 'Archivos duplicados detectados', body: `<p class="hint">Se han guardado igualmente, pero su SHA-256 coincide con archivos que ya existían:</p><div class="log">${esc(lines.join('\n'))}</div>` });
  }

  async function deleteFile(t, f) {
    if (!(await confirmDialog(`¿Quitar "${f.name}" de la pista? El archivo irá a la papelera.`, { ok: 'Quitar', danger: true }))) return;
    try {
      if (P.file && P.file.id === f.id) stopPlayer();
      const r = await api('DELETE', `api/projects/${S.project.id}/tracks/${t.id}/files/${f.id}`);
      mergeFiles(r, ['files', 'updatedAt']);
    } catch (e) { fail(e); }
  }

  // ---------------------------------------------------------------- Whisper
  const LANGS = [['', 'Detectar automáticamente'], ['en', 'Inglés'], ['es', 'Español'], ['pt', 'Portugués'], ['fr', 'Francés'], ['it', 'Italiano'], ['de', 'Alemán'], ['ja', 'Japonés'], ['ko', 'Coreano']];
  const MODELS = ['tiny', 'base', 'small', 'medium', 'large-v3', 'large-v3-turbo'];

  async function transcribeModal(t, fileId) {
    let settings;
    try { settings = await api('GET', 'api/settings'); } catch (e) { return fail(e); }
    const files = t.files || [];
    const m = modal({
      title: 'Generar letra con Whisper',
      body: `${t.lyrics && (t.lyrics.text || t.lyrics.lrc) ? '<div class="callout">La pista ya tiene letra. La actual se guardará en el historial y se sustituirá por la nueva.</div>' : ''}
        ${files.length > 1 ? `<div class="field"><label>Archivo</label><select class="select" name="file">${files.map((f) => `<option value="${esc(f.id)}" ${f.id === fileId ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></div>` : ''}
        <div class="grid-2">
          <div class="field"><label>Motor</label><select class="select" name="engine">
            <option value="local" ${settings.whisperEngine !== 'api' ? 'selected' : ''}>Local (faster-whisper)</option>
            <option value="api" ${settings.whisperEngine === 'api' ? 'selected' : ''}>API (${esc(domain(settings.apiBaseUrl))})</option></select></div>
          <div class="field"><label>Idioma</label><select class="select" name="language">${LANGS.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></div>
        </div>
        <div class="field" data-local><label>Modelo local</label><select class="select" name="model">${MODELS.map((x) => `<option ${x === settings.whisperModel ? 'selected' : ''}>${x}</option>`).join('')}</select>
          <span class="hint">small es un buen equilibrio; large-v3 es el más preciso pero lento sin GPU. El modelo se descarga la primera vez.</span></div>
        <div class="field"><label>Pista para Whisper (opcional)</label><input class="input" name="prompt" value="${esc(S.project.artist || '')}" placeholder="Nombres, jerga o palabras que aparezcan en la canción">
          <span class="hint">Ayuda a escribir bien nombres propios y términos. Consejo: si la voz queda tapada por el beat, transcribe una versión a capela o un stem de voz si lo tienes.</span></div>
        <div data-run class="hidden"><div class="progress"><div></div></div><div class="log"></div></div>`,
      foot: `<button class="btn" data-cancel>Cerrar</button><button class="btn primary" data-go>${icon('mic')} Transcribir</button>`,
    });
    const eng = $('[name=engine]', m.el);
    const upd = () => $('[data-local]', m.el).classList.toggle('hidden', eng.value !== 'local');
    eng.onchange = upd; upd();
    $('[data-cancel]', m.el).onclick = () => m.close();
    $('[data-go]', m.el).onclick = async (ev) => {
      ev.target.disabled = true;
      const run = $('[data-run]', m.el); run.classList.remove('hidden');
      const body = {
        fileId: files.length > 1 ? $('[name=file]', m.el).value : fileId || (files[0] && files[0].id),
        engine: eng.value, language: $('[name=language]', m.el).value, prompt: $('[name=prompt]', m.el).value,
        model: eng.value === 'local' ? $('[name=model]', m.el).value : '',
      };
      try {
        const job = await api('POST', `api/projects/${S.project.id}/tracks/${t.id}/transcribe`, body);
        const r = await pollJob(job.id, (j) => {
          $('.progress div', run).style.width = Math.round(j.progress * 100) + '%';
          const log = $('.log', run); log.textContent = j.log.slice(-40).join('\n'); log.scrollTop = log.scrollHeight;
        });
        mergeFiles(r.track, ['lyrics', 'lyricsHistory', 'updatedAt']);
        if (D && D.track.id === t.id) { D.tab = 'view'; renderDrawer(); }
        m.close();
        toast(`Letra generada: ${r.lines} líneas (${r.language || 'idioma ?'})`, 'success');
      } catch (e) { fail(e); ev.target.disabled = false; }
    };
  }

  // ---------------------------------------------------------------- compartir
  async function shareModal(t, f) {
    const shares = (S.project.shares || []).filter((s) => s.fileId === f.id);
    const m = modal({
      title: 'Compartir archivo',
      body: `<p class="hint" style="margin-top:0"><b>${esc(f.name)}</b> · ${fmtSize(f.size || 0)}</p>
        <div class="section-title">Red local</div>
        <p class="hint">Crea una página con reproductor y descarga, accesible desde cualquier dispositivo de tu Wi-Fi mientras Tracker Studio esté abierto.</p>
        <button class="btn" data-s="lan">${icon('link')} Crear enlace LAN</button>
        ${shares.length ? `<p class="hint" style="margin-top:8px">${shares.length} enlace(s) LAN activos para este archivo. <a href="#" data-revoke>Revocar todos</a></p>` : ''}
        <div class="section-title">Internet</div>
        <p class="hint">Sube el archivo a un servicio público de alojamiento. Cualquiera con el enlace podrá descargarlo.</p>
        <div class="row-flex">
          <button class="btn" data-s="catbox">${icon('globe')} catbox.moe (permanente, ≤200 MB)</button>
          <button class="btn" data-s="litterbox">${icon('globe')} litterbox (temporal)</button>
          <select class="select" name="time" style="width:auto"><option value="1h">1 hora</option><option value="12h">12 horas</option><option value="24h">24 horas</option><option value="72h" selected>72 horas</option></select>
        </div>
        <label class="check" style="margin-top:10px"><input type="checkbox" name="addLink" checked> Añadir el enlace a la ficha</label>
        <div data-out style="margin-top:14px"></div>`,
    });
    const out = $('[data-out]', m.el);
    const showUrls = (urls) => {
      out.innerHTML = urls.map((u) => `<div class="copy-row"><input class="input mono" readonly value="${esc(u)}"><button class="btn" data-copy="${esc(u)}">${icon('copy')}</button><a class="btn" href="${esc(u)}" target="_blank" rel="noopener">Abrir</a></div>`).join('');
      $$('[data-copy]', out).forEach((b) => { b.onclick = () => copyText(b.dataset.copy); });
    };
    const rv = $('[data-revoke]', m.el);
    if (rv) rv.onclick = async (e) => {
      e.preventDefault();
      for (const s of shares) await api('DELETE', `api/projects/${S.project.id}/shares/${s.token}`).catch(fail);
      S.project.shares = S.project.shares.filter((s) => s.fileId !== f.id);
      rv.parentElement.textContent = 'Enlaces revocados.';
    };
    $$('[data-s]', m.el).forEach((b) => {
      b.onclick = async () => {
        const service = b.dataset.s;
        const addLink = $('[name=addLink]', m.el).checked;
        $$('[data-s]', m.el).forEach((x) => { x.disabled = true; });
        try {
          const r = await api('POST', `api/projects/${S.project.id}/tracks/${t.id}/files/${f.id}/share`, { service, addLink, time: $('[name=time]', m.el).value });
          if (service === 'lan') {
            S.project.shares.push({ token: r.token, trackId: t.id, fileId: f.id });
            if (!r.urls.length) out.innerHTML = '<div class="callout warn">No se detectó ninguna red local. Enlace solo válido en este equipo:</div>';
            showUrls(r.urls.length ? r.urls : [r.local]);
          } else {
            out.innerHTML = '<div class="progress"><div style="width:30%"></div></div><div class="log">Subiendo…</div>';
            const res = await pollJob(r.id, (j) => { $('.progress div', out).style.width = Math.round(j.progress * 100) + '%'; $('.log', out).textContent = j.log.join('\n'); });
            showUrls([res.url]);
            if (res.track) mergeFiles(res.track, ['links', 'updatedAt']);
          }
        } catch (e) { fail(e); out.innerHTML = ''; }
        $$('[data-s]', m.el).forEach((x) => { x.disabled = false; });
      };
    });
  }

  // ---------------------------------------------------------------- subida masiva
  function bulkModal() {
    const p = S.project;
    const m = modal({
      title: 'Subir audio',
      body: `<p class="hint" style="margin-top:0">Se crea una pista por archivo con el nombre del archivo como título y la duración detectada. Luego puedes completar cada ficha.</p>
        <div class="grid-2">
          <div class="field"><label>Sección</label><select class="select" name="sectionId">${p.sections.map((s) => `<option value="${esc(s.id)}" ${s.id === S.sectionId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></div>
          <div class="field"><label>Era</label><select class="select" name="eraId">${opts(p.eras.map((e) => ({ value: e.id, label: e.name })), S.eraMap.has(S.eraId) ? S.eraId : '', 'Sin era')}</select></div>
          <div class="field"><label>Disponibilidad</label><select class="select" name="availability">${optsWithCurrent('availability', 'Full')}</select></div>
          <div class="field"><label>Calidad</label><select class="select" name="quality">${optsWithCurrent('quality', '')}</select></div>
        </div>
        <div class="dropzone" data-drop style="padding:34px">${icon('upload')} Arrastra aquí los audios o haz clic para elegirlos</div>
        <div class="progress hidden"><div></div></div><div class="hint" data-st></div>`,
    });
    dropzone($('[data-drop]', m.el), {
      accept: 'audio/*,video/*,.flac,.wav,.m4a,.mp3,.ogg,.opus,.aiff',
      onFiles: async (files) => {
        const fd = new FormData();
        for (const k of ['sectionId', 'eraId', 'availability', 'quality']) fd.append(k, $(`[name=${k}]`, m.el).value);
        for (const f of files) fd.append('files', f);
        const bar = $('.progress', m.el); bar.classList.remove('hidden');
        const st = $('[data-st]', m.el);
        try {
          const r = await uploadForm(`api/projects/${p.id}/bulk`, fd, (x) => { $('div', bar).style.width = x * 95 + '%'; st.textContent = x < 1 ? `Subiendo ${files.length} archivo(s)… ${Math.round(x * 100)}%` : 'Analizando (duración, hash)…'; });
          p.tracks.push(...r.created);
          m.close();
          S.sectionId = $(`[name=sectionId]`, m.el).value;
          renderTracker();
          toast(`${r.created.length} pistas creadas`, 'success');
          warnDuplicates(r.duplicates);
        } catch (e) { fail(e); bar.classList.add('hidden'); st.textContent = ''; }
      },
    });
  }

  // ---------------------------------------------------------------- eras
  function eraModal(eid) {
    const p = S.project;
    const e = eid ? p.eras.find((x) => x.id === eid) : null;
    const m = modal({
      title: e ? 'Editar era' : 'Nueva era',
      body: `${e ? `<div class="cover-pick"><div class="era-cover" data-cover style="${e.cover ? `background-image:url('${esc(coverUrl(p.id, e))}')` : ''}">${e.cover ? '' : 'Sin portada'}</div>
          <div><button class="btn sm" data-a="cover">${icon('upload')} Cambiar portada</button><div class="hint">JPG, PNG o WebP. Cuadrada queda mejor.</div></div></div>` : ''}
        <div class="field"><label>Nombre</label><input class="input" name="name" value="${esc(e ? e.name : '')}" placeholder="Graduation"></div>
        <div class="grid-2">
          <div class="field"><label>Años</label><input class="input" name="years" value="${esc(e ? e.years : '')}" placeholder="2006–2007"></div>
          <div class="field"><label>Color</label><input type="color" class="color" name="color" value="${esc(e ? e.color : '#8b5cf6')}"></div>
        </div>
        <div class="field"><label>Descripción</label><textarea class="textarea" name="description" rows="4">${esc(e ? e.description : '')}</textarea></div>
        ${e ? `<div class="row-flex"><span class="label">Orden</span><button class="btn sm" data-a="up">${icon('up')} Subir</button><button class="btn sm" data-a="down">${icon('down')} Bajar</button></div>` : ''}`,
      foot: `${e ? `<button class="btn danger" data-a="del">${icon('trash')} Eliminar</button><span class="spacer"></span>` : ''}<button class="btn" data-a="cancel">Cancelar</button><button class="btn primary" data-a="ok">${e ? 'Guardar' : 'Crear'}</button>`,
    });
    const val = (n) => $(`[name=${n}]`, m.el).value;
    $('[data-a=cancel]', m.el).onclick = () => m.close();
    $('[data-a=ok]', m.el).onclick = async () => {
      try {
        const body = { name: val('name'), years: val('years'), color: val('color'), description: val('description') };
        const r = e ? await api('PUT', `api/projects/${p.id}/eras/${e.id}`, body) : await api('POST', `api/projects/${p.id}/eras`, body);
        if (e) Object.assign(e, r); else p.eras.push(r);
        indexProject(); renderSidebar(); refresh(true);
        m.close();
        if (!e) eraModal(r.id); // para poder añadir la portada
      } catch (err) { fail(err); }
    };
    if (!e) { $('[name=name]', m.el).addEventListener('keydown', (ev) => { if (ev.key === 'Enter') $('[data-a=ok]', m.el).click(); }); return; }
    $('[data-a=cover]', m.el).onclick = async () => {
      const [file] = await pickFiles({ accept: 'image/*' });
      if (!file) return;
      const fd = new FormData(); fd.append('cover', file);
      try {
        const r = await uploadForm(`api/projects/${p.id}/eras/${e.id}/cover`, fd);
        Object.assign(e, r);
        const c = $('[data-cover]', m.el); c.style.backgroundImage = `url('${coverUrl(p.id, e)}')`; c.textContent = '';
        indexProject(); renderSidebar();
      } catch (err) { fail(err); }
    };
    const move = async (dir) => {
      const i = p.eras.indexOf(e), j = i + dir;
      if (j < 0 || j >= p.eras.length) return;
      [p.eras[i], p.eras[j]] = [p.eras[j], p.eras[i]];
      try { await api('POST', `api/projects/${p.id}/eras/reorder`, { ids: p.eras.map((x) => x.id) }); } catch (err) { fail(err); }
      indexProject(); renderSidebar(); refresh(true);
    };
    $('[data-a=up]', m.el).onclick = () => move(-1);
    $('[data-a=down]', m.el).onclick = () => move(1);
    $('[data-a=del]', m.el).onclick = async () => {
      const n = p.tracks.filter((t) => t.eraId === e.id).length;
      if (!(await confirmDialog(`¿Eliminar la era "${e.name}"? Sus ${n} pistas no se borran: quedarán como "Sin era".`, { ok: 'Eliminar era', danger: true }))) return;
      try {
        await api('DELETE', `api/projects/${p.id}/eras/${e.id}`);
        p.eras = p.eras.filter((x) => x.id !== e.id);
        for (const t of p.tracks) if (t.eraId === e.id) t.eraId = '';
        if (S.eraId === e.id) S.eraId = 'all';
        indexProject(); renderSidebar(); refresh();
        m.close();
      } catch (err) { fail(err); }
    };
  }

  // ---------------------------------------------------------------- ajustes del tracker
  function projectSettingsModal() {
    const p = S.project;
    const optRows = (kind) => p[kind + 'Options'].map((o) => optRow(o.name, o.color, o.name)).join('');
    const optRow = (name, color, orig = '') => `<div class="opt-row" data-orig="${esc(orig)}"><input class="input" value="${esc(name)}" data-name><input type="color" value="${esc(color)}" data-color>
      <button class="icon-btn" data-mv="-1" title="Subir">${icon('up')}</button><button class="icon-btn" data-mv="1" title="Bajar">${icon('down')}</button><button class="icon-btn" data-rm title="Quitar">${icon('x')}</button></div>`;
    const secRow = (s) => `<div class="opt-row" style="grid-template-columns:1fr 28px 28px 28px" data-id="${esc(s.id || '')}"><input class="input" value="${esc(s.name)}" data-name>
      <button class="icon-btn" data-mv="-1">${icon('up')}</button><button class="icon-btn" data-mv="1">${icon('down')}</button><button class="icon-btn" data-rm>${icon('x')}</button></div>`;
    const m = modal({
      title: 'Ajustes del tracker', wide: true,
      body: `<div class="grid-2">
          <div class="field"><label>Nombre</label><input class="input" name="name" value="${esc(p.name)}"></div>
          <div class="field"><label>Artista</label><input class="input" name="artist" value="${esc(p.artist)}"></div>
        </div>
        <div class="field"><label>Descripción</label><textarea class="textarea" name="description" rows="3">${esc(p.description)}</textarea></div>
        <div class="field" style="max-width:200px"><label>Color de acento</label><input type="color" class="color" name="accent" value="${esc(p.accent || '#e24a7c')}"></div>
        <div class="section-title">Secciones</div>
        <p class="hint">Las pistas de una sección eliminada pasan a la primera sección.</p>
        <div data-list="sections">${p.sections.map(secRow).join('')}</div>
        <button class="btn sm" data-add="sections">${icon('plus')} Añadir sección</button>
        <div class="grid-2" style="gap:0 24px">
          <div><div class="section-title">Disponibilidad</div><div data-list="availability">${optRows('availability')}</div><button class="btn sm" data-add="availability">${icon('plus')} Añadir</button></div>
          <div><div class="section-title">Calidad</div><div data-list="quality">${optRows('quality')}</div><button class="btn sm" data-add="quality">${icon('plus')} Añadir</button></div>
        </div>
        <p class="hint" style="margin-top:12px">Al renombrar una opción, las pistas que la usan se actualizan automáticamente.</p>`,
      foot: `<button class="btn danger" data-a="del">${icon('trash')} Eliminar tracker</button><span class="spacer"></span><button class="btn" data-a="cancel">Cancelar</button><button class="btn primary" data-a="ok">Guardar</button>`,
    });
    m.el.addEventListener('click', (e) => {
      const row = e.target.closest('.opt-row');
      if (e.target.closest('[data-rm]') && row) row.remove();
      const mv = e.target.closest('[data-mv]');
      if (mv && row) {
        const sib = mv.dataset.mv === '-1' ? row.previousElementSibling : row.nextElementSibling;
        if (sib) mv.dataset.mv === '-1' ? sib.before(row) : sib.after(row);
      }
      const add = e.target.closest('[data-add]');
      if (add) {
        const list = $(`[data-list=${add.dataset.add}]`, m.el);
        list.insertAdjacentHTML('beforeend', add.dataset.add === 'sections' ? secRow({ name: 'Nueva sección' }) : optRow('Nueva opción', '#9ca3af'));
        $('.opt-row:last-child [data-name]', list).select();
      }
    });
    $('[data-a=cancel]', m.el).onclick = () => m.close();
    $('[data-a=ok]', m.el).onclick = async () => {
      const renames = { availability: {}, quality: {} };
      const readOpts = (kind) => $$(`[data-list=${kind}] .opt-row`, m.el).map((r) => {
        const name = $('[data-name]', r).value.trim();
        if (r.dataset.orig && name && r.dataset.orig !== name) renames[kind][r.dataset.orig] = name;
        return { name, color: $('[data-color]', r).value };
      }).filter((o) => o.name);
      const sections = $$('[data-list=sections] .opt-row', m.el).map((r) => ({ id: r.dataset.id || undefined, name: $('[data-name]', r).value.trim() })).filter((s) => s.name);
      if (!sections.length) return toast('Debe haber al menos una sección', 'error');
      try {
        const r = await api('PUT', `api/projects/${p.id}`, {
          name: $('[name=name]', m.el).value, artist: $('[name=artist]', m.el).value, description: $('[name=description]', m.el).value,
          accent: $('[name=accent]', m.el).value, sections, availabilityOptions: readOpts('availability'), qualityOptions: readOpts('quality'), renames,
        });
        S.project = r;
        indexProject(); renderTracker();
        m.close();
        toast('Ajustes guardados', 'success');
      } catch (e) { fail(e); }
    };
    $('[data-a=del]', m.el).onclick = async () => {
      if (!(await confirmDialog(`¿Eliminar el tracker "${p.name}"? Se moverá completo (fichas y archivos) a data/trash, desde donde se puede recuperar.`, { ok: 'Eliminar tracker', danger: true }))) return;
      try { await api('DELETE', `api/projects/${p.id}`); m.close(); stopPlayer(); location.hash = '#/'; } catch (e) { fail(e); }
    };
  }

  // ---------------------------------------------------------------- publicar
  async function publishModal() {
    const p = S.project;
    let info, settings;
    try { [info, settings] = await Promise.all([api('GET', `api/projects/${p.id}/site/info`), api('GET', 'api/settings')]); } catch (e) { return fail(e); }
    const m = modal({
      title: 'Publicar tracker', wide: true,
      body: `<p class="hint" style="margin-top:0">Genera una web de solo lectura con la misma interfaz (buscador, filtros, eras, letras) y publícala en Vercel con un clic. Las pistas marcadas como privadas${info.private ? ` (${info.private})` : ''} no se incluyen.</p>
        ${info.publish && info.publish.url ? `<div class="callout">Última publicación: <a href="${esc(info.publish.url)}" target="_blank" rel="noopener">${esc(info.publish.url)}</a> · ${esc(new Date(info.publish.deployedAt).toLocaleString('es-ES'))}</div>` : ''}
        <div class="field"><label>Nombre del proyecto / subdominio</label><input class="input mono" name="slug" value="${esc(info.slug)}"><span class="hint">Se publicará como <span class="mono">https://&lt;nombre&gt;.vercel.app</span> si está libre.</span></div>
        <label class="check"><input type="checkbox" name="media"> Incluir los archivos de audio (${fmtSize(info.mediaSize)})</label>
        <p class="hint">Sin audio, la web muestra las fichas, letras y enlaces. ${info.mediaSize > 90 * 1048576 ? '<b>Ojo:</b> el plan gratuito de Vercel limita el tamaño de lo que se sube; con este volumen es mejor compartir los audios por enlaces (catbox).' : ''}</p>
        ${settings.vercelToken ? '' : '<div class="callout warn">Para publicar en Vercel añade tu token en <b>Ajustes → Vercel</b> (se crea en vercel.com/account/tokens). También puedes generar la carpeta y subirla a mano a cualquier hosting estático.</div>'}
        <div data-run class="hidden"><div class="progress"><div></div></div><div class="log"></div></div>
        <div data-out></div>`,
      foot: `<button class="btn" data-a="folder">${icon('file')} Generar carpeta</button><span class="spacer"></span><button class="btn" data-a="cancel">Cerrar</button><button class="btn primary" data-a="deploy" ${settings.vercelToken ? '' : 'disabled'}>${icon('rocket')} Publicar en Vercel</button>`,
    });
    const body = () => ({ slug: $('[name=slug]', m.el).value, includeMedia: $('[name=media]', m.el).checked });
    $('[data-a=cancel]', m.el).onclick = () => m.close();
    $('[data-a=folder]', m.el).onclick = async () => {
      try {
        const r = await api('POST', `api/projects/${p.id}/site/build`, { ...body(), open: true });
        $('[data-out]', m.el).innerHTML = `<div class="callout">Sitio generado en <span class="mono">${esc(r.dir)}</span>. Sube el contenido de esa carpeta a cualquier hosting estático (Netlify Drop, GitHub Pages…).</div>`;
      } catch (e) { fail(e); }
    };
    $('[data-a=deploy]', m.el).onclick = async (ev) => {
      ev.target.disabled = true;
      const run = $('[data-run]', m.el); run.classList.remove('hidden');
      try {
        const job = await api('POST', `api/projects/${p.id}/deploy`, body());
        const r = await pollJob(job.id, (j) => {
          $('.progress div', run).style.width = Math.round(j.progress * 100) + '%';
          const log = $('.log', run); log.textContent = j.log.join('\n'); log.scrollTop = log.scrollHeight;
        });
        $('[data-out]', m.el).innerHTML = `<div class="callout" style="margin-top:12px">¡Publicado! <div class="copy-row" style="margin-top:8px"><input class="input mono" readonly value="${esc(r.url)}"><button class="btn" data-copy>${icon('copy')}</button><a class="btn primary" href="${esc(r.url)}" target="_blank" rel="noopener">Abrir</a></div></div>`;
        $('[data-copy]', m.el).onclick = () => copyText(r.url);
        p.publish = { ...(p.publish || {}), url: r.url, deployedAt: new Date().toISOString() };
      } catch (e) { fail(e); }
      ev.target.disabled = false;
    };
  }

  // ---------------------------------------------------------------- biblioteca Jellyfin
  async function libraryModal() {
    const p = S.project;
    let info;
    try { info = await api('GET', `api/projects/${p.id}/library/info`); } catch (e) { return fail(e); }
    const last = info.lastExport;
    const m = modal({
      title: 'Biblioteca para Jellyfin', wide: true,
      body: `<p class="hint" style="margin-top:0">Copia las pistas con audio (${info.tracks}) a una carpeta con la estructura que Jellyfin reconoce:
          <span class="mono">Artista/Era [Sección]/01 - Título</span>, con etiquetas, letra incrustada, <span class="mono">.lrc</span> y portada de la era.
          Los originales no se tocan y al repetirlo solo se copia lo que cambió.</p>
        ${info.dest ? `<div class="field"><label>Carpeta</label><input class="input mono" readonly value="${esc(info.dest)}"></div>`
          : '<div class="callout warn">Falta la carpeta de la biblioteca: ponla en <b>Ajustes → Jellyfin</b>.</div>'}
        ${info.jellyfin
          ? `<label class="check"><input type="checkbox" name="jf" checked><span>Crear la biblioteca <b>${esc(info.jellyfinLibrary)}</b> en Jellyfin si no existe (<span class="mono">${esc(info.jellyfinPath)}</span>) y actualizarla</span></label>`
          : `<div class="callout">Sin Jellyfin configurado: tras exportar, crea en Jellyfin una biblioteca de tipo <b>Música</b> que apunte a esta carpeta, o añade su URL y API key en <b>Ajustes → Jellyfin</b> y se hará sola.</div>`}
        ${last ? `<p class="hint">Última exportación: ${esc(new Date(last.at).toLocaleString('es-ES'))}${last.jellyfin ? ` · Jellyfin: ${esc(last.jellyfin)}` : ''}</p>` : ''}
        <div data-run class="hidden"><div class="progress"><div></div></div><div class="log"></div></div>
        <div data-out></div>`,
      foot: `<span class="spacer"></span><button class="btn" data-a="cancel">Cerrar</button><button class="btn primary" data-a="go" ${info.dest ? '' : 'disabled'}>${icon('export')} Exportar</button>`,
    });
    $('[data-a=cancel]', m.el).onclick = () => m.close();
    $('[data-a=go]', m.el).onclick = async (ev) => {
      ev.target.disabled = true;
      const run = $('[data-run]', m.el); run.classList.remove('hidden');
      const jfBox = $('[name=jf]', m.el);
      try {
        const job = await api('POST', `api/projects/${p.id}/library/export`, { jellyfin: jfBox ? jfBox.checked : false });
        const r = await pollJob(job.id, (j) => {
          $('.progress div', run).style.width = Math.max(3, Math.round(j.progress * 100)) + '%';
          const log = $('.log', run); log.textContent = j.log.slice(-200).join('\n'); log.scrollTop = log.scrollHeight;
        });
        $('[data-out]', m.el).innerHTML = `<div class="callout" style="margin-top:12px">Biblioteca lista: ${r.written} archivos escritos, ${r.skipped} sin cambios, ${r.removed} quitados${r.errors ? `, <b>${r.errors} con error</b> (ver registro)` : ''}.
          ${r.jellyfin ? `<br>Jellyfin: biblioteca <b>${esc(r.jellyfin.library)}</b>${r.jellyfin.created ? ' creada' : ''} y actualizándose.` : ''}</div>`;
      } catch (e) { fail(e); }
      ev.target.disabled = false;
    };
  }

  // ---------------------------------------------------------------- ajustes globales
  async function settingsModal() {
    let settings, sys;
    try { [settings, sys] = await Promise.all([api('GET', 'api/settings'), api('GET', 'api/system')]); } catch (e) { return fail(e); }
    const st = (ok, label, extra = '') => `<div><span class="${ok ? 'ok' : 'ko'}">${ok ? '✓' : '✗'}</span> ${label} ${extra}</div>`;
    const m = modal({
      title: 'Ajustes', wide: true,
      body: `<div class="section-title">Estado</div>
        <div class="status-list">
          ${st(sys.ffmpeg && sys.ffprobe, 'ffmpeg / ffprobe', '<span class="muted">— duración, info técnica e incrustar letras</span>')}
          ${st(sys.whisper.python, 'Python', '<span class="muted">— necesario para Whisper local</span>')}
          ${st(sys.whisper.local, 'faster-whisper', sys.whisper.local ? '<span class="muted">— Whisper local listo</span>' : `<button class="btn sm" data-a="install" ${sys.whisper.python ? '' : 'disabled'}>Instalar</button>`)}
        </div>
        <div data-install class="hidden"><div class="progress"><div></div></div><div class="log"></div></div>

        <div class="section-title">Whisper (letras)</div>
        <div class="grid-3">
          <div class="field"><label>Motor por defecto</label><select class="select" name="whisperEngine"><option value="local">Local (faster-whisper)</option><option value="api">API compatible OpenAI</option></select></div>
          <div class="field"><label>Modelo local</label><select class="select" name="whisperModel">${MODELS.map((x) => `<option>${x}</option>`).join('')}</select></div>
          <div class="field"><label>Dispositivo</label><select class="select" name="whisperDevice"><option value="auto">Auto (GPU si hay)</option><option value="cpu">Solo CPU</option><option value="cuda">GPU (CUDA)</option></select></div>
        </div>
        <div class="field"><label>Ruta de Python (vacío = automático)</label><input class="input mono" name="pythonPath" placeholder="python"></div>
        <div class="grid-3">
          <div class="field"><label>URL base de la API</label><input class="input mono" name="apiBaseUrl"></div>
          <div class="field"><label>API key</label><input class="input mono" type="password" name="apiKey" autocomplete="off"></div>
          <div class="field"><label>Modelo de la API</label><input class="input mono" name="apiModel"></div>
        </div>
        <div class="row-flex" style="margin-top:-4px"><span class="hint" style="margin:0">Preajustes:</span>
          <button class="btn sm" data-preset="openai">OpenAI</button><button class="btn sm" data-preset="groq">Groq (rápido y barato)</button></div>

        <div class="section-title">Vercel (publicación)</div>
        <div class="grid-2">
          <div class="field"><label>Token</label><input class="input mono" type="password" name="vercelToken" autocomplete="off" placeholder="vercel.com/account/tokens"></div>
          <div class="field"><label>Team ID (opcional)</label><input class="input mono" name="vercelTeamId"></div>
        </div>

        <div class="section-title">Jellyfin (biblioteca)</div>
        <p class="hint" style="margin-top:0">Exportar → <i>Biblioteca para Jellyfin</i> copia los audios a esta carpeta y, con URL y API key (Jellyfin → Panel → Claves API), crea la biblioteca y la actualiza sola.</p>
        <div class="grid-2">
          <div class="field"><label>Carpeta de la biblioteca</label><input class="input mono" name="libraryDir" placeholder="${esc(sys.library.libraryDir || '/ruta/a/Musica/Tracker Studio')}"><span class="hint">La que lee Jellyfin: local, o una carpeta del servidor montada (Samba).</span></div>
          <div class="field"><label>Esa carpeta vista desde Jellyfin (opcional)</label><input class="input mono" name="jellyfinPath" placeholder="${esc(sys.library.jellyfinPath || 'igual que la carpeta')}"><span class="hint">Si Jellyfin está en otra máquina o en un contenedor, p. ej. <span class="mono">/data/Media/Tracker-Studio</span>.</span></div>
          <div class="field"><label>URL de Jellyfin</label><input class="input mono" name="jellyfinUrl" placeholder="${esc(sys.library.jellyfinUrl || 'http://192.168.1.20:8096')}"></div>
          <div class="field"><label>API key</label><input class="input mono" type="password" name="jellyfinApiKey" autocomplete="off" placeholder="${sys.library.jellyfinApiKey ? '(la del servidor)' : ''}"></div>
          <div class="field"><label>Nombre de la biblioteca</label><input class="input" name="jellyfinLibrary"></div>
          <div class="field"><label>&nbsp;</label><div class="row-flex"><button class="btn sm" data-a="jftest">Probar conexión</button><span class="hint" data-jf style="margin:0"></span></div></div>
        </div>
        ${sys.library.libraryDir || sys.library.jellyfinUrl ? '<p class="hint">Los campos vacíos usan los valores que puso el servidor (HomeTempleOS).</p>' : ''}

        <div class="section-title">Compartir</div>
        <div class="field"><label>catbox.moe userhash (opcional, para ver tus subidas en tu cuenta)</label><input class="input mono" name="catboxUserhash"></div>
        <p class="hint">Enlaces en red local: ${sys.lan.length ? sys.lan.map((u) => `<span class="mono">${esc(u)}</span>`).join(', ') : 'no se detecta ninguna red'}. Solo las páginas <span class="mono">/s/…</span> son accesibles desde otros dispositivos; el editor solo funciona en este equipo.</p>
        <p class="hint">Las claves se guardan únicamente en <span class="mono">data/settings.json</span> en este equipo y nunca se incluyen en la web publicada.</p>`,
      foot: `<button class="btn" data-a="cancel">Cancelar</button><button class="btn primary" data-a="ok">Guardar</button>`,
    });
    const keys = ['whisperEngine', 'whisperModel', 'whisperDevice', 'pythonPath', 'apiBaseUrl', 'apiKey', 'apiModel', 'vercelToken', 'vercelTeamId', 'catboxUserhash',
      'libraryDir', 'jellyfinPath', 'jellyfinUrl', 'jellyfinApiKey', 'jellyfinLibrary'];
    for (const k of keys) { const el = $(`[name=${k}]`, m.el); if (el) el.value = settings[k] ?? ''; }
    $$('[data-preset]', m.el).forEach((b) => {
      b.onclick = () => {
        const g = b.dataset.preset === 'groq';
        $('[name=apiBaseUrl]', m.el).value = g ? 'https://api.groq.com/openai/v1' : 'https://api.openai.com/v1';
        $('[name=apiModel]', m.el).value = g ? 'whisper-large-v3' : 'whisper-1';
        $('[name=whisperEngine]', m.el).value = 'api';
      };
    });
    $('[data-a=cancel]', m.el).onclick = () => m.close();
    const readForm = () => { const body = {}; for (const k of keys) body[k] = $(`[name=${k}]`, m.el).value; return body; };
    $('[data-a=jftest]', m.el).onclick = async () => {
      const out = $('[data-jf]', m.el); out.textContent = 'Probando…';
      try {
        await api('PUT', 'api/settings', readForm());
        const r = await api('GET', 'api/jellyfin/test');
        out.innerHTML = `<span class="ok">✓</span> ${esc(r.name || 'Jellyfin')} ${esc(r.version || '')}`;
      } catch (e) { out.innerHTML = `<span class="ko">✗</span> ${esc(e.message)}`; }
    };
    $('[data-a=ok]', m.el).onclick = async () => {
      const body = readForm();
      try { await api('PUT', 'api/settings', body); m.close(); toast('Ajustes guardados', 'success'); } catch (e) { fail(e); }
    };
    const inst = $('[data-a=install]', m.el);
    if (inst) inst.onclick = async () => {
      inst.disabled = true;
      const box = $('[data-install]', m.el); box.classList.remove('hidden');
      try {
        const job = await api('POST', 'api/system/install-whisper');
        await pollJob(job.id, (j) => {
          $('.progress div', box).style.width = Math.max(5, Math.round(j.progress * 100)) + '%';
          const log = $('.log', box); log.textContent = j.log.slice(-60).join('\n'); log.scrollTop = log.scrollHeight;
        });
        inst.outerHTML = '<span class="ok">instalado</span>';
        toast('faster-whisper instalado', 'success');
      } catch (e) { fail(e); inst.disabled = false; }
    };
  }

  // ---------------------------------------------------------------- reproductor
  const P = { audio: new Audio(), track: null, file: null, pid: null, queue: [], lines: [], lyricsOpen: store.get('lyricsOpen', false), cur: -1 };
  P.audio.preload = 'metadata';
  P.audio.volume = store.get('volume', 1);

  function playTrack(t, fileId = null, seek = 0) {
    const files = playableFiles(t);
    if (!files.length) return toast('Esta pista no tiene audio');
    const f = files.find((x) => x.id === fileId) || files[0];
    P.track = t; P.file = f; P.pid = S.project.id;
    P.queue = S.list.filter((x) => playableFiles(x).length).map((x) => x.id);
    P.audio.src = mediaUrl(P.pid, f);
    P.audio.currentTime = 0;
    const start = () => { if (seek) P.audio.currentTime = seek; };
    P.audio.addEventListener('loadedmetadata', start, { once: true });
    P.audio.play().catch((e) => { if (e.name !== 'AbortError') fail(new Error('No se puede reproducir este formato en el navegador. Descárgalo para escucharlo.')); });
    document.body.classList.add('has-player');
    loadPlayerLyrics();
    renderPlayer();
    $$('.trow.playing').forEach((r) => r.classList.remove('playing'));
    const row = $(`.trow[data-id="${CSS.escape(t.id)}"]`);
    if (row) row.classList.add('playing');
    if (D) renderFileButtons();
    if ('mediaSession' in navigator) {
      const era = S.eraMap.get(t.eraId);
      const art = era && era.cover ? [{ src: new URL(coverUrl(P.pid, era), location.href).href }] : [];
      navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: S.project.artist || S.project.name, album: era ? era.name : '', artwork: art });
    }
  }
  function stopPlayer() {
    P.audio.pause(); P.audio.removeAttribute('src'); P.audio.load();
    P.track = null; P.file = null;
    document.body.classList.remove('has-player');
    $('#player').innerHTML = '';
    $$('.trow.playing').forEach((r) => r.classList.remove('playing'));
  }
  function togglePlay() { if (!P.track) return; P.audio.paused ? P.audio.play() : P.audio.pause(); }
  function step(dir) {
    if (!P.track || !S.project) return;
    const i = P.queue.indexOf(P.track.id);
    const next = P.queue[i + dir];
    const t = next && findTrack(next);
    if (t) playTrack(t);
    else if (dir < 0) P.audio.currentTime = 0;
  }
  function loadPlayerLyrics() {
    const L = P.track && P.track.lyrics;
    P.lines = L ? parseLrc(L.lrc) : [];
    P.cur = -1;
    renderLyricsPanel();
  }
  function renderFileButtons() {
    $$('#drawer-root .file').forEach((row) => {
      const b = $('[data-f=play]', row);
      const on = P.file && P.file.id === row.dataset.fid;
      b.classList.toggle('on', !!on);
      b.textContent = on && !P.audio.paused ? '❚❚' : '▶';
    });
  }

  function renderPlayer() {
    const el = $('#player');
    if (!P.track) { el.innerHTML = ''; return; }
    const t = P.track;
    const era = S.project && S.project.id === P.pid ? S.eraMap.get(t.eraId) : null;
    const cover = era ? coverUrl(P.pid, era) : '';
    const multi = playableFiles(t).length > 1;
    el.innerHTML = `<div class="player">
      <div class="p-now" data-p="open" title="Abrir ficha">
        <div class="era-cover" style="${cover ? `background-image:url('${esc(cover)}')` : ''}">${cover ? '' : '♪'}</div>
        <div style="min-width:0"><div class="p-title">${esc(t.title)}</div><div class="p-sub">${esc(multi ? P.file.name : [era && era.name, t.subtitle].filter(Boolean).join(' · ') || P.file.name)}</div></div>
      </div>
      <div class="p-center">
        <div class="p-controls">
          <button class="icon-btn" data-p="prev" title="Anterior" style="border:0;background:none">${PREV_SVG}</button>
          <button class="p-play" data-p="play" title="Reproducir/pausar (Espacio)">${P.audio.paused ? PLAY_SVG : PAUSE_SVG}</button>
          <button class="icon-btn" data-p="next" title="Siguiente" style="border:0;background:none">${NEXT_SVG}</button>
        </div>
        <div class="p-seek"><span data-p="cur">${fmtTime(P.audio.currentTime)}</span><input type="range" min="0" max="1000" value="0" data-p="seek"><span data-p="dur">${fmtTime(P.audio.duration || P.file.duration)}</span></div>
      </div>
      <div class="p-right">
        <button class="icon-btn ${P.lyricsOpen ? 'on' : ''}" data-p="lyrics" title="Letra">${icon('lyrics')}</button>
        <span class="vol row-flex" style="gap:6px;flex-wrap:nowrap">${icon('volume')}<input type="range" min="0" max="1" step="0.01" value="${P.audio.volume}" data-p="vol"></span>
        <button class="icon-btn" data-p="close" title="Cerrar reproductor">${icon('x')}</button>
      </div>
    </div>${P.lyricsOpen ? '<div class="lyrics-panel" id="lyrics-panel"></div>' : ''}`;
    el.onclick = (e) => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      const a = b.dataset.p;
      if (a === 'play') togglePlay();
      else if (a === 'prev') step(-1);
      else if (a === 'next') step(1);
      else if (a === 'close') stopPlayer();
      else if (a === 'lyrics') { P.lyricsOpen = !P.lyricsOpen; store.set('lyricsOpen', P.lyricsOpen); renderPlayer(); }
      else if (a === 'open' && S.project && P.pid === S.project.id) openTrack(t.id, { scroll: true });
    };
    const seek = $('[data-p=seek]', el);
    seek.oninput = () => { if (P.audio.duration) P.audio.currentTime = (seek.value / 1000) * P.audio.duration; };
    $('[data-p=vol]', el).oninput = (e) => { P.audio.volume = +e.target.value; store.set('volume', P.audio.volume); };
    renderLyricsPanel();
  }

  function renderLyricsPanel() {
    const panel = $('#lyrics-panel');
    if (!panel || !P.track) return;
    const L = P.track.lyrics || {};
    const head = `<div class="lp-head"><span style="flex:1">Letra · ${esc(P.track.title)}</span>${P.lines.length ? '<span class="faint">sincronizada</span>' : ''}</div>`;
    if (P.lines.length) {
      panel.innerHTML = head + `<div class="lp-body">${P.lines.map((l, i) => `<div class="lp-line" data-i="${i}">${esc(l.text) || '♪'}</div>`).join('')}</div>`;
      $('.lp-body', panel).onclick = (e) => { const ln = e.target.closest('.lp-line'); if (ln) { P.audio.currentTime = P.lines[+ln.dataset.i].t; P.audio.play(); } };
      P.cur = -1;
      updateLyricsHighlight();
    } else {
      panel.innerHTML = head + `<div class="lp-body"><div class="lp-plain">${esc(L.text || '') || '<span class="muted">Esta pista no tiene letra todavía.</span>'}</div></div>`;
    }
  }
  function updateLyricsHighlight() {
    if (!P.lines.length) return;
    const t = P.audio.currentTime + 0.15;
    let i = -1;
    for (let k = 0; k < P.lines.length; k++) { if (P.lines[k].t <= t) i = k; else break; }
    if (i === P.cur) return;
    P.cur = i;
    const body = $('#lyrics-panel .lp-body');
    if (!body) return;
    $$('.lp-line', body).forEach((el, k) => { el.classList.toggle('on', k === i); el.classList.toggle('past', k < i); });
    const on = $('.lp-line.on', body);
    if (on) body.scrollTop = on.offsetTop - body.clientHeight / 2 + on.clientHeight / 2 - body.offsetTop;
  }

  let rafPending = false;
  P.audio.addEventListener('timeupdate', () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(() => {
      rafPending = false;
      const cur = $('#player [data-p=cur]');
      if (cur) cur.textContent = fmtTime(P.audio.currentTime);
      const seek = $('#player [data-p=seek]');
      if (seek && P.audio.duration && document.activeElement !== seek) seek.value = (P.audio.currentTime / P.audio.duration) * 1000;
      updateLyricsHighlight();
    });
  });
  P.audio.addEventListener('loadedmetadata', () => { const d = $('#player [data-p=dur]'); if (d) d.textContent = fmtTime(P.audio.duration); });
  const syncPlayState = () => {
    const b = $('#player [data-p=play]');
    if (b) b.innerHTML = P.audio.paused ? PLAY_SVG : PAUSE_SVG;
    if (D) renderFileButtons();
  };
  P.audio.addEventListener('play', syncPlayState);
  P.audio.addEventListener('pause', syncPlayState);
  P.audio.addEventListener('ended', () => step(1));
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
  }

  // ---------------------------------------------------------------- teclado
  document.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && D && !STATIC) { e.preventDefault(); saveTrack(); return; }
    if (e.key === 'Escape') {
      if (modalStack.length) { modalStack[modalStack.length - 1].close(); return; }
      if (D) { closeDrawer(); return; }
      document.body.classList.remove('side-open');
      return;
    }
    if (typing || modalStack.length) return;
    if (e.key === ' ' && document.activeElement.tagName === 'BUTTON') document.activeElement.blur(); // evita doble acción
    if (D && D.tab === 'sync' && D.sync) {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); syncMark(); return; }
      if (e.key === 'Backspace') { e.preventDefault(); syncUndo(); return; }
    }
    if (e.key === '/') { const q = $('#q'); if (q) { e.preventDefault(); q.focus(); q.select(); } }
    else if (e.key === ' ' && P.track) { e.preventDefault(); togglePlay(); }
    else if (e.key === 'ArrowRight' && e.altKey) step(1);
    else if (e.key === 'ArrowLeft' && e.altKey) step(-1);
  });
  window.addEventListener('beforeunload', (e) => { if (D && D.dirty) { e.preventDefault(); e.returnValue = ''; } });

  // ---------------------------------------------------------------- arranque
  async function boot() {
    if (STATIC) {
      try {
        const res = await fetch('data.json', { cache: 'no-cache' });
        S.project = await res.json();
        S.project.shares = [];
      } catch (e) {
        $('#app').innerHTML = '<div class="boot">No se pudo cargar data.json.</div>';
        return;
      }
    }
    route();
  }
  boot();
})();
