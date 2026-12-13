/* ============================================================
   RECEPCIÓN DE VEHÍCULO — port a Node de `recepcion-taller/servidor.py`.
   Se monta en server.js bajo `/recepcion/api/*` (rutas relativas: la app
   vive en `/recepcion/` y llama `api/…`, que resuelve ahí abajo).

   Fase 1 (integración en grupoholandes.com):
   - Sesión = cuentas del PORTAL (mismo login de `/alumnos` y `/admin`).
     El token viaja en header `X-Token` o query `?token=` (así lo manda la
     app) y se resuelve contra `sessions.json`/`users.json` con
     `authPorToken()` (lo inyecta server.js).
   - Roles del portal → roles de recepción:
       admin, directivo → admin (revisa todo, edita, elimina)
       profesor, encargado → maestro (revisa y edita, no elimina)
       alumno, asesor → staff (solo captura; no ve la lista)
     Cualquier otro rol → 403.
   - TODOS los endpoints exigen sesión (antes `api/folio`, `api/guardar` y
     `api/sincronizar` eran captura libre). Sin sesión → 401.
   - `api/registro` y `api/codigo` quedan APAGADOS (404): las altas de
     cuenta se hacen desde `/admin/usuarios` del portal.
   - Push = fase 3: `push/suscribir`, `push/desuscribir` y `notificacion`
     responden 501 `fase-3`; `push/clave` devuelve `soporta:false`.
   - Campo `plantel`: lo estampa el SERVIDOR en cada registro (no viene del
     navegador). Registros legados migrados con `plantel:null`.
   - Datos en `data/recepcion/` (ignorados en git: el repo es PÚBLICO y aquí
     hay placas, VIN, firmas y fotos). `importar` es la vía para llevarlos a
     producción sin pasar por el repo.
   ============================================================ */
const fs = require('fs');
const path = require('path');

