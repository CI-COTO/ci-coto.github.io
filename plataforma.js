/* Plataforma Somos COTO (v2.0) — menú común de Inicio, Carteleras, Reuniones, Plantillas, Valores, Mails y la guía.
   Cada página lo carga desde la raíz (https://ci-coto.github.io/plataforma.js) y llama a Plataforma.montar({...}).
   Arma el menú lateral (en celular: barra arriba + menú abajo), la barra de arriba con la campanita y el usuario,
   los contadores, la bienvenida («¡Te damos la bienvenida!» / «Ya tengo cuenta») y la barra de secciones de cada app.
   Las secciones propias de cada app se "espejan": la app deja sus botones (escondidos) y acá se copian
   su texto, su número y cuál está activo; al tocar una sección se hace click en el botón original.
   Lee los datos de las apps (API REST de Firestore con las claves públicas de cada app web).
   Lo único que escribe es el perfil de cada persona (perfiles/{clave} en plantillasform: foto, color y avisos leídos).
   Si la regla de perfiles todavía no está publicada, todo sigue andando con lo guardado en el navegador. */
(function () {
  'use strict';
  if (window.Plataforma) return;
  /* v2.01: lo guardado en el navegador se llamaba «gastlyos.*» y ahora es «somoscoto.*». Acá se copian las llaves que comparten las apps
     (lo propio de Plantillas lo pasa Plantillas). Lo viejo no se borra: si una página vieja que quedó abierta lo cambia después, se vuelve a traer.
     Va antes que todo lo demás: nadie puede leer el nombre ni la foto antes de esto. */
  (function () {
    var VIEJO = 'gastlyos.', NUEVO = 'somoscoto.', MARCA = NUEVO + 'traido', MAPAS = { avisosLeidos: 1, envVistos: 1 };
    var LLAVES = ['miNombre', 'miAvatar', 'miColor', 'perfilCambio', 'avisosLeidos', 'bienvenidaVista', 'fotoVista', 'pfMini', 'menuMini', 'envSes', 'envVistos'];
    function huella(t) { var n = 5381; for (var i = 0; i < t.length; i++) n = ((n << 5) + n + t.charCodeAt(i)) | 0; return n; }
    var L, traido;
    try { L = window.localStorage; traido = JSON.parse(L.getItem(MARCA) || '{}') || {}; } catch (e) { if (!L) return; traido = {}; }
    LLAVES.forEach(function (k) {
      try {
        var v = L.getItem(VIEJO + k), n = L.getItem(NUEVO + k); if (v === null) return;
        var m = huella(v); if (traido[k] === m) return;
        if (n !== null && MAPAS[k]) v = JSON.stringify(Object.assign({}, JSON.parse(v), JSON.parse(n)));   // leídos y vistos: se suman los dos
        else if (n !== null && traido[k] === undefined) v = n;                                              // nunca se trajo y ya hay uno nuevo: vale el nuevo
        try { L.setItem(NUEVO + k, v); }
        catch (e) { var copia = L.getItem(VIEJO + k); L.removeItem(VIEJO + k); try { L.setItem(NUEVO + k, v); } catch (e2) { L.setItem(VIEJO + k, copia); return; } }   // sin lugar para los dos: se muda
        traido[k] = m;
      } catch (e) {}
    });
    try { if (Object.keys(traido).length) L.setItem(MARCA, JSON.stringify(traido)); } catch (e) {}
  })();
  var SRC = document.currentScript && document.currentScript.src;
  var BASE = SRC ? new URL('./', SRC).pathname : '/';
  var VERSION = 'v2.05';
  var URL_APP = { ini: BASE, car: BASE + 'carteleras/', pla: BASE + 'plantillas/', reu: BASE + 'reuniones/', seg: BASE + 'reuniones/#seguimiento', mai: BASE + 'mails/', val: BASE + 'valores/', ayu: BASE + 'guia/' };
  var APPS = [['car', 'Carteleras'], ['reu', 'Reuniones'], ['seg', 'Seguimiento'], ['pla', 'Plantillas']];   // seg (v2.05) es una pantalla de Reuniones con botón propio
  var SOLO_JONY = [['val', 'Valores']];   // solo se ven con el usuario Jony (es un nombre sin contraseña: esconde, no protege)
  var BETA = [['mai', 'Mails (HTML)']];   // en prueba, para todos desde la v2.0 (sus borradores viven en cada navegador)
  var FS = {
    car: { p: 'calendario-cartelera', k: 'AIzaSyDjwOMahzo3jvxkSLShUV4YR4lXpnh26Jg' },
    pla: { p: 'plantillasform', k: 'AIzaSyCGicwHMaEWCeNmM1GU8G6qH-o5D4R_c5U' }
  };
  var DIAS_AVISO = 7;
  var NOM_K = 'somoscoto.miNombre', AV_K = 'somoscoto.miAvatar', COL_K = 'somoscoto.miColor', LEIDOS_K = 'somoscoto.avisosLeidos', MINI_K = 'somoscoto.pfMini', BIEN_K = 'somoscoto.bienvenidaVista';
  var AVATARES = [['coqui', 'Coqui'], ['rulos', 'Rulos'], ['flequillo', 'Flequillo'], ['bigote-gris', 'Don Bigote'], ['gorra', 'Gorra'], ['anteojos', 'Anteojos'], ['rodete', 'Rodete'], ['traje', 'Traje'], ['auriculares', 'Auriculares']];
  var COLORES = [['#e64535', 'Rojo'], ['#64c6e8', 'Celeste'], ['#7c3c8f', 'Violeta'], ['#65b449', 'Verde'], ['#ee711e', 'Naranja'], ['#fdc62f', 'Amarillo']];
  function avSrc(id) { return BASE + 'reuniones/avatares/' + id + '.jpg'; }

  function leer(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function miNombre() { var v = leer(NOM_K, ''); return typeof v === 'string' ? v.trim() : ''; }
  function miAvatar() { var v = leer(AV_K, ''); return AVATARES.some(function (a) { return a[0] === v; }) ? v : ''; }
  function miColor() { var v = leer(COL_K, ''); return COLORES.some(function (c) { return c[0] === v; }) ? v : ''; }
  function esJony() { return miNombre().toLowerCase() === 'jony'; }
  function h(tag, props, kids) {
    var el = document.createElement(tag);
    for (var k in props || {}) {
      if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), props[k]);
      else if (k in el && k !== 'style') el[k] = props[k]; else el.setAttribute(k, props[k]);
    }
    [].concat(kids || []).forEach(function (c) { if (c != null) el.append(c); });
    return el;
  }
  var SVGNS = 'http://www.w3.org/2000/svg';
  function arco(cx, cy, r, a0, a1, w) {
    function p(a) { return (cx + r * Math.cos(a * Math.PI / 180)).toFixed(2) + ' ' + (cy + r * Math.sin(a * Math.PI / 180)).toFixed(2); }
    return '<path d="M' + p(a0) + ' A' + r + ' ' + r + ' 0 0 1 ' + p(a1) + '" stroke-width="' + w + '"/>';
  }
  var ICOS = {
    ham: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21a2 2 0 0 0 4 0"/>',
    ini: '<path d="M3.5 11 12 4l8.5 7M6 9.5V20h4.5v-5.5h3V20H18V9.5"/>',
    car: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    seg: '<circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>',
    reu: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18.5 14.8c1.6.9 2.6 2.6 3 5.2"/>',
    pla: '<rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    mai: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    val: arco(12, 12, 7.6, 200, 330, 2.3) + arco(12, 12, 11.2, 215, 300, 1.85) + arco(12, 12, 7.6, 20, 150, 2.3) + arco(12, 12, 11.2, 35, 120, 1.85),
    ayu: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.6V14"/><circle cx="12" cy="17.2" r="1.1" fill="currentColor" stroke="none"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    foto: '<path d="M3 8h3.5l1.8-2.5h7.4L17.5 8H21v11H3z"/><circle cx="12" cy="13.5" r="3.4"/>',
    lapiz: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    color: '<circle cx="12" cy="12" r="8.5"/><circle cx="8.5" cy="10" r="1.3" fill="currentColor" stroke="none"/><circle cx="12" cy="7.5" r="1.3" fill="currentColor" stroke="none"/><circle cx="15.5" cy="10" r="1.3" fill="currentColor" stroke="none"/><path d="M12 20.5c-1.5 0-2-1-2-2s1-1.8 2.2-1.8"/>',
    cambio: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    der: '<path d="M9 5l7 7-7 7"/>'
  };
  function ico(n) { var s = document.createElementNS(SVGNS, 'svg'); s.setAttribute('class', 'pf-ico'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = ICOS[n]; return s; }

  /* ===== fechas */
  function pad(n) { return String(n).padStart(2, '0'); }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hoy() { return iso(new Date()); }
  function masDias(s, n) { var p = s.split('-').map(Number); return iso(new Date(p[0], p[1] - 1, p[2] + n)); }
  function esFecha(s) { return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s); }
  var DSEM = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  function diaCorto(s) {
    if (s === hoy()) return 'hoy';
    if (s === masDias(hoy(), -1)) return 'ayer';
    if (s === masDias(hoy(), 1)) return 'mañana';
    var p = s.split('-').map(Number), dt = new Date(p[0], p[1] - 1, p[2]);
    return DSEM[dt.getDay()] + ' ' + p[2] + '/' + p[1];
  }
  function cuando(t) {
    if (esFecha(t)) return diaCorto(t);
    var dt = new Date(typeof t === 'number' ? t : Date.parse(t)); if (isNaN(dt)) return '';
    var min = Math.round((Date.now() - dt) / 60000);
    if (min < 1) return 'recién'; if (min < 60) return 'hace ' + min + ' min';
    var hh = pad(dt.getHours()) + ':' + pad(dt.getMinutes()), d = iso(dt);
    return (d === hoy() ? 'hoy' : d === masDias(hoy(), -1) ? 'ayer' : diaCorto(d)) + ' ' + hh;
  }
  function orden(t) { return esFecha(t) ? Date.parse(t + 'T08:00:00') : (typeof t === 'number' ? t : Date.parse(t) || 0); }

  /* ===== Firestore por REST (solo lectura) */
  function valor(v) {
    if (!v) return null;
    if ('stringValue' in v) return v.stringValue;
    if ('booleanValue' in v) return v.booleanValue;
    if ('integerValue' in v) return +v.integerValue;
    if ('doubleValue' in v) return v.doubleValue;
    if ('timestampValue' in v) return v.timestampValue;
    if ('arrayValue' in v) return (v.arrayValue.values || []).map(valor);
    if ('mapValue' in v) return campos(v.mapValue.fields || {});
    return null;
  }
  function campos(f) { var o = {}; for (var k in f) o[k] = valor(f[k]); return o; }
  function listar(fs, col, token) {
    var base = 'https://firestore.googleapis.com/v1/projects/' + fs.p + '/databases/(default)/documents/' + col + '?pageSize=300' + (token ? '' : '&key=' + fs.k);
    var out = [];
    function pagina(pt) {
      return fetch(base + (pt ? '&pageToken=' + encodeURIComponent(pt) : ''), token ? { headers: { Authorization: 'Bearer ' + token } } : undefined).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      }).then(function (j) {
        (j.documents || []).forEach(function (d) { out.push(Object.assign({ id: d.name.split('/').pop() }, campos(d.fields || {}))); });
        return j.nextPageToken ? pagina(j.nextPageToken) : out;
      });
    }
    return pagina('');
  }

  /* Carteleras: lo mismo que avisa Teams (falta SUBIR o hay que DAR DE BAJA, hasta 7 días adelante) */
  function datosCar() {
    return listar(FS.car, 'comunicaciones').then(function (docs) {
      var H = hoy(), lim = masDias(H, DIAS_AVISO), items = [], avisos = [];
      /* Logisu sube y baja sus carteleras con su propio equipo: las que son solo de Logisu no se cuentan */
      docs = docs.filter(function (c) { return !(Array.isArray(c.carteleras) && c.carteleras.length && c.carteleras.every(function (k) { return k === 'logisu'; })); });
      docs.forEach(function (c) {
        var nom = c.titulo || c.archivo || 'Sin título';
        if (!c.completa && esFecha(c.fecha) && c.fecha <= lim)
          items.push({ id: c.id, tipo: 'subir', nom: nom, f: c.fecha, pill: c.fecha < H ? ['PENDIENTE', 'p-r'] : c.fecha === H ? ['SUBIR HOY', 'p-a'] : ['subir ' + diaCorto(c.fecha), 'p-s'] });
        if (c.publicada && !c.bajada && esFecha(c.fechaHasta) && c.fechaHasta <= lim)
          items.push({ id: c.id, tipo: 'baja', nom: nom, f: c.fechaHasta, pill: c.fechaHasta < H ? ['DAR DE BAJA', 'p-g'] : c.fechaHasta === H ? ['BAJA HOY', 'p-a'] : ['baja ' + diaCorto(c.fechaHasta), 'p-s'] });
      });
      items.sort(function (a, b) { return a.f.localeCompare(b.f); });
      items.forEach(function (it) {
        if (it.tipo === 'subir' && it.f < H) avisos.push({ k: 'car-atr-' + it.id + '-' + it.f, app: 'car', txt: '«' + it.nom + '» quedó atrasada: falta subirla', t: masDias(it.f, 1) });
        else if (it.tipo === 'subir' && it.f === H) avisos.push({ k: 'car-hoy-' + it.id + '-' + it.f, app: 'car', txt: 'Hoy hay que subir «' + it.nom + '»', t: H });
        else if (it.tipo === 'baja' && it.f < H) avisos.push({ k: 'car-baja-' + it.id + '-' + it.f, app: 'car', txt: 'Hay que dar de baja «' + it.nom + '»', t: masDias(it.f, 1) });
      });
      var enPantalla = docs.filter(function (c) { return c.publicada && !c.bajada && (!c.fechaHasta || c.fechaHasta >= H); }).length;
      /* el número del menú suma lo mismo que los tres números de Carteleras: para subir (7 días), pendientes y bajas ya vencidas */
      var n = items.filter(function (it) { return it.tipo === 'subir' || it.f < H; }).length;
      return { items: items, avisos: avisos, n: n, enPantalla: enPantalla };
    });
  }
  /* Plantillas: los envíos solo se leen con la sesión de Jony que se abre en Plantillas (mismo navegador) */
  function tokenJony() {
    var s = leer('somoscoto.envSes', null); if (!s || !s.refresh) return Promise.resolve(null);
    return fetch('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(FS.pla.k), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refresh) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j) return null;
        if (j.refresh_token && j.refresh_token !== s.refresh) guardar('somoscoto.envSes', { refresh: j.refresh_token });
        return j.id_token || null;
      }, function () { return null; });
  }
  function datosPla() {
    return tokenJony().then(function (tok) {
      if (!tok) return { jony: false, items: [], avisos: [], n: 0 };
      return listar(FS.pla, 'envios', tok).then(function (docs) {
        var vistos = leer('somoscoto.envVistos', {});
        var nuevos = docs.filter(function (d) { return !vistos[d.id]; }).sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); });
        return { jony: true, total: docs.length, n: nuevos.length,
          items: nuevos.map(function (d) { return { nom: d.titulo || d.nombre || 'Sin título', de: d.de || '', t: d.fecha }; }),
          avisos: nuevos.map(function (d) { return { k: 'pla-' + d.id, app: 'pla', txt: (d.de || 'Alguien') + ' te mandó «' + (d.titulo || d.nombre || 'una plantilla') + '»', t: d.fecha }; }) };
      });
    });
  }
  /* Reuniones y Seguimiento (v2.05): cada cosa que se sigue es un documento v3-t-* con piezas (ps), tareas (ts) y la historia de cada tarea (h).
     Solo se leen esos: los documentos sin v3 son de la versión anterior de Reuniones */
  function listarV3() {
    var col = 'projects/' + FS.pla.p + '/databases/(default)/documents/reunion/';
    function f(op, v) { return { fieldFilter: { field: { fieldPath: '__name__' }, op: op, value: { referenceValue: col + v } } }; }
    return fetch('https://firestore.googleapis.com/v1/projects/' + FS.pla.p + '/databases/(default)/documents:runQuery?key=' + FS.pla.k, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'reunion' }], where: { compositeFilter: { op: 'AND', filters: [f('GREATER_THAN_OR_EQUAL', 'v3-t-'), f('LESS_THAN', 'v3-t.')] } } } })
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      return j.filter(function (x) { return x.document; }).map(function (x) {
        var t = null; try { t = JSON.parse(campos(x.document.fields || {}).json); } catch (e) {}
        return { id: x.document.name.split('/').pop(), t: t };
      }).filter(function (x) { return x.t && x.t.n; });
    });
  }
  /* El número del menú: cosas con tareas sin terminar que vencen en los próximos 7 días (o ya vencidas) */
  function datosReu() {
    return listarV3().then(function (docs) {
      var H = hoy(), lim = masDias(H, DIAS_AVISO), yo = miNombre().toLowerCase(), desde = Date.now() - DIAS_AVISO * 864e5, tareas = [], avisos = [], curso = [], viene = 0;
      var EST = ['Por empezar', 'En proceso', 'En revisión', 'Trabada', 'Lista'];
      docs.forEach(function (d) {
        var t = d.t, ts = (t.ts || []).map(function (k) { var h = k.h || []; return { p: k.p, eq: k.eq || '', lim: k.lim, e: h.length ? h[h.length - 1][1] : 0 }; });
        /* igual que finT() de Reuniones: está completo si tiene piezas, y todas tienen tareas y están todas en Lista */
        var ps = t.ps || [], dePieza = function (p) { return ts.filter(function (k) { return k.p === p.k; }); };
        ts = ts.filter(function (k) { return ps.some(function (p) { return p.k === k.p; }); });
        var fin = ps.length > 0 && ps.every(function (p) { var l = dePieza(p); return l.length && l.every(function (k) { return k.e === 4; }); });
        var pend = ts.filter(function (k) { return k.e !== 4; }), fs = pend.map(function (k) { return k.lim; }).filter(esFecha).sort(), f = fs[0] || '';
        if (f && f <= lim) tareas.push({ id: d.id, nom: t.n, f: f, pend: pend.length, pill: f < H ? ['ATRASADA', 'p-r'] : f === H ? ['HOY', 'p-r'] : [diaCorto(f), 'p-s'] });
        var ed = t.porEl ? Date.parse(t.porEl) : 0;
        if (t.por && String(t.por).trim().toLowerCase() !== yo && ed > desde) {
          var nueva = t.creado && t.creadoPor === t.por && Math.abs(ed - t.creado) < 5 * 60000;
          avisos.push({ k: 'reu-' + d.id + '-' + t.porEl, app: 'seg', txt: t.por + (nueva ? ' sumó «' : ' editó «') + t.n + '»', t: t.porEl });
        }
        if (fin) return;
        if (t.etapa === 'viene') { viene++; return; }
        var p0 = pend.filter(function (k) { return k.e === 3; })[0] || pend.filter(function (k) { return k.e > 0; }).sort(function (a, b) { return b.e - a.e; })[0] || pend[0] || {}, quien = String(t.por || '').trim();
        curso.push({ id: d.id, nom: t.n, eq: p0.eq || '', quien: quien && quien.toLowerCase() === yo ? 'Vos' : quien, av: t.porAv || '', estado: EST[p0.e || 0], f: f || '9' });
      });
      tareas.sort(function (a, b) { return a.f.localeCompare(b.f); });
      curso.sort(function (a, b) { return a.f.localeCompare(b.f); });
      return { items: tareas, avisos: avisos, n: tareas.length, curso: curso, viene: viene };
    });
  }

  /* ===== perfil en la nube (plantillasform, colección perfiles: {json, u}) */
  function clave(n) { return String(n || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40); }
  var PERFIL_CAMBIO_K = 'somoscoto.perfilCambio';
  /* v2.02: PEND_K = lo que se cambió acá y todavía no subió ({avatar, color, nombre: cuándo}); DE_K = de quién son la foto, el color y los leídos de este navegador */
  var PEND_K = 'somoscoto.perfilPend', DE_K = 'somoscoto.perfilDe';
  /* ut[clave] = versión del perfil leída de la nube ('' = no existe): se escribe solo si sigue siendo esa */
  var nube = { ok: true, timer: 0, trayendo: false, otra: false, falta: false, vueltas: 0, ut: {}, lista: null };
  function perfilURL(ruta) { return 'https://firestore.googleapis.com/v1/projects/' + FS.pla.p + '/databases/(default)/documents/' + ruta; }
  /* null = no existe; lanza error si no se pudo leer (sin regla, sin red) */
  function perfilLeer(n) {
    var c = clave(n); if (!c) return Promise.resolve(null);
    return fetch(perfilURL('perfiles/' + c) + '?key=' + FS.pla.k).then(function (r) {
      if (r.status === 404) { nube.ut[c] = ''; return null; }
      if (!r.ok) throw new Error(r.status);
      return r.json().then(function (d) {
        nube.ut[c] = d.updateTime || '';
        var f = campos(d.fields || {}), p = null;
        try { p = JSON.parse(f.json || 'null'); } catch (e) {}
        if (!p || typeof p !== 'object') return null;
        p.u = f.u || ''; return p;
      });
    });
  }
  function perfilListar() {
    if (nube.lista) return Promise.resolve(nube.lista);
    return fetch(perfilURL('perfiles') + '?pageSize=300&mask.fieldPaths=json&key=' + FS.pla.k).then(function (r) {
      if (!r.ok) throw new Error(r.status); return r.json();
    }).then(function (j) {
      nube.lista = (j.documents || []).map(function (d) { var p = null; try { p = JSON.parse(campos(d.fields || {}).json || 'null'); } catch (e) {} return p && p.nombre ? { nombre: String(p.nombre), avatar: p.avatar || '', color: p.color || '' } : null; }).filter(Boolean);
      return nube.lista;
    });
  }
  function leidosLimpios(L) {
    var viejo = Date.now() - 60 * 864e5, out = {}, ks = Object.keys(L || {}).filter(function (k) { return typeof L[k] === 'number' && L[k] >= viejo; });
    ks.sort(function (a, b) { return L[b] - L[a]; }).slice(0, 400).forEach(function (k) { out[k] = L[k]; });
    return out;
  }
  function perfilLocal() { return { nombre: miNombre(), avatar: miAvatar(), color: miColor(), leidos: leidosLimpios(leer(LEIDOS_K, {})) }; }
  /* Escribe el perfil solo si en la nube sigue la versión que se leyó (ut) o, sin ut, solo si no existe.
     Devuelve 'ok', 'choque' (otra compu escribió antes, o ese nombre ya existe) o 'regla' (no publicada); sin red, falla. */
  function perfilEscribir(p, ut, alSalir) {
    var c = clave(p.nombre), cond = ut ? 'currentDocument.updateTime=' + encodeURIComponent(ut) : 'currentDocument.exists=false';
    return fetch(perfilURL('perfiles/' + c) + '?key=' + FS.pla.k + '&' + cond, { method: 'PATCH', keepalive: !!alSalir, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { json: { stringValue: JSON.stringify(p) }, u: { stringValue: new Date().toISOString() } } }) }).then(function (r) {
      if (r.status === 409) return 'choque';
      if (r.status === 403) { nube.ok = false; return 'regla'; }   // la regla todavía no está publicada: queda en el navegador
      return r.json().then(function (d) {
        if (r.ok) { nube.ut[c] = d.updateTime || ''; return 'ok'; }
        if (r.status === 404 || (d.error && d.error.status === 'FAILED_PRECONDITION')) return 'choque';
        throw new Error(r.status);
      });
    });
  }
  function perfilProgramar(que) {
    if (que) { var q = leer(PEND_K, null) || {}; q[que] = Date.now(); guardar(PEND_K, q); }
    guardar(PERFIL_CAMBIO_K, Date.now()); if (!nube.ok) return;
    clearTimeout(nube.timer); nube.timer = setTimeout(perfilTraer, 1500);
  }
  /* al cerrar la página o cambiar de usuario no hay tiempo de leer: se escribe solo si nadie tocó el perfil. Si no se pudo, se sube la próxima vez */
  function perfilApurar() {
    if (!nube.timer) return;
    clearTimeout(nube.timer); nube.timer = 0;
    var p = perfilLocal(), c = clave(p.nombre);
    if (c && nube.ok && nube.ut[c] && leer(DE_K, '') === c) perfilEscribir(p, nube.ut[c], true).catch(function () {});
  }
  /* lo del navegador era de otra persona: no se mezcla con la que entra */
  function perfilVaciar() { guardar(AV_K, ''); guardar(COL_K, ''); guardar(LEIDOS_K, {}); guardar(PEND_K, {}); guardar(PERFIL_CAMBIO_K, 0); }
  /* une lo del navegador con lo de la nube: foto y color, los de la nube salvo que se hayan cambiado acá y falten subir; avisos leídos, la suma de los dos */
  function perfilAplicar(p) {
    if (!p) return false;
    var cambio = false, pend = leer(PEND_K, null), nuevoAllá = Date.parse(p.u || '') > leer(PERFIL_CAMBIO_K, 0);
    function toma(que, mio) { return !mio || (pend ? !pend[que] : nuevoAllá); }   // sin PEND_K (venía de una versión anterior), gana lo más nuevo
    if (p.avatar && AVATARES.some(function (a) { return a[0] === p.avatar; }) && p.avatar !== miAvatar() && toma('avatar', miAvatar())) { guardar(AV_K, p.avatar); cambio = true; }
    if (p.color && COLORES.some(function (c) { return c[0] === p.color; }) && p.color !== miColor() && toma('color', miColor())) { guardar(COL_K, p.color); cambio = true; }
    var L = leer(LEIDOS_K, {}), R = p.leidos || {}, antes = JSON.stringify(leidosLimpios(L));
    for (var k in R) if (typeof R[k] === 'number' && !(L[k] >= R[k])) L[k] = R[k];
    L = leidosLimpios(L);
    if (JSON.stringify(L) !== antes) { guardar(LEIDOS_K, L); cambio = true; }
    return cambio;
  }
  /* v2.02: siempre lee, combina y recién ahí escribe. Si no se pudo leer, no escribe nada (antes subía un perfil vacío) */
  function perfilTraer() {
    clearTimeout(nube.timer); nube.timer = 0;
    var n = miNombre(), c = clave(n); if (!c) return;
    if (nube.trayendo) { nube.otra = true; return; }
    nube.trayendo = true;
    perfilLeer(n).then(function (p) {
      if (clave(miNombre()) !== c) { nube.otra = true; return; }
      var de = leer(DE_K, ''), otro = !!(p && de && de !== c);   // el nombre se cambió desde otro lado (Plantillas) y es de alguien que ya tenía perfil
      if (otro) perfilVaciar();
      if (perfilAplicar(p) || otro) { sync(); pintarAvisos(); avisarPerfil(); }
      guardar(DE_K, c);
      var loc = perfilLocal(), pend = leer(PEND_K, null) || {};
      if (p && p.nombre && !pend.nombre) loc.nombre = clave(p.nombre) === c ? String(p.nombre) : loc.nombre;
      function subido() {
        var q = leer(PEND_K, null) || {}; for (var k in pend) if (q[k] === pend[k]) delete q[k];
        guardar(PEND_K, q); nube.falta = false; nube.vueltas = 0;
      }
      if (p && p.nombre === loc.nombre && (p.avatar || '') === loc.avatar && (p.color || '') === loc.color && JSON.stringify(leidosLimpios(p.leidos || {})) === JSON.stringify(loc.leidos)) return subido();
      if (!nube.ok) return;
      return perfilEscribir(loc, nube.ut[c]).then(function (x) {
        if (x === 'ok') subido();
        else if (x === 'choque' && ++nube.vueltas < 5) nube.otra = true;
        else if (x === 'choque') { nube.vueltas = 0; nube.falta = true; }
      });
    }).catch(function () { nube.falta = true; }).then(function () {
      nube.trayendo = false;
      if (nube.otra) { nube.otra = false; perfilTraer(); }
    });
  }
  function avisarPerfil() {
    var c = miColor() || '#e64535';
    document.documentElement.style.setProperty('--pf-yo', c);
    document.dispatchEvent(new CustomEvent('pf:perfil', { detail: { nombre: miNombre(), avatar: miAvatar(), color: miColor() } }));
  }

  /* ===== estado */
  var cfg = null, el = {}, datos = null, avisos = [], cargando = false, firmaSubs = '', firmaYo = '', pend = false, montado = false;
  var celu = window.matchMedia ? window.matchMedia('(max-width:820px)') : { matches: false, addEventListener: function () {} };

  function armar() {
    var html = document.documentElement;
    html.classList.add('pf-on');
    /* v2.0: en la compu el menú queda siempre abierto (contraído, las secciones pasaban a una barra arriba) */
    html.classList.remove('pf-mini');

    el.ham = h('button', { type: 'button', className: 'pf-btn pf-ham', onclick: plegar }, ico('ham'));
    var logo = h('span', { className: 'pf-logo', role: 'img', 'aria-label': 'Somos COTO' });
    logo.style.setProperty('--pf-logo', 'url("' + BASE + 'plantillas/logos/somos-coto-rojo.svg")');
    var TIT_M = { ini: 'Comunicación Interna', car: 'Carteleras', reu: 'Reuniones', seg: 'Seguimiento', pla: 'Plantillas', mai: 'Mails (HTML)', val: 'Valores', ayu: '¿Cómo se usa?' };
    el.titM = TIT_M;
    el.brand = h('a', { className: 'pf-brand', href: URL_APP.ini, title: 'Inicio' }, [logo, h('small', { textContent: 'Comunicación Interna' }), h('b', { className: 'pf-tit-m', textContent: TIT_M[cfg.app] || 'Comunicación Interna' })]);
    el.bellN = h('em', { hidden: true });
    el.bell = h('button', { type: 'button', className: 'pf-btn pf-bell', 'aria-expanded': 'false', 'aria-label': 'Avisos', title: 'Avisos', onclick: function (e) { e.stopPropagation(); abrirMenuYo(false); abrirAvisos(el.noti.hidden); } }, [ico('bell'), el.bellN]);
    var menu = h('div', { className: 'pf-menu', role: 'navigation', 'aria-label': 'Apps' });
    el.nv = {};
    function nv(app, lbl) {
      var a = h('a', { className: 'pf-nv' + (cfg.app === app ? ' pf-on' : ''), href: URL_APP[app], title: lbl }, [ico(app), h('span', { className: 'pf-lbl' }, /\(/.test(lbl) ? [lbl.replace(/\s*\(.*$/, '') + ' ', h('small', { textContent: lbl.replace(/^[^(]*/, '') })] : lbl), h('span', { className: 'pf-n' })]);
      if (cfg.app === app) a.setAttribute('aria-current', 'page');
      /* v2.05: una página puede atender ella misma el toque (Reuniones y Seguimiento son la misma página) */
      a.addEventListener('click', function (e) { if (cfg.ir && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button && cfg.ir(app)) { e.preventDefault(); setTimeout(sync, 0); } });
      el.nv[app] = a; return a;
    }
    el.subs = h('div', { className: 'pf-subs', role: 'group', 'aria-label': 'Secciones' });
    menu.append(nv('ini', 'Inicio'));
    APPS.forEach(function (a) { menu.append(nv(a[0], a[1])); if (cfg.app === a[0]) menu.append(el.subs); });
    SOLO_JONY.forEach(function (a) { var b = nv(a[0], a[1]); b.append(h('span', { className: 'pf-etq', textContent: 'Solo vos' })); b.hidden = !esJony(); menu.append(b); if (cfg.app === a[0]) menu.append(el.subs); });
    menu.append(h('div', { className: 'pf-sep' }));
    BETA.forEach(function (a) { var b = nv(a[0], a[1]); b.append(h('span', { className: 'pf-etq pf-etq-beta', textContent: 'Beta' })); menu.append(b); if (cfg.app === a[0]) menu.append(el.subs); });
    el.ayuda = h('a', { className: 'pf-ayu' + (cfg.app === 'ayu' ? ' pf-on' : ''), href: URL_APP.ayu, title: '¿Cómo se usa?' }, [ico('ayu'), h('span', { className: 'pf-lbl', textContent: '¿Cómo se usa?' })]);
    if (cfg.app === 'ayu') el.ayuda.setAttribute('aria-current', 'page');
    el.arcos = h('span', { className: 'pf-arcos', 'aria-hidden': 'true' });
    el.side = h('aside', { className: 'pf-side', 'aria-label': 'Menú de la plataforma' }, [el.arcos, h('div', { className: 'pf-cab' }, [el.brand]), menu, h('div', { className: 'pf-pie' }, [el.ayuda])]);
    el.subbar = h('div', { className: 'pf-subbar', role: 'group', 'aria-label': 'Secciones' });

    /* usuario: botón (foto + nombre) y su menú */
    el.av = h('span', { className: 'pf-av' });
    el.nom = h('b', { className: 'pf-yo-n' });
    el.yo = h('button', { type: 'button', className: 'pf-yo', 'aria-haspopup': 'true', 'aria-expanded': 'false', title: 'Tu perfil', onclick: function (e) { e.stopPropagation(); abrirAvisos(false); abrirMenuYo(el.umenu.hidden); } }, [el.av, el.nom, ico('chev')]);
    el.uAv = h('span', { className: 'pf-av pf-av-g' });
    el.uNom = h('b');
    function op(icono, txt, fn) { return h('button', { type: 'button', className: 'pf-u-op', role: 'menuitem', onclick: function () { abrirMenuYo(false); fn(); } }, [h('span', { className: 'pf-u-i' }, ico(icono)), h('span', { textContent: txt })]); }
    el.umenu = h('div', { className: 'pf-umenu', hidden: true, role: 'menu', 'aria-label': 'Tu perfil' }, [
      h('div', { className: 'pf-u-cab' }, [el.uAv, h('div', {}, [el.uNom, h('small', { textContent: 'Tu perfil' })])]),
      h('div', { className: 'pf-u-ops' }, [op('foto', 'Cambiar foto', function () { abrirFotos(false); }), op('color', 'Cambiar color', abrirColores), op('lapiz', 'Cambiar nombre', cambiarNombre), op('cambio', 'Cambiar de usuario', function () { abrirIngreso(true); })])
    ]);
    el.top = h('div', { className: 'pf-top' });
    colocar();

    el.leerTodo = h('button', { type: 'button', textContent: 'Marcar todo como leído', onclick: function () { marcar(avisos.map(function (a) { return a.k; })); } });
    el.nLista = h('div');
    el.noti = h('div', { className: 'pf-noti', hidden: true, role: 'dialog', 'aria-label': 'Avisos' }, [h('h2', {}, ['Avisos', el.leerTodo]), el.nLista]);

    /* cambiar nombre */
    el.nIn = h('input', { className: 'pf-in', type: 'text', maxLength: 40, autocomplete: 'name', autocapitalize: 'words', enterKeyHint: 'go', id: 'pf-nom-in', oninput: limpiarNombre, onkeydown: function (e) { if (e.key === 'Enter') guardarNombre(); } });
    el.nNo = h('button', { type: 'button', className: 'pf-no', textContent: 'Cancelar', onclick: function () { el.nombre.hidden = true; } });
    el.nErr = h('p', { className: 'pf-err', hidden: true, role: 'alert' });
    el.nSug = h('div', { className: 'pf-sug', hidden: true });
    el.nOk = h('button', { type: 'button', className: 'pf-ok', textContent: 'Listo', onclick: guardarNombre });
    el.nombre = h('div', { className: 'pf-capa pf-velo', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pf-nom-t' },
      h('div', { className: 'pf-caja' }, [h('h2', { id: 'pf-nom-t', textContent: 'Cambiar nombre' }), h('p', { textContent: 'Es el mismo nombre en toda la plataforma. Tu foto, tu color y tus avisos leídos pasan al nombre nuevo.' }),
        h('label', { htmlFor: 'pf-nom-in', textContent: 'Tu nombre' }), el.nIn, el.nErr, el.nSug, h('div', { className: 'pf-bots' }, [el.nNo, el.nOk])]));
    /* fotos */
    el.fTit = h('h2', { id: 'pf-f-t' });
    el.fGrilla = h('div', { className: 'pf-f-grilla' });
    el.fNo = h('button', { type: 'button', className: 'pf-no', onclick: cerrarFotos });
    el.fotos = h('div', { className: 'pf-capa pf-velo', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pf-f-t' },
      h('div', { className: 'pf-caja pf-caja-a' }, [el.fTit, h('p', { textContent: 'Se ve en el menú y en las tareas de Reuniones.' }), el.fGrilla, h('div', { className: 'pf-bots pf-bots-d' }, [el.fNo])]));
    /* colores */
    el.cGrilla = h('div', { className: 'pf-colores' });
    el.colores = h('div', { className: 'pf-capa pf-velo', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pf-c-t' },
      h('div', { className: 'pf-caja' }, [h('h2', { id: 'pf-c-t', textContent: 'Elegí tu color' }), h('p', { textContent: 'Se usa en tu inicial, en el borde de tu foto y en tus tareas de Reuniones.' }), el.cGrilla,
        h('div', { className: 'pf-bots pf-bots-d' }, [h('button', { type: 'button', className: 'pf-no', textContent: 'Cerrar', onclick: function () { el.colores.hidden = true; } })])]));
    armarBienvenida();
    el.toast = h('div', { className: 'pf-toast', hidden: true, role: 'status' });

    document.body.prepend(el.side, el.top, el.subbar);
    document.body.append(el.noti, el.umenu, el.nombre, el.fotos, el.colores, el.bien, el.toast);
    document.addEventListener('click', function (e) {
      if (!el.noti.hidden && !el.noti.contains(e.target)) abrirAvisos(false);
      if (!el.umenu.hidden && !el.umenu.contains(e.target)) abrirMenuYo(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!el.fotos.hidden) cerrarFotos(); else if (!el.colores.hidden) el.colores.hidden = true; else if (!el.nombre.hidden) el.nombre.hidden = true;
      else if (!el.bien.hidden && el.bNo && !el.bNo.hidden) el.bien.hidden = true;
      else if (!el.umenu.hidden) { abrirMenuYo(false); el.yo.focus(); } else if (!el.noti.hidden) { abrirAvisos(false); el.bell.focus(); }
    });
    window.addEventListener('storage', function (e) {
      if (e.key === NOM_K || e.key === AV_K || e.key === COL_K) { sync(); avisarPerfil(); }
      if (e.key === LEIDOS_K) pintarAvisos();
    });
    if (celu.addEventListener) celu.addEventListener('change', function () { colocar(); medir(); });
    pintarHam();
  }
  /* la campanita y el usuario van arriba a la derecha; en celular, en la barra roja */
  function colocar() {
    if (celu.matches) el.side.querySelector('.pf-cab').append(el.bell, el.yo);
    else el.top.append(el.bell, el.yo);
  }
  function pintarHam() {
    var mini = document.documentElement.classList.contains('pf-mini');
    el.ham.setAttribute('aria-label', mini ? 'Abrir el menú' : 'Contraer el menú');
    el.ham.setAttribute('aria-expanded', String(!mini)); el.ham.title = mini ? 'Abrir el menú' : 'Contraer el menú';
  }
  function plegar() {
    var mini = !document.documentElement.classList.contains('pf-mini');
    document.documentElement.classList.toggle('pf-mini', mini); guardar(MINI_K, mini); pintarHam(); medir();
    window.dispatchEvent(new Event('resize'));
  }

  /* ===== secciones de la app (espejo de sus propios botones) */
  function leerSubs() {
    var s = cfg.subs; if (!s) return [];
    return Array.prototype.slice.call(document.querySelectorAll(s.sel)).filter(function (b) { return !s.filtro || s.filtro(b); }).map(function (b) {
      return { id: s.id(b), label: s.label(b), n: s.n ? s.n(b) : '', on: !!s.activo(b) };
    });
  }
  function irSub(id) {
    var s = cfg.subs, b = Array.prototype.slice.call(document.querySelectorAll(s.sel)).filter(function (x) { return s.id(x) === id; })[0];
    if (b) b.click();
    setTimeout(sync, 0);
  }
  function pintarSubs(lista) {
    [el.subs, el.subbar].forEach(function (cont) {
      cont.replaceChildren.apply(cont, lista.map(function (x) {
        var b = h('button', { type: 'button', className: 'pf-sub' + (x.on ? ' pf-on' : ''), onclick: function () { irSub(x.id); } }, [h('span', { textContent: x.label }), x.n !== '' && x.n != null ? h('span', { className: 'pf-n', textContent: String(x.n) }) : null]);
        if (x.on) b.setAttribute('aria-current', 'page');
        return b;
      }));
    });
  }
  function fotoEn(cont, n, a) {
    cont.replaceChildren(a ? h('img', { src: avSrc(a), alt: '' }) : h('span', { textContent: n.charAt(0).toUpperCase() || '?' }));
    cont.classList.toggle('pf-ini', !a);
  }
  function pintarYo() {
    var n = miNombre(), a = miAvatar();
    el.nom.textContent = n || 'Entrar';
    el.uNom.textContent = n || 'Sin nombre';
    fotoEn(el.av, n, a); fotoEn(el.uAv, n, a);
  }
  var actAntes = '';
  function sync() {
    pend = false;
    if (!montado) return;
    var off = !!(cfg.ocultarSi && cfg.ocultarSi());
    document.documentElement.classList.toggle('pf-off', off);
    /* v2.05: qué botón del menú está activo, si la página tiene más de uno (Reuniones / Seguimiento) */
    var act = cfg.activo ? cfg.activo() : cfg.app;
    if (act !== actAntes) {
      if (actAntes || act !== cfg.app) ['reu', 'seg', cfg.app].forEach(function (k) { var a = el.nv[k]; if (!a) return; a.classList.toggle('pf-on', k === act); if (k === act) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      el.brand.querySelector('.pf-tit-m').textContent = el.titM[act] || 'Comunicación Interna'; actAntes = act;
    }
    var subs = act === cfg.app ? leerSubs() : [], fs = JSON.stringify(subs);
    if (fs !== firmaSubs) { firmaSubs = fs; pintarSubs(subs); }
    var jony = esJony();
    SOLO_JONY.forEach(function (a) { if (el.nv[a[0]].hidden === jony) el.nv[a[0]].hidden = !jony; });
    var fy = miNombre() + '|' + miAvatar() + '|' + miColor();
    if (fy !== firmaYo) { firmaYo = fy; pintarYo(); document.documentElement.style.setProperty('--pf-yo', miColor() || '#e64535'); }
    medir();
  }
  /* --pf-arriba: lo que ocupan arriba la barra roja (celular), la barra del usuario y la de secciones, para las apps con contenido fijo (Plantillas) */
  var arribaAntes = -1;
  function medir() {
    var off = document.documentElement.classList.contains('pf-off');
    /* v2.0: se mide hasta el borde de abajo de la última barra (con su margen), así no tapa el contenido aunque las barras tengan aire */
    var abajo = function (e) { if (!e || !e.offsetHeight) return 0; var r = e.getBoundingClientRect(); return r.bottom + window.scrollY + (parseFloat(getComputedStyle(e).marginBottom) || 0); };
    var a = off ? 0 : Math.round(Math.max(getComputedStyle(el.side).position === 'fixed' ? 0 : abajo(el.side), abajo(el.top), abajo(el.subbar)));
    if (a !== arribaAntes) { arribaAntes = a; document.documentElement.style.setProperty('--pf-arriba', a + 'px'); }
  }
  function programar() { if (pend) return; pend = true; requestAnimationFrame(sync); }

  /* ===== menú del usuario */
  function abrirMenuYo(si) {
    el.umenu.hidden = !si; el.yo.setAttribute('aria-expanded', String(si));
    if (si) {
      var r = el.yo.getBoundingClientRect();
      el.umenu.style.top = Math.round(r.bottom + 10) + 'px';
      el.umenu.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + 'px';
      el.umenu.querySelector('.pf-u-op').focus({ preventScroll: true });
    }
  }

  /* ===== nombre, foto y color */
  function cambiarNombre() {
    if (cfg.cambiarNombre) { cfg.cambiarNombre(); return; }
    if (!miNombre()) { abrirBienvenida(true); return; }
    limpiarNombre(); el.nIn.value = miNombre(); el.nNo.hidden = false; el.nombre.hidden = false;
    setTimeout(function () { el.nIn.focus(); }, 0);
  }
  function ponerNombre(n) {
    var antes = miNombre(); guardar(NOM_K, n); sync(); avisarPerfil();
    document.dispatchEvent(new CustomEvent('pf:nombre', { detail: n }));
    if (antes.toLowerCase() !== n.toLowerCase()) cargar();
  }
  /* v2.02: un nombre nuevo se reserva creando su perfil solo si no existe; nunca se pisa el de otra persona */
  function perfilReservar(p) { return nube.ok ? perfilEscribir(p, '') : Promise.resolve('regla'); }
  function yaExiste(err, cont, n) {
    err.textContent = 'Ya hay una cuenta con el nombre «' + n + '». Si no es tuya, elegí otro (por ejemplo, sumá tu apellido).'; err.hidden = false;
    function pintar(p) {
      var f = h('span', { className: 'pf-av' }); fotoEn(f, n, p && AVATARES.some(function (a) { return a[0] === p.avatar; }) ? p.avatar : '');
      f.style.setProperty('--c', p && COLORES.some(function (c) { return c[0] === p.color; }) ? p.color : '#e64535');
      var b = h('button', { type: 'button', className: 'pf-sug-op', onclick: function () {
        b.disabled = true;
        perfilLeer(n).then(function (q) { entrarComo(n, q); }, function () { b.disabled = false; err.textContent = SIN_RED; });
      } }, [f, h('span', {}, ['Es mía: entrar como ', h('b', { textContent: p && p.nombre ? String(p.nombre).slice(0, 40) : n })])]);
      cont.replaceChildren(b); cont.hidden = false; cont.scrollIntoView({ block: 'center' });
    }
    pintar(null); perfilLeer(n).then(function (p) { if (!cont.hidden) pintar(p); }, function () {});
  }
  var SIN_RED = 'No pudimos comprobar ese nombre. Fijate la conexión y probá de nuevo.';
  function guardarNombre() {
    if (el.nOk.disabled) return;
    var n = el.nIn.value.trim().slice(0, 40), c = clave(n); if (!n) { el.nIn.focus(); return; }
    limpiarNombre();
    if (!c || c === clave(miNombre())) { el.nombre.hidden = true; ponerNombre(n); perfilProgramar('nombre'); return; }
    var p = perfilLocal(); p.nombre = n; el.nOk.disabled = true;
    perfilReservar(p).then(function (x) {
      if (el.nombre.hidden) return;   // canceló mientras se comprobaba
      if (x === 'choque') { yaExiste(el.nErr, el.nSug, n); return; }
      clearTimeout(nube.timer); nube.timer = 0;
      guardar(DE_K, c); if (x === 'ok') guardar(PEND_K, {});
      el.nombre.hidden = true; ponerNombre(n); avisar('Listo, ahora sos ' + n + '.');
    }).catch(function () { el.nErr.textContent = SIN_RED; el.nErr.hidden = false; }).then(function () { el.nOk.disabled = false; });
  }
  function limpiarNombre() { el.nErr.hidden = true; el.nSug.hidden = true; }
  function abrirFotos(primera) {
    var yo = miAvatar();
    el.fTit.textContent = primera ? '¡Hola, ' + miNombre() + '! Elegí tu foto' : 'Elegí tu foto de perfil';
    el.fNo.textContent = primera ? 'Ahora no' : 'Cancelar';
    el.fGrilla.replaceChildren.apply(el.fGrilla, AVATARES.map(function (a) {
      return h('button', { type: 'button', className: 'pf-f-op' + (a[0] === yo ? ' pf-on' : ''), 'aria-label': a[1], title: a[1], 'aria-pressed': String(a[0] === yo), onclick: function () {
        guardar(AV_K, a[0]); cerrarFotos(); sync(); avisarPerfil(); perfilProgramar('avatar'); avisar('Listo, ya tenés tu foto');
      } }, h('img', { src: avSrc(a[0]), alt: '', width: 256, height: 256 }));
    }));
    el.fotos.hidden = false;
    (el.fGrilla.querySelector('.pf-on') || el.fGrilla.querySelector('button')).focus({ preventScroll: true });
  }
  function cerrarFotos() { guardar('somoscoto.fotoVista', true); try { localStorage.setItem('reunion.fotoVista', '1'); } catch (e) {} el.fotos.hidden = true; }
  function botonesColor(cont, elegido, alElegir) {
    cont.replaceChildren.apply(cont, COLORES.map(function (c) {
      var b = h('button', { type: 'button', className: 'pf-col' + (c[0] === elegido ? ' pf-on' : ''), 'aria-label': c[1], title: c[1], 'aria-pressed': String(c[0] === elegido), onclick: function () { alElegir(c[0]); } });
      b.style.setProperty('--c', c[0]); return b;
    }));
  }
  function abrirColores() {
    function pintar() { botonesColor(el.cGrilla, miColor(), function (c) { guardar(COL_K, c); sync(); avisarPerfil(); perfilProgramar('color'); pintar(); el.cGrilla.querySelector('.pf-on').focus(); }); }
    pintar(); el.colores.hidden = false;
    (el.cGrilla.querySelector('.pf-on') || el.cGrilla.querySelector('button')).focus({ preventScroll: true });
  }
  function avisar(t) { el.toast.textContent = t; el.toast.hidden = false; clearTimeout(avisar.t); avisar.t = setTimeout(function () { el.toast.hidden = true; }, 3500); }

  /* ===== bienvenida (primera vez) e ingreso (ya tengo cuenta) */
  var bien = { av: '', col: '' };
  function armarBienvenida() {
    var logo = h('span', { className: 'pf-logo pf-logo-g', role: 'img', 'aria-label': 'Somos COTO' });
    logo.style.setProperty('--pf-logo', 'url("' + BASE + 'plantillas/logos/somos-coto-rojo.svg")');
    el.bLogo = logo;
    /* primera vez */
    el.bFoto = h('span', { className: 'pf-av pf-av-xl' });
    el.bFotos = h('div', { className: 'pf-b-fotos', role: 'group', 'aria-label': 'Fotos' });
    el.bIn = h('input', { className: 'pf-in', type: 'text', maxLength: 40, autocomplete: 'name', autocapitalize: 'words', placeholder: '¿Cómo te llamamos?', id: 'pf-b-in', oninput: function () { el.bErr.hidden = true; el.bSug.hidden = true; pintarFotoBien(); }, onkeydown: function (e) { if (e.key === 'Enter') empezar(); } });
    el.bCols = h('div', { className: 'pf-colores pf-colores-c', role: 'group', 'aria-label': 'Colores' });
    el.bErr = h('p', { className: 'pf-err', hidden: true, role: 'alert' });
    el.bSug = h('div', { className: 'pf-sug', hidden: true });
    el.bOk = h('button', { type: 'button', className: 'pf-ok pf-ok-g', onclick: empezar }, [h('span', { textContent: 'Empezar' }), ico('der')]);
    el.bPrimera = h('div', { className: 'pf-b-paso' }, [
      h('h2', { textContent: '¡Te damos la bienvenida!' }),
      h('div', { className: 'pf-b-foto' }, [el.bFoto, h('div', {}, [h('b', { textContent: 'Seleccionar foto' }), h('span', { textContent: 'Elegí una de las fotos de abajo.' })])]),
      el.bFotos,
      h('label', { htmlFor: 'pf-b-in', textContent: 'Tu nombre' }), el.bIn,
      h('div', { className: 'pf-b-col' }, [h('b', { textContent: 'Elegí tu color' }), h('span', { textContent: 'Se usa en tu inicial y en el borde de tu foto' })]), el.bCols, el.bErr, el.bSug, el.bOk,
      h('button', { type: 'button', className: 'pf-alt', textContent: 'Ya tengo cuenta', onclick: function () { pasoIngreso(); } }),
      h('p', { className: 'pf-b-nota', textContent: 'Lo podés cambiar cuando quieras desde tu perfil.' })
    ]);
    /* ya tengo cuenta */
    el.iIn = h('input', { className: 'pf-in pf-in-r', type: 'text', maxLength: 40, autocomplete: 'name', autocapitalize: 'words', id: 'pf-i-in', oninput: sugerir, onkeydown: function (e) { if (e.key === 'Enter') entrar(); } });
    el.iSug = h('div', { className: 'pf-sug', hidden: true });
    el.iErr = h('p', { className: 'pf-err', hidden: true });
    el.iOk = h('button', { type: 'button', className: 'pf-ok pf-ok-g', onclick: entrar }, [h('span', { textContent: 'Entrar' }), ico('der')]);
    el.bIngreso = h('div', { className: 'pf-b-paso', hidden: true }, [
      h('h2', { textContent: '¡Qué bueno verte de nuevo!' }), h('p', { className: 'pf-b-sub', textContent: 'Escribí tu nombre para entrar.' }),
      h('label', { htmlFor: 'pf-i-in', textContent: 'Tu nombre' }), el.iIn, el.iSug, el.iErr, el.iOk,
      h('p', { className: 'pf-b-otra' }, ['¿Es tu primera vez? ', h('button', { type: 'button', className: 'pf-link', textContent: 'Crear cuenta', onclick: function () { pasoPrimera(); } })])
    ]);
    el.bNo = h('button', { type: 'button', className: 'pf-b-x', 'aria-label': 'Cerrar', title: 'Cerrar', textContent: '×', onclick: function () { el.bien.hidden = true; } });
    el.bien = h('div', { className: 'pf-capa pf-bien', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Tu cuenta' },
      [h('div', { className: 'pf-b-deco', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5, 6].map(function (i) { return h('i', { className: 'pf-bd' + i }); })),
       h('div', { className: 'pf-b-int' }, [logo, h('div', { className: 'pf-b-caja' }, [el.bNo, el.bPrimera, el.bIngreso])])]);
  }
  function pintarFotoBien() { fotoEn(el.bFoto, el.bIn.value.trim(), bien.av); el.bFoto.style.setProperty('--c', bien.col || '#e64535'); }
  function pasoPrimera() {
    el.bPrimera.hidden = false; el.bIngreso.hidden = true; el.bErr.hidden = true; el.bien.classList.remove('pf-b-ing');
    el.bFotos.replaceChildren.apply(el.bFotos, AVATARES.map(function (a) {
      return h('button', { type: 'button', className: 'pf-b-op' + (a[0] === bien.av ? ' pf-on' : ''), 'aria-label': a[1], title: a[1], 'aria-pressed': String(a[0] === bien.av), onclick: function () { bien.av = a[0]; pasoPrimera(); el.bFotos.querySelector('.pf-on').focus(); } }, h('img', { src: avSrc(a[0]), alt: '' }));
    }));
    botonesColor(el.bCols, bien.col, function (c) { bien.col = c; pasoPrimera(); el.bCols.querySelector('.pf-on').focus(); });
    pintarFotoBien();
  }
  function pasoIngreso() {
    el.bPrimera.hidden = true; el.bIngreso.hidden = false; el.iErr.hidden = true; el.iSug.hidden = true; el.bien.classList.add('pf-b-ing');
    el.iIn.value = el.bIn.value; setTimeout(function () { el.iIn.focus(); }, 0);
    perfilListar().then(sugerir, function () {});
  }
  /* v2.0: el logo de la bienvenida es el Somos COTO animado (el mismo de Valores, en vector, ciclo de 5 s).
     Hasta que carga, o si falla, queda el logo fijo. */
  var logoA = { cv: null, ctx: null, cargando: false, corre: false, t0: 0 };
  function logoAnimar() {
    if (!el.bLogo) return;
    if (!window.SomosCotoAnimado) {
      if (logoA.cargando) return;
      logoA.cargando = true;
      var sc = document.createElement('script');
      sc.src = BASE + 'valores/somos-coto-animado.js';
      sc.onload = function () { logoAnimar(); };
      document.head.appendChild(sc);
      return;
    }
    if (!logoA.cv) {
      logoA.cv = h('canvas', { className: 'pf-logo-cv', 'aria-hidden': 'true' });
      el.bLogo.appendChild(logoA.cv);
      el.bLogo.classList.add('pf-logo-anim');
      logoA.ctx = logoA.cv.getContext && logoA.cv.getContext('2d');
      if (!logoA.ctx) { logoA.cv.remove(); logoA.cv = null; el.bLogo.classList.remove('pf-logo-anim'); return; }
      logoA.t0 = performance.now();
    }
    if (logoA.corre) return;
    logoA.corre = true;
    var quieto = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    (function cuadro(now) {
      if (el.bien.hidden) { logoA.corre = false; return; }
      var cv = logoA.cv, r = window.devicePixelRatio || 1, w = Math.round(cv.clientWidth * r), hh = Math.round(cv.clientHeight * r);
      if (w && hh) {
        if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; }
        logoA.ctx.clearRect(0, 0, w, hh);
        SomosCotoAnimado.dibujar(logoA.ctx, quieto ? 0 : (now - logoA.t0) / 1000, { x: w / 2, y: hh / 2, tamano: Math.min(w, hh) * 0.665, color: '#ffffff' });
      }
      requestAnimationFrame(cuadro);
    })(performance.now());
  }
  function abrirBienvenida(cancelable) {
    bien.av = miAvatar(); bien.col = miColor(); el.bIn.value = miNombre();
    el.bNo.hidden = !cancelable; el.bien.hidden = false; pasoPrimera(); logoAnimar();
    setTimeout(function () { el.bIn.focus(); }, 0);
  }
  function abrirIngreso(cancelable) { el.bNo.hidden = !cancelable; el.bien.hidden = false; el.bIn.value = ''; pasoIngreso(); logoAnimar(); }
  function empezar() {
    if (el.bOk.disabled) return;
    var n = el.bIn.value.trim().slice(0, 40), c = clave(n), av = bien.av || '', col = bien.col || '';
    el.bSug.hidden = true;
    if (!n) { el.bErr.textContent = 'Escribí tu nombre para empezar.'; el.bErr.hidden = false; el.bIn.focus(); return; }
    el.bErr.hidden = true; el.bOk.disabled = true;
    function listo(reservado) {
      perfilApurar(); perfilVaciar(); guardar(AV_K, av); guardar(COL_K, col); guardar(DE_K, c);
      guardar(BIEN_K, true); el.bien.hidden = true; ponerNombre(n); pintarAvisos();
      if (!reservado) perfilTraer();   // sin red: se entra igual y, cuando vuelva, si ese nombre ya tenía perfil manda el de la nube
      if (!av) setTimeout(function () { abrirFotos(true); }, 300);
    }
    (c ? perfilReservar({ nombre: n, avatar: av, color: col, leidos: {} }) : Promise.resolve('regla')).then(function (x) {
      if (x === 'choque') yaExiste(el.bErr, el.bSug, n); else listo(true);
    }, function () { listo(false); }).then(function () { el.bOk.disabled = false; });
  }
  function sugerir() {
    var q = clave(el.iIn.value), l = nube.lista || [];
    var m = q ? l.filter(function (p) { var c = clave(p.nombre); return c.indexOf(q) === 0 && c !== q; }).slice(0, 4) : [];
    el.iSug.replaceChildren.apply(el.iSug, m.map(function (p) {
      var f = h('span', { className: 'pf-av' }); fotoEn(f, p.nombre, AVATARES.some(function (a) { return a[0] === p.avatar; }) ? p.avatar : ''); f.style.setProperty('--c', p.color || '#e64535');
      return h('button', { type: 'button', className: 'pf-sug-op', onclick: function () { el.iIn.value = p.nombre; el.iSug.hidden = true; entrar(); } }, [f, h('span', {}, ['¿Sos ', h('b', { textContent: p.nombre }), '?'])]);
    }));
    el.iSug.hidden = !m.length;
  }
  function entrar() {
    var n = el.iIn.value.trim().slice(0, 40);
    if (!n) { el.iErr.textContent = 'Escribí tu nombre para entrar.'; el.iErr.hidden = false; el.iIn.focus(); return; }
    el.iOk.disabled = true; el.iErr.hidden = true;
    perfilLeer(n).then(function (p) { entrarComo(n, p); }, function (e) { entrarComo(n, null, e.message !== '403'); }).then(function () { el.iOk.disabled = false; });
  }
  /* entra con una cuenta: si lo del navegador era de otra persona, no se mezcla. sinRed = no se pudo leer: se entra igual, pero no se sube nada hasta poder leer */
  function entrarComo(n, p, sinRed) {
    if (p && p.nombre && clave(p.nombre) === clave(n)) n = String(p.nombre).slice(0, 40);
    if ((leer(DE_K, '') || clave(miNombre())) !== clave(n)) { perfilApurar(); perfilVaciar(); }
    perfilAplicar(p); guardar(DE_K, clave(n));
    guardar(BIEN_K, true); el.bien.hidden = true; el.nombre.hidden = true; ponerNombre(n); pintarAvisos();
    avisar(p ? '¡Hola de nuevo, ' + n + '!' : sinRed ? 'Entraste como ' + n + '. Si ya tenías foto y color, aparecen cuando vuelva la conexión.' : 'Entraste como ' + n + '.');
    perfilTraer();
  }

  /* ===== avisos */
  var ETQ = { car: 'Cartelera', pla: 'Plantilla', reu: 'Reunión', seg: 'Seguimiento' }, COL = { car: 'var(--pf-car)', pla: 'var(--pf-pla)', reu: 'var(--pf-reu)', seg: 'var(--pf-reu)' };
  function leidos() { return leer(LEIDOS_K, {}); }
  function pintarAvisos() {
    if (!el.bellN) return;
    var L = leidos(), vivos = avisos.filter(function (a) { return !L['x:' + a.k]; }), nuevos = vivos.filter(function (a) { return !L[a.k]; }).length;
    el.bellN.hidden = !nuevos; el.bellN.textContent = nuevos > 99 ? '99+' : nuevos;
    el.bell.setAttribute('aria-label', nuevos ? 'Avisos: ' + nuevos + (nuevos === 1 ? ' nuevo' : ' nuevos') : 'Avisos');
    el.leerTodo.disabled = !nuevos;
    el.nLista.replaceChildren();
    if (!vivos.length) { el.nLista.append(h('p', { className: 'pf-vacio', textContent: datos ? 'No hay avisos por ahora.' : 'Buscando avisos…' })); return; }
    vivos.slice(0, 40).forEach(function (a) {
      el.nLista.append(h('div', { className: 'pf-ntw' }, [
        h('a', { className: 'pf-nt' + (L[a.k] ? '' : ' pf-nuevo'), href: URL_APP[a.app], onclick: function () { marcar([a.k]); } }, [
          h('span', { className: 'pf-bar', style: 'background:' + COL[a.app] }),
          h('span', { className: 'pf-nic pf-nic-' + a.app + (/baja/i.test(a.txt) ? ' pf-nic-baja' : /atrasad|vencid|trabad/i.test(a.txt) ? ' pf-nic-mal' : ''), 'aria-hidden': 'true' }, [ico(a.app)]),
          h('div', {}, [h('span', { className: 'pf-tag pf-t-' + a.app, textContent: ETQ[a.app] }), h('b', { textContent: a.txt }), h('span', { className: 'pf-cu', textContent: cuando(a.t) })])
        ]),
        /* v2.0: la cruz borra el aviso; queda guardado en el perfil junto con los leídos */
        h('button', { type: 'button', className: 'pf-nx', 'aria-label': 'Borrar el aviso: ' + a.txt, title: 'Borrar aviso', textContent: '×', onclick: function () { borrarAviso(a.k); } })
      ]));
    });
  }
  function borrarAviso(k) {
    var L = leidos(); L[k] = L[k] || Date.now(); L['x:' + k] = Date.now();
    guardar(LEIDOS_K, leidosLimpios(L)); pintarAvisos(); perfilProgramar();
    var sig = el.nLista.querySelector('.pf-nt') || el.leerTodo; if (sig) sig.focus({ preventScroll: true });
  }
  function marcar(ks) {
    var L = leidos(); ks.forEach(function (k) { L[k] = Date.now(); });
    guardar(LEIDOS_K, leidosLimpios(L)); pintarAvisos(); perfilProgramar();
  }
  function abrirAvisos(si) {
    el.noti.hidden = !si; el.bell.setAttribute('aria-expanded', String(si));
    if (si) {
      if (!celu.matches) { var r = el.bell.getBoundingClientRect(); el.noti.style.top = Math.round(r.bottom + 10) + 'px'; el.noti.style.right = Math.max(8, Math.round(window.innerWidth - r.right)) + 'px'; }
      else { el.noti.style.top = ''; el.noti.style.right = ''; }
      (el.noti.querySelector('.pf-nt.pf-nuevo') || el.leerTodo).focus({ preventScroll: true });
    }
  }

  /* ===== datos de las tres apps */
  function cargar() {
    if (cargando) return; cargando = true;
    Promise.allSettled([datosCar(), datosPla(), datosReu()]).then(function (r) {
      var d = { car: null, pla: null, reu: null, cuando: Date.now() }, nuevos = [];
      ['car', 'pla', 'reu'].forEach(function (app, i) {
        if (r[i].status === 'fulfilled') { d[app] = r[i].value; nuevos.push.apply(nuevos, r[i].value.avisos); }
        else d[app] = { error: true };
        var n = d[app] && !d[app].error && (app !== 'pla' || d[app].jony) ? d[app].n : 0;
        el.nv[app].querySelector('.pf-n').textContent = n || '';
      });
      datos = d;
      avisos = nuevos.sort(function (a, b) { return orden(b.t) - orden(a.t); });
      pintarAvisos();
      document.dispatchEvent(new CustomEvent('pf:datos', { detail: d }));
      cargando = false;
    });
  }

  window.Plataforma = {
    /* opciones: app ('ini'|'car'|'pla'|'reu'|'mai'|'val'|'ayu'), activo() (qué botón del menú va marcado, si no es siempre app), ir(app) (atiende el toque sin cambiar de página; devuelve true si lo hizo), subs {sel, id(b), label(b), n(b), activo(b), filtro(b)},
       ocultarSi() (por ej. mientras se ve la pantalla de ingreso), cambiarNombre(), pedirNombre (ya no hace falta: sin nombre, siempre se abre la bienvenida) */
    montar: function (opciones) {
      if (montado) return;
      cfg = opciones || {}; cfg.app = cfg.app || 'ini';
      armar(); montado = true; sync(); pintarAvisos(); avisarPerfil();
      requestAnimationFrame(function () { document.documentElement.classList.remove('pf-carga'); });
      /* v2.0: los círculos sueltos del fondo, como en los bocetos (Inicio ya tiene los suyos) */
      if (!document.querySelector('body > .fondo')) document.body.insertBefore(h('div', { className: 'pf-fondo', 'aria-hidden': 'true' }, [1, 2, 3, 4, 5, 6].map(function (i) { return h('i', { className: 'pf-f' + i }); })), document.body.firstChild);
      new MutationObserver(programar).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      /* v2.0: sin nombre, cualquier página de la plataforma abre la bienvenida (también si se entra directo a /carteleras/) */
      if (!miNombre()) abrirBienvenida(false);
      cargar(); perfilTraer();
      window.addEventListener('resize', programar);
      setInterval(function () { if (!document.hidden) { cargar(); if (nube.falta) perfilTraer(); } }, 60000);
      window.addEventListener('online', perfilTraer);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { cargar(); sync(); perfilTraer(); } else perfilApurar(); });
      window.addEventListener('pagehide', perfilApurar);
    },
    actualizar: function () { sync(); cargar(); },
    datos: function () { return datos; },
    abrirFotos: abrirFotos,
    perfil: function () { return { nombre: miNombre(), avatar: miAvatar(), color: miColor() || '#e64535' }; },
    version: VERSION,
    util: { cuando: cuando, diaCorto: diaCorto, h: h, url: URL_APP, avatar: avSrc, ico: ico }
  };
})();
