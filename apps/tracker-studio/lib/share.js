// Compartir archivos: enlaces en la red local o subida anónima a catbox.moe / litterbox.
const fsp = require('fs').promises;
const os = require('os');

function lanAddresses(port) {
  // En Docker las IPs internas no sirven: se anuncia la URL pública configurada.
  if (process.env.TRACKER_PUBLIC_URL) return [process.env.TRACKER_PUBLIC_URL.replace(/\/+$/, '')];
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) out.push(`http://${a.address}:${port}`);
    }
  }
  return out;
}

async function uploadCatbox(file, name, { userhash, temporary, time } = {}, ctx) {
  const buf = await fsp.readFile(file);
  const limit = temporary ? 1024 : 200;
  if (buf.length > limit * 1024 * 1024) throw new Error(`El archivo supera el límite de ${limit} MB de ${temporary ? 'litterbox' : 'catbox'}`);
  const form = new FormData();
  form.append('reqtype', 'fileupload');
  if (temporary) form.append('time', ['1h', '12h', '24h', '72h'].includes(time) ? time : '72h');
  else if (userhash) form.append('userhash', userhash);
  form.append('fileToUpload', new Blob([buf]), name);
  const url = temporary ? 'https://litterbox.catbox.moe/resources/internals/api.php' : 'https://catbox.moe/user/api.php';
  ctx && ctx.log(`Subiendo ${(buf.length / 1048576).toFixed(1)} MB a ${temporary ? 'litterbox' : 'catbox'}...`);
  ctx && ctx.progress(0.3);
  const res = await fetch(url, { method: 'POST', body: form });
  const text = (await res.text()).trim();
  if (!res.ok || !/^https?:\/\//.test(text)) throw new Error(`Error de subida (${res.status}): ${text.slice(0, 200)}`);
  return text;
}

module.exports = { lanAddresses, uploadCatbox };
