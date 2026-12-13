/* Lleva los datos de Recepción a un servidor (producción o uno de pruebas).
   El deploy por git NUNCA sube `data/recepcion/` (está en .gitignore: el repo es
   público y ahí hay placas, VIN, firmas y fotos), así que esa carpeta llega por
   este endpoint: `POST /recepcion/api/importar`.

   Autenticación (cualquiera de las dos, las acepta el módulo):
     1) GH_ADMIN_KEY=...            la llave maestra del hosting
     2) GH_ADMIN_EMAIL=... GH_ADMIN_PASSWORD=...
        una cuenta con rol `admin` del portal (la misma de /admin)

   Uso:
     GH_ADMIN_KEY=... node scripts/importar-recepcion.mjs                 # todo
     GH_ADMIN_KEY=... node scripts/importar-recepcion.mjs --solo=datos    # sin formatos
     GH_ADMIN_KEY=... node scripts/importar-recepcion.mjs --solo=formatos # solo HTML
     BASE=https://otro-host GH_ADMIN_KEY=... node scripts/importar-recepcion.mjs

   Por defecto FUSIONA por folio (lo que ya esté en el servidor se conserva y se
   sobrescribe solo si viene en el envío). `--reemplazar` manda el archivo tal
   cual y borra lo que no venga (cuidado: es para reconstruir desde cero).
*/
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const RDIR = path.join(ROOT, 'data', 'recepcion');
const BASE = process.env.BASE || 'https://grupoholandes.com';
const LLAVE = process.env.GH_ADMIN_KEY || '';
const EMAIL = process.env.GH_ADMIN_EMAIL || '';
const args = process.argv.slice(2);
const solo = (args.find(a => a.startsWith('--solo=')) || '--solo=todo').split('=')[1];
const reemplazar = args.includes('--reemplazar');

if (!fs.existsSync(RDIR)) {
  console.error('No existe data/recepcion/: nada que importar.');
  process.exit(1);
}
if (!LLAVE && !EMAIL) {
  console.error('Falta autenticacion. Usa una de estas dos:');
  console.error('  1) GH_ADMIN_KEY=<llave maestra> node scripts/importar-recepcion.mjs');
  console.error('  2) GH_ADMIN_EMAIL=<correo admin> GH_ADMIN_PASSWORD=<clave> node scripts/importar-recepcion.mjs');
  process.exit(1);
}

/* La llave viaja en `x-admin-key`; la sesion, en `x-token` (como la manda la
   app de Recepción). Si hay las dos, gana la llave. */
let ENCABEZADOS = {};
async function autenticar() {
  if (LLAVE) { ENCABEZADOS = { 'x-admin-key': LLAVE }; return; }
  const r = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: process.env.GH_ADMIN_PASSWORD || '' })
  });
  const j = await r.json().catch(() => null);
  if (r.status !== 200 || !j || !j.token) throw new Error('no se pudo entrar: ' + r.status + ' ' + JSON.stringify(j));
  if (!j.user || j.user.rol !== 'admin') throw new Error('la cuenta no tiene rol admin (rol=' + (j.user && j.user.rol) + ')');
  ENCABEZADOS = { 'x-token': j.token };
  console.log('sesion abierta como ' + (j.user.nombre || EMAIL));
}

function leerJSON(n, defecto) {
  try { return JSON.parse(fs.readFileSync(path.join(RDIR, n), 'utf8')); } catch (e) { return defecto; }
}
async function enviar(cuerpo) {
  const r = await fetch(BASE + '/recepcion/api/importar', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...ENCABEZADOS },
    body: JSON.stringify(cuerpo)
  });
  const j = await r.json().catch(() => null);
  if (r.status !== 200 || !j || !j.ok) {
    throw new Error('importar respondio ' + r.status + ' ' + JSON.stringify(j));
  }
  return j;
}

(async () => {
  await autenticar();
  /* ---------- datos ---------- */
  if (solo === 'todo' || solo === 'datos') {
    const cuerpo = { reemplazar };
    if (fs.existsSync(path.join(RDIR, 'recepciones.json'))) cuerpo.recepciones = leerJSON('recepciones.json', []);
    if (fs.existsSync(path.join(RDIR, 'contador.json'))) cuerpo.contador = leerJSON('contador.json', null);
    if (fs.existsSync(path.join(RDIR, 'aviso.json'))) cuerpo.aviso = leerJSON('aviso.json', null);
    if (fs.existsSync(path.join(RDIR, 'maestros.json'))) cuerpo.maestros = leerJSON('maestros.json', []);
    const tam = Buffer.byteLength(JSON.stringify(cuerpo));
    console.log(`datos: ${cuerpo.recepciones ? cuerpo.recepciones.length : 0} registros, ` +
      `contador=${cuerpo.contador}, maestros=${cuerpo.maestros ? cuerpo.maestros.length : 0} (${(tam / 1048576).toFixed(1)} MB)`);
    const j = await enviar(cuerpo);
    console.log('  -> ok:', JSON.stringify(j));
  }

  /* ---------- formatos archivados (lotes, para no pasar el tope del cuerpo) ---------- */
  if (solo === 'todo' || solo === 'formatos') {
    const fdir = path.join(RDIR, 'formatos');
    const archivos = fs.existsSync(fdir)
      ? fs.readdirSync(fdir).filter(f => f.endsWith('.html')).sort()
      : [];
    let lote = [], bytes = 0, enviados = 0;
    const TOPE = 8 * 1024 * 1024; /* el endpoint acepta 20 MB por peticion */
    async function mandar() {
      if (!lote.length) return;
      const j = await enviar({ formatos: lote });
      enviados += j.formatos;
      console.log(`  lote de ${lote.length} formatos -> ok (${j.formatos})`);
      lote = []; bytes = 0;
    }
    console.log(`formatos: ${archivos.length} archivos`);
    for (const nombre of archivos) {
      const contenido = fs.readFileSync(path.join(fdir, nombre), 'utf8');
      const tam = Buffer.byteLength(contenido);
      if (bytes + tam > TOPE && lote.length) await mandar();
      lote.push({ nombre, contenido });
      bytes += tam;
    }
    await mandar();
    console.log(`  -> ${enviados} formatos escritos en el servidor`);
  }

  console.log('\nListo. Verifica en el servidor: /recepcion/ con una cuenta admin debe mostrar la lista.');
})().catch(e => { console.error('ERROR: ' + e.message); process.exit(1); });
