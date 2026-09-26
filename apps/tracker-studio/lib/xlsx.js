// Exportación e importación XLSX con el formato de los trackers de Google Sheets.
const ExcelJS = require('exceljs');
const store = require('./store');

const COLUMNS = [
  { header: 'Era', key: 'era', width: 22 },
  { header: 'Name', key: 'name', width: 42 },
  { header: 'Notes', key: 'notes', width: 70 },
  { header: 'Track Length', key: 'length', width: 12 },
  { header: 'File Date', key: 'fileDate', width: 16 },
  { header: 'Leak Date', key: 'leakDate', width: 16 },
  { header: 'Available Length', key: 'availability', width: 18 },
  { header: 'Quality', key: 'quality', width: 16 },
  { header: 'Link(s)', key: 'links', width: 45 },
];

const argb = (hex) => 'FF' + String(hex || '#888888').replace('#', '').toUpperCase();

function textOn(hex) {
  const h = String(hex || '#888888').replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? 'FF111111' : 'FFFFFFFF';
}

function trackName(t) {
  const lines = [(t.starred ? '⭐ ' : '') + t.title + (t.ai ? ' 🤖' : '')];
  if (t.subtitle) lines.push(t.subtitle);
  if (t.altNames && t.altNames.length) lines.push(`(${t.altNames.join(', ')})`);
  return lines.join('\n');
}

function sortTracks(project, tracks) {
  const order = new Map(project.eras.map((e, i) => [e.id, i]));
  return [...tracks].sort((a, b) => (order.get(a.eraId) ?? 1e9) - (order.get(b.eraId) ?? 1e9) || a.title.localeCompare(b.title));
}

async function exportProject(project, { includePrivate = true } = {}) {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Tracker Studio';
  wb.created = new Date();
  const eras = new Map(project.eras.map((e) => [e.id, e]));
  const optColor = (list, name) => (list.find((o) => o.name === name) || {}).color;

  for (const section of project.sections) {
    const tracks = project.tracks.filter((t) => t.sectionId === section.id && (includePrivate || !t.private));
    if (!tracks.length) continue;
    const ws = wb.addWorksheet(section.name.slice(0, 31).replace(/[\\/?*[\]:]/g, '-'), { views: [{ state: 'frozen', ySplit: 1 }] });
    ws.columns = COLUMNS;
    const head = ws.getRow(1);
    head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    head.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F1F23' } };
    head.height = 20;

    let lastEra = null;
    for (const t of sortTracks(project, tracks)) {
      const era = eras.get(t.eraId);
      if ((era ? era.id : '') !== lastEra) {
        lastEra = era ? era.id : '';
        const row = ws.addRow({ era: era ? era.name : 'Sin era', name: era ? [era.years, era.description].filter(Boolean).join(' — ') : '' });
        ws.mergeCells(row.number, 2, row.number, COLUMNS.length);
        row.font = { bold: true, size: 12, color: { argb: textOn(era && era.color) } };
        row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(era ? era.color : '#555555') } };
        row.height = 22;
      }
      const row = ws.addRow({
        era: era ? era.name : '',
        name: trackName(t),
        notes: t.notes,
        length: t.length,
        fileDate: t.fileDate,
        leakDate: t.leakDate,
        availability: t.availability,
        quality: t.quality,
        links: (t.links || []).map((l) => l.url).join('\n'),
      });
      row.alignment = { vertical: 'top', wrapText: true };
      row.getCell('name').font = { bold: true };
      if (t.links && t.links.length) {
        row.getCell('links').value = { text: t.links.map((l) => l.url).join('\n'), hyperlink: t.links[0].url };
        row.getCell('links').font = { color: { argb: 'FF2563EB' }, underline: true };
      }
      for (const [key, list] of [['availability', project.availabilityOptions], ['quality', project.qualityOptions]]) {
        const c = optColor(list, t[key]);
        if (c) {
          row.getCell(key).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(c) } };
          row.getCell(key).font = { color: { argb: textOn(c) } };
        }
      }
      if (era) {
        row.getCell('era').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(era.color) } };
        row.getCell('era').font = { color: { argb: textOn(era.color) } };
      }
    }
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: COLUMNS.length } };
  }

  const es = wb.addWorksheet('Eras');
  es.columns = [{ header: 'Era', key: 'name', width: 30 }, { header: 'Years', key: 'years', width: 14 }, { header: 'Tracks', key: 'n', width: 10 }, { header: 'Description', key: 'description', width: 80 }];
  es.getRow(1).font = { bold: true };
  for (const e of project.eras) {
    const r = es.addRow({ name: e.name, years: e.years, n: project.tracks.filter((t) => t.eraId === e.id).length, description: e.description });
    r.getCell('name').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: argb(e.color) } };
    r.getCell('name').font = { bold: true, color: { argb: textOn(e.color) } };
    r.alignment = { vertical: 'top', wrapText: true };
  }
  if (!wb.worksheets.length) wb.addWorksheet('Tracker');
  return wb.xlsx.writeBuffer();
}

