// Utilidades de audio: detección de herramientas, ffprobe, hashes y letras incrustadas.
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    let out = '', err = '';
    let child;
    try { child = spawn(cmd, args, { windowsHide: true, ...opts }); } catch (e) { return reject(e); }
    child.stdout && child.stdout.on('data', (d) => { out += d; });
    child.stderr && child.stderr.on('data', (d) => { err += d; });
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve(out) : reject(new Error(err.trim().split('\n').slice(-3).join(' ') || `${cmd} salió con código ${code}`))));
  });
}

const toolCache = {};
async function has(cmd, args = ['-version']) {
  if (cmd in toolCache) return toolCache[cmd];
  try { await run(cmd, args); toolCache[cmd] = true; } catch { toolCache[cmd] = false; }
  return toolCache[cmd];
}

function sha256(file) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    fs.createReadStream(file).on('data', (d) => hash.update(d)).on('end', () => resolve(hash.digest('hex'))).on('error', reject);
  });
}

function fmtDuration(sec) {
  if (!isFinite(sec) || sec <= 0) return '';
  sec = Math.round(sec);
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}

async function probe(file) {
  if (!(await has('ffprobe'))) return null;
  try {
    const out = await run('ffprobe', ['-v', 'error', '-select_streams', 'a:0',
      '-show_entries', 'format=duration,bit_rate,format_name:stream=codec_name,sample_rate,channels,bits_per_raw_sample,bits_per_sample',
      '-of', 'json', file]);
    const j = JSON.parse(out);
    const st = (j.streams || [])[0] || {};
    const fm = j.format || {};
    const duration = parseFloat(fm.duration);
    return {
      duration: isFinite(duration) ? duration : 0,
      codec: st.codec_name || '',
      sampleRate: parseInt(st.sample_rate) || 0,
      channels: st.channels || 0,
      bitDepth: parseInt(st.bits_per_raw_sample || st.bits_per_sample) || 0,
      bitrate: parseInt(fm.bit_rate) || 0,
    };
  } catch { return null; }
}

// ---------- LRC ----------
function lrcTime(t) {
  const m = Math.floor(t / 60), s = t - m * 60;
  return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`;
}
function segmentsToLrc(segments) {
  return segments.filter((s) => s.text.trim()).map((s) => `[${lrcTime(s.start)}]${s.text.trim()}`).join('\n');
}
function lrcToText(lrc) {
  return String(lrc || '').split('\n').map((l) => l.replace(/\[[^\]]*\]/g, '').trim()).filter((l, i, a) => l || (i && a[i - 1])).join('\n').trim();
}

// ---------- ID3: marco USLT real (ffmpeg solo escribe TXXX:lyrics en MP3) ----------
function syncsafeDecode(b, o) { return (b[o] << 21) | (b[o + 1] << 14) | (b[o + 2] << 7) | b[o + 3]; }
function syncsafeEncode(n) { return Buffer.from([(n >> 21) & 0x7f, (n >> 14) & 0x7f, (n >> 7) & 0x7f, n & 0x7f]); }

function buildUSLT(text, version) {
  const body = Buffer.concat([
    Buffer.from([1]), // UTF-16 con BOM
    Buffer.from('XXX', 'latin1'),
    Buffer.from([0xff, 0xfe, 0, 0]), // descriptor vacío
    Buffer.from([0xff, 0xfe]), Buffer.from(text.replace(/\r?\n/g, '\r\n'), 'utf16le'),
  ]);
  const size = version === 4 ? syncsafeEncode(body.length) : (() => { const b = Buffer.alloc(4); b.writeUInt32BE(body.length); return b; })();
  return Buffer.concat([Buffer.from('USLT', 'latin1'), size, Buffer.from([0, 0]), body]);
}

function injectUSLT(buf, text) {
  if (buf.slice(0, 3).toString('latin1') === 'ID3' && (buf[3] === 3 || buf[3] === 4) && !(buf[5] & 0xc0)) {
    const size = syncsafeDecode(buf, 6);
    const frame = buildUSLT(text, buf[3]);
    const header = Buffer.from(buf.slice(0, 10));
    syncsafeEncode(size + frame.length).copy(header, 6);
    return Buffer.concat([header, frame, buf.slice(10)]);
  }
  const frame = buildUSLT(text, 3);
  const header = Buffer.concat([Buffer.from('ID3', 'latin1'), Buffer.from([3, 0, 0]), syncsafeEncode(frame.length)]);
  return Buffer.concat([header, frame, buf]);
}

// Crea una COPIA con la letra y etiquetas incrustadas; el original nunca se toca.
// meta: { title, artist, album, album_artist, genre, track, date, comment } (claves de ffmpeg).
// Devuelve la ruta creada, o null si el formato no admite etiquetas (wav, aiff...).
async function exportWithLyrics(src, originalName, lyrics, meta = {}, dest = null) {
  const ext = path.extname(originalName || src).toLowerCase();
  const text = (lyrics && (lyrics.text || lrcToText(lyrics.lrc))) || '';
  const tmp = dest || path.join(os.tmpdir(), `ts-${crypto.randomBytes(6).toString('hex')}${ext}`);
  const tags = [];
  for (const [k, v] of Object.entries(meta)) if (v !== '' && v != null) tags.push('-metadata', `${k}=${v}`);
  const ffmpeg = await has('ffmpeg');

  if (ext === '.mp3') {
    if (ffmpeg) await run('ffmpeg', ['-y', '-v', 'error', '-i', src, '-map', '0', '-c', 'copy', '-id3v2_version', '3', '-write_id3v1', '0', ...tags, tmp]);
    else await fsp.copyFile(src, tmp);
    if (text) await fsp.writeFile(tmp, injectUSLT(await fsp.readFile(tmp), text));
    return tmp;
  }
  if (['.m4a', '.mp4', '.alac', '.flac', '.ogg', '.opus', '.oga'].includes(ext)) {
    if (!ffmpeg) throw new Error('Se necesita ffmpeg para incrustar letras en este formato');
    const lyr = ['.m4a', '.mp4', '.alac'].includes(ext) ? ['-metadata', `lyrics=${text}`] : ['-metadata', `LYRICS=${text}`];
    await run('ffmpeg', ['-y', '-v', 'error', '-i', src, '-map', '0', '-c', 'copy', ...tags, ...(text ? lyr : []), tmp]);
    return tmp;
  }
  return null; // formato sin soporte de etiquetas de letra (wav, aiff...)
}

module.exports = { run, has, sha256, probe, fmtDuration, segmentsToLrc, lrcToText, lrcTime, exportWithLyrics, injectUSLT };
