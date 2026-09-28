// Rutas de la aplicación. El código y los recursos pueden estar dentro de un .exe (solo lectura),
// así que todo lo que se escribe cuelga de BASE: la carpeta del proyecto, la del .exe o TRACKER_HOME.
const fs = require('fs');
const path = require('path');

const IS_EXE = !!process.pkg;
const APP = path.join(__dirname, '..'); // código y recursos (puede ser el snapshot del .exe)
const BASE = process.env.TRACKER_HOME || (IS_EXE ? path.dirname(process.execPath) : APP);
const DATA = process.env.TRACKER_DATA || path.join(BASE, 'data');

module.exports = {
  IS_EXE,
  APP,
  BASE,
  DATA,
  PUBLIC: path.join(APP, 'public'),
  SITES: process.env.TRACKER_SITES || path.join(BASE, 'sites'),
  WHISPER_ENV: process.env.TRACKER_WHISPER_ENV || path.join(BASE, '.whisper-env'),

  // Python no puede leer archivos dentro del .exe: se copia el script a una ruta real.
  script(name) {
    const src = path.join(APP, 'scripts', name);
    if (!IS_EXE) return src;
    const dest = path.join(DATA, '.runtime', name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const body = fs.readFileSync(src);
    if (!fs.existsSync(dest) || !fs.readFileSync(dest).equals(body)) fs.writeFileSync(dest, body);
    return dest;
  },
};
