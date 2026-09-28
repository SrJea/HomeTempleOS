// Persistencia en disco: un JSON por tracker + carpetas de media/portadas.
// Nada se borra de verdad: los trackers y archivos eliminados van a data/trash.
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');
const crypto = require('crypto');
const { DATA } = require('./paths');

const PROJECTS = path.join(DATA, 'projects');
const TRASH = path.join(DATA, 'trash');
const SETTINGS_FILE = path.join(DATA, 'settings.json');

const DEFAULT_SECTIONS = ['Unreleased', 'Released', 'Stems', 'Samples', 'Misc'];
const DEFAULT_AVAILABILITY = [
  { name: 'OG File', color: '#22c55e' },
  { name: 'Full', color: '#4ade80' },
  { name: 'Tagged', color: '#a3e635' },
  { name: 'Partial', color: '#facc15' },
  { name: 'Snippet', color: '#a78bfa' },
  { name: 'Stem Bounce', color: '#38bdf8' },
  { name: 'Beat Only', color: '#2dd4bf' },
  { name: 'Confirmed', color: '#9ca3af' },
  { name: 'Rumored', color: '#f87171' },
  { name: 'Conflicting Sources', color: '#fb923c' },
];
const DEFAULT_QUALITY = [
  { name: 'Lossless', color: '#22d3ee' },
  { name: 'CD Quality', color: '#4ade80' },
  { name: 'High Quality', color: '#a3e635' },
  { name: 'Low Quality', color: '#fb923c' },
  { name: 'Recording', color: '#f59e0b' },
  { name: 'Not Available', color: '#9ca3af' },
];
const ERA_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899', '#a3a3a3'];

const DEFAULT_SETTINGS = {
  whisperEngine: 'local', // local | api
  whisperModel: 'small',
  whisperDevice: 'auto',
  pythonPath: '',
  apiBaseUrl: 'https://api.openai.com/v1',
  apiKey: '',
  apiModel: 'whisper-1',
  vercelToken: '',
  vercelTeamId: '',
  catboxUserhash: '',
  // biblioteca para Jellyfin (vacío = valor de entorno, ver lib/library.js)
  libraryDir: '',
  jellyfinUrl: '',
  jellyfinApiKey: '',
  jellyfinPath: '',
  jellyfinLibrary: 'Tracker Studio',
};

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

function uid(len = 10) {
  return crypto.randomBytes(len * 2).toString('base64url').replace(/[-_]/g, '').slice(0, len);
}

function now() { return new Date().toISOString(); }

function projectDir(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(id)) throw new HttpError(400, 'ID de tracker inválido');
  return path.join(PROJECTS, id);
}
const mediaDir = (id) => path.join(projectDir(id), 'media');
const coversDir = (id) => path.join(projectDir(id), 'covers');

async function writeJsonAtomic(file, data) {
  const tmp = file + '.' + uid(6) + '.tmp';
  await fsp.writeFile(tmp, JSON.stringify(data, null, 1));
  await fsp.rename(tmp, file);
}

// ---------- normalización ----------
const str = (v, max = 20000) => (v == null ? '' : String(v)).slice(0, max);
const bool = (v) => v === true || v === 'true' || v === 1;

function cleanLinks(links) {
  if (!Array.isArray(links)) return [];
  return links
    .map((l) => (typeof l === 'string' ? { url: l, label: '' } : l || {}))
    .map((l) => ({ url: str(l.url, 2000).trim(), label: str(l.label, 200).trim() }))
    .filter((l) => l.url);
}

function cleanList(v) {
  if (typeof v === 'string') v = v.split(/[,\n]/);
  if (!Array.isArray(v)) return [];
  return v.map((s) => str(s, 300).trim()).filter(Boolean);
}

const TRACK_TEXT = ['title', 'subtitle', 'notes', 'length', 'fileDate', 'leakDate', 'availability', 'quality', 'sectionId', 'eraId'];

function applyTrackFields(track, input) {
  for (const k of TRACK_TEXT) if (k in input) track[k] = str(input[k]).trim();
  if ('notes' in input) track.notes = str(input.notes, 50000).replace(/\r\n/g, '\n').trim();
  if ('altNames' in input) track.altNames = cleanList(input.altNames);
  if ('tags' in input) track.tags = cleanList(input.tags);
  if ('links' in input) track.links = cleanLinks(input.links);
  if ('starred' in input) track.starred = bool(input.starred);
  if ('ai' in input) track.ai = bool(input.ai);
  if ('private' in input) track.private = bool(input.private);
  if ('lyrics' in input && input.lyrics && typeof input.lyrics === 'object') {
    const text = str(input.lyrics.text, 100000);
    const lrc = str(input.lyrics.lrc, 200000);
    const prev = track.lyrics;
    if (prev && (prev.text || prev.lrc) && (prev.text !== text || prev.lrc !== lrc)) {
      track.lyricsHistory = [...(track.lyricsHistory || []), prev].slice(-10);
    }
    track.lyrics = { text, lrc, source: str(input.lyrics.source || (prev && prev.source) || 'manual', 100), updatedAt: now() };
  }
  track.updatedAt = now();
  return track;
}

function newTrack(input = {}) {
  const t = {
    id: uid(10), sectionId: '', eraId: '', title: 'Sin título', subtitle: '', altNames: [], notes: '',
    length: '', fileDate: '', leakDate: '', availability: '', quality: '', links: [], tags: [],
    starred: false, ai: false, private: false, files: [], lyrics: null, createdAt: now(), updatedAt: now(),
  };
  applyTrackFields(t, input);
  if (!t.title) t.title = 'Sin título';
  return t;
}