module.exports = function crearRecepcion(opts) {
  const DATA = opts.dataDir;
  const authPorToken = opts.authPorToken;
  const parseBody = opts.parseBody;
  const esLlaveAdmin = opts.esLlaveAdmin;
  const ahoraMX = opts.ahoraMX;

  const RDIR = path.join(DATA, 'recepcion');
  const FMT = path.join(RDIR, 'formatos');
  /* guardar/sincronizar traen las fotos en base64 dentro del registro: el
     límite general de 1 MB de parseBody no alcanza (un formato con varias
     fotos pasa de megas). 15 MB cubre el caso más grande visto (6.3 MB de
    ficha archivada) con holgura. */
  const LIMITE_FORMATO = 15e6;
  /* Un formato archivado por petición en `importar` (son texto HTML). */
  const LIMITE_IMPORT = 20e6;

  function sendJSON(res, code, obj) {
    const b = Buffer.from(JSON.stringify(obj), 'utf8');
    res.writeHead(code, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': String(b.length),
      'Cache-Control': 'no-store'
    });
    res.end(b);
  }

  /* ---------- archivos de datos ---------- */
  function leerJSON(nombre, defecto) {
    try { return JSON.parse(fs.readFileSync(path.join(RDIR, nombre), 'utf8')); }
    catch (e) { return defecto; }
  }
  function escribirJSON(nombre, data) {
    fs.mkdirSync(RDIR, { recursive: true });
    const destino = path.join(RDIR, nombre);
    const tmp = destino + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmp, destino);
  }
  function leer() {
    const d = leerJSON('recepciones.json', []);
    return Array.isArray(d) ? d : [];
  }
  function escribir(data) { escribirJSON('recepciones.json', data); }

  function numFolio(f) {
    const m = /(\d+)\s*$/.exec(String(f || ''));
    return m ? parseInt(m[1], 10) : 0;
  }
  function fmtFolio(n) { return 'GH-' + String(parseInt(n, 10)).padStart(4, '0'); }
  function leerCont() {
    const d = leerJSON('contador.json', null);
    if (typeof d === 'number' && isFinite(d)) return d;
    let mx = 0;
    leer().forEach(r => { mx = Math.max(mx, numFolio(r.folio)); });
    return mx + 1;
  }
  function escCont(n) { escribirJSON('contador.json', parseInt(n, 10)); }
  /* El contador nunca se queda atrás del folio más alto (anti-repetidos). */
  function subirContadorSiAtrasado(regs) {
    try {
      let mx = 0;
      regs.forEach(r => { mx = Math.max(mx, numFolio(r.folio)); });
      if (leerCont() <= mx) escCont(mx + 1);
    } catch (e) { /* el folio ya quedó guardado; el contador se reajusta solo */ }
  }

  /* ---------- aviso de la administración ---------- */
  function leerAviso() {
    const d = leerJSON('aviso.json', null);
    if (!d || typeof d !== 'object') {
      return {
        mensaje: 'Por favor, en cada práctica selecciona el maestro responsable. Si una práctica vieja queda sin maestro, avisa para asignarla.',
        actualizado: ''
      };
    }
    return { mensaje: String(d.mensaje || '').trim(), actualizado: String(d.actualizado || '').trim() };
  }
  function escribirAviso(mensaje) {
    const d = { mensaje: String(mensaje || '').trim(), actualizado: ahoraMX() };
    escribirJSON('aviso.json', d);
    return d;
  }

  /* ---------- listado central de maestros ---------- */
  function leerMaestros() {
    if (!fs.existsSync(path.join(RDIR, 'maestros.json'))) {
      /* Primera vez: se reconstruye desde los registros (igual que Python). */
      const nombres = [...new Set(leer().map(r => String(r.maestro || '').trim()).filter(Boolean))].sort();
      escribirJSON('maestros.json', nombres);
      return nombres;
    }
    const d = leerJSON('maestros.json', []);
    if (!Array.isArray(d)) return [];
    const vistos = new Set();
    const out = [];
    for (const n of d) {
      const t = String(n || '').trim();
      if (t && !vistos.has(t)) { vistos.add(t); out.push(t); }
    }
    return out;
  }
  function escribirMaestros(names) {
    const out = [...new Set((names || []).map(n => String(n || '').trim()).filter(Boolean))].sort();
    escribirJSON('maestros.json', out);
    return out;
  }

  /* ---------- formatos archivados (un .html por folio) ---------- */
  /* Igual que `limpio()` de servidor.py, pero SIN acentos: `\w` de Python es
     unicode y el de JavaScript no, así que un `José` saldría `José` en Python
     y `Jos` aquí. Se unifica en ASCII para que los 62 archivos migrados y los
     nuevos convivan y el ZIP del respaldo no muestre nombres corrompidos. */
  function limpio(s, dflt) {
    const t = String(s == null ? '' : s).trim().replace(/[^\w\- ]/g, '').replace(/ /g, '-');
    return t.slice(0, 40) || dflt;
  }
  /* El ficha embebe el logo en base64 (`logoB64()` en la app); si esa captura
     falló (equipo sin red) queda `src="logo.png"` y hay que resolverlo aquí:
     el HTML archivado tiene que verse solo, sin depender de un archivo junto a
     él (los formatos viajan en el ZIP del respaldo). Se usa el logo del repo. */
  let LOGO_B64 = null;
  function logoDataUri() {
    if (LOGO_B64 === null) {
      try { LOGO_B64 = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'recepcion', 'logo.png')).toString('base64'); }
      catch (e) { LOGO_B64 = ''; }
    }
    return LOGO_B64;
  }
  function archivar(d) {
    try {
      const folio = limpio(d.folio, 'SN');
      const quien = limpio(d.recibido_por, 'anonimo');
      let html = String(d.ficha || '');
      if (html.includes('src="logo.png"')) {
        html = html.split('src="logo.png"').join('src="' + (logoDataUri() || '../logo.png') + '"');
      }
      if (!html) return '';
      const nombre = folio + '_' + quien + '.html';
      fs.mkdirSync(FMT, { recursive: true });
      fs.writeFileSync(path.join(FMT, nombre), html, 'utf8');
      /* Recién después de escribir bien, borra versiones viejas del mismo
         folio (prefijo con guion bajo para que GH-1033 no borre GH-10334). */
      const pre = folio + '_';
      for (const v of fs.readdirSync(FMT)) {
        if (v !== nombre && v.startsWith(pre)) {
          try { fs.unlinkSync(path.join(FMT, v)); } catch (e) { /* se reintenta en el próximo guardado */ }
        }
      }
      return nombre;
    } catch (e) {
      return '';
    }
  }
  function borrarFormatosDeFolio(folio) {
    const pre = limpio(folio, 'SN') + '_';
    let lista = [];
    try { lista = fs.readdirSync(FMT); } catch (e) { return; }
    for (const v of lista) {
      if (v.startsWith(pre)) {
        try { fs.unlinkSync(path.join(FMT, v)); } catch (e) { /* noop */ }
      }
    }
  }
  /* Nombre de archivo aceptado en `importar`: solo el basename (un `../` aquí
     sería escritura arbitraria), terminado en `.html` y sin separadores ni
     caracteres de control. ⚠️ NO se usa `[\w\-]` para validar: el `\w` de
     JavaScript es ASCII y los 62 formatos migrados traen acentos en el nombre
     (`GH-10334_José-…`), que Python sí aceptaba — con esa regex se descartaban
     30 de 62 en silencio. */
  function archivoSeguro(nombre) {
    const base = path.basename(String(nombre || ''));
    if (!/\.html$/i.test(base) || base.length < 6 || base.length > 140) return null;
    if (/[\x00-\x1f\\/]/.test(base)) return null;
    return base;
  }

  /* ---------- sesión y roles ---------- */
  function rolRecepcion(rolPortal) {
    if (rolPortal === 'admin' || rolPortal === 'directivo') return 'admin';
    if (rolPortal === 'profesor' || rolPortal === 'encargado') return 'maestro';
    if (rolPortal === 'alumno' || rolPortal === 'asesor') return 'staff';
    return null;
  }
  function tokenDe(req, params) {
    return String(req.headers['x-token'] || (params && params.token) || '').trim();
  }

  /* ---------- GET ---------- */
  function get(sub, res, user, rol) {
    if (sub === 'rol') {
      return sendJSON(res, 200, { rol, plantel: user.plantel || '', nombre: user.nombre || '' });
    }
    if (sub === 'lista') {
      if (rol !== 'admin' && rol !== 'maestro') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
      return sendJSON(res, 200, leer());
    }
    if (sub === 'folio') {
      /* Folio único: lo entrega el servidor y lo aparta (no se repite entre
         celulares). Antes era captura libre; ahora requiere sesión. */
      let n = leerCont();
      const usados = new Set(leer().map(r => r.folio));
      while (usados.has(fmtFolio(n))) n++;
      escCont(n + 1);
      return sendJSON(res, 200, { folio: fmtFolio(n) });
    }
    if (sub === 'aviso') return sendJSON(res, 200, leerAviso());
    if (sub === 'maestros') return sendJSON(res, 200, { maestros: leerMaestros() });
    if (sub === 'push/clave') return sendJSON(res, 200, { clave: '', soporta: false });
    if (sub === 'push/estado') {
      if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
      return sendJSON(res, 200, { suscripciones: 0 });
    }
    if (sub === 'notificaciones') {
      if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
      return sendJSON(res, 200, { notificaciones: [] });
    }
    if (sub === 'usuarios') {
      if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
      /* Las cuentas viven en el portal: acá no hay altas propias (fase 1). */
      return sendJSON(res, 200, { usuarios: [] });
    }
    if (sub === 'dispositivos') {
      if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
      return sendJSON(res, 200, { dispositivos: [], total: 0 });
    }
    return sendJSON(res, 404, { ok: false });
  }

  /* ---------- POST ---------- */
  async function guardar(req, res, user, rol) {
    let data;
    try { data = await parseBody(req, LIMITE_FORMATO); }
    catch (e) {
      const grande = e && e.code === 'PAYLOAD_TOO_LARGE';
      return sendJSON(res, grande ? 413 : 400, { ok: false, error: grande ? 'cuerpo-grande' : 'datos-invalidos' });
    }
    const regs = leer();
    const uid = String(data.uid || '');
    /* Doble envío del mismo formato (reintento): conserva su folio original. */
    for (const r of regs) {
      if (uid && r.uid === uid && String(data.folio || '').trim() !== r.folio) {
        data.folio = r.folio;
        break;
      }
    }
    const folio = String(data.folio || '').trim();
    if (!folio) return sendJSON(res, 400, { ok: false, error: 'sin-folio' });
    const existe = regs.find(r => r.folio === folio) || null;
    /* Sobrescribir un folio ajeno: solo admin, maestro o el autor (mismo uid). */
    if (existe && rol !== 'admin' && rol !== 'maestro' && uid !== String(existe.uid || '')) {
      return sendJSON(res, 403, { ok: false, error: 'no-propietario' });
    }
    const archivo = archivar(data);
    delete data.ficha;
    /* Campo `plantel`: lo pone el servidor. Si el registro ya tenía (se editó
       desde otro plantel) se conserva; si no, se queda con el del capturista. */
    data.plantel = (existe && existe.plantel) || user.plantel || null;
    const i = regs.findIndex(r => r.folio === folio);
    if (i >= 0) regs[i] = data; else regs.push(data);
    escribir(regs);
    subirContadorSiAtrasado(regs);
    const resp = { ok: true, total: regs.length, archivo };
    if (!archivo) resp.warning = 'sin-ficha';
    return sendJSON(res, 200, resp);
  }

  async function sincronizar(req, res, user, rol) {
    let data;
    try { data = await parseBody(req, LIMITE_FORMATO); }
    catch (e) {
      const grande = e && e.code === 'PAYLOAD_TOO_LARGE';
      return sendJSON(res, grande ? 413 : 400, { ok: false, error: grande ? 'cuerpo-grande' : 'datos-invalidos' });
    }
    let regs = leer();
    let folio = String(data.folio || '').trim();
    const uid = String(data.uid || '');
    /* Cola offline: cada formato trae uid único; los reintentos del mismo uid
       sobrescriben sin duplicar. */
    const porUid = {};
    regs.forEach(r => { if (r.uid) porUid[r.uid] = r.folio; });
    if (uid && porUid[uid]) { folio = porUid[uid]; data.folio = folio; }
    const porFolio = {};
    regs.forEach(r => { porFolio[r.folio] = r; });
    const existente = porFolio[folio] || null;
    const exUid = existente ? String(existente.uid || '') : '';
    /* Folio nuevo solo si hay colisión REAL (el folio pertenece a OTRO uid):
       los reintentos del mismo uid actualizan en su lugar. */
    if (!folio || (existente && exUid && uid && exUid !== uid)) {
      let n = leerCont();
      const usados = new Set(Object.keys(porFolio));
      while (usados.has(fmtFolio(n))) n++;
      escCont(n + 1);
      folio = fmtFolio(n);
      data.folio = folio;
    }
    const archivo = archivar(data);
    delete data.ficha;
    data.plantel = (existente && existente.plantel) || user.plantel || null;
    regs = regs.filter(r => r.folio !== folio);
    regs.push(data);
    escribir(regs);
    subirContadorSiAtrasado(regs);
    return sendJSON(res, 200, { ok: true, folio, archivo });
  }

  async function eliminar(req, res, rol) {
    if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
    let data;
    try { data = await parseBody(req); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'datos-invalidos' }); }
    const folio = String(data.folio || '').trim();
    const regs = leer().filter(r => r.folio !== folio);
    escribir(regs);
    borrarFormatosDeFolio(folio);
    return sendJSON(res, 200, { ok: true, total: regs.length });
  }

  async function asignarMaestro(req, res, rol) {
    if (rol !== 'admin' && rol !== 'maestro') return sendJSON(res, 403, { ok: false, error: 'solo-admin-maestro' });
    let data;
    try { data = await parseBody(req); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'datos-invalidos' }); }
    let folios = Array.isArray(data.folios) ? data.folios : [];
    if (data.folio && !folios.length) folios = [data.folio];
    const destino = String(data.maestro || '').trim();
    if (!folios.length) return sendJSON(res, 400, { ok: false, error: 'faltan-datos' });
    const regs = leer();
    let n = 0;
    for (const f of folios) {
      const folio = String(f || '').trim();
      for (const r of regs) {
        if (r.folio === folio) {
          r.maestro = destino; /* destino vacío = "Sin asignar" */
          r.updated = ahoraMX();
          n++;
          break;
        }
      }
    }
    escribir(regs);
    let names = leerMaestros();
    if (destino && !names.includes(destino)) names = escribirMaestros(names.concat([destino]));
    return sendJSON(res, 200, { ok: true, actualizados: n, maestros: names });
  }

  async function renombrarMaestro(req, res, rol) {
    if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
    let data;
    try { data = await parseBody(req); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'datos-invalidos' }); }
    const antiguo = String(data.antiguo || '').trim();
    const nuevo = String(data.nuevo || '').trim();
    if (!antiguo || !nuevo) return sendJSON(res, 400, { ok: false, error: 'faltan-datos' });
    const regs = leer();
    let n = 0;
    for (const r of regs) {
      if (String(r.maestro || '').trim() === antiguo) { r.maestro = nuevo; n++; }
    }
    escribir(regs);
    let names = leerMaestros().map(x => (x === antiguo ? nuevo : x));
    names = escribirMaestros(names.concat([nuevo]));
    return sendJSON(res, 200, { ok: true, actualizados: n, maestros: names });
  }

  /* Importación de datos a producción (migración inicial y restauraciones).
     Protegida: sesión admin del portal o llave maestra `GH_ADMIN_KEY`.
     Acepta por trozos: `recepciones` se fusiona por folio salvo que venga
     `reemplazar:true` en el primer envío. */
  async function importar(req, res, rol, llaveOK) {
    if (rol !== 'admin' && !llaveOK) return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
    let data;
    try { data = await parseBody(req, LIMITE_IMPORT); }
    catch (e) {
      const grande = e && e.code === 'PAYLOAD_TOO_LARGE';
      return sendJSON(res, grande ? 413 : 400, { ok: false, error: grande ? 'cuerpo-grande' : 'datos-invalidos' });
    }
    const fuera = { registros: 0, formatos: 0, contador: false, aviso: false, maestros: false };
    if (Array.isArray(data.recepciones)) {
      if (data.reemplazar) {
        escribir(data.recepciones);
      } else {
        const regs = leer();
        const porFolio = {};
        regs.forEach((r, i) => { porFolio[r.folio] = i; });
        for (const r of data.recepciones) {
          if (!r || !r.folio) continue;
          if (porFolio[r.folio] !== undefined) regs[porFolio[r.folio]] = r;
          else { porFolio[r.folio] = regs.length; regs.push(r); }
          fuera.registros++;
        }
        escribir(regs);
      }
      if (data.reemplazar) fuera.registros = data.recepciones.length;
      subirContadorSiAtrasado(leer());
    }
    if (typeof data.contador === 'number' && isFinite(data.contador)) {
      escCont(data.contador);
      fuera.contador = true;
    }
    if (data.aviso && typeof data.aviso === 'object') {
      escribirJSON('aviso.json', {
        mensaje: String(data.aviso.mensaje || '').trim(),
        actualizado: String(data.aviso.actualizado || '').trim()
      });
      fuera.aviso = true;
    }
    if (Array.isArray(data.maestros)) {
      escribirMaestros(data.maestros);
      fuera.maestros = true;
    }
    if (Array.isArray(data.formatos)) {
      fs.mkdirSync(FMT, { recursive: true });
      for (const f of data.formatos) {
        const nombre = archivoSeguro(f && f.nombre);
        if (!nombre || typeof (f && f.contenido) !== 'string') continue;
        fs.writeFileSync(path.join(FMT, nombre), f.contenido, 'utf8');
        fuera.formatos++;
      }
    }
    return sendJSON(res, 200, { ok: true, ...fuera });
  }

  async function post(sub, res, user, rol, req, llaveOK) {
    if (sub === 'guardar') return guardar(req, res, user, rol);
    if (sub === 'sincronizar') return sincronizar(req, res, user, rol);
    if (sub === 'eliminar') return eliminar(req, res, rol);
    if (sub === 'asignar_maestro') return asignarMaestro(req, res, rol);
    if (sub === 'maestro_renombrar') return renombrarMaestro(req, res, rol);
    if (sub === 'importar') return importar(req, res, rol, llaveOK);

    if (sub === 'maestros') {
      if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
      let data;
      try { data = await parseBody(req); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'datos-invalidos' }); }
      const names = escribirMaestros(data.maestros || []);
      return sendJSON(res, 200, { ok: true, maestros: names });
    }
    if (sub === 'aviso') {
      if (rol !== 'admin') return sendJSON(res, 403, { ok: false, error: 'solo-admin' });
      let data;
      try { data = await parseBody(req); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'datos-invalidos' }); }
      const d = escribirAviso(data.mensaje || '');
      return sendJSON(res, 200, { ok: true, aviso: d });
    }
    /* Altas de cuenta y códigos de invitación: APAGADOS en fase 1 (404).
       Las altas se hacen desde /admin/usuarios del portal. */
    if (sub === 'registro' || sub === 'codigo') {
      return sendJSON(res, 404, { ok: false, error: 'apagado' });
    }
    /* Push real = fase 3 (requiere web-push + claves VAPID). */
    if (sub === 'push/suscribir' || sub === 'push/desuscribir' || sub === 'notificacion') {
      return sendJSON(res, 501, { ok: false, error: 'fase-3' });
    }
    if (sub === 'avisar_maestro') {
      let data;
      try { data = await parseBody(req); } catch (e) { return sendJSON(res, 400, { ok: false, error: 'datos-invalidos' }); }
      const folio = String(data.folio || '').trim();
      const maestro = String(data.maestro || '').trim();
      if (!folio || !maestro) return sendJSON(res, 400, { ok: false, error: 'faltan-datos' });
      /* Sin suscripciones push en fase 1: siempre "sin-celular", con el
         mensaje que la app traduce a "disponible en una próxima fase". */
      return sendJSON(res, 200, {
        ok: false, error: 'sin-celular', maestro, cuenta: false,
        mensaje: 'Los avisos al celular se activarán en una próxima fase.'
      });
    }
    return sendJSON(res, 404, { ok: false });
  }

  /* ---------- despacho ---------- */
  async function manejar(req, res) {
    const url = req.url || '';
    const q = url.indexOf('?');
    const solo = q === -1 ? url : url.slice(0, q);
    const sub = solo.slice('/recepcion/api/'.length);
    let params = {};
    if (q !== -1) {
      try { params = Object.fromEntries(new URLSearchParams(url.slice(q + 1))); } catch (e) { /* noop */ }
    }
    const token = tokenDe(req, params);
    const user = token ? authPorToken(token) : null;
    const rol = user ? rolRecepcion(user.rol) : null;
    const llaveOK = esLlaveAdmin(req);
    /* `importar` puede entrar solo con la llave maestra (migración sin
       sesión); el resto exige sesión con rol aceptado. */
    const soloLlave = sub === 'importar' && req.method === 'POST' && llaveOK;
    if (!soloLlave) {
      if (!user || !rol) return sendJSON(res, 401, { ok: false, error: 'sin-sesion' });
    }
    if (req.method === 'GET') return get(sub, res, user || {}, rol || '');
    if (req.method === 'POST') return post(sub, res, user || {}, rol || '', req, llaveOK);
    return sendJSON(res, 405, { ok: false });
  }

  return { manejar, RDIR };
};