// ---------- importación ----------
function cellText(cell) {
  const v = cell && cell.value;
  if (v == null) return '';
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'object') {
    if (v.richText) return v.richText.map((r) => r.text).join('');
    if ('text' in v) return typeof v.text === 'object' && v.text.richText ? v.text.richText.map((r) => r.text).join('') : String(v.text);
    if ('result' in v) return v.result instanceof Date ? v.result.toISOString().slice(0, 10) : String(v.result ?? '');
    if (v.error) return '';
    return '';
  }
  return String(v);
}
const cellLink = (cell) => (cell && cell.value && typeof cell.value === 'object' && cell.value.hyperlink) || '';

const HEADER_MAP = [
  ['era', /^era$|^album$|^project$/],
  ['name', /^name$|^title$|^song|^track( name)?$/],
  ['notes', /^notes?$|^description$|^info/],
  ['length', /length|duration|^time$/],
  ['fileDate', /file date|recorded|recording date|^date$/],
  ['leakDate', /leak|release date|surfaced/],
  ['availability', /avail|^type$|^status$/],
  ['quality', /quality/],
  ['links', /link|url|source/],
];

function mapHeaders(row) {
  const map = {};
  row.eachCell({ includeEmpty: false }, (cell, col) => {
    const h = cellText(cell).toLowerCase().trim();
    for (const [key, re] of HEADER_MAP) if (!(key in map) && re.test(h)) { map[key] = col; break; }
  });
  return map;
}

async function importWorkbook(buffer, { name } = {}) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const project = await store.create({ name: name || 'Tracker importado' });
  project.sections = [];
  const eraByName = new Map();
  let imported = 0;

  const getEra = (eraName) => {
    const key = eraName.trim().toLowerCase();
    if (!key) return '';
    if (!eraByName.has(key)) {
      const era = store.newEra(project, { name: eraName.trim() });
      project.eras.push(era);
      eraByName.set(key, era);
    }
    return eraByName.get(key).id;
  };

  for (const ws of wb.worksheets) {
    if (/^eras?$/i.test(ws.name)) continue;
    // La fila de cabecera puede no ser la primera (algunos trackers tienen títulos arriba).
    let headerRow = 0, cols = {};
    for (let r = 1; r <= Math.min(ws.rowCount, 15); r++) {
      const m = mapHeaders(ws.getRow(r));
      if ('name' in m && Object.keys(m).length >= 2) { headerRow = r; cols = m; break; }
    }
    if (!headerRow) continue;
    const section = { id: store.uid(6), name: ws.name };
    project.sections.push(section);
    const optNames = { availability: new Set(project.availabilityOptions.map((o) => o.name)), quality: new Set(project.qualityOptions.map((o) => o.name)) };

    for (let r = headerRow + 1; r <= ws.rowCount; r++) {
      const row = ws.getRow(r);
      const get = (k) => (k in cols ? cellText(row.getCell(cols[k])).trim() : '');
      const nameCell = get('name');
      // Las cabeceras de era (celdas combinadas o sin ningún dato de pista) y las filas vacías se saltan.
      if (!nameCell || row.getCell(cols.name).isMerged) continue;
      if (!['availability', 'quality', 'length', 'links', 'leakDate', 'fileDate'].some((k) => get(k))) continue;

      const lines = nameCell.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      let title = lines.shift() || 'Sin título';
      const starred = /⭐|★|🏆/.test(title);
      const ai = /🤖/u.test(title);
      title = title.replace(/⭐|★|🏆|✨|🗑️|🤖/gu, '').trim();
      const altLine = lines.length > 1 && /^\(.*\)$/.test(lines[lines.length - 1]) ? lines.pop() : '';

      const linkText = get('links');
      const links = linkText.split(/[\s\n]+/).filter((u) => /^https?:\/\//i.test(u)).map((url) => ({ url, label: '' }));
      const hl = 'links' in cols ? cellLink(row.getCell(cols.links)) : '';
      if (hl && !links.some((l) => l.url === hl)) links.unshift({ url: hl, label: '' });

      const t = store.newTrack({
        sectionId: section.id,
        eraId: getEra(get('era')),
        title,
        subtitle: lines.join(' '),
        altNames: altLine ? altLine.slice(1, -1).split(/,\s*/) : [],
        notes: get('notes'),
        length: get('length'),
        fileDate: get('fileDate'),
        leakDate: get('leakDate'),
        availability: get('availability'),
        quality: get('quality'),
        links,
        starred,
        ai,
      });
      for (const k of ['availability', 'quality']) {
        if (t[k] && !optNames[k].has(t[k])) {
          optNames[k].add(t[k]);
          project[k + 'Options'].push({ name: t[k], color: '#9ca3af' });
        }
      }
      project.tracks.push(t);
      imported++;
    }
  }
  if (!project.sections.length) project.sections = [{ id: store.uid(6), name: 'Unreleased' }];
  await store.save(project);
  return { project, imported };
}

module.exports = { exportProject, importWorkbook };
