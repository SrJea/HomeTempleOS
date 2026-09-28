// Genera la web estática de solo lectura (misma interfaz que el editor) y la publica en Vercel.
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const store = require('./store');
const { PUBLIC, SITES } = require('./paths');

function slugify(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'tracker';
}

function publicData(project, includeMedia) {
  const tracks = project.tracks.filter((t) => !t.private).map((t) => {
    const { lyricsHistory, private: _p, missingFiles, ...rest } = t;
    return {
      ...rest,
      files: includeMedia ? (t.files || []).map(({ id, name, stored, size, duration, info, sha256 }) => ({ id, name, stored, size, duration, info, sha256 })) : [],
    };
  });
  const { shares, publish, ...meta } = project;
  return { ...meta, tracks, generatedAt: new Date().toISOString(), static: true, hasMedia: !!includeMedia };
}

function mediaSize(project) {
  return project.tracks.filter((t) => !t.private).reduce((n, t) => n + (t.files || []).reduce((m, f) => m + (f.size || 0), 0), 0);
}

async function copyFile(src, dest) {
  await fsp.mkdir(path.dirname(dest), { recursive: true });
  if (src.startsWith(PUBLIC)) await fsp.writeFile(dest, fs.readFileSync(src)); // puede venir de dentro del .exe
  else await fsp.copyFile(src, dest);
}

async function build(project, { includeMedia = false, slug } = {}) {
  slug = slugify(slug || project.name);
  const dir = path.join(SITES, slug);
  await fsp.rm(dir, { recursive: true, force: true });
  await fsp.mkdir(dir, { recursive: true });

  const html = fs.readFileSync(path.join(PUBLIC, 'index.html'), 'utf8')
    .replace('<!--STATIC-->', '<script>window.__STATIC__=true</script>')
    .replace(/<title>[^<]*<\/title>/, `<title>${project.name.replace(/[<&]/g, '')}</title>`);
  await fsp.writeFile(path.join(dir, 'index.html'), html);
  for (const f of ['css/app.css', 'js/app.js', 'favicon.svg']) await copyFile(path.join(PUBLIC, f), path.join(dir, f));

  const data = publicData(project, includeMedia);
  for (const e of data.eras) {
    if (e.cover) await copyFile(path.join(store.coversDir(project.id), e.cover), path.join(dir, 'covers', e.cover)).catch(() => { e.cover = ''; });
  }
  if (includeMedia) {
    for (const t of data.tracks) {
      for (const f of t.files) await copyFile(path.join(store.mediaDir(project.id), f.stored), path.join(dir, 'media', f.stored));
    }
  }
  await fsp.writeFile(path.join(dir, 'data.json'), JSON.stringify(data));
  return { dir, slug };
}

async function walk(dir, base = dir) {
  const out = [];
  for (const ent of await fsp.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...(await walk(p, base)));
    else out.push({ abs: p, rel: path.relative(base, p).split(path.sep).join('/') });
  }
  return out;
}

// Despliegue mediante la API REST de Vercel (no hace falta instalar su CLI).
async function deployVercel(dir, slug, { token, teamId }, ctx) {
  if (!token) throw new Error('Falta el token de Vercel en Ajustes (vercel.com/account/tokens)');
  const q = teamId ? `?teamId=${encodeURIComponent(teamId)}` : '';
  const headers = { Authorization: `Bearer ${token}` };
  const files = await walk(dir);
  const manifest = [];
  let done = 0;
  for (const f of files) {
    const buf = await fsp.readFile(f.abs);
    const sha = crypto.createHash('sha1').update(buf).digest('hex');
    const res = await fetch(`https://api.vercel.com/v2/files${q}`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/octet-stream', 'x-vercel-digest': sha },
      body: buf,
    });
    if (!res.ok && res.status !== 409) throw new Error(`Vercel rechazó ${f.rel} (${res.status}): ${(await res.text()).slice(0, 200)}`);
    manifest.push({ file: f.rel, sha, size: buf.length });
    done++;
    ctx.progress(0.7 * (done / files.length));
    if (done % 10 === 0 || done === files.length) ctx.log(`Subidos ${done}/${files.length} archivos`);
  }

  ctx.log('Creando despliegue...');
  const sep = q ? '&' : '?';
  const res = await fetch(`https://api.vercel.com/v13/deployments${q}${sep}skipAutoDetectionConfirmation=1`, {
    method: 'POST',
    headers: { ...headers, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: slug,
      target: 'production',
      files: manifest,
      projectSettings: { framework: null, buildCommand: null, installCommand: null, outputDirectory: null, devCommand: null },
    }),
  });
  const dep = await res.json();
  if (!res.ok) throw new Error(`Vercel: ${(dep.error && dep.error.message) || res.status}`);

  let state = dep;
  for (let i = 0; i < 90 && !['READY', 'ERROR', 'CANCELED'].includes(state.readyState); i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const r = await fetch(`https://api.vercel.com/v13/deployments/${dep.id}${q}`, { headers });
    state = await r.json();
    ctx.progress(0.7 + Math.min(0.29, i * 0.01));
    ctx.log(`Estado: ${state.readyState || '...'}`);
  }
  if (state.readyState !== 'READY') throw new Error(`El despliegue terminó en estado ${state.readyState}`);
  const aliases = (state.alias || []).map((a) => `https://${a}`);
  const url = aliases.find((a) => a.endsWith(`${slug}.vercel.app`)) || aliases[0] || `https://${state.url}`;
  ctx.log(`Publicado: ${url}`);
  return { url, deploymentUrl: `https://${state.url}`, aliases };
}

module.exports = { build, deployVercel, slugify, mediaSize, SITES };
