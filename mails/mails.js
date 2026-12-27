'use strict';
/* Mails (beta): el diseño entero + botones marcados encima -> .eml para Outlook.
   Todo pasa en el navegador: los mails se guardan en IndexedDB de esta computadora y no se sube nada.
   Medidas en px del mail (hasta 600 de ancho). La imagen guardada mide k veces eso (k = 1 o 2, para que se vea nítida). */
const $ = id => document.getElementById(id), h = Plataforma.util.h;
const ANCHO = 600, MINIMO = 12, TROZO = 1500;   // el Outlook clásico recorta imágenes muy altas: lo que no es botón se parte
let M = null, vista = 'nuevo', lista = [], urlDis = '';   // M: {id, estado, nombre, asunto, texto, w, h, k, img:Blob, mini, z:[{a,b,l,t}], u, bajado}
/* Desde la v2.0 la usan todos: ya no se esconde según el usuario. */
function acceso() { $('app').hidden = false; $('no').hidden = true; }
function avisar(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(avisar.t); avisar.t = setTimeout(() => { $('toast').hidden = true; }, 5000); }

/* ===== guardado en este navegador */
const bd = new Promise((ok, no) => { try { const r = indexedDB.open('somoscoto-mails', 1); r.onupgradeneeded = () => r.result.createObjectStore('mails', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } });
bd.catch(() => {});
async function base(modo, f) { const d = await bd; return new Promise((ok, no) => { const t = d.transaction('mails', modo), r = f(t.objectStore('mails')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error); }); }
let reloj = 0;
function estado(t, mal) { if (t === 'Guardado' && M && M.estado === 'borrador') t = 'Borrador guardado'; $('est').textContent = t; $('est').className = 'est' + (mal ? ' mal' : ''); }
function cambio() { M.u = Date.now(); estado('Guardando…'); clearTimeout(reloj); reloj = setTimeout(guardar, 400); }
async function guardar() {
  clearTimeout(reloj); reloj = 0; if (!M) return;
  const m = M; try { await base('readwrite', s => s.put(m)); if (!lista.some(x => x.id === m.id)) leerLista(); if (M === m && !reloj) estado('Guardado'); } catch (e) { if (M === m) estado('No se pudo guardar', true); }
}
async function leerLista() { try { lista = (await base('readonly', s => s.getAll())).sort((a, b) => b.u - a.u); } catch (e) { lista = []; } contar(); }
function contar() { for (const v of ['borrador', 'archivado']) { const n = lista.filter(m => m.estado === v).length; document.querySelector('[data-v=' + v + ']').dataset.n = n; document.querySelector('[data-s=' + v + '] b').textContent = n; } }

/* ===== archivos que entran */
const clave = n => { let s = String(n); try { s = decodeURIComponent(s); } catch (e) {} return s.split(/[\\/]/).pop().replace(/\.[a-z0-9]{2,5}$/i, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase(); };
function cargar(b) { return new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(b); im.onload = () => im.naturalWidth ? ok(im) : no(new Error('sin medidas')); im.onerror = () => { URL.revokeObjectURL(u); no(new Error('imagen')); }; im.src = u; }); }
const aBlob = (c, mime, q) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('imagen')), mime, q));
function lienzo(w, a) { const c = document.createElement('canvas'); c.width = w; c.height = a; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; return [c, x]; }
function leerHTML(txt) {
  const d = new DOMParser().parseFromString(txt, 'text/html');
  return [...d.querySelectorAll('img')].map(i => { const a = i.closest('a'); return { nom: i.getAttribute('src') || '', l: a ? (a.getAttribute('href') || '').trim() : '', t: (i.getAttribute('alt') || i.getAttribute('atl') || '').trim() }; });
}
// Devuelve el diseño en una sola imagen. Varias imágenes se unen en orden; con el .html viejo, las que tenían link quedan marcadas como botón.
async function armarDiseno(files) {
  const htmls = files.filter(f => /\.html?$/i.test(f.name)), imgs = files.filter(f => !/\.html?$/i.test(f.name)).sort((a, b) => a.name.localeCompare(b.name, 'es', { numeric: true }));
  if (!imgs.length) throw new Error(htmls.length ? 'Soltá el .html junto con sus imágenes.' : 'No encontré ninguna imagen.');
  let p = [];
  for (const f of imgs) { try { p.push({ nom: f.name, im: await cargar(f), l: '', t: '' }); } catch (e) { throw new Error('No pude leer «' + f.name + '».'); } }
  if (htmls[0]) {
    const filas = leerHTML(await htmls[0].text()), todas = p;
    if (!filas.length) throw new Error('Ese .html no tiene imágenes.');
    p = filas.map((r, i) => { const x = todas.find(y => clave(y.nom) === clave(r.nom)) || null; return { r, x, i }; });
    if (p.every(q => !q.x) && todas.length === filas.length) p.forEach((q, i) => { q.x = todas[i]; });   // nombres distintos, misma cantidad: van en orden
    const faltan = p.filter(q => !q.x).map(q => clave(q.r.nom));
    if (faltan.length) throw new Error('Faltan imágenes del .html: ' + faltan.join(', '));
    p = p.map(q => ({ nom: q.x.nom, im: q.x.im, l: q.r.l, t: q.r.t }));
  }
  const W = Math.max(...p.map(x => x.im.naturalWidth)), w = Math.min(ANCHO, W), k = W >= ANCHO * 2 ? 2 : 1, esc = w / W;
  let y = 0; p.forEach(x => { x.y = y; x.h = Math.max(1, Math.round(x.im.naturalHeight * esc)); y += x.h; });
  if (y * k > 16000) throw new Error('El diseño es demasiado alto.');
  const [c, g] = lienzo(w * k, y * k);
  p.forEach(x => { const an = Math.round(x.im.naturalWidth * esc * k); g.drawImage(x.im, Math.round((w * k - an) / 2), x.y * k, an, x.h * k); URL.revokeObjectURL(x.im.src); });
  const [m, mg] = lienzo(124, 124); mg.fillStyle = '#fff'; mg.fillRect(0, 0, 124, 124); mg.drawImage(c, 0, 0, w * k, Math.min(w, y) * k, 0, 0, 124, 124 * Math.min(w, y) / w);
  const nom = p[0].nom.replace(/\.[^.]+$/, '');
  return { img: await aBlob(c, 'image/png'), mini: m.toDataURL('image/jpeg', .8), w, h: y, k, z: p.filter(x => x.l).map(x => ({ a: x.y, b: x.y + x.h, l: x.l, t: x.t })), texto: p.filter(x => !x.l && x.t).map(x => x.t).join(' '), nombre: imgs.length > 1 ? nom.replace(/[_\-\s]*0*1$/, '') || nom : nom, partes: p.length };
}
let ocupado = false;
async function entrar(files) {
  files = [...files]; if (!files.length || ocupado) return; ocupado = true;
  try {
    const d = await armarDiseno(files), n = d.partes; delete d.partes;
    if (M) {   // en el editor: cambia el diseño y deja asunto, textos y botones
      const antes = M.z.length, z = d.z.length ? d.z : M.z.filter(q => q.a <= d.h - MINIMO).map(q => ({ ...q, b: Math.min(q.b, d.h) }));
      Object.assign(M, { img: d.img, mini: d.mini, w: d.w, h: d.h, k: d.k, z }); cambio(); pintarEditor();
      avisar(!d.z.length && z.length < antes ? 'Cambié el diseño. Es más corto: quité los botones que quedaban afuera.' : 'Cambié el diseño. Revisá que los botones sigan en su lugar.');
    } else {
      abrir({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), estado: 'borrador', asunto: '', u: Date.now(), ...d }); guardar();
      if (n > 1) avisar('Uní las ' + n + ' imágenes en un solo diseño.' + (d.z.length ? ' Los links ya están puestos.' : ''));
    }
  } catch (e) { avisar(e.message || 'No pude abrir el archivo.'); }
  ocupado = false;
}

