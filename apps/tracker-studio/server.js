// Tracker Studio — servidor local.
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const express = require('express');
const multer = require('multer');

const store = require('./lib/store');
const media = require('./lib/media');
const jobs = require('./lib/jobs');
const whisper = require('./lib/whisper');
const share = require('./lib/share');
const xlsx = require('./lib/xlsx');
const site = require('./lib/site');
const paths = require('./lib/paths');
const library = require('./lib/library');

const PORT = parseInt(process.env.PORT, 10) || 4747;
const HOST = process.env.TRACKER_BIND || '0.0.0.0';
const PASSWORD = process.env.TRACKER_PASSWORD || '';
const PUBLIC = paths.PUBLIC;
const TMP = path.join(store.DATA, 'tmp');
fs.mkdirSync(TMP, { recursive: true });

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '10mb' }));

// ---------- seguridad ----------
// Sin contraseña (escritorio): el editor solo responde en este equipo y la LAN solo ve /s/<token>.
// Con TRACKER_PASSWORD (Docker/servidor): el editor se abre a la red con cualquier usuario + esa contraseña.
const LOCAL_ADDR = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1']);
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i;
const sameSecret = (a, b) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(String(a)).digest(),
  crypto.createHash('sha256').update(String(b)).digest(),
);
app.get('/healthz', (req, res) => res.type('text').send('ok'));
app.use((req, res, next) => {
  if (req.path.startsWith('/s/')) return next();
  if (PASSWORD) {
    const m = /^Basic (.+)$/i.exec(req.headers.authorization || '');
    const pass = m ? Buffer.from(m[1], 'base64').toString('utf8').replace(/^[^:]*:/, '') : '';
    if (m && sameSecret(pass, PASSWORD)) return next();
    return res.status(401).set('WWW-Authenticate', 'Basic realm="Tracker Studio", charset="UTF-8"').type('text').send('Contraseña requerida');
  }
  if (LOCAL_ADDR.has(req.socket.remoteAddress) && LOCAL_HOST.test(req.headers.host || '')) return next();
  res.status(403).type('text').send('Tracker Studio: el editor solo es accesible desde el propio equipo.');
});

