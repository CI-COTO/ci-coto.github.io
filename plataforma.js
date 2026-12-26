/* Plataforma Somos Coto — menú común de Inicio, Carteleras, Plantillas y Reuniones.
   Cada página lo carga desde la raíz (https://ci-coto.github.io/plataforma.js) y llama a Plataforma.montar({...}).
   Arma el menú lateral (en celular: barra arriba + menú abajo), la campanita de avisos, los contadores,
   el nombre y la foto (compartidos por localStorage: mismo origen) y la barra de secciones de cada app.
   Las secciones propias de cada app se "espejan": la app deja sus botones (escondidos) y acá se copian
   su texto, su número y cuál está activo; al tocar una sección se hace click en el botón original.
   Solo lee datos (API REST de Firestore con las claves públicas de cada app web). */
(function () {
  'use strict';
  if (window.Plataforma) return;
  var SRC = document.currentScript && document.currentScript.src;
  var BASE = SRC ? new URL('./', SRC).pathname : '/';
  var URL_APP = { ini: BASE, car: BASE + 'carteleras/', pla: BASE + 'plantillas/', reu: BASE + 'reuniones/', mai: BASE + 'mails/' };
  var APPS = [['car', 'Carteleras'], ['pla', 'Plantillas'], ['reu', 'Reuniones']];
  var BETA = [['mai', 'Mails']];   // en prueba: solo se ven con el usuario Jony (es un nombre sin contraseña: esconde, no protege)
  var FS = {
    car: { p: 'calendario-cartelera', k: 'AIzaSyDjwOMahzo3jvxkSLShUV4YR4lXpnh26Jg' },
    pla: { p: 'plantillasform', k: 'AIzaSyCGicwHMaEWCeNmM1GU8G6qH-o5D4R_c5U' }
  };
  var DIAS_AVISO = 7;
  var NOM_K = 'gastlyos.miNombre', AV_K = 'gastlyos.miAvatar', LEIDOS_K = 'gastlyos.avisosLeidos', MINI_K = 'gastlyos.pfMini';
  var AVATARES = [['coqui', 'Coqui'], ['rulos', 'Rulos'], ['flequillo', 'Flequillo'], ['bigote-gris', 'Don Bigote'], ['gorra', 'Gorra'], ['anteojos', 'Anteojos'], ['rodete', 'Rodete'], ['traje', 'Traje'], ['auriculares', 'Auriculares']];
  function avSrc(id) { return BASE + 'reuniones/avatares/' + id + '.jpg'; }

  function leer(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function miNombre() { var v = leer(NOM_K, ''); return typeof v === 'string' ? v.trim() : ''; }
  function miAvatar() { var v = leer(AV_K, ''); return AVATARES.some(function (a) { return a[0] === v; }) ? v : ''; }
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
  var ICOS = {
    ham: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    ini: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    car: '<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    pla: '<rect x="3" y="3" width="18" height="18"/><path d="M3 9h18M9 9v12"/>',
    reu: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    mai: '<rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/>'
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
      return { items: items, avisos: avisos, n: items.length, enPantalla: enPantalla };
    });
  }
  /* Plantillas: los envíos solo se leen con la sesión de Jony que se abre en Plantillas (mismo navegador) */
  function tokenJony() {
    var s = leer('gastlyos.envSes', null); if (!s || !s.refresh) return Promise.resolve(null);
    return fetch('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(FS.pla.k), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(s.refresh) })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (!j) return null;
        if (j.refresh_token && j.refresh_token !== s.refresh) guardar('gastlyos.envSes', { refresh: j.refresh_token });
        return j.id_token || null;
      }, function () { return null; });
  }
  function datosPla() {
    return tokenJony().then(function (tok) {
      if (!tok) return { jony: false, items: [], avisos: [], n: 0 };
      return listar(FS.pla, 'envios', tok).then(function (docs) {
        var vistos = leer('gastlyos.envVistos', {});
        var nuevos = docs.filter(function (d) { return !vistos[d.id]; }).sort(function (a, b) { return String(b.fecha).localeCompare(String(a.fecha)); });
        return { jony: true, total: docs.length, n: nuevos.length,
          items: nuevos.map(function (d) { return { nom: d.titulo || d.nombre || 'Sin título', de: d.de || '', t: d.fecha }; }),
          avisos: nuevos.map(function (d) { return { k: 'pla-' + d.id, app: 'pla', txt: (d.de || 'Alguien') + ' te mandó «' + (d.titulo || d.nombre || 'una plantilla') + '»', t: d.fecha }; }) };
      });
    });
  }
  /* Reuniones: tareas con piezas sin terminar que vencen en los próximos 7 días (o ya vencidas) */
  function datosReu() {
    return listar(FS.pla, 'reunion').then(function (docs) {
      var H = hoy(), lim = masDias(H, DIAS_AVISO), yo = miNombre().toLowerCase(), desde = Date.now() - DIAS_AVISO * 864e5, tareas = [], avisos = [];
      docs = docs.map(function (d) { var t = null; try { t = JSON.parse(d.json); } catch (e) {} return { id: d.id, t: t }; });
      /* las tareas pendientes se copian a la reunión siguiente (campo de): cuenta solo la copia más nueva */
      var pasadas = {}; docs.forEach(function (d) { if (d.t && d.t.de) pasadas[d.t.de] = 1; });
      docs.forEach(function (d) {
        var t = d.t;
        if (!t || !t.nombre) return;
        var pend = pasadas[d.id] ? [] : (t.piezas || []).filter(function (p) { return p.estado !== 'Lista' && String(p.pieza || '').trim(); });
        if (pend.length) {
          var fs = pend.map(function (p) { return p.limite; }).filter(esFecha).sort();
          var f = fs.length ? fs[0] : (esFecha(t.limite) ? t.limite : '');
          if (f && f <= lim) tareas.push({ id: d.id, nom: t.nombre, f: f, pend: pend.length, pill: f < H ? ['ATRASADA', 'p-r'] : f === H ? ['HOY', 'p-r'] : [diaCorto(f), 'p-s'] });
        }
        var ed = t.porEl ? Date.parse(t.porEl) : 0;
        if (t.por && String(t.por).trim().toLowerCase() !== yo && ed > desde) {
          var nueva = t.creado && t.creadoPor === t.por && Math.abs(ed - t.creado) < 5 * 60000;
          avisos.push({ k: 'reu-' + d.id + '-' + t.porEl, app: 'reu', txt: t.por + (nueva ? ' sumó la tarea «' : ' editó «') + t.nombre + '»', t: t.porEl });
        }
      });
      tareas.sort(function (a, b) { return a.f.localeCompare(b.f); });
      return { items: tareas, avisos: avisos, n: tareas.length };
    });
  }

  /* ===== estado */
  var cfg = null, el = {}, datos = null, avisos = [], cargando = false, firmaSubs = '', firmaYo = '', pend = false, montado = false;

  function armar() {
    var html = document.documentElement;
    html.classList.add('pf-on');
    if (leer(MINI_K, false)) html.classList.add('pf-mini');

    el.ham = h('button', { type: 'button', className: 'pf-btn pf-ham', onclick: plegar }, ico('ham'));
    el.brand = h('a', { className: 'pf-brand', href: URL_APP.ini }, ['Somos Coto', h('small', { textContent: 'Diseño & Contenidos' })]);
    el.bellN = h('em', { hidden: true });
    el.bell = h('button', { type: 'button', className: 'pf-btn pf-bell', 'aria-expanded': 'false', 'aria-label': 'Avisos', title: 'Avisos', onclick: function (e) { e.stopPropagation(); abrirAvisos(el.noti.hidden); } }, [ico('bell'), el.bellN]);
    var menu = h('div', { className: 'pf-menu', role: 'navigation', 'aria-label': 'Apps' });
    el.nv = {};
    function nv(app, lbl) {
      var a = h('a', { className: 'pf-nv' + (cfg.app === app ? ' pf-on' : ''), href: URL_APP[app], title: lbl }, [ico(app), h('span', { className: 'pf-lbl', textContent: lbl }), h('span', { className: 'pf-n' })]);
      if (cfg.app === app) a.setAttribute('aria-current', 'page');
      el.nv[app] = a; return a;
    }
    menu.append(nv('ini', 'Inicio'), h('div', { className: 'pf-sep' }));
    el.subs = h('div', { className: 'pf-subs', role: 'group', 'aria-label': 'Secciones' });
    APPS.forEach(function (a) { menu.append(nv(a[0], a[1])); if (cfg.app === a[0]) menu.append(el.subs); });
    BETA.forEach(function (a) { var b = nv(a[0], a[1]); b.append(h('span', { className: 'pf-beta', textContent: 'Beta' })); menu.append(b); if (cfg.app === a[0]) menu.append(el.subs); });
    el.av = h('button', { type: 'button', className: 'pf-av', title: 'Cambiar tu foto de perfil', 'aria-label': 'Cambiar tu foto de perfil', onclick: function () { abrirFotos(false); } });
    el.nom = h('b');
    el.cam = h('button', { type: 'button', className: 'pf-cam', textContent: 'Cambiar', onclick: cambiarNombre });
    var yo = h('div', { className: 'pf-yo' }, [el.av, h('div', { className: 'pf-yo-t' }, [el.nom, el.cam])]);
    el.side = h('aside', { className: 'pf-side', 'aria-label': 'Menú de la plataforma' }, [h('div', { className: 'pf-cab' }, [el.ham, el.brand, el.bell]), menu, yo]);
    el.subbar = h('div', { className: 'pf-subbar', role: 'group', 'aria-label': 'Secciones' });

    el.leerTodo = h('button', { type: 'button', textContent: 'Marcar todo como leído', onclick: function () { marcar(avisos.map(function (a) { return a.k; })); } });
    el.nLista = h('div');
    el.noti = h('div', { className: 'pf-noti', hidden: true, role: 'dialog', 'aria-label': 'Avisos' }, [h('h2', {}, ['Avisos', el.leerTodo]), el.nLista]);

    el.nIn = h('input', { className: 'pf-in', type: 'text', maxLength: 40, autocomplete: 'name', autocapitalize: 'words', enterKeyHint: 'go', id: 'pf-nom-in', onkeydown: function (e) { if (e.key === 'Enter') guardarNombre(); } });
    el.nNo = h('button', { type: 'button', className: 'pf-no', textContent: 'Cancelar', onclick: function () { el.nombre.hidden = true; } });
    el.nombre = h('div', { className: 'pf-capa pf-nombre', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pf-nom-t' },
      h('div', { className: 'pf-caja' }, [h('h2', { id: 'pf-nom-t', textContent: '¿Cómo te llamás?' }), h('p', { textContent: 'Es el mismo nombre en Carteleras, Plantillas y Reuniones. Queda guardado en este navegador.' }),
        h('label', { htmlFor: 'pf-nom-in', textContent: 'Tu nombre' }), el.nIn, h('div', { className: 'pf-bots' }, [el.nNo, h('button', { type: 'button', className: 'pf-ok', textContent: 'Listo', onclick: guardarNombre })])]));
    el.fTit = h('h2', { id: 'pf-f-t' });
    el.fGrilla = h('div', { className: 'pf-f-grilla' });
    el.fNo = h('button', { type: 'button', className: 'pf-f-no', onclick: cerrarFotos });
    el.fotos = h('div', { className: 'pf-capa pf-fotos', hidden: true, role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'pf-f-t' },
      h('div', { className: 'pf-f-caja' }, [el.fTit, h('p', { textContent: 'Se ve en el menú de las tres apps.' }), el.fGrilla, el.fNo]));
    el.toast = h('div', { className: 'pf-toast', hidden: true, role: 'status' });

    document.body.prepend(el.side, el.subbar);
    document.body.append(el.noti, el.nombre, el.fotos, el.toast);
    document.addEventListener('click', function (e) { if (!el.noti.hidden && !el.noti.contains(e.target)) abrirAvisos(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!el.fotos.hidden) cerrarFotos(); else if (!el.nombre.hidden) el.nombre.hidden = true; else if (!el.noti.hidden) { abrirAvisos(false); el.bell.focus(); }
    });
    window.addEventListener('storage', function (e) { if (e.key === NOM_K || e.key === AV_K) sync(); if (e.key === LEIDOS_K) pintarAvisos(); if (e.key === MINI_K) { html.classList.toggle('pf-mini', !!leer(MINI_K, false)); pintarHam(); } });
    pintarHam();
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
  function pintarYo() {
    var n = miNombre(), a = miAvatar();
    el.nom.textContent = n || 'Sin nombre';
    el.cam.textContent = n ? 'Cambiar' : 'Poné tu nombre';
    el.av.replaceChildren(a ? h('img', { src: avSrc(a), alt: '' }) : (n.charAt(0).toUpperCase() || '?'));
  }
  function sync() {
    pend = false;
    if (!montado) return;
    var off = !!(cfg.ocultarSi && cfg.ocultarSi());
    document.documentElement.classList.toggle('pf-off', off);
    var subs = leerSubs(), fs = JSON.stringify(subs);
    if (fs !== firmaSubs) { firmaSubs = fs; pintarSubs(subs); }
    var beta = miNombre().toLowerCase() === 'jony';
    BETA.forEach(function (a) { if (el.nv[a[0]].hidden === beta) el.nv[a[0]].hidden = !beta; });
    var fy = miNombre() + '|' + miAvatar();
    if (fy !== firmaYo) { firmaYo = fy; pintarYo(); }
    medir();
  }
  /* --pf-arriba: lo que ocupan arriba la barra roja (celular) y la barra de secciones, para las apps con contenido fijo (Plantillas) */
  var arribaAntes = -1;
  function medir() {
    var off = document.documentElement.classList.contains('pf-off');
    var a = off ? 0 : (getComputedStyle(el.side).position === 'static' ? el.side.offsetHeight : 0) + el.subbar.offsetHeight;
    if (a !== arribaAntes) { arribaAntes = a; document.documentElement.style.setProperty('--pf-arriba', a + 'px'); }
  }
  function programar() { if (pend) return; pend = true; requestAnimationFrame(sync); }

  /* ===== nombre y foto */
  function cambiarNombre() {
    if (cfg.cambiarNombre) { cfg.cambiarNombre(); return; }
    abrirNombre(true);
  }
  function abrirNombre(cancelable) {
    el.nIn.value = miNombre(); el.nNo.hidden = !cancelable; el.nombre.hidden = false;
    setTimeout(function () { el.nIn.focus(); }, 0);
  }
  function guardarNombre() {
    var n = el.nIn.value.trim().slice(0, 40); if (!n) { el.nIn.focus(); return; }
    var antes = miNombre(); guardar(NOM_K, n); el.nombre.hidden = true; sync();
    document.dispatchEvent(new CustomEvent('pf:nombre', { detail: n }));
    if (antes.toLowerCase() !== n.toLowerCase()) cargar();
  }
  function abrirFotos(primera) {
    var yo = miAvatar();
    el.fTit.textContent = primera ? '¡Hola, ' + miNombre() + '! Elegí tu foto' : 'Elegí tu foto de perfil';
    el.fNo.textContent = primera ? 'Ahora no' : 'Cancelar';
    el.fGrilla.replaceChildren.apply(el.fGrilla, AVATARES.map(function (a) {
      return h('button', { type: 'button', className: 'pf-f-op' + (a[0] === yo ? ' pf-on' : ''), 'aria-label': a[1], title: a[1], 'aria-pressed': String(a[0] === yo), onclick: function () {
        guardar(AV_K, a[0]); cerrarFotos(); sync(); avisar('Listo, ya tenés tu foto');
      } }, h('img', { src: avSrc(a[0]), alt: '', width: 256, height: 256 }));
    }));
    el.fotos.hidden = false;
    (el.fGrilla.querySelector('.pf-on') || el.fGrilla.querySelector('button')).focus({ preventScroll: true });
  }
  function cerrarFotos() { guardar('gastlyos.fotoVista', true); try { localStorage.setItem('reunion.fotoVista', '1'); } catch (e) {} el.fotos.hidden = true; el.av.focus({ preventScroll: true }); }
  function avisar(t) { el.toast.textContent = t; el.toast.hidden = false; clearTimeout(avisar.t); avisar.t = setTimeout(function () { el.toast.hidden = true; }, 3500); }

  /* ===== avisos */
  var ETQ = { car: 'Cartelera', pla: 'Plantilla', reu: 'Reunión' }, COL = { car: 'var(--pf-car)', pla: 'var(--pf-pla)', reu: 'var(--pf-reu)' };
  function leidos() { return leer(LEIDOS_K, {}); }
  function pintarAvisos() {
    var L = leidos(), nuevos = avisos.filter(function (a) { return !L[a.k]; }).length;
    el.bellN.hidden = !nuevos; el.bellN.textContent = nuevos > 99 ? '99+' : nuevos;
    el.bell.setAttribute('aria-label', nuevos ? 'Avisos: ' + nuevos + (nuevos === 1 ? ' nuevo' : ' nuevos') : 'Avisos');
    el.leerTodo.disabled = !nuevos;
    el.nLista.replaceChildren();
    if (!avisos.length) { el.nLista.append(h('p', { className: 'pf-vacio', textContent: datos ? 'No hay avisos por ahora.' : 'Buscando avisos…' })); return; }
    avisos.slice(0, 40).forEach(function (a) {
      el.nLista.append(h('a', { className: 'pf-nt' + (L[a.k] ? '' : ' pf-nuevo'), href: URL_APP[a.app], onclick: function () { marcar([a.k]); } }, [
        h('span', { className: 'pf-bar', style: 'background:' + COL[a.app] }),
        h('div', {}, [h('span', { className: 'pf-tag pf-t-' + a.app, textContent: ETQ[a.app] }), h('b', { textContent: a.txt }), h('span', { className: 'pf-cu', textContent: cuando(a.t) })])
      ]));
    });
  }
  function marcar(ks) {
    var L = leidos(); ks.forEach(function (k) { L[k] = Date.now(); });
    var viejo = Date.now() - 60 * 864e5; for (var k in L) if (L[k] < viejo) delete L[k];
    guardar(LEIDOS_K, L); pintarAvisos();
  }
  function abrirAvisos(si) {
    el.noti.hidden = !si; el.bell.setAttribute('aria-expanded', String(si));
    if (si) (el.noti.querySelector('.pf-nt.pf-nuevo') || el.leerTodo).focus({ preventScroll: true });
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
    /* opciones: app ('ini'|'car'|'pla'|'reu'|'mai'), subs {sel, id(b), label(b), n(b), activo(b), filtro(b)},
       ocultarSi() (por ej. mientras se ve la pantalla de ingreso), cambiarNombre(), pedirNombre (Inicio) */
    montar: function (opciones) {
      if (montado) return;
      cfg = opciones || {}; cfg.app = cfg.app || 'ini';
      armar(); montado = true; sync(); pintarAvisos();
      new MutationObserver(programar).observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true });
      if (cfg.pedirNombre && !miNombre()) abrirNombre(false);
      cargar();
      window.addEventListener('resize', programar);
      setInterval(function () { if (!document.hidden) cargar(); }, 60000);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) { cargar(); sync(); } });
    },
    actualizar: function () { sync(); cargar(); },
    datos: function () { return datos; },
    abrirFotos: abrirFotos,
    util: { cuando: cuando, diaCorto: diaCorto, h: h, url: URL_APP }
  };
})();