/* ===== inicio, borradores y archivados */
async function ir(v) { if (M) { await guardar(); M = null; if (urlDis) URL.revokeObjectURL(urlDis); urlDis = ''; } vista = v; await leerLista(); pintarInicio(); scrollTo(0, 0); }
function abrir(m) { M = m; vista = m.estado; pintarEditor(); scrollTo(0, 0); }
const SVG = (d, w) => { const t = document.createElement('template'); t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="' + (w || 2.2) + '" stroke-linecap="round" stroke-linejoin="round"/></svg>'; return t.content.firstChild; };
const faltan = m => m.z.filter(z => !z.l.trim()).length;
function fila(m) {   // tarjeta de Borradores o Archivados, como el boceto
  const n = m.z.length, sin = faltan(m);
  const seg = h('button', { type: 'button', className: 'txt', textContent: 'Borrar', 'aria-label': 'Borrar ' + (m.nombre || 'el mail'), onclick: async () => {
    if (seg.dataset.si) { try { await base('readwrite', s => s.delete(m.id)); } catch (e) { avisar('No se pudo borrar.'); } await leerLista(); pintarInicio(); return; }
    seg.dataset.si = 1; seg.classList.add('si'); seg.textContent = '¿Borrar?'; setTimeout(() => { delete seg.dataset.si; seg.classList.remove('si'); seg.textContent = 'Borrar'; }, 4000);
  } });
  const dup = h('button', { type: 'button', className: 'txt', textContent: 'Duplicar', 'aria-label': 'Duplicar ' + (m.nombre || 'el mail'), onclick: () => { const c = { ...m, z: m.z.map(q => ({ ...q })), id: Date.now().toString(36) + 'c', estado: 'borrador', nombre: m.nombre + ' (copia)', u: Date.now() }; delete c.bajado; abrir(c); guardar(); } });
  const arch = m.estado === 'archivado';
  return h('article', { className: 'mc' }, [h('div', { className: 'mi' }, h('img', { src: m.mini, alt: '' })),
    h('h3', { textContent: m.nombre || 'Sin nombre' }),
    h('div', { className: 'md' }, [h('span', { textContent: (arch && m.bajado ? 'Bajado ' : 'Editado ') + Plataforma.util.cuando(arch && m.bajado ? m.bajado : m.u) }), h('span', { textContent: n === 1 ? '1 botón' : n + ' botones' })]),
    sin && !arch ? h('p', { className: 'av', textContent: sin === 1 ? 'Falta el link de 1 botón' : 'Faltan los links de ' + sin + ' botones' }) : null,
    h('div', { className: 'mp' }, [h('span', {}, [seg, arch ? ' ' : null, arch ? dup : null]), h('button', { type: 'button', className: 'b pri', textContent: 'Abrir', 'aria-label': 'Abrir ' + (m.nombre || 'el mail'), onclick: () => abrir(m) })])]);
}
function pintarInicio() {
  $('editor').hidden = true; $('inicio').hidden = false;
  const nuevo = vista === 'nuevo', T = { nuevo: 'Crear nuevo', borrador: 'Borradores', archivado: 'Archivados' };
  $('miga').textContent = 'Mails (HTML) · ' + T[vista];
  $('tit').textContent = T[vista];
  $('baj').textContent = nuevo ? 'Del diseño al mail de Outlook' : 'Se guardan solo en este navegador';
  $('subir').hidden = $('como').hidden = !nuevo; $('seg').hidden = nuevo;
  $('seg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === vista));
  if (nuevo) { $('listas').replaceChildren(); $('pie-l').textContent = ''; return; }
  const l = lista.filter(m => m.estado === vista);
  const crear = h('button', { type: 'button', className: 'mc-n', onclick: () => ir('nuevo') }, [h('span', {}, SVG('M12 5v14M5 12h14')), 'Crear un mail nuevo']);
  $('listas').replaceChildren(...l.map(fila), vista === 'borrador' ? crear : (l.length ? null : h('p', { className: 'vacio', textContent: 'Acá quedan los mails que ya bajaste.' })));
  $('pie-l').textContent = vista === 'borrador' ? 'Cuando bajás el .eml, el mail pasa a Archivados.' : 'Para usar uno de base, tocá Duplicar: se abre como un borrador nuevo.';
}

/* ===== editor */
function alto(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }
function pintarEditor() {
  $('inicio').hidden = true; $('editor').hidden = false;
  const vieja = urlDis; urlDis = URL.createObjectURL(M.img); $('dis').src = urlDis; if (vieja) URL.revokeObjectURL(vieja);
  $('dis').width = M.w; $('dis').height = M.h; $('lam').style.maxWidth = M.w + 'px';
  $('e-miga').textContent = M.estado === 'archivado' ? 'Archivados' : lista.some(x => x.id === M.id) ? 'Borradores' : 'Crear nuevo';
  $('asunto').value = M.asunto; $('texto').value = M.texto; $('nombre').value = M.nombre; alto($('texto')); estado('Guardado'); pintarBotones();
}
const elZ = z => $('zonas').children[M.z.indexOf(z)], elL = z => $('botones').children[M.z.indexOf(z)].querySelector('input');
function ubicar(z) { const s = elZ(z).style; s.top = z.a / M.h * 100 + '%'; s.height = (z.b - z.a) / M.h * 100 + '%'; }
function limites(z) { const i = M.z.indexOf(z); return [i > 0 ? M.z[i - 1].b : 0, i < M.z.length - 1 ? M.z[i + 1].a : M.h]; }
function pintarBotones() {
  $('zonas').replaceChildren(...M.z.map((z, i) => h('div', { className: 'z', tabIndex: 0, role: 'group', 'aria-label': 'Botón ' + (i + 1) + '. Flechas para moverlo, Mayúscula y flechas para cambiar el alto', onkeydown: e => tecla(e, z) }, [h('b', { textContent: i + 1 }), h('i', { className: 'u' }), h('i', { className: 'd' })])));
  M.z.forEach(ubicar);
  $('botones').replaceChildren(...M.z.map((z, i) => {
    const q = h('button', { type: 'button', className: 'txt', textContent: 'Quitar', 'aria-label': 'Quitar el botón ' + (i + 1), onclick: () => { M.z.splice(i, 1); cambio(); pintarBotones(); $('mas').focus({ preventScroll: true }); } });
    return h('section', { className: 'bt', 'aria-label': 'Botón ' + (i + 1) }, [
      h('div', { className: 'bh' }, [h('span', { className: 'num', textContent: i + 1 }), 'Botón ' + (i + 1), q]),
      h('div', { className: 'bi' }, [
        h('input', { className: 'in', value: z.t, autocomplete: 'off', placeholder: 'Qué dice el botón', 'aria-label': 'Qué dice el botón ' + (i + 1), oninput: e => { z.t = e.target.value; cambio(); revisar(); } }),
        h('input', { className: 'in', value: z.l, autocomplete: 'off', spellcheck: false, inputMode: 'url', placeholder: 'https://', 'aria-label': 'Link del botón ' + (i + 1), oninput: e => { z.l = e.target.value; cambio(); revisar(); } })]),
      h('p', { className: 'av', hidden: true })]);
  }));
  $('nbot').textContent = M.z.length || '';
  $('ayuda').textContent = M.z.length ? 'Para sumar otro botón, arrastrá sobre el diseño.' : 'Arrastrá sobre el diseño, de arriba abajo, para marcar un botón. También podés tocar «Sumar botón» y acomodarlo.';
  revisar();
}
function revisar() {
  const R = M.z.map(z => Eml.revisarLink(z.l));
  R.forEach((r, i) => { const p = $('botones').children[i].querySelector('.av'); p.hidden = !r.aviso; p.textContent = r.aviso || ''; p.className = 'av' + (r.mal ? ' mal' : ''); $('zonas').children[i].classList.toggle('int', !!r.interno); });
  const c = f => M.z.filter(f).length, sin = c(z => !z.l.trim()), malos = R.filter(r => r.mal).length, int = R.filter(r => r.interno).length, mudos = c(z => !z.t.trim());
  const t = [sin && (sin === 1 ? 'Falta el link de 1 botón.' : 'Faltan los links de ' + sin + ' botones.'), malos && (malos === 1 ? 'Hay 1 link que no es válido.' : 'Hay ' + malos + ' links que no son válidos.'), !M.asunto.trim() && 'Falta el asunto (también lo podés poner en Outlook).', int && (int === 1 ? '1 link es de la red de Coto: desde afuera no abre.' : int + ' links son de la red de Coto: desde afuera no abren.'), !M.texto.trim() && 'Falta el texto de la pieza.', mudos && (mudos === 1 ? 'Falta qué dice 1 botón.' : 'Falta qué dicen ' + mudos + ' botones.')].filter(Boolean).join(' ');
  $('resumen').textContent = t; $('resumen').hidden = !t; $('resumen').className = 'av' + (sin || malos ? ' mal' : '');
  $('b-eml').disabled = $('b-html').disabled = !!(sin || malos); $('e-tit').textContent = M.nombre || 'Sin nombre';
}
function tecla(e, z) {
  if (e.target !== e.currentTarget) return;
  const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
  if (e.key === 'Enter') { e.preventDefault(); elL(z).focus(); return; }
  if (!d) return; e.preventDefault(); const [lo, hi] = limites(z);
  if (e.shiftKey) z.b = Math.max(z.a + MINIMO, Math.min(hi, z.b + d)); else if (z.a + d >= lo && z.b + d <= hi) { z.a += d; z.b += d; }
  ubicar(z); cambio();
}
function sumarZona(a, b) { const z = { a, b, l: '', t: '' }; M.z.push(z); M.z.sort((p, q) => p.a - q.a); return z; }
$('mas').onclick = () => {   // en el hueco más cercano al centro de lo que se ve
  const r = $('lam').getBoundingClientRect(), medio = Math.max(0, Math.min(M.h, (innerHeight / 2 - r.top) / r.height * M.h));
  const hu = [0, ...M.z.map(z => z.b)].map((a, i) => [a, i < M.z.length ? M.z[i].a : M.h]).filter(q => q[1] - q[0] >= MINIMO).map(([a, b]) => { const t = Math.min(56, b - a), s = Math.round(Math.max(a, Math.min(b - t, medio - t / 2))); return [s, s + t]; }).sort((p, q) => Math.abs((p[0] + p[1]) / 2 - medio) - Math.abs((q[0] + q[1]) / 2 - medio))[0];
  if (!hu) { avisar('No queda lugar para otro botón.'); return; }
  const z = sumarZona(...hu); cambio(); pintarBotones(); elZ(z).focus({ preventScroll: true });
};
$('lam').addEventListener('pointerdown', ev => {
  const zE = ev.target.closest('.z'); if (ev.button || !M || (!zE && ev.pointerType === 'touch')) return;   // con el dedo, el diseño se desplaza; se suma con el botón
  ev.preventDefault(); if (document.activeElement) document.activeElement.blur();
  const mail = M, r = $('lam').getBoundingClientRect(), y = v => Math.max(0, Math.min(M.h, Math.round((v.clientY - r.top) / r.height * M.h))), y0 = y(ev);
  let z, modo, o, lo, hi, movio = false;
  if (zE) { z = M.z[[...$('zonas').children].indexOf(zE)]; modo = ev.target.className === 'u' ? 'u' : ev.target.className === 'd' ? 'd' : 'm'; o = { ...z }; [lo, hi] = limites(z); zE.focus({ preventScroll: true }); }
  const mover = v => {
    if (v.pointerId !== ev.pointerId) return; const k = y(v);
    if (!movio && Math.abs(v.clientY - ev.clientY) < 4) return; movio = true;
    if (!z) { z = sumarZona(y0, y0); modo = 'n'; pintarBotones(); [lo, hi] = limites(z); }
    if (modo === 'n') { z.a = Math.max(lo, Math.min(y0, k)); z.b = Math.min(hi, Math.max(y0, k)); }
    else if (modo === 'u') z.a = Math.max(lo, Math.min(k, z.b - MINIMO)); else if (modo === 'd') z.b = Math.min(hi, Math.max(k, z.a + MINIMO));
    else { const t = o.b - o.a; z.a = Math.max(lo, Math.min(hi - t, o.a + k - y0)); z.b = z.a + t; }
    ubicar(z);
  };
  const fin = v => {
    if (v.pointerId !== ev.pointerId) return; removeEventListener('pointermove', mover); removeEventListener('pointerup', fin); removeEventListener('pointercancel', fin);
    if (M !== mail || !z) return;
    if (!movio) { if (zE && modo === 'm') elL(z).focus(); return; }
    if (modo === 'n' && z.b - z.a < MINIMO) { M.z.splice(M.z.indexOf(z), 1); pintarBotones(); return; }
    cambio(); if (modo === 'n') { pintarBotones(); elL(z).focus({ preventScroll: true }); }
  };
  addEventListener('pointermove', mover); addEventListener('pointerup', fin); addEventListener('pointercancel', fin);
});

/* ===== salida: el diseño se corta en filas, una por botón y una por cada tramo entre botones */
async function cortar(m) {
  const f = []; let y = 0;
  const liso = (a, b) => { const n = Math.ceil((b - a) * m.k / TROZO); for (let i = 0; i < n; i++) f.push({ a: a + Math.round((b - a) * i / n), b: a + Math.round((b - a) * (i + 1) / n), link: '', alt: '' }); };
  m.z.forEach(z => { if (z.a > y) liso(y, z.a); f.push({ a: z.a, b: z.b, link: z.l, alt: z.t }); y = z.b; }); if (y < m.h) liso(y, m.h);
  const primera = f.find(x => !x.link); if (primera) primera.alt = m.texto;
  const im = await cargar(m.img);
  const pasar = async mime => { for (const x of f) { const [c, g] = lienzo(m.w * m.k, (x.b - x.a) * m.k); if (mime === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, -x.a * m.k); const b = await aBlob(c, mime, .92); x.img = { bytes: new Uint8Array(await b.arrayBuffer()), mime, w: c.width, h: c.height }; } };
  await pasar('image/png');
  if (f.reduce((s, x) => s + x.img.bytes.length, 0) > 2.5e6) await pasar('image/jpeg');   // muy pesado para un mail
  URL.revokeObjectURL(im.src); return f;
}
const limpiar = s => String(s).replace(/\.(eml|html?)$/i, '').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '').trim().slice(0, 90) || 'mail';
function descargar(txt, mime, nom) { const a = h('a', { href: URL.createObjectURL(new Blob([txt], { type: mime })), download: nom }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
// Pasa a Archivados el mail que se bajó, aunque mientras se armaba se haya salido del editor. Si lo borraron, no lo revive.
async function archivar(id) {
  const t = Date.now(), poner = x => Object.assign(x, { estado: 'archivado', bajado: t, u: t });
  const estaba = await base('readwrite', s => { const r = s.get(id); r.onsuccess = () => { if (r.result) s.put(poner({ ...r.result })); }; return r; });
  if (M && M.id === id) { poner(M); vista = 'archivado'; await guardar(); await leerLista(); return true; }
  await leerLista(); if (!M && vista !== 'nuevo') pintarInicio();
  return !!estaba;
}
async function bajar(eml) {
  const m = M; $('b-eml').disabled = $('b-html').disabled = true;
  try {
    const f = await cortar(m), nom = limpiar(m.nombre);
    if (eml) {
      const t = Eml.armar(m.asunto.trim(), f); descargar(t, 'message/rfc822', nom + '.eml');
      let q; try { q = await archivar(m.id) ? ' Queda en Archivados.' : ''; } catch (e) { q = ' No pude pasarlo a Archivados: sigue en Borradores.'; }
      avisar('Bajé ' + nom + '.eml (' + (t.length > 1048576 ? (t.length / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.round(t.length / 1024) + ' KB') + ').' + q);
    } else { descargar(Eml.html(f, x => 'data:' + x.img.mime + ';base64,' + Eml.b64(x.img.bytes)), 'text/html', nom + '.html'); avisar('Bajé ' + nom + '.html, para verlo en el navegador. Para Outlook usá el .eml.'); }
  } catch (e) { avisar('No pude armar el archivo. Probá de nuevo.'); }
  if (M === m) revisar();
}

/* ===== eventos */
$('zona').onclick = () => $('archivos').click();
$('cambiar').onclick = () => $('archivos').click();
$('archivos').onchange = e => { const f = [...e.target.files]; e.target.value = ''; entrar(f); };
$('volver').onclick = () => ir('nuevo');
$('b-eml').onclick = () => bajar(true); $('b-html').onclick = () => bajar(false);
$('asunto').oninput = e => { M.asunto = e.target.value; cambio(); revisar(); };
$('texto').oninput = e => { M.texto = e.target.value; alto(e.target); cambio(); revisar(); };
$('nombre').oninput = e => { M.nombre = e.target.value; cambio(); revisar(); };
document.querySelectorAll('.tabs button').forEach(b => { b.onclick = () => ir(b.dataset.v); });
document.querySelectorAll('#seg button').forEach(b => { b.onclick = () => ir(b.dataset.s); });
const conArchivos = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
addEventListener('dragover', e => { if (conArchivos(e)) { e.preventDefault(); document.body.classList.add('arrastra'); } });
addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('arrastra'); });
addEventListener('drop', e => { if (!conArchivos(e)) return; e.preventDefault(); document.body.classList.remove('arrastra'); entrar(e.dataTransfer.files); });
document.addEventListener('visibilitychange', () => { if (document.hidden && reloj) guardar(); });
addEventListener('pagehide', () => { if (reloj) guardar(); });
addEventListener('resize', () => { if (M) alto($('texto')); });
document.addEventListener('pf:nombre', acceso);
addEventListener('storage', e => { if (e.key === 'somoscoto.miNombre') acceso(); });
Plataforma.montar({ app: 'mai', pedirNombre: true, subs: { sel: '.tabs button', id: b => b.dataset.v, label: b => b.textContent, n: b => b.dataset.n || '', activo: b => b.dataset.v === vista } });
acceso(); ir('nuevo');
