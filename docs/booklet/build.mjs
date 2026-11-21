// Render docs/booklet/booklet.html to HomeTempleOS-guia.pdf (A5, 24 pages).
//   node docs/booklet/build.mjs [chromium executable]
// Needs Node.js and Playwright (npm i -g playwright); fonts and images are
// read from the repository (branding/, wiki/img/), so no network is needed.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { createRequire } from 'module';

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
let pw;
for (const p of ['playwright', '/opt/node-tools/node_modules/playwright']) {
  try { pw = require(p); break; } catch { /* next */ }
}
if (!pw) { console.error('playwright not found (npm i -g playwright)'); process.exit(1); }

const browser = await pw.chromium.launch(process.argv[2] ? { executablePath: process.argv[2] } : {});
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(here, 'booklet.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const out = path.join(here, 'HomeTempleOS-guia.pdf');
await page.pdf({ path: out, width: '148mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log('booklet:', out);
