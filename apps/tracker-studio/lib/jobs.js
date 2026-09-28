// Tareas largas (transcripción, subidas, despliegues) que el navegador consulta por sondeo.
const { uid } = require('./store');

const jobs = new Map();

function start(type, fn, meta = {}) {
  const job = { id: uid(12), type, meta, status: 'running', progress: 0, log: [], result: null, error: null, startedAt: Date.now() };
  jobs.set(job.id, job);
  const ctx = {
    progress(p) { job.progress = Math.max(0, Math.min(1, p)); },
    log(line) { job.log.push(String(line)); if (job.log.length > 300) job.log.splice(0, job.log.length - 300); },
  };
  Promise.resolve()
    .then(() => fn(ctx))
    .then((result) => { job.result = result; job.status = 'done'; job.progress = 1; })
    .catch((e) => { job.error = e.message || String(e); job.status = 'error'; ctx.log('ERROR: ' + job.error); })
    .finally(() => { job.endedAt = Date.now(); setTimeout(() => jobs.delete(job.id), 60 * 60 * 1000); });
  return job;
}

const get = (id) => jobs.get(id);
const active = () => [...jobs.values()].filter((j) => j.status === 'running');

module.exports = { start, get, active };