function newProject({ name, artist, description } = {}) {
  return {
    id: uid(8),
    name: str(name, 200).trim() || 'Nuevo tracker',
    artist: str(artist, 200).trim(),
    description: str(description, 5000).trim(),
    accent: '#e24a7c',
    sections: DEFAULT_SECTIONS.map((n) => ({ id: uid(6), name: n })),
    availabilityOptions: DEFAULT_AVAILABILITY.map((o) => ({ ...o })),
    qualityOptions: DEFAULT_QUALITY.map((o) => ({ ...o })),
    eras: [],
    tracks: [],
    shares: [],
    createdAt: now(),
    updatedAt: now(),
  };
}

function newEra(project, input = {}) {
  return {
    id: uid(8),
    name: str(input.name, 200).trim() || 'Nueva era',
    color: /^#[0-9a-f]{6}$/i.test(input.color || '') ? input.color : ERA_COLORS[project.eras.length % ERA_COLORS.length],
    description: str(input.description, 10000).trim(),
    years: str(input.years, 100).trim(),
    cover: '',
  };
}

// ---------- carga / guardado con cola por tracker ----------
const cache = new Map();
const queues = new Map();

async function ensureDirs() {
  for (const d of [DATA, PROJECTS, TRASH]) await fsp.mkdir(d, { recursive: true });
}

async function load(id) {
  if (cache.has(id)) return cache.get(id);
  const file = path.join(projectDir(id), 'project.json');
  let raw;
  try { raw = await fsp.readFile(file, 'utf8'); } catch { throw new HttpError(404, 'Tracker no encontrado'); }
  const p = JSON.parse(raw);
  p.shares = p.shares || [];
  cache.set(id, p);
  return p;
}

async function save(p) {
  p.updatedAt = now();
  const dir = projectDir(p.id);
  await fsp.mkdir(path.join(dir, 'media'), { recursive: true });
  await fsp.mkdir(path.join(dir, 'covers'), { recursive: true });
  await writeJsonAtomic(path.join(dir, 'project.json'), p);
  cache.set(p.id, p);
  return p;
}

// Serializa las modificaciones de un mismo tracker para evitar escrituras cruzadas.
function mutate(id, fn) {
  const prev = queues.get(id) || Promise.resolve();
  const next = prev.catch(() => {}).then(async () => {
    const p = await load(id);
    const result = await fn(p);
    await save(p);
    return result;
  });
  queues.set(id, next);
  return next;
}

async function list() {
  await ensureDirs();
  const out = [];
  for (const name of await fsp.readdir(PROJECTS)) {
    try {
      const p = await load(name);
      const cover = p.eras.find((e) => e.cover);
      out.push({
        id: p.id, name: p.name, artist: p.artist, description: p.description,
        tracks: p.tracks.length, eras: p.eras.length,
        files: p.tracks.reduce((n, t) => n + (t.files || []).length, 0),
        cover: cover ? `media/${p.id}/covers/${cover.cover}` : '',
        updatedAt: p.updatedAt,
      });
    } catch { /* carpeta ajena o corrupta: se ignora */ }
  }
  return out.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
}

async function create(input) {
  await ensureDirs();
  const p = newProject(input);
  await save(p);
  return p;
}

async function importProject(data) {
  await ensureDirs();
  if (!data || !Array.isArray(data.tracks)) throw new HttpError(400, 'JSON no válido: falta "tracks"');
  const base = newProject(data);
  const p = { ...base, ...data, id: base.id, shares: [], createdAt: data.createdAt || now() };
  p.sections = Array.isArray(p.sections) && p.sections.length ? p.sections : base.sections;
  p.eras = Array.isArray(p.eras) ? p.eras.map((e) => ({ ...e, cover: '' })) : [];
  // Los archivos no viajan en el JSON: se conservan como referencia pero sin binario.
  p.tracks = p.tracks.map((t) => ({ ...newTrack(t), id: t.id || uid(10), files: [], missingFiles: (t.files || []).map((f) => f.name) }));
  await save(p);
  return p;
}

async function remove(id) {
  const dir = projectDir(id);
  await load(id);
  await fsp.mkdir(TRASH, { recursive: true });
  const dest = path.join(TRASH, `${id}-${Date.now()}`);
  await fsp.rename(dir, dest);
  cache.delete(id);
  return dest;
}

async function trashFile(projectId, stored) {
  const src = path.join(mediaDir(projectId), path.basename(stored));
  const destDir = path.join(TRASH, 'files', projectId);
  await fsp.mkdir(destDir, { recursive: true });
  try { await fsp.rename(src, path.join(destDir, `${Date.now()}-${path.basename(stored)}`)); } catch { /* ya no existe */ }
}

// ---------- ajustes ----------
async function getSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(await fsp.readFile(SETTINGS_FILE, 'utf8')) }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}
async function setSettings(input) {
  await ensureDirs();
  const cur = await getSettings();
  for (const k of Object.keys(DEFAULT_SETTINGS)) if (k in input) cur[k] = str(input[k], 2000).trim();
  await writeJsonAtomic(SETTINGS_FILE, cur);
  return cur;
}

module.exports = {
  DATA, PROJECTS, TRASH, HttpError, uid, now, projectDir, mediaDir, coversDir,
  list, load, save, mutate, create, importProject, remove, trashFile,
  newTrack, newEra, applyTrackFields, cleanLinks, getSettings, setSettings, ensureDirs,
  DEFAULT_AVAILABILITY, DEFAULT_QUALITY,
};
