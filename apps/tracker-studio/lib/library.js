// Biblioteca para Jellyfin (especificación 5.10): exporta un tracker a una carpeta
// que Jellyfin entiende como música y, si hay servidor configurado, crea la
// biblioteca (si falta) y la refresca.
//
//   <destino>/<Artista>/<Era> [<Sección>]/01 - Título.mp3
//                                          01 - Título.lrc   ← letra sincronizada (Jellyfin 10.9+)
//                                          folder.jpg        ← portada de la era
//
// Los audios son COPIAS etiquetadas (los originales nunca se tocan). Un manifiesto
// (.tracker-studio.json) en el destino registra qué archivos creó la app: solo se
// reescribe lo que cambió y solo se borran archivos propios que ya no tocan.
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const media = require('./media');
const store = require('./store');

const MANIFEST = '.tracker-studio.json';
const AUDIO_EXT = /\.(mp3|m4a|mp4|alac|flac|ogg|oga|opus|wav|aiff?|wma|aac)$/i;

// Valores por defecto que puede fijar quien arranca la app (HomeTempleOS los pone en el
// servidor): lo guardado en Ajustes manda; vacío = el de entorno.
const ENV = {
  libraryDir: process.env.TRACKER_LIBRARY_DIR || '',
  jellyfinUrl: process.env.TRACKER_JELLYFIN_URL || '',
  jellyfinApiKey: process.env.TRACKER_JELLYFIN_KEY || '',
  jellyfinPath: process.env.TRACKER_JELLYFIN_PATH || '',
};
function effective(settings) {
  const pick = (k) => String(settings[k] || '').trim() || ENV[k];
  return {
    libraryDir: pick('libraryDir'),
    jellyfinUrl: pick('jellyfinUrl').replace(/\/+$/, ''),
    jellyfinApiKey: pick('jellyfinApiKey'),
    // ruta de la carpeta tal y como la ve Jellyfin (otra máquina o contenedor);
    // vacío = la misma que libraryDir
    jellyfinPath: pick('jellyfinPath') || pick('libraryDir'),
    jellyfinLibrary: String(settings.jellyfinLibrary || '').trim() || 'Tracker Studio',
  };
}
// lo que la interfaz enseña como "valor del servidor" (sin la API key)
const envDefaults = () => ({ libraryDir: ENV.libraryDir, jellyfinUrl: ENV.jellyfinUrl, jellyfinPath: ENV.jellyfinPath, jellyfinApiKey: !!ENV.jellyfinApiKey });

