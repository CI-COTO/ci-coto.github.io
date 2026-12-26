/* Arma el .eml: multipart/related con el HTML como cuerpo y cada imagen incrustada por cid.
   Es la misma estructura que se probó en el Outlook de Coto. X-Unsent: 1 le pide a Outlook que lo abra como borrador. */
(function (raiz) {
  'use strict';
  var ANCHO = 600;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function b64(bytes) { var s = ''; for (var i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(s); }
  function lineas(s) { return (s.match(/.{1,76}/g) || []).join('\r\n'); }
  function utf8(s) { return new TextEncoder().encode(s); }
  // asunto con tildes: palabras codificadas (RFC 2047) de hasta 75 caracteres, sin partir una letra al medio
  function asunto(s) {
    s = s.replace(/[\r\n\t]+/g, ' ');
    if (/^[\x20-\x7e]*$/.test(s) && s.length < 60 && s.indexOf('=?') < 0) return s;
    var partes = [], act = '';
    Array.from(s).forEach(function (c) { if (utf8(act + c).length > 42) { partes.push(act); act = ''; } act += c; });
    if (act) partes.push(act);
    return partes.map(function (p) { return '=?utf-8?B?' + b64(utf8(p)) + '?='; }).join('\r\n ');
  }
  function url(l) { l = String(l || '').trim(); if (!l) return ''; if (/^\\\\/.test(l)) return 'file:' + l.replace(/\\/g, '/'); if (/^[^\s@\/:]+@[^\s@\/]+\.[^\s@\/]+$/.test(l)) return 'mailto:' + l; return /^[a-z][a-z0-9+.\-]*:(?!\d)/i.test(l) ? l : 'https://' + l; }
  function revisarLink(l) {
    var u = url(l), p; if (!u) return {};
    try { p = new URL(u); } catch (e) { return { mal: true, aviso: 'Este link no es válido.' }; }
    if (!/^(https?|mailto|tel|file):$/.test(p.protocol) || /\s/.test(u)) return { mal: true, aviso: 'Este link no es válido.' };
    if (p.protocol === 'mailto:' || p.protocol === 'tel:') return {};
    var c = p.hostname;
    if (p.protocol === 'file:' || c.indexOf('.') < 0 || /\.(local|lan|intranet|internal|corp)$/i.test(c) || /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(c))
      return { interno: true, aviso: 'Es de la red interna: desde afuera de Coto no va a abrir. Si podés, subilo a SharePoint.' };
    return {};
  }
  // hasta 600 px de ancho; las más grandes se muestran achicadas en proporción
  function medidas(items) {
    var filas = items.map(function (x) { var w = Math.min(ANCHO, x.img.w); return { w: w, h: Math.max(1, Math.round(x.img.h * w / x.img.w)) }; });
    return { filas: filas, ancho: filas.reduce(function (a, m) { return Math.max(a, m.w); }, 0), alto: filas.reduce(function (a, m) { return a + m.h; }, 0) };
  }
  function html(items, src) {
    var M = medidas(items);
    return '<html><head><meta charset="utf-8"></head><body style="margin:0;">\r\n<table align="center" width="' + M.ancho + '" border="0" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">\r\n' + items.map(function (x, i) {
      var m = M.filas[i], u = url(x.link), im = '<img src="' + esc(src(x, i)) + '" width="' + m.w + '" height="' + m.h + '" border="0" alt="' + esc(String(x.alt || '').replace(/\s+/g, ' ').trim()) + '" style="display:block;border:0;width:' + m.w + 'px;height:' + m.h + 'px;">';
      return '<tr><td align="center" style="padding:0;font-size:0;line-height:0;">' + (u ? '<a href="' + esc(u) + '" target="_blank" style="text-decoration:none;">' + im + '</a>' : im) + '</td></tr>';
    }).join('\r\n') + '\r\n</table>\r\n</body></html>\r\n';
  }
  function armar(asu, items) {
    var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8), lim = '=_mail_' + id;
    function cid(i) { return 'img' + (i + 1) + '.' + id + '@somoscoto'; }
    var out = ['X-Unsent: 1', 'Subject: ' + asunto(asu), 'MIME-Version: 1.0', 'Content-Type: multipart/related; type="text/html";', ' boundary="' + lim + '"', '',
      '--' + lim, 'Content-Type: text/html; charset="utf-8"', 'Content-Transfer-Encoding: base64', '', lineas(b64(utf8(html(items, function (x, i) { return 'cid:' + cid(i); }))))];
    items.forEach(function (x, i) {
      var nom = 'imagen_' + (i + 1) + '.' + { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif' }[x.img.mime];
      out.push('', '--' + lim, 'Content-Type: ' + x.img.mime + '; name="' + nom + '"', 'Content-Transfer-Encoding: base64', 'Content-Disposition: inline; filename="' + nom + '"', 'Content-ID: <' + cid(i) + '>', '', lineas(b64(x.img.bytes)));
    });
    return out.concat('', '--' + lim + '--', '').join('\r\n');
  }
  raiz.Eml = { b64: b64, armar: armar, html: html, medidas: medidas, revisarLink: revisarLink };
})(window);
