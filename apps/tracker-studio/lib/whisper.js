// Transcripción de letras con Whisper: local (faster-whisper en un venv propio) o API compatible con OpenAI (OpenAI, Groq...).
const fs = require('fs');
const fsp = fs.promises;
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const media = require('./media');
const paths = require('./paths');

const VENV = paths.WHISPER_ENV;
const VENV_PY = process.platform === 'win32' ? path.join(VENV, 'Scripts', 'python.exe') : path.join(VENV, 'bin', 'python');

function systemPython(settings) {
  if (settings.pythonPath) return settings.pythonPath;
  return process.platform === 'win32' ? 'python' : 'python3';
}

async function localPython(settings) {
  if (fs.existsSync(VENV_PY)) return VENV_PY;
  return systemPython(settings);
}

async function status(settings) {
  const py = await localPython(settings);
  let local = false;
  try { await media.run(py, ['-c', 'import faster_whisper']); local = true; } catch { /* no instalado */ }
  return { python: await media.has(systemPython(settings), ['--version']), local, venv: fs.existsSync(VENV_PY) };
}

function spawnLogged(cmd, args, ctx) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { windowsHide: true });
    const onData = (d) => String(d).split(/\r?\n/).filter(Boolean).forEach((l) => ctx.log(l));
    child.stdout.on('data', onData);
    child.stderr.on('data', onData);
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`${path.basename(cmd)} terminó con código ${code}`))));
  });
}

async function install(settings, ctx) {
  const py = systemPython(settings);
  if (!fs.existsSync(VENV_PY)) {
    ctx.log(`Creando entorno aislado en ${VENV}...`);
    await spawnLogged(py, ['-m', 'venv', VENV], ctx);
  }
  ctx.progress(0.2);
  ctx.log('Instalando faster-whisper (puede tardar unos minutos)...');
  await spawnLogged(VENV_PY, ['-m', 'pip', 'install', '--upgrade', 'pip'], ctx);
  ctx.progress(0.4);
  await spawnLogged(VENV_PY, ['-m', 'pip', 'install', 'faster-whisper'], ctx);
  ctx.log('Listo. El modelo se descargará en la primera transcripción.');
  return { ok: true };
}

async function transcribeLocal(file, opts, settings, ctx) {
  const py = await localPython(settings);
  const args = [paths.script('transcribe.py'), '--file', file, '--model', opts.model || settings.whisperModel || 'small', '--device', settings.whisperDevice || 'auto'];
  if (opts.language) args.push('--language', opts.language);
  if (opts.prompt) args.push('--prompt', opts.prompt);
  return new Promise((resolve, reject) => {
    const child = spawn(py, args, { windowsHide: true, env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
    let result = null, buf = '', errTail = [];
    child.stdout.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line) continue;
        try {
          const m = JSON.parse(line);
          if (m.type === 'progress') { ctx.progress(m.value); if (m.text) ctx.log(m.text); }
          else if (m.type === 'log') ctx.log(m.message);
          else if (m.type === 'result') result = m;
        } catch { ctx.log(line); }
      }
    });
    child.stderr.on('data', (d) => {
      String(d).split(/\r?\n/).filter(Boolean).forEach((l) => { errTail.push(l); if (errTail.length > 8) errTail.shift(); });
    });
    child.on('error', (e) => reject(new Error(`No se pudo ejecutar Python (${py}): ${e.message}`)));
    child.on('close', (code) => {
      if (result) return resolve({ segments: result.segments, language: result.language, source: `whisper-local:${opts.model || settings.whisperModel}` });
      const tail = errTail.join('\n');
      if (/No module named ['"]?faster_whisper/.test(tail)) return reject(new Error('faster-whisper no está instalado. Instálalo desde Ajustes → Whisper.'));
      reject(new Error(tail || `Whisper terminó con código ${code}`));
    });
  });
}

async function transcribeApi(file, opts, settings, ctx) {
  if (!settings.apiKey) throw new Error('Falta la API key en Ajustes → Whisper');
  let upload = file, tmp = null;
  if (await media.has('ffmpeg')) {
    // Mono 16 kHz a 48 kbps: una canción de 10 min ocupa ~3.6 MB (límite de la API: 25 MB).
    tmp = path.join(os.tmpdir(), `ts-${crypto.randomBytes(5).toString('hex')}.mp3`);
    ctx.log('Comprimiendo audio para la API...');
    await media.run('ffmpeg', ['-y', '-v', 'error', '-i', file, '-vn', '-ac', '1', '-ar', '16000', '-b:a', '48k', tmp]);
    upload = tmp;
  }
  try {
    ctx.progress(0.2);
    const form = new FormData();
    form.append('file', new Blob([await fsp.readFile(upload)]), path.basename(upload));
    form.append('model', opts.model || settings.apiModel || 'whisper-1');
    form.append('response_format', 'verbose_json');
    form.append('timestamp_granularities[]', 'segment');
    if (opts.language) form.append('language', opts.language);
    if (opts.prompt) form.append('prompt', opts.prompt);
    const base = (settings.apiBaseUrl || 'https://api.openai.com/v1').replace(/\/+$/, '');
    ctx.log(`Enviando a ${base}...`);
    const res = await fetch(`${base}/audio/transcriptions`, { method: 'POST', headers: { Authorization: `Bearer ${settings.apiKey}` }, body: form });
    const body = await res.text();
    if (!res.ok) throw new Error(`API ${res.status}: ${body.slice(0, 300)}`);
    const j = JSON.parse(body);
    const segments = (j.segments || []).map((s) => ({ start: +s.start || 0, end: +s.end || 0, text: String(s.text || '').trim() }));
    if (!segments.length && j.text) segments.push({ start: 0, end: 0, text: j.text.trim() });
    return { segments, language: j.language || opts.language || '', source: `whisper-api:${opts.model || settings.apiModel}` };
  } finally {
    if (tmp) fsp.unlink(tmp).catch(() => {});
  }
}

async function transcribe(file, opts, settings, ctx) {
  const engine = opts.engine || settings.whisperEngine || 'local';
  const r = engine === 'api' ? await transcribeApi(file, opts, settings, ctx) : await transcribeLocal(file, opts, settings, ctx);
  // Whisper da segmentos largos; se parten en líneas por frase para que la letra respire.
  const segments = [];
  for (const s of r.segments) {
    const parts = s.text.split(/(?<=[.!?¿¡])\s+(?=[A-ZÁÉÍÓÚÑ¿¡])/).filter(Boolean);
    if (parts.length < 2 || !(s.end > s.start)) { segments.push(s); continue; }
    const total = parts.reduce((n, p) => n + p.length, 0);
    let t = s.start;
    for (const p of parts) { const d = (s.end - s.start) * (p.length / total); segments.push({ start: t, end: t + d, text: p }); t += d; }
  }
  return { ...r, segments, lrc: media.segmentsToLrc(segments), text: segments.map((s) => s.text).join('\n') };
}

module.exports = { status, install, transcribe };