// nombre válido en Windows/Samba y Linux
function seg(s, fallback) {
  const v = String(s || '').replace(/[\\/:*?"<>|\x00-\x1f]+/g, '_').replace(/\s+/g, ' ').trim().replace(/^\.+|[. ]+$/g, '').slice(0, 120);
  return v || fallback;
}

function sig(obj) { return crypto.createHash('sha1').update(JSON.stringify(obj)).digest('hex'); }

async function exists(p) { try { await fsp.access(p); return true; } catch { return false; } }

async function readManifest(dest) {
  try {
    const m = JSON.parse(await fsp.readFile(path.join(dest, MANIFEST), 'utf8'));
    return m && typeof m.files === 'object' ? m : { version: 1, files: {} };
  } catch { return { version: 1, files: {} }; }
}
async function writeManifest(dest, m) {
  const f = path.join(dest, MANIFEST);
  await fsp.writeFile(f + '.tmp', JSON.stringify(m, null, 1));
  await fsp.rename(f + '.tmp', f);
}

// Qué archivos deben existir para este tracker: [{ rel, sig, write(absTmp) }]
function plan(p) {
  const artist = seg(p.artist || p.name, 'Artista desconocido');
  const sections = new Map((p.sections || []).map((s) => [s.id, s.name]));
  const eras = new Map((p.eras || []).map((e) => [e.id, e]));
  const albums = new Map(); // carpeta -> { era, section, tracks[] }
  for (const t of p.tracks || []) {
    const files = (t.files || []).filter((f) => AUDIO_EXT.test(f.name || f.stored));
    if (!files.length) continue;
    const era = eras.get(t.eraId);
    const section = sections.get(t.sectionId) || '';
    const album = seg(`${era ? era.name : 'Sin era'}${section ? ` [${section}]` : ''}`, 'Sin era');
    if (!albums.has(album)) albums.set(album, { era, section, tracks: [] });
    albums.get(album).tracks.push({ t, files });
  }

  const out = [];
  for (const [album, a] of albums) {
    const dir = `${artist}/${album}`;
    if (a.era && a.era.cover) {
      const src = path.join(store.coversDir(p.id), path.basename(a.era.cover));
      const ext = path.extname(a.era.cover).toLowerCase() || '.jpg';
      out.push({ rel: `${dir}/folder${ext}`, src, sig: sig(['cover', a.era.cover, fileStamp(src)]),
        write: (tmp) => fsp.copyFile(src, tmp) });
    }
    a.tracks.forEach(({ t, files }, i) => {
      const n = String(i + 1).padStart(2, '0');
      files.forEach((f, j) => {
        const ext = (path.extname(f.name || f.stored) || path.extname(f.stored)).toLowerCase();
        const base = seg(`${n} - ${t.title}${files.length > 1 && j ? ` (${j + 1})` : ''}`, `${n}`);
        const src = path.join(store.mediaDir(p.id), path.basename(f.stored));
        const meta = {
          title: t.title + (t.subtitle ? ` ${t.subtitle}` : '') + (files.length > 1 && j ? ` (${j + 1})` : ''),
          artist: p.artist || p.name,
          album_artist: p.artist || p.name,
          album,
          genre: a.section,
          track: String(i + 1),
          date: t.fileDate || String(t.leakDate || '').slice(0, 4),
          comment: [t.availability, t.quality].filter(Boolean).join(' · ') + (t.notes ? `\n${t.notes}` : ''),
        };
        const lyr = t.lyrics || {};
        out.push({ rel: `${dir}/${base}${ext}`, src,
          sig: sig(['audio', f.sha256 || [f.stored, f.size], meta, lyr.text || '', lyr.lrc || '']),
          write: async (tmp) => {
            const made = await media.exportWithLyrics(src, f.name || f.stored, lyr, meta, tmp);
            if (!made) await fsp.copyFile(src, tmp); // wav/aiff: sin etiquetas, copia tal cual
          } });
        // letra aparte: Jellyfin lee .lrc (sincronizada) o .txt junto al audio
        const lrc = lyr.lrc && lyr.lrc.trim();
        const txt = !lrc && (lyr.text || '').trim();
        if (lrc || txt) {
          const body = lrc ? `[ti:${t.title}]\n[ar:${p.artist || p.name}]\n[al:${album}]\n${lrc}\n` : `${txt}\n`;
          out.push({ rel: `${dir}/${base}${lrc ? '.lrc' : '.txt'}`, sig: sig(['lyrics', body]),
            write: (tmp) => fsp.writeFile(tmp, body) });
        }
      });
    });
  }
  return out;
}

function fileStamp(f) { try { const s = fs.statSync(f); return [s.size, s.mtimeMs]; } catch { return null; } }

// Exporta un tracker a dest. Devuelve un resumen.
async function exportLibrary(p, dest, ctx) {
  if (!dest) throw new store.HttpError(400, 'Falta la carpeta de la biblioteca (Ajustes → Jellyfin)');
  if (!path.isAbsolute(dest)) throw new store.HttpError(400, 'La carpeta de la biblioteca debe ser una ruta absoluta');
  await fsp.mkdir(dest, { recursive: true });
  const manifest = await readManifest(dest);
  const items = plan(p);
  const wanted = new Set(items.map((x) => x.rel));
  const r = { dest, written: 0, skipped: 0, removed: 0, foreign: 0, tracks: 0, errors: 0 };
  let done = 0;
  for (const it of items) {
    const abs = path.join(dest, ...it.rel.split('/'));
    const prev = manifest.files[it.rel];
    const there = await exists(abs);
    if (there && !prev) {
      // no lo creó la app: no se pisa
      r.foreign++; ctx.log(`Se deja como está (no es de Tracker Studio): ${it.rel}`);
    } else if (there && prev && prev.sig === it.sig) {
      r.skipped++;
    } else {
      if (it.src && !(await exists(it.src))) { r.errors++; ctx.log(`Falta el original de ${it.rel}`); continue; }
      await fsp.mkdir(path.dirname(abs), { recursive: true });
      // la extensión se conserva: ffmpeg elige el formato por ella
      const tmp = path.join(path.dirname(abs), `.ts-tmp-${crypto.randomBytes(4).toString('hex')}${path.extname(abs)}`);
      try {
        await it.write(tmp);
        await fsp.rename(tmp, abs);
        manifest.files[it.rel] = { pid: p.id, sig: it.sig };
        r.written++; ctx.log(`${prev ? 'Actualizado' : 'Añadido'}: ${it.rel}`);
      } catch (e) {
        await fsp.unlink(tmp).catch(() => {});
        r.errors++; ctx.log(`Error en ${it.rel}: ${e.message}`);
      }
    }
    if (AUDIO_EXT.test(it.rel)) r.tracks++;
    ctx.progress(++done / (items.length + 1) * 0.9);
  }
  // lo que la app creó para este tracker y ya no toca (ficha borrada, renombrada, movida de era)
  for (const [rel, info] of Object.entries(manifest.files)) {
    if (info.pid !== p.id || wanted.has(rel)) continue;
    const abs = path.join(dest, ...rel.split('/'));
    await fsp.unlink(abs).catch(() => {});
    delete manifest.files[rel];
    r.removed++; ctx.log(`Quitado: ${rel}`);
    // carpetas que se queden vacías
    for (let d = path.dirname(abs); d.startsWith(dest) && d !== dest; d = path.dirname(d)) {
      try { await fsp.rmdir(d); } catch { break; }
    }
  }
  manifest.updatedAt = store.now();
  await writeManifest(dest, manifest);
  return r;
}

// ---------------------------------------------------------------- Jellyfin
async function jf(cfg, method, url, body) {
  if (!cfg.jellyfinUrl || !cfg.jellyfinApiKey) throw new store.HttpError(400, 'Falta la URL o la API key de Jellyfin (Ajustes → Jellyfin)');
  let r;
  try {
    r = await fetch(cfg.jellyfinUrl + url, {
      method,
      headers: { Authorization: `MediaBrowser Token="${cfg.jellyfinApiKey}"`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
  } catch (e) {
    throw new store.HttpError(502, `No se puede conectar con Jellyfin en ${cfg.jellyfinUrl} (${e.cause ? e.cause.code || e.cause.message : e.message})`);
  }
  if (r.status === 401 || r.status === 403) throw new store.HttpError(502, 'Jellyfin rechaza la API key (Panel → Claves API)');
  if (!r.ok) throw new store.HttpError(502, `Jellyfin respondió ${r.status} a ${method} ${url}`);
  const text = await r.text();
  try { return text ? JSON.parse(text) : null; } catch { return null; }
}

async function jellyfinInfo(settings) {
  const cfg = effective(settings);
  const i = await jf(cfg, 'GET', '/System/Info');
  return { name: i && i.ServerName, version: i && i.Version };
}

const samePath = (a, b) => String(a).replace(/[\\/]+$/, '') === String(b).replace(/[\\/]+$/, '');

// Crea la biblioteca de música si ninguna apunta ya a la carpeta, y la refresca.
async function jellyfinSync(settings, ctx) {
  const cfg = effective(settings);
  const folders = (await jf(cfg, 'GET', '/Library/VirtualFolders')) || [];
  let lib = folders.find((f) => (f.Locations || []).some((l) => samePath(l, cfg.jellyfinPath)));
  let created = false;
  if (lib) {
    ctx.log(`Jellyfin: la biblioteca "${lib.Name}" ya usa ${cfg.jellyfinPath}`);
  } else {
    const same = folders.find((f) => f.Name === cfg.jellyfinLibrary);
    if (same) {
      await jf(cfg, 'POST', '/Library/VirtualFolders/Paths?refreshLibrary=false',
        { Name: same.Name, PathInfo: { Path: cfg.jellyfinPath } });
      ctx.log(`Jellyfin: añadida la carpeta ${cfg.jellyfinPath} a la biblioteca "${same.Name}"`);
      lib = same;
    } else {
      const q = new URLSearchParams({ name: cfg.jellyfinLibrary, collectionType: 'music', refreshLibrary: 'false' });
      q.append('paths', cfg.jellyfinPath);
      await jf(cfg, 'POST', `/Library/VirtualFolders?${q}`,
        { LibraryOptions: { PathInfos: [{ Path: cfg.jellyfinPath }], EnableRealtimeMonitor: true } });
      ctx.log(`Jellyfin: creada la biblioteca de música "${cfg.jellyfinLibrary}" en ${cfg.jellyfinPath}`);
      lib = { Name: cfg.jellyfinLibrary };
      created = true;
    }
  }
  await jf(cfg, 'POST', '/Library/Refresh');
  ctx.log('Jellyfin: biblioteca actualizándose');
  return { library: lib.Name, created, path: cfg.jellyfinPath };
}

module.exports = { effective, envDefaults, exportLibrary, jellyfinInfo, jellyfinSync, plan, MANIFEST };