const upload = multer({ dest: TMP });
// busboy entrega los nombres en latin1; se recuperan en UTF-8.
const fixName = (n) => { const u = Buffer.from(n, 'latin1').toString('utf8'); return u.includes('�') ? n : u; };

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const findTrack = (p, tid) => {
  const t = p.tracks.find((x) => x.id === tid);
  if (!t) throw new store.HttpError(404, 'Pista no encontrada');
  return t;
};
const findFile = (t, fid) => {
  const f = (t.files || []).find((x) => x.id === fid);
  if (!f) throw new store.HttpError(404, 'Archivo no encontrado');
  return f;
};
const filePath = (pid, f) => path.join(store.mediaDir(pid), path.basename(f.stored));
const safeName = (s) => String(s).replace(/[\\/:*?"<>|]+/g, '_').trim() || 'archivo';

async function moveInto(src, dest) {
  await fsp.mkdir(path.dirname(dest), { recursive: true });
  try { await fsp.rename(src, dest); } catch { await fsp.copyFile(src, dest); await fsp.unlink(src); }
}

// Mueve un archivo subido a la carpeta del tracker, calcula hash e info técnica. Devuelve {file, duplicates}.
async function ingest(project, upl) {
  const name = fixName(upl.originalname);
  const id = store.uid(10);
  const ext = path.extname(name).toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 8);
  const stored = id + ext;
  const dest = path.join(store.mediaDir(project.id), stored);
  await moveInto(upl.path, dest);
  const [sha256, info] = await Promise.all([media.sha256(dest), media.probe(dest)]);
  const duplicates = [];
  for (const t of project.tracks) for (const f of t.files || []) if (f.sha256 === sha256) duplicates.push({ trackId: t.id, title: t.title, file: f.name });
  const file = {
    id, name, stored, size: upl.size, sha256, mime: upl.mimetype,
    duration: info ? info.duration : 0,
    info: info ? { codec: info.codec, sampleRate: info.sampleRate, channels: info.channels, bitDepth: info.bitDepth, bitrate: info.bitrate } : null,
    addedAt: store.now(),
  };
  return { file, duplicates };
}

function titleFromFilename(name) {
  return path.basename(name, path.extname(name)).replace(/[_]+/g, ' ').replace(/\s{2,}/g, ' ').trim() || 'Sin título';
}

// ---------- sistema y ajustes ----------
app.get('/api/system', wrap(async (req, res) => {
  const settings = await store.getSettings();
  res.json({
    ffmpeg: await media.has('ffmpeg'),
    ffprobe: await media.has('ffprobe'),
    whisper: await whisper.status(settings),
    lan: share.lanAddresses(PORT),
    port: PORT,
    jobs: jobs.active().map((j) => ({ id: j.id, type: j.type, meta: j.meta, progress: j.progress })),
    library: library.envDefaults(),
  });
}));
app.get('/api/settings', wrap(async (req, res) => res.json(await store.getSettings())));
app.put('/api/settings', wrap(async (req, res) => res.json(await store.setSettings(req.body || {}))));
app.post('/api/system/install-whisper', wrap(async (req, res) => {
  const settings = await store.getSettings();
  res.json(jobs.start('install-whisper', (ctx) => whisper.install(settings, ctx)));
}));
app.get('/api/jobs/:id', (req, res) => {
  const j = jobs.get(req.params.id);
  if (!j) return res.status(404).json({ error: 'Tarea no encontrada' });
  res.json(j);
});

// ---------- trackers ----------
app.get('/api/projects', wrap(async (req, res) => res.json(await store.list())));
app.post('/api/projects', wrap(async (req, res) => res.json(await store.create(req.body || {}))));
app.get('/api/projects/:pid', wrap(async (req, res) => res.json(await store.load(req.params.pid))));
app.delete('/api/projects/:pid', wrap(async (req, res) => { await store.remove(req.params.pid); res.json({ ok: true }); }));

app.put('/api/projects/:pid', wrap(async (req, res) => {
  const b = req.body || {};
  const p = await store.mutate(req.params.pid, (p) => {
    for (const k of ['name', 'artist', 'description']) if (k in b) p[k] = String(b[k] || '').trim().slice(0, 5000);
    if (/^#[0-9a-f]{6}$/i.test(b.accent || '')) p.accent = b.accent;
    if (Array.isArray(b.sections) && b.sections.length) {
      const sections = b.sections.map((s) => ({ id: s.id || store.uid(6), name: String(s.name || '').trim().slice(0, 100) || 'Sección' }));
      const ids = new Set(sections.map((s) => s.id));
      for (const t of p.tracks) if (!ids.has(t.sectionId)) t.sectionId = sections[0].id;
      p.sections = sections;
    }
    for (const key of ['availability', 'quality']) {
      const opts = b[key + 'Options'];
      if (Array.isArray(opts)) {
        p[key + 'Options'] = opts.map((o) => ({ name: String(o.name || '').trim().slice(0, 60), color: /^#[0-9a-f]{6}$/i.test(o.color || '') ? o.color : '#9ca3af' })).filter((o) => o.name);
      }
      const renames = (b.renames && b.renames[key]) || {};
      for (const t of p.tracks) if (renames[t[key]]) t[key] = renames[t[key]];
    }
    return p;
  });
  res.json(p);
}));

// ---------- eras ----------
app.post('/api/projects/:pid/eras', wrap(async (req, res) => {
  res.json(await store.mutate(req.params.pid, (p) => { const e = store.newEra(p, req.body || {}); p.eras.push(e); return e; }));
}));
app.put('/api/projects/:pid/eras/:eid', wrap(async (req, res) => {
  res.json(await store.mutate(req.params.pid, (p) => {
    const e = p.eras.find((x) => x.id === req.params.eid);
    if (!e) throw new store.HttpError(404, 'Era no encontrada');
    const b = req.body || {};
    for (const k of ['name', 'years', 'description']) if (k in b) e[k] = String(b[k] || '').trim().slice(0, 10000);
    if (/^#[0-9a-f]{6}$/i.test(b.color || '')) e.color = b.color;
    return e;
  }));
}));
app.delete('/api/projects/:pid/eras/:eid', wrap(async (req, res) => {
  await store.mutate(req.params.pid, (p) => {
    p.eras = p.eras.filter((e) => e.id !== req.params.eid);
    for (const t of p.tracks) if (t.eraId === req.params.eid) t.eraId = '';
  });
  res.json({ ok: true });
}));
app.post('/api/projects/:pid/eras/reorder', wrap(async (req, res) => {
  const ids = (req.body && req.body.ids) || [];
  await store.mutate(req.params.pid, (p) => {
    const pos = new Map(ids.map((id, i) => [id, i]));
    p.eras.sort((a, b) => (pos.get(a.id) ?? 1e9) - (pos.get(b.id) ?? 1e9));
  });
  res.json({ ok: true });
}));
app.post('/api/projects/:pid/eras/:eid/cover', upload.single('cover'), wrap(async (req, res) => {
  if (!req.file) throw new store.HttpError(400, 'Falta la imagen');
  const ext = (path.extname(fixName(req.file.originalname)).toLowerCase().match(/^\.(jpe?g|png|webp|gif|avif)$/) || [])[0];
  if (!ext) { await fsp.unlink(req.file.path).catch(() => {}); throw new store.HttpError(400, 'Formato de imagen no soportado'); }
  const era = await store.mutate(req.params.pid, async (p) => {
    const e = p.eras.find((x) => x.id === req.params.eid);
    if (!e) throw new store.HttpError(404, 'Era no encontrada');
    const name = `${e.id}-${store.uid(4)}${ext}`;
    await moveInto(req.file.path, path.join(store.coversDir(p.id), name));
    if (e.cover) await fsp.unlink(path.join(store.coversDir(p.id), path.basename(e.cover))).catch(() => {});
    e.cover = name;
    return e;
  });
  res.json(era);
}));

// ---------- pistas ----------
app.post('/api/projects/:pid/tracks', wrap(async (req, res) => {
  res.json(await store.mutate(req.params.pid, (p) => {
    const t = store.newTrack({ sectionId: p.sections[0] && p.sections[0].id, ...(req.body || {}) });
    p.tracks.push(t);
    return t;
  }));
}));
app.put('/api/projects/:pid/tracks/:tid', wrap(async (req, res) => {
  res.json(await store.mutate(req.params.pid, (p) => store.applyTrackFields(findTrack(p, req.params.tid), req.body || {})));
}));
app.delete('/api/projects/:pid/tracks/:tid', wrap(async (req, res) => {
  await store.mutate(req.params.pid, async (p) => {
    const t = findTrack(p, req.params.tid);
    for (const f of t.files || []) await store.trashFile(p.id, f.stored);
    p.tracks = p.tracks.filter((x) => x.id !== t.id);
    p.shares = p.shares.filter((s) => s.trackId !== t.id);
  });
  res.json({ ok: true });
}));

app.post('/api/projects/:pid/tracks/:tid/files', upload.array('files'), wrap(async (req, res) => {
  const out = await store.mutate(req.params.pid, async (p) => {
    const t = findTrack(p, req.params.tid);
    const duplicates = [];
    for (const u of req.files || []) {
      const r = await ingest(p, u);
      t.files.push(r.file);
      duplicates.push(...r.duplicates.map((d) => ({ ...d, uploaded: r.file.name })));
      if (!t.length && r.file.duration) t.length = media.fmtDuration(r.file.duration);
    }
    t.updatedAt = store.now();
    return { track: t, duplicates };
  });
  res.json(out);
}));
app.delete('/api/projects/:pid/tracks/:tid/files/:fid', wrap(async (req, res) => {
  res.json(await store.mutate(req.params.pid, async (p) => {
    const t = findTrack(p, req.params.tid);
    const f = findFile(t, req.params.fid);
    await store.trashFile(p.id, f.stored);
    t.files = t.files.filter((x) => x.id !== f.id);
    p.shares = p.shares.filter((s) => s.fileId !== f.id);
    return t;
  }));
}));

app.post('/api/projects/:pid/bulk', upload.array('files'), wrap(async (req, res) => {
  const b = req.body || {};
  const out = await store.mutate(req.params.pid, async (p) => {
    const created = [], duplicates = [];
    for (const u of req.files || []) {
      const r = await ingest(p, u);
      const t = store.newTrack({
        title: titleFromFilename(r.file.name),
        sectionId: b.sectionId || (p.sections[0] && p.sections[0].id),
        eraId: b.eraId || '',
        availability: b.availability || '',
        quality: b.quality || '',
        length: media.fmtDuration(r.file.duration),
      });
      t.files.push(r.file);
      p.tracks.push(t);
      created.push(t);
      duplicates.push(...r.duplicates.map((d) => ({ ...d, uploaded: r.file.name })));
    }
    return { created, duplicates };
  });
  res.json(out);
}));

app.get('/api/projects/:pid/tracks/:tid/files/:fid/download', wrap(async (req, res) => {
  const p = await store.load(req.params.pid);
  const t = findTrack(p, req.params.tid);
  const f = findFile(t, req.params.fid);
  const src = filePath(p.id, f);
  if (req.query.lyrics !== '1') return res.download(src, f.name);
  const era = p.eras.find((e) => e.id === t.eraId);
  const tmp = await media.exportWithLyrics(src, f.name, t.lyrics, { title: t.title, artist: p.artist, album: era ? era.name : '' });
  if (!tmp) return res.download(src, f.name); // formato sin etiquetas: original
  res.download(tmp, f.name, () => fsp.unlink(tmp).catch(() => {}));
}));
app.get('/api/projects/:pid/tracks/:tid/lrc', wrap(async (req, res) => {
  const p = await store.load(req.params.pid);
  const t = findTrack(p, req.params.tid);
  const body = (t.lyrics && (t.lyrics.lrc || t.lyrics.text)) || '';
  res.attachment(`${safeName(t.title)}.lrc`).type('text/plain; charset=utf-8').send(`[ti:${t.title}]\n[ar:${p.artist}]\n${body}\n`);
}));

// ---------- Whisper ----------
app.post('/api/projects/:pid/tracks/:tid/transcribe', wrap(async (req, res) => {
  const b = req.body || {};
  const p = await store.load(req.params.pid);
  const t = findTrack(p, req.params.tid);
  const f = findFile(t, b.fileId);
  const settings = await store.getSettings();
  const src = filePath(p.id, f);
  const job = jobs.start('transcribe', async (ctx) => {
    const r = await whisper.transcribe(src, { engine: b.engine, language: b.language, model: b.model, prompt: b.prompt }, settings, ctx);
    const track = await store.mutate(p.id, (p2) => store.applyTrackFields(findTrack(p2, t.id), { lyrics: { text: r.text, lrc: r.lrc, source: r.source } }));
    return { track, language: r.language, lines: r.segments.length };
  }, { trackId: t.id, title: t.title });
  res.json(job);
}));

// ---------- compartir ----------
app.post('/api/projects/:pid/tracks/:tid/files/:fid/share', wrap(async (req, res) => {
  const b = req.body || {};
  const p = await store.load(req.params.pid);
  const t = findTrack(p, req.params.tid);
  const f = findFile(t, req.params.fid);

  const addLink = async (url, label) => {
    if (!b.addLink) return null;
    return store.mutate(p.id, (p2) => {
      const tr = findTrack(p2, t.id);
      if (!tr.links.some((l) => l.url === url)) tr.links.push({ url, label });
      tr.updatedAt = store.now();
      return tr;
    });
  };

  if (b.service === 'lan') {
    const token = store.uid(16);
    await store.mutate(p.id, (p2) => { p2.shares.push({ token, trackId: t.id, fileId: f.id, createdAt: store.now() }); });
    return res.json({ token, urls: share.lanAddresses(PORT).map((u) => `${u}/s/${token}`), local: `http://localhost:${PORT}/s/${token}` });
  }
  if (b.service !== 'catbox' && b.service !== 'litterbox') throw new store.HttpError(400, 'Servicio desconocido');
  const settings = await store.getSettings();
  res.json(jobs.start('share', async (ctx) => {
    const url = await share.uploadCatbox(filePath(p.id, f), f.name, { userhash: settings.catboxUserhash, temporary: b.service === 'litterbox', time: b.time }, ctx);
    const track = await addLink(url, b.service === 'litterbox' ? `litterbox (${b.time || '72h'})` : 'catbox');
    return { url, track };
  }, { trackId: t.id, file: f.name }));
}));
app.delete('/api/projects/:pid/shares/:token', wrap(async (req, res) => {
  await store.mutate(req.params.pid, (p) => { p.shares = p.shares.filter((s) => s.token !== req.params.token); });
  res.json({ ok: true });
}));

// Página pública de un archivo compartido (accesible desde la LAN).
async function findShare(token) {
  if (!/^[A-Za-z0-9]{8,40}$/.test(token)) return null;
  for (const { id } of await store.list()) {
    const p = await store.load(id);
    const s = p.shares.find((x) => x.token === token);
    if (!s) continue;
    const t = p.tracks.find((x) => x.id === s.trackId);
    const f = t && (t.files || []).find((x) => x.id === s.fileId);
    if (f) return { p, t, f };
  }
  return null;
}
const escHtml = (s) => String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

app.get('/s/:token', wrap(async (req, res) => {
  const s = await findShare(req.params.token);
  if (!s) return res.status(404).type('html').send('<meta charset="utf-8"><body style="background:#0e0e10;color:#ddd;font-family:system-ui;padding:40px">Enlace no válido o revocado.</body>');
  const { p, t, f } = s;
  const era = p.eras.find((e) => e.id === t.eraId);
  const lyrics = t.lyrics ? t.lyrics.text || media.lrcToText(t.lyrics.lrc) : '';
  res.type('html').send(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escHtml(t.title)}</title><style>
body{margin:0;background:#0e0e10;color:#e8e8ea;font:15px/1.6 "Segoe UI",system-ui,sans-serif;display:flex;justify-content:center;padding:40px 16px}
main{max-width:640px;width:100%}h1{margin:0;font-size:26px}.sub{color:#8b8b93}.era{color:#8b8b93;font-size:13px;margin:6px 0 18px}
.era i{display:inline-block;width:8px;height:8px;border-radius:50%;background:${escHtml(era ? era.color : '#888')};margin-right:6px}
audio{width:100%;margin:12px 0}a.btn{display:inline-block;background:${escHtml(p.accent || '#e24a7c')};color:#fff;padding:9px 16px;border-radius:8px;text-decoration:none;font-weight:600}
.notes{color:#c4c4ca;white-space:pre-wrap}pre{white-space:pre-wrap;font:inherit;color:#c4c4ca;background:#16161a;border:1px solid #26262b;border-radius:10px;padding:16px}
small{color:#6b6b73}</style></head><body><main>
<h1>${escHtml(t.title)}</h1>${t.subtitle ? `<div class="sub">${escHtml(t.subtitle)}</div>` : ''}
<div class="era"><i></i>${escHtml(era ? era.name : p.name)} · ${escHtml(p.artist || p.name)}</div>
<audio controls preload="metadata" src="/s/${escHtml(req.params.token)}/file"></audio>
<p><a class="btn" href="/s/${escHtml(req.params.token)}/file?dl=1">Descargar ${escHtml(f.name)}</a> <small>${(f.size / 1048576).toFixed(1)} MB</small></p>
${t.notes ? `<p class="notes">${escHtml(t.notes)}</p>` : ''}${lyrics ? `<h3>Letra</h3><pre>${escHtml(lyrics)}</pre>` : ''}
<p><small>Compartido con Tracker Studio · SHA-256 ${escHtml(f.sha256 || '')}</small></p></main></body></html>`);
}));
app.get('/s/:token/file', wrap(async (req, res) => {
  const s = await findShare(req.params.token);
  if (!s) return res.status(404).end();
  const src = filePath(s.p.id, s.f);
  if (req.query.dl === '1') return res.download(src, s.f.name);
  res.sendFile(src);
}));

// ---------- exportar / importar ----------
app.get('/api/projects/:pid/export.xlsx', wrap(async (req, res) => {
  const p = await store.load(req.params.pid);
  const buf = await xlsx.exportProject(p);
  res.attachment(`${safeName(p.name)}.xlsx`).type('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet').send(Buffer.from(buf));
}));
app.get('/api/projects/:pid/export.json', wrap(async (req, res) => {
  const p = await store.load(req.params.pid);
  const { shares, ...data } = p;
  res.attachment(`${safeName(p.name)}.tracker.json`).json(data);
}));
app.post('/api/import/xlsx', upload.single('file'), wrap(async (req, res) => {
  if (!req.file) throw new store.HttpError(400, 'Falta el archivo');
  try {
    const name = (req.body && req.body.name) || path.basename(fixName(req.file.originalname), path.extname(req.file.originalname));
    const { project, imported } = await xlsx.importWorkbook(await fsp.readFile(req.file.path), { name });
    res.json({ id: project.id, imported, eras: project.eras.length, sections: project.sections.length });
  } finally { fsp.unlink(req.file.path).catch(() => {}); }
}));
app.post('/api/import/json', upload.single('file'), wrap(async (req, res) => {
  if (!req.file) throw new store.HttpError(400, 'Falta el archivo');
  try {
    let data;
    try { data = JSON.parse(await fsp.readFile(req.file.path, 'utf8')); } catch { throw new store.HttpError(400, 'El archivo no es un JSON válido'); }
    const p = await store.importProject(data);
    res.json({ id: p.id, imported: p.tracks.length });
  } finally { fsp.unlink(req.file.path).catch(() => {}); }
}));

// ---------- publicar ----------
app.get('/api/projects/:pid/site/info', wrap(async (req, res) => {
  const p = await store.load(req.params.pid);
  res.json({ slug: (p.publish && p.publish.slug) || site.slugify(p.name), mediaSize: site.mediaSize(p), publish: p.publish || null, private: p.tracks.filter((t) => t.private).length });
}));
app.post('/api/projects/:pid/site/build', wrap(async (req, res) => {
  const p = await store.load(req.params.pid);
  const r = await site.build(p, { includeMedia: !!req.body.includeMedia, slug: req.body.slug });
  if (req.body.open) spawn(process.platform === 'win32' ? 'explorer' : 'xdg-open', [r.dir], { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
  res.json(r);
}));
app.post('/api/projects/:pid/deploy', wrap(async (req, res) => {
  const b = req.body || {};
  const p = await store.load(req.params.pid);
  const settings = await store.getSettings();
  res.json(jobs.start('deploy', async (ctx) => {
    ctx.log('Generando sitio estático...');
    const built = await site.build(p, { includeMedia: !!b.includeMedia, slug: b.slug });
    ctx.log(`Sitio generado en ${built.dir}`);
    const r = await site.deployVercel(built.dir, built.slug, { token: settings.vercelToken, teamId: settings.vercelTeamId }, ctx);
    await store.mutate(p.id, (p2) => { p2.publish = { ...(p2.publish || {}), slug: built.slug, url: r.url, deployedAt: store.now() }; });
    return r;
  }, { title: p.name }));
}));

// ---------- biblioteca para Jellyfin ----------
app.get('/api/jellyfin/test', wrap(async (req, res) => res.json(await library.jellyfinInfo(await store.getSettings()))));
app.get('/api/projects/:pid/library/info', wrap(async (req, res) => {
  const p = await store.load(req.params.pid);
  const cfg = library.effective(await store.getSettings());
  const items = library.plan(p);
  res.json({ dest: cfg.libraryDir, jellyfinUrl: cfg.jellyfinUrl, jellyfin: !!(cfg.jellyfinUrl && cfg.jellyfinApiKey),
    jellyfinPath: cfg.jellyfinPath, jellyfinLibrary: cfg.jellyfinLibrary,
    tracks: items.filter((x) => !/\.(lrc|txt|jpe?g|png|webp|gif)$/i.test(x.rel)).length,
    lastExport: (p.publish && p.publish.library) || null });
}));
app.post('/api/projects/:pid/library/export', wrap(async (req, res) => {
  const b = req.body || {};
  const p = await store.load(req.params.pid);
  const settings = await store.getSettings();
  const cfg = library.effective(settings);
  res.json(jobs.start('library', async (ctx) => {
    ctx.log(`Exportando a ${cfg.libraryDir || '(sin carpeta)'}...`);
    const r = await library.exportLibrary(p, cfg.libraryDir, ctx);
    ctx.log(`Hecho: ${r.written} escritos, ${r.skipped} sin cambios, ${r.removed} quitados${r.errors ? `, ${r.errors} errores` : ''}.`);
    if (b.jellyfin !== false && cfg.jellyfinUrl && cfg.jellyfinApiKey) r.jellyfin = await library.jellyfinSync(settings, ctx);
    await store.mutate(p.id, (p2) => { p2.publish = { ...(p2.publish || {}), library: { dest: r.dest, at: store.now(), jellyfin: r.jellyfin ? r.jellyfin.library : null } }; });
    ctx.progress(1);
    return r;
  }, { title: p.name }));
}));

// ---------- archivos ----------
app.get('/media/:pid/:kind(media|covers)/:file', wrap(async (req, res) => {
  const base = req.params.kind === 'media' ? store.mediaDir(req.params.pid) : store.coversDir(req.params.pid);
  res.sendFile(path.join(base, path.basename(req.params.file)), { maxAge: req.params.kind === 'covers' ? '7d' : 0 }, (err) => {
    if (err && !res.headersSent) res.status(404).end();
  });
}));
app.use(express.static(PUBLIC, { index: 'index.html' }));

app.use((err, req, res, next) => {
  const status = err.status || (err.code === 'LIMIT_FILE_SIZE' ? 413 : 500);
  if (status >= 500) console.error(err);
  res.status(status).json({ error: err.message || 'Error interno' });
});

function openBrowser(url) {
  const [cmd, args] = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]] : [process.platform === 'darwin' ? 'open' : 'xdg-open', [url]];
  spawn(cmd, args, { detached: true, stdio: 'ignore', windowsHide: true }).on('error', () => {}).unref();
}

// Si el .exe falla al arrancar, la ventana no se cierra de golpe: así se puede leer el error.
function fatal(msg) {
  console.error(`\n  ${msg}\n`);
  if (paths.IS_EXE && process.stdin.isTTY) {
    console.error('  Pulsa Intro para salir.');
    process.stdin.once('data', () => process.exit(1));
  } else process.exit(1);
}

const shouldOpen = process.argv.includes('--open') || (paths.IS_EXE && !process.argv.includes('--no-open'));
store.ensureDirs().then(() => {
  const server = app.listen(PORT, HOST, () => {
    const url = `http://localhost:${PORT}`;
    console.log(`\n  Tracker Studio listo en ${url}`);
    console.log(`  Datos en: ${paths.DATA}`);
    if (PASSWORD) console.log('  Acceso desde la red activado con contraseña (TRACKER_PASSWORD).');
    else if (fs.existsSync('/.dockerenv')) console.warn('  AVISO: en Docker hay que definir TRACKER_PASSWORD; sin ella el editor rechaza todas las conexiones.');
    for (const u of share.lanAddresses(PORT)) console.log(`  Enlaces compartidos: ${u}/s/...`);
    console.log('  (Cierra esta ventana para detenerlo)\n');
    if (shouldOpen) openBrowser(url);
  });
  server.on('error', (e) => {
    if (e.code !== 'EADDRINUSE') return fatal(e.message);
    // Lo normal es que Tracker Studio ya esté abierto: se abre ese en el navegador.
    if (shouldOpen) openBrowser(`http://localhost:${PORT}`);
    fatal(`El puerto ${PORT} ya está en uso (¿Tracker Studio ya está abierto?). Para usar otro: define la variable PORT.`);
  });
}).catch((e) => fatal(`No se pudo preparar la carpeta de datos (${paths.DATA}): ${e.message}`));
