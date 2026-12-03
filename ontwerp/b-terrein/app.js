/*
 * RitKompas · richting B "Terrein" — kaart eerst.
 * Alleen ontwerp en klikbaar prototype. Geen echte GPS, inlog, opslag of verzending.
 * Alle beelden zijn eigen werk (SVG): kaart met hoogtelijnen, terreinlagen, kompas.
 */
(function () {
  'use strict';
  var RK = window.RK;
  var D = RK.data, F = RK.fmt;

  /* ---------- Toestand van dit ontwerp (alleen in het geheugen) ---------- */
  var staat = {
    berekend: false,        // berekende route tonen op ritdetail
    handmatig: false,       // rit-corrigeren als "rit toevoegen"
    introGezien: false,
    getekend: {},           // route al eens ingetekend per rit
    controle: false,        // filter 'Controle nodig'
    csvTonen: false, csvGestart: false,
    rapMaand: '2026-11', rapPrive: false, rapTeller: true,
    aansluiting: null,      // null | 'toelichting' | 'toegelicht' | 'staan'
    adresNieuw: false,
    routeVan: 'Thuis', routeNaar: 'Klant Zuid',
    melding: null,          // korte bevestiging bovenaan een scherm
    nHandmatig: 0
  };
  var uidN = 0;
  function uid() { return 'b' + (++uidN); }
  function rustig() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function meer(n, een, veel) { return n + ' ' + (n === 1 ? een : veel); }
  function nuTijd() {
    if (RK.schoon) return '09:30';
    var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function datumZonderJaar(iso) { return F.datumLang(iso).replace(/ \d{4}$/, ''); }
  function ritDatum(r) { return r.datum === D.vandaag ? 'Vandaag' : F.datum(r.datum); }

  /* ---------- Iconen (eigen lijnset, 24 × 24) ---------- */
  var IC = {
    kompas: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
    ritten: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h7.5a3 3 0 000-6h-7a3 3 0 010-6H16"/>',
    declaratie: '<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
    meter: '<path d="M3.5 16.5a8.5 8.5 0 1117 0"/><path d="M12 16.5l4.2-5"/><circle cx="12" cy="16.5" r="1.6"/><path d="M6.2 11l1.2.8M12 7v1.4M17.8 11l-1.2.8"/>',
    instellingen: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
    terug: '<path d="M15 5l-7 7 7 7"/>',
    verder: '<path d="M9 5l7 7-7 7"/>',
    pijlR: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    let: '<path d="M12 3.8l9 15.7H3z"/><path d="M12 10v4.2M12 17v.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.3"/>',
    vraag: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 114.1 1.9c-1 .7-1.7 1.2-1.7 2.4M12 16.8v.3"/>',
    koffer: '<rect x="3" y="7.5" width="18" height="12" rx="2"/><path d="M9 7.5V5.6c0-.9.7-1.6 1.6-1.6h2.8c.9 0 1.6.7 1.6 1.6v1.9M3 12.5h18"/>',
    huis: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/>',
    telefoon: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    wolkCheck: '<path d="M7 18.5h10a4 4 0 00.6-8 5.6 5.6 0 00-10.8 1.6A3.4 3.4 0 007 18.5z"/><path d="M9.5 14.2l1.9 1.9 3.4-3.4"/>',
    wolkUit: '<path d="M7 18.5h10a4 4 0 00.6-8 5.6 5.6 0 00-10.8 1.6A3.4 3.4 0 007 18.5z"/><path d="M4 4l16 16"/>',
    klok: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    slot: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>',
    pauze: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    oog: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    oogDicht: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
    potlood: '<path d="M4 20l1-4.5L15.5 5a2 2 0 012.8 0l.7.7a2 2 0 010 2.8L8.5 19z"/><path d="M13.5 7l3.5 3.5"/>',
    historie: '<path d="M4 12a8 8 0 102.4-5.7"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gebruiker: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0114 0"/>',
    uit: '<path d="M14 4h4a2 2 0 012 2v12a2 2 0 01-2 2h-4"/><path d="M10 16l-4-4 4-4M6 12h10"/>',
    wissel: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    verzenden: '<path d="M21 3L3 10.5l7 2.5 2.5 7z"/><path d="M10 13L21 3"/>',
    schild: '<path d="M12 3l7.5 3v6c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>',
    camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    microfoon: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3"/>',
    rechtdoor: '<path d="M12 20V5M6.5 10.5L12 5l5.5 5.5"/>',
    rechts: '<path d="M7 20v-7a4 4 0 014-4h8M15 5l4 4-4 4"/>',
    links: '<path d="M17 20v-7a4 4 0 00-4-4H5M9 5L5 9l4 4"/>',
    aankomst: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    herstel: '<path d="M20 12a8 8 0 11-2.4-5.7"/><path d="M20 4v4h-4"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0113 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.5"/>',
    bel: '<path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 004 0"/>',
    tabel: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
    kaart: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    gat: '<path d="M2.5 15c2-.5 3.3-1.6 4.5-3M17 12c1.2-1.4 2.5-2.5 4.5-3"/><circle cx="9.3" cy="10.8" r="1.8"/><circle cx="14.7" cy="13.2" r="1.8"/>',
    opname: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>',
    link: '<rect x="3" y="3" width="11" height="11" rx="3"/><rect x="10" y="10" width="11" height="11" rx="3"/>',
    stekker: '<path d="M9 3v5M15 3v5M6.5 8h11v3a5.5 5.5 0 01-11 0z"/><path d="M12 16.5V21"/>',
    toestemming: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>',
    vergoeding: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5a4.2 4.2 0 100 7M7 10.8h6M7 13.4h6"/>',
    over: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8v.3"/>'
  };
  function ico(n, kl) {
    return '<svg class="ico' + (kl ? ' ' + kl : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (IC[n] || '') + '</svg>';
  }

  /* ---------- Logo: kompasroos (eigen merk, geen Jeep-elementen) ---------- */
  var logoCache = null;
  function logo(kl) {
    if (!logoCache) {
      var p = function (deg, L, w) {
        var t = deg * Math.PI / 180, s = Math.sin(t), c = Math.cos(t);
        var tip = [24 + L * s, 24 - L * c], lp = [24 - w * c, 24 - w * s], rp = [24 + w * c, 24 + w * s];
        var f = function (q) { return r1(q[0]) + ' ' + r1(q[1]); };
        return { l: 'M24 24L' + f(lp) + 'L' + f(tip) + 'Z', r: 'M24 24L' + f(rp) + 'L' + f(tip) + 'Z' };
      };
      var g = '';
      [45, 135, 225, 315].forEach(function (a) { var k = p(a, 13, 3.2); g += '<path d="' + k.l + '" fill="#C9BB9C" fill-opacity=".55"/><path d="' + k.r + '" fill="#C9BB9C" fill-opacity=".3"/>'; });
      [90, 180, 270].forEach(function (a) { var k = p(a, 19.5, 4.4); g += '<path d="' + k.l + '" fill="#EFE3C8"/><path d="' + k.r + '" fill="#8F8670"/>'; });
      var n = p(0, 21, 4.4);
      g += '<path d="' + n.l + '" fill="#F0BD55"/><path d="' + n.r + '" fill="#C98E25"/>';
      logoCache = '<circle cx="24" cy="24" r="21.6" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<path d="M24 1.8v3M46.2 24h-3M24 46.2v-3M1.8 24h3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
        g + '<circle cx="24" cy="24" r="2.4" fill="#1C211F"/>';
    }
    return '<svg class="logo' + (kl ? ' ' + kl : '') + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' + logoCache + '</svg>';
  }
  function woordmerk() { return '<span class="woordmerk">Rit<b>Kompas</b></span>'; }

  /* ---------- Kompasknop: Start / Stop ---------- */
  var bezelCache = null;
  function bezel() {
    if (!bezelCache) {
      var t = '';
      for (var k = 0; k < 72; k++) {
        var a = k * 5 * Math.PI / 180, groot = k % 18 === 0, mid = k % 6 === 0;
        var ra = 94, rb = groot ? 80 : mid ? 85 : 89;
        t += '<line x1="' + r1(100 + Math.sin(a) * ra) + '" y1="' + r1(100 - Math.cos(a) * ra) + '" x2="' + r1(100 + Math.sin(a) * rb) + '" y2="' + r1(100 - Math.cos(a) * rb) + '"' + (groot ? ' class="t-groot"' : mid ? ' class="t-mid"' : '') + '/>';
      }
      var L = function (txt, deg, kl) { var a = deg * Math.PI / 180; return '<text x="' + r1(100 + Math.sin(a) * 70) + '" y="' + r1(100 - Math.cos(a) * 70) + '"' + (kl ? ' class="' + kl + '"' : '') + '>' + txt + '</text>'; };
      bezelCache = '<svg class="bezel" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
        '<circle class="b-ring" cx="100" cy="100" r="98.5"/>' +
        '<g class="b-draai"><g class="b-ticks">' + t + '</g><g class="b-letters">' + L('N', 0, 'b-n') + L('O', 90) + L('Z', 180) + L('W', 270) + '</g></g>' +
        '<path class="b-noord" d="M100 1.5l6 10h-12z"/></svg>';
    }
    return bezelCache;
  }
  function kompasKnop(modus) {
    if (modus === 'stop') {
      return '<button class="kompas kompas--stop" type="button" data-actie="stop-rit" aria-label="Stop rit">' + bezel() +
        '<span class="kompas-kern"><span class="kk-groot">Stop</span><span class="kk-tijd" data-live="duur">0:00</span><span class="kk-km"><span data-live="km">0,0</span> km</span></span></button>';
    }
    if (modus === 'voorbeeld') {
      return '<div class="kompas kompas--stop kompas--voorbeeld" role="img" aria-label="Voorbeeld van de Stop-knop in de iPhone-app">' + bezel() +
        '<span class="kompas-kern"><span class="kk-groot">Stop</span><span class="kk-tijd" data-live="duur">0:00</span><span class="kk-km"><span data-live="km">0,0</span> km</span></span></div>';
    }
    return '<button class="kompas" type="button" data-actie="start-rit" aria-label="Start rit">' + bezel() +
      '<span class="kompas-kern"><span class="kk-klein">Rit</span><span class="kk-groot">Start</span></span></button>';
  }

  /* ---------- Kaart: eigen topografische kaart (SVG) ---------- */
  // Zelfde plekken en routeberekening als de gedeelde kern, zodat routes overal gelijk zijn.
  var PLEK = { 'Thuis': [118, 156], 'Familie': [330, 66], 'Sportclub': [150, 118], 'Bouwmarkt': [212, 184], 'Klant Noord': [286, 40], 'Klant Zuid': [338, 222], 'Leverancier': [236, 120] };
  function zaad(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return function () { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 1000) / 1000; }; }
  function routePunten(van, naar, sleutel, afwijking) {
    var a = PLEK[van] || [60, 200], b = PLEK[naar] || [340, 60];
    var rnd = zaad(sleutel);
    var mx = (a[0] + b[0]) / 2 + (rnd() - 0.5) * 90 * afwijking, my = (a[1] + b[1]) / 2 + (rnd() - 0.5) * 90 * afwijking;
    var pts = [];
    for (var i = 0; i <= 32; i++) {
      var t = i / 32;
      var x = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0];
      var y = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1];
      if (i > 0 && i < 32) { x += (rnd() - 0.5) * 6; y += (rnd() - 0.5) * 6; }
      pts.push([+x.toFixed(1), +y.toFixed(1)]);
    }
    return pts;
  }
  function lijn(pts) { return pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' '); }

  var W = { x0: -200, y0: -340, x1: 600, y1: 600 }, STAP = 8;
  var HEUVELS = [
    [262, 92, 1.0, 44], [48, 34, 0.85, 56], [402, 170, 0.8, 46], [168, -96, 1.25, 76], [20, -220, 0.9, 62],
    [372, -132, 1.05, 70], [70, 372, 0.95, 74], [340, 424, 1.15, 68], [-100, 236, 0.75, 58], [480, 300, 0.85, 56],
    [-124, -44, 0.8, 66], [524, 40, 0.75, 58], [200, 524, 0.9, 78], [520, -260, 0.9, 70], [-150, 480, 0.8, 70],
    [190, 252, -0.7, 92]
  ];
  function hoogte(x, y) {
    var h = 0;
    for (var k = 0; k < HEUVELS.length; k++) { var q = HEUVELS[k], dx = x - q[0], dy = y - q[1]; h += q[2] * Math.exp(-(dx * dx + dy * dy) / (2 * q[3] * q[3])); }
    return h + 0.16 * Math.sin(x / 53 + 1.3) * Math.cos(y / 47 - 0.4) + 0.1 * Math.sin((x + y) / 31) + 0.07 * Math.cos((x - 2 * y) / 23);
  }
  // Hoogtelijnen met 'marching squares', daarna aaneengeregen en afgevlakt.
  var contourCache = null;
  function contouren() {
    if (contourCache) return contourCache;
    var nx = Math.floor((W.x1 - W.x0) / STAP) + 1, ny = Math.floor((W.y1 - W.y0) / STAP) + 1;
    var v = new Float32Array(nx * ny), min = Infinity, max = -Infinity;
    for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) {
      var h = hoogte(W.x0 + i * STAP, W.y0 + j * STAP); v[j * nx + i] = h; if (h < min) min = h; if (h > max) max = h;
    }
    var TAB = { 1: [['L', 'B']], 2: [['B', 'R']], 3: [['L', 'R']], 4: [['T', 'R']], 6: [['T', 'B']], 7: [['T', 'L']], 8: [['T', 'L']], 9: [['T', 'B']], 11: [['T', 'R']], 12: [['L', 'R']], 13: [['R', 'B']], 14: [['L', 'B']] };
    var gewoon = '', index = '', stap = 0.1, n = 0;
    for (var L = Math.ceil(min / stap) * stap; L < max; L += stap, n++) {
      var segs = [];
      for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) {
        var tl = v[j * nx + i], tr = v[j * nx + i + 1], br = v[(j + 1) * nx + i + 1], bl = v[(j + 1) * nx + i];
        var c = (tl > L ? 8 : 0) | (tr > L ? 4 : 0) | (br > L ? 2 : 0) | (bl > L ? 1 : 0);
        if (c === 0 || c === 15) continue;
        var x = W.x0 + i * STAP, y = W.y0 + j * STAP;
        var paren;
        if (c === 5) paren = (tl + tr + br + bl) / 4 > L ? [['L', 'T'], ['R', 'B']] : [['T', 'R'], ['L', 'B']];
        else if (c === 10) paren = (tl + tr + br + bl) / 4 > L ? [['T', 'R'], ['L', 'B']] : [['T', 'L'], ['B', 'R']];
        else paren = TAB[c];
        for (var k = 0; k < paren.length; k++) {
          var pa = rand(paren[k][0]), pb = rand(paren[k][1]);
          segs.push([pa[0], pa[1], pa[2], pb[0], pb[1], pb[2]]);
        }
      }
      var ketens = keten(segs);
      var d = '';
      for (k = 0; k < ketens.length; k++) if (ketens[k].length > 4) d += glad(ketens[k]);
      if (n % 5 === 0) index += d; else gewoon += d;
    }
    function rand(e) {
      if (e === 'T') return [(j * nx + i) * 2, x + STAP * (L - tl) / (tr - tl), y];
      if (e === 'B') return [((j + 1) * nx + i) * 2, x + STAP * (L - bl) / (br - bl), y + STAP];
      if (e === 'L') return [(j * nx + i) * 2 + 1, x, y + STAP * (L - tl) / (bl - tl)];
      return [(j * nx + i + 1) * 2 + 1, x + STAP, y + STAP * (L - tr) / (br - tr)];
    }
    contourCache = { gewoon: gewoon, index: index };
    return contourCache;
  }
  function keten(segs) {
    var per = new Map();
    for (var k = 0; k < segs.length; k++) {
      [segs[k][0], segs[k][3]].forEach(function (key) { var l = per.get(key); if (!l) per.set(key, l = []); l.push(k); });
    }
    var gebruikt = new Uint8Array(segs.length), uit = [];
    function volgende(key) { var l = per.get(key); if (!l) return -1; for (var q = 0; q < l.length; q++) if (!gebruikt[l[q]]) return l[q]; return -1; }
    for (k = 0; k < segs.length; k++) {
      if (gebruikt[k]) continue;
      gebruikt[k] = 1;
      var s = segs[k], pts = [[s[1], s[2]], [s[4], s[5]]], key = s[3], nx;
      while ((nx = volgende(key)) >= 0) { gebruikt[nx] = 1; var t = segs[nx]; if (t[0] === key) { pts.push([t[4], t[5]]); key = t[3]; } else { pts.push([t[1], t[2]]); key = t[0]; } }
      key = s[0];
      while ((nx = volgende(key)) >= 0) { gebruikt[nx] = 1; t = segs[nx]; if (t[0] === key) { pts.unshift([t[4], t[5]]); key = t[3]; } else { pts.unshift([t[1], t[2]]); key = t[0]; } }
      uit.push(pts);
    }
    return uit;
  }
  function glad(pts) {
    var p = pts.length > 8 ? pts.filter(function (_, k) { return k % 2 === 0 || k === pts.length - 1; }) : pts;
    var s = 'M' + r1(p[0][0]) + ' ' + r1(p[0][1]);
    for (var k = 1; k < p.length - 1; k++) {
      s += 'Q' + r1(p[k][0]) + ' ' + r1(p[k][1]) + ' ' + r1((p[k][0] + p[k + 1][0]) / 2) + ' ' + r1((p[k][1] + p[k + 1][1]) / 2);
    }
    var l = p[p.length - 1];
    return s + 'L' + r1(l[0]) + ' ' + r1(l[1]);
  }
  // Organische vlek (bos, zand, meer)
  function vlek(cx, cy, r, sleutel, rek) {
    var rnd = zaad(sleutel), n = 13, pts = [];
    for (var k = 0; k < n; k++) { var a = k / n * Math.PI * 2, rr = r * (0.68 + rnd() * 0.5); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (rek || 0.78)]); }
    var m = function (k) { var p = pts[k % n], q = pts[(k + 1) % n]; return r1((p[0] + q[0]) / 2) + ' ' + r1((p[1] + q[1]) / 2); };
    var s = 'M' + m(0);
    for (k = 1; k <= n; k++) s += 'Q' + r1(pts[k % n][0]) + ' ' + r1(pts[k % n][1]) + ' ' + m(k);
    return s + 'Z';
  }
  var wereldCache = null;
  function wereld() {
    if (wereldCache) return wereldCache;
    var c = contouren(), s = '';
    s += '<defs>' +
      '<radialGradient id="tw-gloed"><stop offset="0" stop-color="#EFE3C8" stop-opacity=".085"/><stop offset="1" stop-color="#EFE3C8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="tw-dal"><stop offset="0" stop-color="#090C0B" stop-opacity=".4"/><stop offset="1" stop-color="#090C0B" stop-opacity="0"/></radialGradient>' +
      '<pattern id="tw-bos" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.3" fill="#A6CF8F" fill-opacity=".34"/><circle cx="7" cy="6.8" r="1" fill="#A6CF8F" fill-opacity=".24"/></pattern>' +
      '<pattern id="tw-zand" width="14" height="8" patternUnits="userSpaceOnUse"><path d="M0 5q3.5-3 7 0t7 0" fill="none" stroke="#E2A93B" stroke-opacity=".26" stroke-width=".9"/></pattern>' +
      '<pattern id="tw-rots" width="13" height="12" patternUnits="userSpaceOnUse"><path d="M2 9.5l3-5 3 5" fill="none" stroke="#C9BB9C" stroke-opacity=".22" stroke-width=".8"/></pattern>' +
      '</defs>';
    s += '<rect x="' + W.x0 + '" y="' + W.y0 + '" width="' + (W.x1 - W.x0) + '" height="' + (W.y1 - W.y0) + '" fill="#1F2623"/>';
    HEUVELS.forEach(function (q) {
      s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + r1(q[3] * 1.9) + '" fill="url(#' + (q[2] > 0 ? 'tw-gloed' : 'tw-dal') + ')"/>';
    });
    // zand en duinen
    [[150, -168, 70, 'z1'], [430, 372, 66, 'z2'], [-96, 420, 60, 'z3'], [470, -40, 46, 'z4']].forEach(function (z) {
      var d = vlek(z[0], z[1], z[2], z[3]); s += '<path d="' + d + '" fill="#E2A93B" fill-opacity=".045"/><path d="' + d + '" fill="url(#tw-zand)"/>';
    });
    // rotsvelden
    [[372, -132, 46, 'r1'], [22, -222, 40, 'r2'], [262, 88, 26, 'r3']].forEach(function (z) { s += '<path d="' + vlek(z[0], z[1], z[2], z[3], 0.9) + '" fill="url(#tw-rots)"/>'; });
    // bos
    [[24, 18, 54, 'b1'], [396, 150, 44, 'b2'], [176, 330, 50, 'b3'], [-70, -120, 60, 'b4'], [300, -210, 52, 'b5'], [520, 200, 48, 'b6'], [-20, 300, 40, 'b7']].forEach(function (z) {
      var d = vlek(z[0], z[1], z[2], z[3]); s += '<path d="' + d + '" fill="#A6CF8F" fill-opacity=".055"/><path d="' + d + '" fill="url(#tw-bos)"/>';
    });
    // water
    s += '<path d="' + vlek(64, -96, 34, 'meer', 0.55) + '" fill="#22383F" stroke="#2F4F59" stroke-width="1.2" vector-effect="non-scaling-stroke"/>';
    var rivier = 'M-210 232C-120 214-60 206 10 222S90 248 132 236 212 230 248 268 300 318 360 322 470 300 610 318';
    s += '<path d="' + rivier + '" fill="none" stroke="#22383F" stroke-width="10" stroke-linecap="round"/>';
    s += '<path d="' + rivier + '" fill="none" stroke="#2F4F59" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".8"/>';
    // hoogtelijnen
    s += '<path d="' + c.gewoon + '" fill="none" stroke="#C9BB9C" stroke-opacity=".17" stroke-width="1" vector-effect="non-scaling-stroke"/>';
    s += '<path d="' + c.index + '" fill="none" stroke="#C9BB9C" stroke-opacity=".32" stroke-width="1.6" vector-effect="non-scaling-stroke"/>';
    // wegen
    var hoofd = 'M-210 162C-100 156 0 146 90 140S180 100 240 118 300 136 340 90 430 56 610 30';
    var klein = 'M120 610C124 420 128 280 126 200S112 120 150 60 230 20 290-10 380-120 420-350' +
      'M200 300C214 220 236 160 236 120M236 120C280 150 320 200 360 270S420 400 470 610' +
      'M-210 70C-100 80 0 90 60 96S120 118 150 118M338 222C380 210 440 230 610 214M286 40C320 0 340-60 330-200';
    var paden = 'M150 118C170 160 190 170 212 184M-60 -40C0 -10 30 -60 70 -40S140 0 150 60M360 270C400 280 430 320 440 372M60 300C90 260 110 220 118 156';
    s += '<path d="' + paden + '" fill="none" stroke="#C9BB9C" stroke-opacity=".28" stroke-width="1.3" stroke-dasharray="1 0" vector-effect="non-scaling-stroke"/>';
    s += '<path d="' + klein + '" fill="none" stroke="#0F1311" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    s += '<path d="' + klein + '" fill="none" stroke="#3B443F" stroke-width="3.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    s += '<path d="' + hoofd + '" fill="none" stroke="#0F1311" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    s += '<path d="' + hoofd + '" fill="none" stroke="#525B55" stroke-width="5.5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>';
    // bebouwing
    s += '<g fill="#EFE3C8" fill-opacity=".2">';
    Object.keys(PLEK).forEach(function (naam) {
      var p = PLEK[naam], rnd = zaad('h' + naam);
      for (var k = 0; k < 4; k++) {
        var bx = p[0] + (rnd() - 0.5) * 22, by = p[1] + (rnd() - 0.5) * 16, bw = 4 + rnd() * 4, bh = 3 + rnd() * 3;
        s += '<rect x="' + r1(bx - bw / 2) + '" y="' + r1(by - bh / 2) + '" width="' + r1(bw) + '" height="' + r1(bh) + '" rx=".6"/>';
      }
    });
    s += '</g>';
    wereldCache = s;
    return s;
  }

  // Formaten: breedte/hoogte in px en het deel van de kaart waar de route moet passen.
  var FORMAAT = {
    vol: { b: 390, h: 844, zicht: [0.08, 0.14, 0.92, 0.42], min: 1.05, max: 2.3 },
    band: { b: 390, h: 330, zicht: [0.08, 0.3, 0.92, 0.84], min: 0.95, max: 2.5 },
    desktop: { b: 980, h: 828, zicht: [0.1, 0.12, 0.9, 0.84], min: 1.5, max: 3.2 }
  };

  /*
   * kaart(o) -> SVG
   * o: { rit, berekend, alleenBerekend, van, naar, formaat, zicht, live (0..1), positie, alle: [ritten], tekent, focusAlles }
   * Opgenomen GPS = doorgetrokken. Berekend = gestippeld en zandkleurig. GPS-gat = open plek met label.
   */
  function kaart(o) {
    o = o || {};
    var f = FORMAAT[o.formaat || 'band'];
    var z = o.zicht || f.zicht;
    var rit = o.rit;
    var van = rit ? rit.van : o.van, naar = rit ? rit.naar : o.naar;
    var sleutel = (rit ? rit.id : 'plan') + van + naar;
    var pts = rit && !o.alleenBerekend && rit.gps !== 'geen' ? routePunten(van, naar, sleutel, 1) : null;
    var ber = (o.berekend || o.alleenBerekend) && van && naar ? routePunten(van, naar, sleutel + 'b', 0.5) : null;
    var live = null;
    if (pts && o.live) { pts = pts.slice(0, Math.round(32 * o.live) + 1); live = pts[pts.length - 1]; }

    var focus = [];
    if (o.focusAlles) focus = Object.keys(PLEK).map(function (k) { return PLEK[k]; });
    else {
      if (pts) focus = focus.concat(pts);
      if (ber) focus = focus.concat(ber);
      if (live) focus.push(PLEK[naar]);
      if (!focus.length && rit) focus = [PLEK[van], PLEK[naar]];
      if (!focus.length) focus = o.positie ? [PLEK[o.positie]] : Object.keys(PLEK).map(function (k) { return PLEK[k]; });
    }
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    focus.forEach(function (p) { if (!p) return; x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    var bw = Math.max(x1 - x0, 150), bh = Math.max(y1 - y0, 100);
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    var sch = Math.min((z[2] - z[0]) * f.b / bw, (z[3] - z[1]) * f.h / bh);
    sch = Math.max(f.min, Math.min(f.max, sch));
    var vw = f.b / sch, vh = f.h / sch;
    var vx = cx - (z[0] + z[2]) / 2 * vw, vy = cy - (z[1] + z[3]) / 2 * vh;
    var px = function (n) { return r1(n / sch * 10) / 10; }; // px -> kaarteenheden

    var titel = o.titel || (rit ? 'Kaartvoorbeeld van ' + van + ' naar ' + naar + (rit.gps === 'gat' ? ', met een GPS-gat van ' + F.km(rit.gatKm) + ' dat niet is aangevuld' : '') :
      (ber ? 'Kaartvoorbeeld met berekende route van ' + van + ' naar ' + naar : 'Kaartvoorbeeld van de omgeving rond ' + (o.positie || 'Thuis')));
    var s = '<svg class="kaart' + (o.tekent ? ' tekent' : '') + '" viewBox="' + r1(vx) + ' ' + r1(vy) + ' ' + r1(vw) + ' ' + r1(vh) + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(titel) + '" focusable="false">';
    s += wereld();

    // Alle ritten zwak (overzicht)
    if (o.alle) {
      s += '<g fill="none" stroke="#7FB8CC" stroke-opacity=".3" stroke-width="' + px(2.5) + '" stroke-linecap="round" stroke-linejoin="round">';
      o.alle.forEach(function (r) { if (rit && r.id === rit.id) return; if (r.gps === 'geen') return; s += '<polyline points="' + lijn(routePunten(r.van, r.naar, r.id + r.van + r.naar, 1)) + '"/>'; });
      s += '</g>';
    }
    // Plaatsnamen
    var fs = px(14), accent = [van, naar, o.positie];
    s += '<g class="k-labels">';
    Object.keys(PLEK).forEach(function (naam) {
      var p = PLEK[naam], acc = accent.indexOf(naam) >= 0, f2 = acc ? px(16) : fs;
      // Label links van de stip als het rechts buiten beeld zou vallen
      var rechts = p[0] + px(14) + naam.length * f2 * 0.62 > vx + vw - px(20);
      s += '<text class="k-plaats' + (acc ? ' k-plaats--accent' : '') + '" x="' + r1(p[0] + (rechts ? -px(14) : px(14))) + '" y="' + r1(p[1] + px(5)) + '" font-size="' + f2 + '" stroke-width="' + px(4) + '" text-anchor="' + (rechts ? 'end' : 'start') + '">' + esc(naam.toUpperCase()) + '</text>';
    });
    s += '</g>';
    // Berekende route (gestippeld)
    if (ber) {
      s += '<polyline class="k-berekend" points="' + lijn(ber) + '" fill="none" stroke="#0F1311" stroke-opacity=".55" stroke-width="' + px(7) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<polyline class="k-berekend" points="' + lijn(ber) + '" fill="none" stroke="#EFE3C8" stroke-width="' + px(3.6) + '" stroke-dasharray="' + px(0.1) + ' ' + px(9) + '" stroke-linecap="round"/>';
    }
    // Opgenomen GPS-route (doorgetrokken)
    var gat = pts && rit.gps === 'gat' && !live;
    var delen = pts ? (gat ? [pts.slice(0, 14), pts.slice(17)] : [pts]) : [];
    delen.forEach(function (deel, k) {
      var kl = 'k-gps' + (k ? ' k-gps--2' : '');
      s += '<polyline class="' + kl + '" pathLength="1" points="' + lijn(deel) + '" fill="none" stroke="#0F1311" stroke-width="' + px(10) + '" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<polyline class="' + kl + '" pathLength="1" points="' + lijn(deel) + '" fill="none" stroke="#7FB8CC" stroke-width="' + px(5.5) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    });
    if (gat) {
      s += '<g class="k-na">';
      [pts[13], pts[17]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + px(6.5) + '" fill="#1F2623" stroke="#F08A5D" stroke-width="' + px(3.5) + '"/>';
      });
      var m = pts[15], tekst = 'GPS-GAT ' + F.getal1(rit.gatKm) + ' KM', lf = px(14), lw = tekst.length * lf * 0.56 + px(16), lh = px(26);
      var ly = m[1] - px(22) - lh;
      s += '<path d="M' + r1(m[0]) + ' ' + r1(m[1] - px(10)) + 'L' + r1(m[0]) + ' ' + r1(ly + lh) + '" stroke="#F08A5D" stroke-width="' + px(2) + '"/>';
      s += '<rect x="' + r1(m[0] - lw / 2) + '" y="' + r1(ly) + '" width="' + r1(lw) + '" height="' + r1(lh) + '" rx="' + px(5) + '" fill="#F08A5D"/>';
      s += '<text class="k-gatlabel" x="' + r1(m[0]) + '" y="' + r1(ly + lh * 0.7) + '" font-size="' + lf + '" text-anchor="middle">' + tekst + '</text>';
      s += '</g>';
    }
    // Begin- en eindpunt
    var a = pts ? pts[0] : ber ? ber[0] : null, b = pts && !live ? pts[pts.length - 1] : (!pts && ber ? ber[ber.length - 1] : null);
    if (a) s += '<circle cx="' + a[0] + '" cy="' + a[1] + '" r="' + px(8) + '" fill="#EFE3C8" stroke="#0F1311" stroke-width="' + px(3.5) + '"/>';
    if (b) s += '<rect class="k-na" x="' + r1(b[0] - px(8)) + '" y="' + r1(b[1] - px(8)) + '" width="' + px(16) + '" height="' + px(16) + '" rx="' + px(3) + '" fill="#EFE3C8" stroke="#0F1311" stroke-width="' + px(3.5) + '"/>';
    if (!pts && !ber && rit) { var pa = PLEK[van], pb = PLEK[naar]; s += '<circle cx="' + pa[0] + '" cy="' + pa[1] + '" r="' + px(8) + '" fill="#EFE3C8" stroke="#0F1311" stroke-width="' + px(3.5) + '"/><rect x="' + r1(pb[0] - px(8)) + '" y="' + r1(pb[1] - px(8)) + '" width="' + px(16) + '" height="' + px(16) + '" rx="' + px(3) + '" fill="#EFE3C8" stroke="#0F1311" stroke-width="' + px(3.5) + '"/>'; }
    // Huidige positie (tijdens de rit) of voorbeeldlocatie
    var pos = live || (o.positie ? PLEK[o.positie] : null);
    if (pos) {
      s += '<circle class="k-pos-ring" cx="' + pos[0] + '" cy="' + pos[1] + '" r="' + px(12) + '" fill="#E2A93B" fill-opacity=".35"/>';
      s += '<circle cx="' + pos[0] + '" cy="' + pos[1] + '" r="' + px(9) + '" fill="#E2A93B" stroke="#0F1311" stroke-width="' + px(3.5) + '"/>';
    }
    return s + '</svg>';
  }

  function legenda(kl) {
    var r = function (svg, tekst) { return '<span class="lg-r"><svg class="lg-lijn" viewBox="0 0 34 12" aria-hidden="true" focusable="false">' + svg + '</svg>' + tekst + '</span>'; };
    return '<div class="legenda' + (kl ? ' ' + kl : '') + '" role="group" aria-label="Kaartlegenda">' +
      r('<path class="lg-gps" d="M3 6h28"/>', 'Opgenomen route (GPS)') +
      r('<path class="lg-ber" d="M3 6h28"/>', 'Berekend (TomTom, later)') +
      r('<path class="lg-gps" d="M3 6h6M25 6h6"/><circle class="lg-gat" cx="11.5" cy="6" r="3.2"/><circle class="lg-gat" cx="22.5" cy="6" r="3.2"/>', 'GPS-gat: open gelaten') +
      '<span class="lg-noot">' + ico('kaart') + RK.KAART_TEKST + '</span></div>';
  }
  function kaartTag(tekst, icoon) { return '<span class="kaart-tag">' + ico(icoon || 'kaart') + esc(tekst || RK.KAART_TEKST) + '</span>'; }
  var noordpijl = '<span class="noord" aria-hidden="true"><span>N</span></span>';

  // Achtergrond met hoogtelijnen voor gewone pagina's
  function topoAchter() {
    var c = contouren();
    return '<div class="topo-achter" aria-hidden="true"><svg viewBox="-80 -140 440 700" preserveAspectRatio="xMidYMid slice" focusable="false">' +
      '<path d="' + c.gewoon + '" fill="none" stroke="#C9BB9C" stroke-opacity=".09" stroke-width="1" vector-effect="non-scaling-stroke"/>' +
      '<path d="' + c.index + '" fill="none" stroke="#C9BB9C" stroke-opacity=".16" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg></div>';
  }

  /* ---------- Terreinlagen met de Willys MB op de horizon ---------- */
  function kubisch(P, t) {
    var u = 1 - t;
    return [u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
      u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1]];
  }
  function kubischD(P, t) {
    var u = 1 - t;
    return [3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]),
      3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1])];
  }
  // Spoor in perspectief: smaller naar achteren, met bandenprofiel
  function spoor(P, w0, w1) {
    var L = [], R = [], prof = '', N = 26;
    for (var k = 0; k <= N; k++) {
      var t = k / N, p = kubisch(P, t), d = kubischD(P, t), len = Math.hypot(d[0], d[1]) || 1;
      var nx = -d[1] / len, ny = d[0] / len, w = w0 + (w1 - w0) * t;
      L.push(r1(p[0] + nx * w) + ' ' + r1(p[1] + ny * w)); R.unshift(r1(p[0] - nx * w) + ' ' + r1(p[1] - ny * w));
      if (k > 0 && k < N && k % 1 === 0) {
        var sc = (w / w0) * 1.3, hoek = Math.atan2(d[1], d[0]) * 180 / Math.PI;
        prof += '<path d="M-3.4 -3.6L0 0L-3.4 3.6" transform="translate(' + r1(p[0]) + ' ' + r1(p[1]) + ') rotate(' + r1(hoek) + ') scale(' + sc.toFixed(2) + ')"/>';
      }
    }
    return { vlak: 'M' + L.join('L') + 'L' + R.join('L') + 'Z', profiel: prof };
  }
  function horizon(o) {
    o = o || {};
    var id = uid(), ex = o.hoog || 0, y0 = -ex;
    var titel = o.willys ? 'Tekening: een Willys MB als silhouet op de horizon, met rotsen, zandduinen en een modderspoor in de schemering'
      : 'Tekening: rotsen, zandduinen en een modderspoor in de schemering';
    var vb = o.vb || ('0 ' + y0 + ' 800 ' + (460 + ex));
    var s = '<svg class="horizon' + (o.intro ? ' intro' : '') + '" viewBox="' + vb + '" preserveAspectRatio="' + (o.par || 'xMidYMax slice') + '" role="img" aria-label="' + titel + '" focusable="false">';
    s += '<defs>' +
      '<linearGradient id="lu' + id + '" gradientUnits="userSpaceOnUse" x1="0" y1="' + (y0 - 20) + '" x2="0" y2="350"><stop offset="0" stop-color="#111614"/><stop offset=".55" stop-color="#1E2420"/><stop offset=".82" stop-color="#3B3223"/><stop offset="1" stop-color="#7A5226"/></linearGradient>' +
      '<radialGradient id="gl' + id + '" gradientUnits="userSpaceOnUse" cx="474" cy="300" r="320"><stop offset="0" stop-color="#F2B35A" stop-opacity=".5"/><stop offset=".3" stop-color="#C98A3A" stop-opacity=".2"/><stop offset="1" stop-color="#C98A3A" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="d1' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E4B30"/><stop offset="1" stop-color="#2E271D"/></linearGradient>' +
      '<linearGradient id="d2' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A6040"/><stop offset=".6" stop-color="#4A3B28"/><stop offset="1" stop-color="#2A231A"/></linearGradient>' +
      '</defs>';
    s += '<rect x="-20" y="' + (y0 - 20) + '" width="840" height="' + (500 + ex) + '" fill="url(#lu' + id + ')"/>';
    // sterren
    var rnd = zaad('sterren' + ex);
    s += '<g fill="#EFE3C8">';
    for (var k = 0; k < 46; k++) { var sy = y0 + rnd() * (ex + 200); if (sy > 210) continue; s += '<circle cx="' + r1(rnd() * 800) + '" cy="' + r1(sy) + '" r="' + (0.6 + rnd() * 0.9).toFixed(2) + '" opacity="' + (0.15 + rnd() * 0.45 * (1 - (sy - y0) / (ex + 220))).toFixed(2) + '"/>'; }
    s += '</g>';
    s += '<rect x="-20" y="' + (y0 - 20) + '" width="840" height="' + (500 + ex) + '" fill="url(#gl' + id + ')"/>';
    s += '<g class="zon"><circle cx="474" cy="300" r="54" fill="#F2B35A" opacity=".14"/><circle cx="474" cy="300" r="30" fill="#F0B65C"/></g>';
    // verre bergen, met een dal waar de zon in zakt
    s += '<g class="laag laag--ver"><path d="M-20 300L40 284L80 292L124 262L160 276L204 250L244 270L280 262L320 280L360 270L404 292L440 304L474 308L508 302L544 284L584 262L622 276L664 250L708 268L752 256L820 272V390H-20Z" fill="#37352C"/>' +
      '<path d="M124 262L160 276L204 250M584 262L622 276L664 250" fill="none" stroke="#E2A93B" stroke-opacity=".18" stroke-width="1.2"/></g>';
    // tafelbergen met gesteentelagen
    s += '<g class="laag laag--mesa"><path d="M-20 340L18 336L40 302L54 288L150 286L164 300L190 334L240 340L560 342L600 338L616 306L630 296L706 294L718 308L742 336L820 340V400H-20Z" fill="#2A2B25"/>' +
      '<path d="M56 294H148M50 302H156M45 310H164M40 318H172M34 326H180M632 302H704M626 310H710M621 318H718M617 326H726M612 334H734" stroke="#3E3D33" stroke-width="1.6"/>' +
      '<path d="M54 288L150 286M630 296L706 294" stroke="#E2A93B" stroke-opacity=".3" stroke-width="1.5"/></g>';
    // bergrug waar de Willys op staat
    var rug = 'M-20 352C110 340 220 346 330 338C420 331 520 334 600 343C680 351 740 347 820 353';
    s += '<g class="laag laag--rug"><path d="' + rug + 'V480H-20Z" fill="#171C1A"/><path d="' + rug + '" fill="none" stroke="#E2A93B" stroke-opacity=".42" stroke-width="1.6"/></g>';
    if (o.willys) {
      var wb = o.willysB || 176, sc = wb / 556, wx = 476 - wb * 0.5, wy = 335 - 296 * sc;
      var w = RK.willys({ stijl: 'silhouet', klasse: 'willys' }).replace(/^<svg/, '<svg x="' + r1(wx) + '" y="' + r1(wy) + '" width="' + r1(wb) + '" height="' + r1(300 * sc) + '"');
      s += '<g class="willys-rij" style="color:#0E1210">' + w + '</g>';
    }
    if (o.paal) {
      s += '<g class="laag laag--rug"><rect x="452" y="292" width="5" height="44" fill="#0E1210"/><path d="M430 296H486L496 305L486 314H430Z" fill="#E2A93B"/><path d="M438 305H478" stroke="#1C211F" stroke-width="2.4" stroke-dasharray="5 4"/></g>';
    }
    // duinen
    var duin1 = 'M-20 384C80 364 170 366 252 380C334 394 410 372 482 364C560 356 652 372 820 366';
    var duin2 = 'M-20 414C100 394 222 400 322 416C422 432 522 406 622 400C702 395 762 404 820 402';
    s += '<g class="laag laag--duin"><path d="' + duin1 + 'V480H-20Z" fill="url(#d1' + id + ')"/><path d="' + duin1 + '" fill="none" stroke="#E2A93B" stroke-opacity=".4" stroke-width="1.5"/>' +
      '<path d="M50 390q40-9 84-1M150 398q38-7 76 1M520 376q42-9 86-3M640 384q38-7 78-1M300 394q30-6 62 1" fill="none" stroke="#EFE3C8" stroke-opacity=".12" stroke-width="1.2"/>' +
      '<path d="' + duin2 + 'V480H-20Z" fill="url(#d2' + id + ')"/><path d="' + duin2 + '" fill="none" stroke="#F0BD55" stroke-opacity=".5" stroke-width="1.6"/>' +
      '<path d="M20 426q50-10 104-2M160 432q46-8 96 2M470 424q50-10 104-4M610 420q44-7 92-1M360 438q40-6 80 2" fill="none" stroke="#EFE3C8" stroke-opacity=".14" stroke-width="1.3"/></g>';
    // modderspoor met bandenprofiel
    var sA = spoor([[-40, 476], [150, 446], [330, 420], [566, 400]], 9, 2.4);
    var sB = spoor([[60, 486], [240, 452], [400, 426], [590, 404]], 10, 2.6);
    s += '<g class="laag laag--spoor">' +
      '<ellipse cx="256" cy="440" rx="58" ry="8.5" fill="#9C5B3B" opacity=".8"/><path d="M220 438q22-4 46-1" stroke="#E3A07C" stroke-opacity=".55" stroke-width="1.4" fill="none"/>' +
      '<path d="' + sA.vlak + '" fill="#261C16"/><path d="' + sB.vlak + '" fill="#261C16"/>' +
      '<g fill="none" stroke="#A0704F" stroke-opacity=".75" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + sA.profiel + sB.profiel + '</g>' +
      '<ellipse cx="420" cy="424" rx="22" ry="3.5" fill="#9C5B3B" opacity=".6"/><ellipse cx="120" cy="462" rx="30" ry="5" fill="#9C5B3B" opacity=".55"/></g>';
    // rotsen op de voorgrond
    s += '<g class="laag laag--rots">' +
      '<path d="M-20 480L-20 418L18 400L44 396L66 412L84 438L98 480Z" fill="#1F201C"/><path d="M18 400L36 430L44 396Z" fill="#34352F"/><path d="M44 396L36 430L66 412Z" fill="#292A25"/>' +
      '<path d="M-20 418L18 400L44 396L66 412" fill="none" stroke="#E2A93B" stroke-opacity=".5" stroke-width="1.6"/>' +
      '<path d="M98 480L106 456L124 448L140 460L146 480Z" fill="#24251F"/><path d="M106 456L124 448L140 460" fill="none" stroke="#E2A93B" stroke-opacity=".35" stroke-width="1.3"/>' +
      '<path d="M688 480L700 442L728 420L758 414L784 426L806 448L820 480Z" fill="#1F201C"/><path d="M728 420L742 448L758 414Z" fill="#34352F"/><path d="M758 414L742 448L784 426Z" fill="#292A25"/>' +
      '<path d="M700 442L728 420L758 414L784 426L806 448" fill="none" stroke="#E2A93B" stroke-opacity=".5" stroke-width="1.6"/>' +
      '<path d="M598 400L604 388L618 383L630 391L633 400Z" fill="#2A2A25"/><path d="M604 388L618 383L630 391" fill="none" stroke="#E2A93B" stroke-opacity=".35" stroke-width="1.2"/></g>';
    return s + '</svg>';
  }

  /* ---------- Kleine bouwstenen ---------- */
  function protoRegel() { return '<p class="proto">' + ico('info') + '<span>' + RK.PROTOTYPE_TEKST + '</span></p>'; }
  var SOORT_ICO = { zakelijk: 'koffer', prive: 'huis', open: 'vraag' };
  function soortBadge(s) { return '<span class="badge badge--' + s + '">' + ico(SOORT_ICO[s] || 'vraag') + RK.SOORT[s].label + '</span>'; }
  var STATUS_ICO = { opname: 'opname', lokaal: 'telefoon', wacht: 'klok', ontvangen: 'wolkCheck', controle: 'let' };
  function statusBadge(st, kort) { var S = RK.STATUS[st]; return '<span class="badge badge--' + st + '">' + ico(STATUS_ICO[st]) + (kort ? S.kort : S.label) + '</span>'; }
  function gatBadge(r) { return r.gps === 'gat' ? '<span class="badge badge--gat">' + ico('gat') + 'GPS-gat</span>' : r.gps === 'geen' ? '<span class="badge">' + ico('potlood') + 'Handmatig</span>' : ''; }
  function melding(o) {
    var attr = o.rit ? ' data-rit="' + o.rit + '" data-ga="' + (o.ga || 'rit') + '"' : ' data-ga="' + o.ga + '"';
    return '<a class="melding melding--' + (o.toon || 'let') + '" href="#' + (o.ga || 'rit') + '"' + attr + '><span class="m-ico">' + ico(o.icoon) + '</span>' +
      '<span class="m-tekst"><b>' + o.titel + '</b>' + (o.sub ? '<span>' + o.sub + '</span>' : '') + '</span>' + ico('verder', 'm-pijl') + '</a>';
  }
  function rijLink(o) {
    return '<a class="rij-link" href="#' + o.ga + '" data-ga="' + o.ga + '">' + ico(o.icoon) + '<span class="m-tekst"><b>' + o.titel + '</b>' + (o.sub ? '<span>' + o.sub + '</span>' : '') + '</span>' + ico('verder', 'm-pijl') + '</a>';
  }
  function ritKaartje(r) {
    return '<a class="ritkaart" href="#rit" data-rit="' + r.id + '"><span class="rk-route">' + esc(r.van) + ' → ' + esc(r.naar) + '</span>' +
      '<span class="rr-km">' + F.getal1(r.km) + '<small>km</small></span>' +
      '<span class="rk-meta">' + ritDatum(r) + ' · ' + r.start + '–' + r.eind + '</span>' +
      '<span class="badges">' + soortBadge(r.soort) + statusBadge(r.status, true) + gatBadge(r) + '</span></a>';
  }
  function ritRij(r, o) {
    o = o || {};
    return '<a class="rit-rij" href="#rit" data-rit="' + r.id + '"' + (o.ga ? ' data-ga="' + o.ga + '"' : '') + (o.gekozen ? ' aria-current="true"' : '') + '>' +
      '<span class="rr-tijd"><span>' + r.start + '</span><span>' + r.eind + '</span></span>' +
      '<span class="rr-midden"><span class="rr-route">' + esc(r.van) + ' <span class="pijl">→</span> ' + esc(r.naar) + '</span>' +
      (r.doel ? '<span class="rr-doel">' + esc(r.doel) + '</span>' : '') +
      '<span class="badges">' + soortBadge(r.soort) + statusBadge(r.status, true) + gatBadge(r) + '</span></span>' +
      '<span class="rr-km">' + F.getal1(r.km) + '<small>km</small></span></a>';
  }
  function ritLijst(lijst, o) {
    if (!lijst.length) return '<p class="leeg-lijst">Geen ritten met dit filter.</p>';
    var h = '', dag = null;
    lijst.forEach(function (r) {
      if (r.datum !== dag) { if (dag) h += '</div>'; dag = r.datum; h += '<h3 class="dag-kop">' + (r.datum === D.vandaag ? 'Vandaag' : datumZonderJaar(r.datum)) + '</h3><div class="rit-lijst">'; }
      h += ritRij(r, o);
    });
    return h + '</div>';
  }
  function ladder(stappen, huidig, labels, subs) {
    var idx = stappen.indexOf(huidig), laatste = idx === stappen.length - 1;
    return '<ol class="ladder" style="--n:' + stappen.length + '">' + stappen.map(function (s, i) {
      var klaar = i < idx || (laatste && i === idx), nu = i === idx;
      var kl = 'ld' + (klaar ? ' ld--klaar' : '') + (nu ? ' ld--nu' : '');
      return '<li class="' + kl + '"' + (nu ? ' aria-current="step"' : '') + '><span class="ld-punt">' + (klaar ? ico('check') : '') + '</span>' +
        '<span class="ld-tekst">' + labels[s] + (subs && subs[s] ? '<span class="ld-sub">' + subs[s] + '</span>' : '') + '</span>' +
        '<span class="vh">' + (klaar ? ' (gedaan)' : nu ? ' (nu)' : ' (nog niet)') + '</span></li>';
    }).join('') + '</ol>';
  }
  var RIT_LABELS = { lokaal: 'Lokaal bewaard', wacht: 'Wacht op verzending', ontvangen: 'Centraal ontvangen' };
  function ritLadder(r) { return ladder(['lokaal', 'wacht', 'ontvangen'], r.status === 'controle' ? 'ontvangen' : r.status, RIT_LABELS); }
  function vink(o) {
    return '<label class="vink' + (o.uit ? ' vink--uit' : '') + '"><input type="checkbox"' + (o.aan ? ' checked' : '') + (o.uit ? ' disabled' : '') + (o.wissel ? ' data-wissel="' + o.wissel + '"' : '') + (o.naam ? ' name="' + o.naam + '"' : '') + '>' +
      '<span class="vink-vak" aria-hidden="true">' + ico('check') + '</span><span class="vink-tekst"><b>' + o.titel + '</b>' + (o.sub ? '<span>' + o.sub + '</span>' : '') + '</span></label>';
  }
  function bevestiging() {
    if (!staat.melding) return '';
    var m = staat.melding; staat.melding = null;
    return '<div class="notitie notitie--mos" role="status">' + ico('check') + '<p>' + m + '</p></div>';
  }
  function telTekst(n) { var s = String(n).padStart(6, '0'), voor = true; return s.split('').map(function (c) { if (c !== '0') voor = false; return '<span' + (voor ? ' class="tl-voor"' : '') + '>' + c + '</span>'; }).join(''); }
  function teller(n) { return '<span class="teller" role="img" aria-label="Tellerstand ' + F.teller(n) + ' kilometer">' + telTekst(n) + '</span><span class="teller-eenheid" aria-hidden="true">KM</span>'; }

  /* ---------- Schermvormen ---------- */
  function thuisId(ctx) { return RK.rit.actief && ctx.vorm !== 'web' ? 'home-rit' : 'home'; }
  function tabbalk(ctx, actief) {
    var items = [[thuisId(ctx), 'home', ctx.vorm === 'web' ? 'Overzicht' : 'Rit', 'kompas'], ['ritten', 'ritten', 'Ritten', 'ritten'], ['declaratie', 'declaratie', 'Declaratie', 'declaratie'], ['jeep', 'jeep', 'Mijn Jeep', 'meter']];
    return '<nav class="tabbalk" aria-label="Hoofdmenu">' + items.map(function (it) {
      var loopt = it[1] === 'home' && RK.rit.actief && ctx.vorm !== 'web';
      return '<a class="tab" href="#' + it[0] + '" data-ga="' + it[0] + '"' + (actief === it[1] ? ' aria-current="page"' : '') + '>' + ico(it[3]) + '<span>' + it[2] + (loopt ? '<span class="vh"> (rit loopt)</span>' : '') + '</span>' +
        (loopt ? '<span class="tab-stip" aria-hidden="true"></span>' : '') + '</a>';
    }).join('') + '</nav>';
  }
  function kopMobiel(ctx, o) {
    o = o || {};
    var links = o.terug
      ? '<a class="knop-rond" href="#' + o.terug + '" data-ga="' + o.terug + '" aria-label="Terug naar ' + esc(o.terugLabel || 'vorige scherm') + '">' + ico('terug') + '</a>'
      : '<a class="merk" href="#' + thuisId(ctx) + '" data-ga="' + thuisId(ctx) + '" aria-label="RitKompas, naar ' + (ctx.vorm === 'web' ? 'Overzicht' : 'Rit') + '">' + logo() + woordmerk() + '</a>';
    var titel = o.kopTitel ? '<span class="kop-titel">' + esc(o.kopTitel) + '</span>' : '';
    var inst = o.geenInstellingen ? '' : '<a class="knop-rond" href="#instellingen" data-ga="instellingen" aria-label="Instellingen"' + (o.actief === 'instellingen' ? ' aria-current="page"' : '') + '>' + ico('instellingen') + '</a>';
    return '<header class="kop">' + links + '<span class="kop-vul">' + titel + '</span>' + inst + '</header>';
  }
  function topbalk(ctx, actief) {
    var items = [['home', 'Overzicht', 'kompas'], ['ritten', 'Ritten', 'ritten'], ['declaratie', 'Declaratie', 'declaratie'], ['jeep', 'Mijn Jeep', 'meter']];
    return '<header class="topbalk"><a class="merk" href="#home" data-ga="home" aria-label="RitKompas, naar Overzicht">' + logo() + woordmerk() + '</a>' +
      '<nav class="topnav" aria-label="Hoofdmenu">' + items.map(function (it) {
        return '<a href="#' + it[0] + '" data-ga="' + it[0] + '"' + (actief === it[0] ? ' aria-current="page"' : '') + '>' + ico(it[2]) + it[1] + '</a>';
      }).join('') + '</nav>' +
      '<div class="topbalk-rechts"><span class="proto-tag">' + ico('info') + 'Prototype · voorbeeldgegevens</span>' +
      '<a class="topknop" href="#instellingen" data-ga="instellingen"' + (actief === 'instellingen' ? ' aria-current="page"' : '') + '>' + ico('instellingen') + 'Instellingen</a>' +
      '<span class="topgebruiker"><span class="avatar" aria-hidden="true">JV</span>' + esc(D.gebruiker.voornaam) + '</span></div></header>';
  }
  // Mobiel, kaart over het hele scherm
  function lytVol(ctx, o) {
    return '<div class="s s-vol' + (o.klasse ? ' ' + o.klasse : '') + '">' +
      '<div class="kaart-vol">' + o.kaart + '</div><div class="kaart-waas" aria-hidden="true"></div>' +
      kopMobiel(ctx, {}) +
      (o.chips ? '<div class="kaart-chips">' + o.chips + '</div>' : '') +
      '<div class="vol-inhoud"><div class="vol-ruimte"></div>' + (o.knop ? '<div class="draai-rij">' + o.knop + '</div>' : '') +
      '<main class="sheet"><div class="greep" aria-hidden="true"></div>' + o.sheet + '</main></div>' +
      tabbalk(ctx, o.actief) + '</div>';
  }
  // Mobiel, kaartstrook bovenin
  function lytBand(ctx, o) {
    return '<div class="s s-band"><div class="band">' + o.kaart + kopMobiel(ctx, o) + noordpijl + '</div>' +
      '<main class="sheet"><div class="greep" aria-hidden="true"></div>' + o.sheet + '</main>' + tabbalk(ctx, o.actief) + '</div>';
  }
  // Mobiel, gewone pagina
  function lytPagina(ctx, o) {
    return '<div class="s s-pagina' + (o.zonderTabs ? ' s-pagina--zonder-tabs' : '') + '">' + topoAchter() + kopMobiel(ctx, o) +
      '<main class="inhoud">' + o.html + '</main>' + (o.zonderTabs ? '' : tabbalk(ctx, o.actief)) + '</div>';
  }
  // Desktop: paneel links, grote kaart rechts
  function lytDKaart(ctx, o) {
    return '<div class="d">' + topbalk(ctx, o.actief) + '<div class="d-kaart"><main class="paneel">' + o.paneel + '</main>' +
      '<div class="d-kaartvlak' + (o.dim ? ' d-dim' : '') + '">' + o.kaart + (o.overlays || '') + noordpijl + '</div></div></div>';
  }
  // Desktop: brede panelen
  function lytDBreed(ctx, o) {
    return '<div class="d">' + topoAchter() + topbalk(ctx, o.actief) + '<main class="d-breed">' + o.html + '</main></div>';
  }
  function dKaart(o) { o.formaat = 'desktop'; return kaart(o); }

  /* ---------- Gegevens ---------- */
  function nov() { return RK.ritten({ maand: '2026-11' }); }
  function openRitten() { return RK.ritten({ soort: 'open' }); }
  function laatsteRit() { return RK.ritten()[0]; }
  function zorgGeschiedenis(r) {
    if (D.geschiedenis[r.id] && D.geschiedenis[r.id].length) return D.geschiedenis[r.id];
    var h = [{ wanneer: r.datum + ' ' + r.eind, wie: 'RitKompas', wat: r.gps === 'geen' ? 'Rit handmatig toegevoegd' : 'Rit opgenomen met GPS', oud: null, nieuw: F.km(r.km) + ', ' + r.start + '–' + r.eind }];
    if (r.soort !== 'open' && r.id !== 'nieuw' && r.gps !== 'geen') {
      var t = r.eind.split(':'), m = (+t[0] * 60 + +t[1] + 2);
      h.push({ wanneer: r.datum + ' ' + String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), wie: r.bestuurder, wat: 'Soort gekozen', oud: 'Nog kiezen', nieuw: RK.SOORT[r.soort].label });
    }
    D.geschiedenis[r.id] = h;
    return h;
  }
  function wanneer(s) { var p = s.split(' '); return (p[0] === D.vandaag ? 'vandaag' : F.datum(p[0])) + ' ' + p[1]; }
  function tijdlijn(h) {
    return '<ol class="tijdlijn">' + h.map(function (x) {
      var wijz = '';
      if (x.oud !== null && x.oud !== undefined) wijz += '<span class="tl-oud"><span class="vh">oud: </span>' + (x.oud === '' ? '(leeg)' : esc(x.oud)) + '</span>' + ico('pijlR');
      wijz += '<span class="tl-nieuw"><span class="vh">nieuw: </span>' + esc(x.nieuw) + '</span>';
      return '<li class="tl-item' + (x.wie !== 'RitKompas' ? ' tl-item--jan' : '') + (x.vers ? ' tl-item--nieuw' : '') + '"><div class="tl-wat">' + esc(x.wat) + '</div>' +
        '<div class="tl-wijz">' + wijz + '</div><div class="tl-meta">' + esc(x.wie) + ' · ' + wanneer(x.wanneer) + '</div>' +
        (x.reden ? '<div class="tl-reden">Reden: ' + esc(x.reden) + '</div>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function totalenBlok(t) {
    var tot = t.km || 1, pct = function (n) { return (n / tot * 100).toFixed(1) + '%'; };
    var cel = function (kl, label, km, n, stip) { return '<div class="totaal' + kl + '"><dt>' + (stip ? '<span class="stip ' + stip + '" aria-hidden="true"></span>' : '') + label + '</dt><dd>' + F.getal1(km) + ' <small>km · ' + meer(n, 'rit', 'ritten') + '</small></dd></div>'; };
    return '<div class="strata" aria-hidden="true"><div class="strata-balk"><span class="sb-zak" style="width:' + pct(t.zakelijk) + '"></span><span class="sb-prive" style="width:' + pct(t.prive) + '"></span><span class="sb-open" style="width:' + pct(t.open) + '"></span></div></div>' +
      '<dl class="totalen">' + cel('', 'Zakelijk', t.zakelijk, t.aantalZakelijk, 'sb-zak') + cel('', 'Privé', t.prive, t.aantalPrive, 'sb-prive') +
      cel('', 'Nog kiezen', t.open, t.aantalOpen, 'sb-open') + cel(' totaal--totaal', 'Totaal', t.km, t.aantal) + '</dl>';
  }
  function meldingen() {
    var h = '', open = openRitten(), a = RK.aansluiting();
    if (open.length === 1) h += melding({ toon: 'vraag', icoon: 'vraag', titel: '1 rit nog kiezen', sub: 'Privé of zakelijk? ' + ritDatum(open[0]) + ', ' + esc(open[0].van) + ' → ' + esc(open[0].naar), rit: open[0].id });
    else if (open.length > 1) h += melding({ toon: 'vraag', icoon: 'vraag', titel: open.length + ' ritten nog kiezen', sub: 'Privé of zakelijk?', ga: 'ritten' });
    if (Math.abs(a.verschil) >= 1) h += melding({ toon: 'let', icoon: 'meter', titel: F.km(Math.abs(a.verschil)) + ' verschil met teller', sub: 'Teller ' + F.getal(a.tellerKm) + ' km · ritten ' + F.km(a.gpsKm), ga: 'jeep' });
    var gat = RK.ritten({ status: 'controle' }).filter(function (r) { return r.gps === 'gat'; });
    if (gat.length) h += melding({ toon: 'gps', icoon: 'gat', titel: 'GPS-gat nakijken', sub: ritDatum(gat[0]) + ', ca. ' + F.km(gat[0].gatKm) + ' zonder ontvangst', rit: gat[0].id });
    return h;
  }

  /* ================= Schermen ================= */
  var R = {};

  /* ----- Aanmelden ----- */
  function introNu() { var ja = !RK.schoon && !rustig() && !staat.introGezien; if (ja) staat.introGezien = true; return ja; }
  function aanmeldFormulier() {
    return '<form class="formulier" data-na="home" novalidate>' +
      '<div class="veld"><label for="email">E-mailadres</label><input class="invoer" id="email" name="email" type="email" autocomplete="username" inputmode="email" value="' + esc(D.gebruiker.email) + '"></div>' +
      '<div class="veld"><label for="ww">Wachtwoord</label><div class="ww-rij"><input class="invoer" id="ww" name="ww" type="password" autocomplete="current-password" value="voorbeeld123">' +
      '<button class="ww-toon" type="button" data-actie="toon-ww" aria-pressed="false" aria-controls="ww">' + ico('oog') + '<span>Tonen</span></button></div></div>' +
      vink({ titel: 'Ingelogd blijven', sub: 'Je hoeft niet elke keer opnieuw in te loggen.', aan: true, naam: 'blijven' }) +
      '<button class="knop knop--hoofd" type="submit">Inloggen</button>' +
      '<a class="link-rij" href="#wachtwoord" data-ga="wachtwoord">Wachtwoord vergeten?</a></form>';
  }
  R.aanmelden = function (ctx) {
    var intro = introNu();
    var overslaan = intro ? '<button class="knop-overslaan" type="button" data-actie="overslaan">Overslaan</button>' : '';
    var onder = '<p class="disclaimer">RitKompas is een eigen app en niet verbonden aan Jeep of Stellantis.</p>' + protoRegel();
    if (ctx.breed) {
      return '<div class="d-intro"><main class="d-intro-paneel"><div class="merk-groot">' + logo() + woordmerk() + '</div>' +
        '<h1>Aanmelden</h1><p class="meta" style="margin-top:10px">Ritten vastleggen, eerlijk en eenvoudig.</p>' + aanmeldFormulier() + onder + '</main>' +
        '<div class="d-intro-beeld">' + horizon({ willys: true, intro: intro, hoog: 320, willysB: 220 }) +
        '<div class="d-intro-tekst"><p>Elke rit<br>op de kaart.<br><span>Jij kiest</span><br>privé of zakelijk.</p></div>' + overslaan + '</div></div>';
    }
    return '<div class="s s-intro"><div class="intro-beeld">' + horizon({ willys: true, intro: intro }) +
      '<div class="intro-merk">' + logo() + woordmerk() + '</div>' +
      '<p class="intro-slogan">Elke rit op de kaart.<br>Jij kiest: privé of zakelijk.</p>' + overslaan + '</div>' +
      '<main class="sheet"><h1>Aanmelden</h1>' + aanmeldFormulier() + onder + '</main></div>';
  };
  function aanmeldSchil(ctx, inhoud) {
    if (ctx.breed) {
      return '<div class="d-intro"><main class="d-intro-paneel"><div class="merk-groot">' + logo() + woordmerk() + '</div>' + inhoud + protoRegel() + '</main>' +
        '<div class="d-intro-beeld">' + horizon({ hoog: 320, paal: true }) + '</div></div>';
    }
    return '<div class="s s-intro s-intro--laag"><div class="intro-beeld">' + horizon({ paal: true }) +
      '<div class="intro-merk">' + logo() + woordmerk() + '</div></div><main class="sheet">' + inhoud + protoRegel() + '</main></div>';
  }
  R.wachtwoord = function (ctx) {
    return aanmeldSchil(ctx, '<h1>Wachtwoord vergeten</h1><p class="meta" style="margin-top:10px">Vul je e-mailadres in. Je krijgt een mail om een nieuw wachtwoord te kiezen.</p>' +
      '<form class="formulier" data-na="wachtwoord-verstuurd" novalidate><div class="veld"><label for="email2">E-mailadres</label><input class="invoer" id="email2" type="email" autocomplete="username" inputmode="email" value="' + esc(D.gebruiker.email) + '"></div>' +
      '<button class="knop knop--hoofd" type="submit">' + ico('mail') + 'Stuur herstelmail</button>' +
      '<a class="link-rij" href="#aanmelden" data-ga="aanmelden">' + ico('terug') + 'Terug naar aanmelden</a></form>');
  };
  R['wachtwoord-verstuurd'] = function (ctx) {
    return aanmeldSchil(ctx, '<p class="bordje bordje--mos">' + ico('mail') + 'Verstuurd</p><h1>Kijk in je mail</h1>' +
      '<p style="margin-top:14px;font-size:1.1875rem">Als dit adres bij ons bekend is, krijg je binnen enkele minuten een mail.</p>' +
      '<p class="meta" style="margin-top:10px">Niets gekregen? Kijk ook bij ongewenste mail.</p>' +
      '<div class="knoppen"><a class="knop knop--hoofd" href="#aanmelden" data-ga="aanmelden">Terug naar aanmelden</a></div>');
  };

  /* ----- Home vóór de rit ----- */
  R.home = function (ctx) {
    var laatste = laatsteRit();
    var web = ctx.vorm === 'web';
    var t = RK.totalen(nov());
    var autoStart = rijLink({ ga: 'instellingen', icoon: 'link', titel: 'Automatisch starten', sub: 'Via Apple Opdrachten · nog niet ingesteld' });
    var routeLink = rijLink({ ga: 'route', icoon: 'kaart', titel: 'Route plannen', sub: 'Kaartvoorbeeld · TomTom volgt later' });
    if (ctx.breed) {
      var p = '<p class="bordje bordje--stil">' + ico('kompas') + F.datumLang(D.vandaag) + '</p><h1>Overzicht</h1>' +
        '<div class="knoppen"><button class="knop knop--hoofd" type="button" data-actie="handmatig">' + ico('plus') + 'Rit handmatig toevoegen</button></div>' +
        '<div class="notitie">' + ico('telefoon') + '<p><b>Ritten opnemen gaat in de iPhone-app.</b> Een website kan niet op de achtergrond je route bijhouden.</p></div>' +
        '<h2 class="kopje">Even nakijken</h2>' + meldingen() +
        '<h2 class="kopje">November 2026</h2>' + totalenBlok(t) +
        '<h2 class="kopje">Laatste ritten</h2><div class="rit-lijst">' + RK.ritten().slice(0, 3).map(function (r) { return ritRij(r); }).join('') + '</div>' +
        '<div class="knoppen"><a class="knop knop--tweede" href="#ritten" data-ga="ritten">Alle ritten</a></div>' + routeLink + protoRegel();
      var ov = '<div class="kv-boven"><div class="kaartkaart"><p class="bordje">' + ico('ritten') + 'Laatste rit</p><h2>' + esc(laatste.van) + ' → ' + esc(laatste.naar) + '</h2>' +
        '<p class="meta">' + ritDatum(laatste) + ' · ' + laatste.start + '–' + laatste.eind + ' · <b>' + F.km(laatste.km) + '</b></p>' +
        '<div class="badges" style="margin-top:10px">' + soortBadge(laatste.soort) + statusBadge(laatste.status, true) + '</div>' +
        '<div class="knoppen"><a class="knop knop--tweede" href="#rit" data-rit="' + laatste.id + '">Rit bekijken</a></div></div></div>' +
        '<div class="kv-links">' + legenda() + '</div>';
      return lytDKaart(ctx, { actief: 'home', paneel: p, kaart: dKaart({ rit: laatste, alle: nov(), zicht: [0.42, 0.08, 0.94, 0.8] }), overlays: ov });
    }
    if (web) {
      var sw = '<p class="meta">' + F.datumLang(D.vandaag) + '</p><h1 style="margin-top:4px">Overzicht</h1>' +
        '<div class="knoppen"><button class="knop knop--hoofd" type="button" data-actie="handmatig">' + ico('plus') + 'Rit handmatig toevoegen</button></div>' +
        '<div class="notitie">' + ico('telefoon') + '<p><b>Ritten opnemen gaat in de iPhone-app.</b> Een website kan niet op de achtergrond je route bijhouden.</p></div>' +
        '<h2 class="kopje">Even nakijken</h2>' + meldingen() +
        '<h2 class="kopje">Laatste rit</h2>' + ritKaartje(laatste) +
        '<h2 class="kopje">November 2026</h2>' + totalenBlok(t) + routeLink + protoRegel();
      return lytVol(ctx, { actief: 'home', klasse: 's-vol--web', kaart: kaart({ formaat: 'vol', positie: 'Thuis', focusAlles: true, zicht: [0.08, 0.14, 0.92, 0.44] }), chips: kaartTag(), sheet: sw });
    }
    var s = '<h1>Klaar om te rijden</h1><p class="meta" style="margin-top:6px">Tik op <b>Start</b> als je wegrijdt.</p>' +
      '<h2 class="kopje">Even nakijken</h2>' + meldingen() +
      '<h2 class="kopje">Laatste rit</h2>' + ritKaartje(laatste) +
      '<div style="margin-top:10px">' + autoStart + routeLink + '</div>' + protoRegel();
    return lytVol(ctx, { actief: 'home', kaart: kaart({ formaat: 'vol', positie: 'Thuis', focusAlles: true }), chips: kaartTag('Kaartvoorbeeld · Thuis is een voorbeeldlocatie'), knop: kompasKnop('start'), sheet: s });
  };

  /* ----- Home tijdens de rit ----- */
  var LIVE_RIT = { id: 'nieuw', van: 'Thuis', naar: 'Klant Noord', gps: 'volledig' };
  function liveBlok() {
    return '<div class="live-rij"><div class="live"><span class="live-label">Duur</span><span class="live-getal" data-live="duur">0:00</span></div>' +
      '<div class="live"><span class="live-label">Afstand (GPS)</span><span class="live-getal"><span data-live="km">0,0</span> <small>km</small></span><span class="live-noot">benadering</span></div></div>' +
      '<ul class="feiten"><li>' + ico('slot') + '<span>Gaat door met scherm op slot.</span></li>' +
      '<li>' + ico('pauze') + '<span>Stopt vanzelf na ' + D.registratie.stopNaStilstand + ' min stilstand. Stoplicht of tanken telt niet.</span></li></ul>';
  }
  function vergrendelVoorbeeld() {
    return '<h2 class="kopje">Voorbeeld vergrendelscherm</h2><div class="vergrendel" role="img" aria-label="Voorbeeld: melding op het vergrendelscherm met rit loopt, duur en afstand. Alleen een illustratie.">' +
      '<span class="vg-label">Voorbeeld</span><div class="vg-klok">8:05</div><div class="vg-datum">woensdag 2 december</div>' +
      '<div class="vg-activiteit">' + logo() + '<div><div class="vg-titel">Rit loopt</div><div class="vg-sub"><span data-live="duur">0:00</span> · <span data-live="km">0,0</span> km</div></div><span class="vg-stop">Stop</span></div></div>';
  }
  R['home-rit'] = function (ctx) {
    var k = { rit: LIVE_RIT, live: 0.62 };
    if (ctx.breed || ctx.vorm === 'web') {
      var p = '<p class="bordje bordje--signaal">' + ico('opname') + 'Rit bezig</p><h1>Rit wordt opgenomen in de app</h1>' +
        '<div class="notitie">' + ico('telefoon') + '<p>Opnemen en stoppen gaat alleen in de iPhone-app. Een website kan geen GPS op de achtergrond bijhouden.</p></div>' +
        liveBlok() + '<h2 class="kopje">Zo ziet de Stop-knop eruit in de app</h2><div style="padding:6px 0 4px">' + kompasKnop('voorbeeld') + '</div>' + protoRegel();
      if (ctx.breed) return lytDKaart(ctx, { actief: 'home', paneel: p, kaart: dKaart(Object.assign(k, { zicht: [0.1, 0.1, 0.62, 0.9] })), overlays: '<div class="kv-links">' + legenda() + '</div>' });
      return lytBand(ctx, { actief: 'home', kaart: kaart(Object.assign(k, { formaat: 'band' })), sheet: legenda('legenda--strook') + p });
    }
    var s = '<h1 class="opname-kop"><span class="opname-stip" aria-hidden="true"></span>Rit wordt opgenomen</h1>' + liveBlok() + vergrendelVoorbeeld() + protoRegel();
    return lytVol(ctx, { actief: 'home', kaart: kaart(Object.assign(k, { formaat: 'vol' })), chips: legenda(), knop: kompasKnop('stop'), sheet: s });
  };

  /* ----- Home na de rit ----- */
  function naRitInhoud(r, ctx) {
    var h = '<p class="bordje">' + ico('check') + 'Rit opgeslagen</p><h1>' + esc(r.van) + ' → ' + esc(r.naar) + '</h1>' +
      '<p class="meta" style="margin-top:8px">' + ritDatum(r) + ' · ' + r.start + '–' + r.eind + ' · <b>' + F.km(r.km) + '</b> GPS (benadering)</p>';
    if (r.soort === 'open') {
      h += '<h2 class="kopje">Privé of zakelijk?</h2>' +
        (r.suggestie ? '<p class="voorstel">' + ico('info') + '<span>Voorstel: <b>' + RK.SOORT[r.suggestie.soort].label + '</b>. ' + esc(r.suggestie.reden) + '. Jij beslist.</span></p>' : '') +
        '<div class="keuze-twee">' + keuzeKnop('prive', r, 'home-na') + keuzeKnop('zakelijk', r, 'home-na') + '</div>' +
        '<a class="link-rij" href="#soort" data-ga="soort">Doel toevoegen of later kiezen</a>';
    } else {
      h += '<div class="notitie notitie--mos" style="margin-top:18px">' + ico('check') + '<p>Gekozen: <b>' + RK.SOORT[r.soort].label + '</b>' + (r.doel ? ' · ' + esc(r.doel) : '') + '. ' + RK.SOORT[r.soort].uitleg + '</p></div>' +
        '<a class="link-rij" href="#soort" data-ga="soort">Keuze wijzigen</a>';
    }
    h += '<h2 class="kopje">Status</h2>' + ritLadder(r) + '<p class="meta" role="status" style="margin-top:8px">Nu: <b data-status="' + r.status + '">' + RK.STATUS[r.status].label + '</b>. ' + RK.STATUS[r.status].uitleg + '</p>';
    if (r.soort !== 'open') h += '<div class="knoppen"><a class="knop knop--tweede" href="#ritten" data-ga="ritten">Naar je ritten</a></div>';
    return h + protoRegel();
  }
  function keuzeKnop(soort, r, ga) {
    var voorstel = r.suggestie && r.suggestie.soort === soort && r.soort === 'open';
    return '<button class="knop-keuze knop-keuze--' + soort + '" type="button" data-actie="kies-soort" data-soort="' + soort + '" data-rit="' + r.id + '" data-ga="' + ga + '" data-fs="keuze-' + soort + '" aria-pressed="' + (r.soort === soort) + '">' +
      (voorstel ? '<span class="voorstel-tag">Voorstel</span>' : '') + ico(SOORT_ICO[soort]) + RK.SOORT[soort].label + '</button>';
  }
  R['home-na'] = function (ctx) {
    var r = RK.zorgNieuweRit();
    if (ctx.breed) return lytDKaart(ctx, { actief: 'home', paneel: naRitInhoud(r, ctx), kaart: dKaart({ rit: r }), overlays: '<div class="kv-links">' + legenda() + '</div>' });
    return lytVol(ctx, { actief: 'home', klasse: 's-vol--na', kaart: kaart({ formaat: 'vol', rit: r, zicht: [0.1, 0.13, 0.9, 0.33] }), chips: legenda(), sheet: naRitInhoud(r, ctx) });
  };

  /* ----- Privé of zakelijk ----- */
  var RECENTE_DOELEN = ['Opname nieuwe klus', 'Overleg planning', 'Materiaal ophalen', 'Oplevering werk'];
  function soortInhoud(r) {
    return '<p class="bordje">' + ico('ritten') + 'Nieuwe rit</p><h1>Privé of zakelijk?</h1>' +
      '<p class="meta" style="margin-top:8px">' + esc(r.van) + ' → ' + esc(r.naar) + ' · ' + r.start + '–' + r.eind + ' · <b>' + F.km(r.km) + '</b></p>' +
      (r.suggestie ? '<p class="voorstel">' + ico('info') + '<span>Voorstel: <b>' + RK.SOORT[r.suggestie.soort].label + '</b>. ' + esc(r.suggestie.reden) + '. Jij beslist.</span></p>' : '') +
      '<div class="veld" style="margin-top:20px"><label for="doel">Doel van de rit <span class="optioneel">(bij zakelijk, mag leeg)</span></label>' +
      '<input class="invoer" id="doel" type="text" autocomplete="off" value="' + esc(r.doel || '') + '" placeholder="Bijvoorbeeld: Overleg planning">' +
      '<div class="chips" role="group" aria-label="Recente doelen">' + RECENTE_DOELEN.map(function (d) { return '<button class="chip" type="button" data-actie="doel" data-waarde="' + esc(d) + '">' + esc(d) + '</button>'; }).join('') + '</div></div>' +
      '<div class="keuze-groot">' +
      '<button class="knop-keuze knop-keuze--prive" type="button" data-actie="kies-soort" data-soort="prive" data-rit="' + r.id + '" data-ga="home-na" aria-pressed="' + (r.soort === 'prive') + '">' + ico('huis') + '<span>Privé<small>Telt niet mee voor de declaratie</small></span></button>' +
      '<button class="knop-keuze knop-keuze--zakelijk" type="button" data-actie="kies-soort" data-soort="zakelijk" data-rit="' + r.id + '" data-ga="home-na" aria-pressed="' + (r.soort === 'zakelijk') + '">' + ico('koffer') + '<span>Zakelijk<small>Telt mee voor De Voetel</small></span></button></div>' +
      '<div class="notitie notitie--oker">' + ico('microfoon') + '<p>Handsfree: zeg <b>“Zakelijk in RitKompas”</b> tegen Siri.</p></div>' +
      '<div class="knoppen"><a class="knop knop--tweede" href="#home" data-ga="home">Later kiezen</a></div>' +
      '<p class="klein" style="margin-top:8px;text-align:center">Blijft ‘Nog kiezen’. Telt nooit vanzelf als zakelijk.</p>' + protoRegel();
  }
  R.soort = function (ctx) {
    var r = RK.zorgNieuweRit();
    if (ctx.breed) return lytDKaart(ctx, { actief: 'home', paneel: soortInhoud(r), kaart: dKaart({ rit: r }), overlays: '<div class="kv-links">' + legenda() + '</div>' });
    return lytPagina(ctx, { actief: 'home', terug: 'home-na', terugLabel: 'de rit', kopTitel: 'Nieuwe rit', html: soortInhoud(r) });
  };

  /* ----- Ritten ----- */
  function filterLijst() { var f = { maand: RK.filter.maand, soort: RK.filter.soort }; if (staat.controle) f.status = 'controle'; return RK.ritten(f); }
  function rittenFilters() {
    var nCtrl = RK.ritten({ maand: RK.filter.maand, status: 'controle' }).length;
    var soorten = [['alle', 'Alle'], ['zakelijk', 'Zakelijk'], ['prive', 'Privé'], ['open', 'Nog kiezen']];
    return '<div class="veld"><label for="maand">Periode</label><select class="invoer" id="maand" data-wissel="maand" data-fs="maand">' +
      [['2026-11', 'November 2026'], ['2026-12', 'December 2026']].map(function (m) { return '<option value="' + m[0] + '"' + (RK.filter.maand === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></div>' +
      '<div class="chips chips--wrap" role="group" aria-label="Soort" style="margin-top:12px">' + soorten.map(function (s) {
        return '<button class="chip" type="button" data-actie="filter-soort" data-waarde="' + s[0] + '" data-fs="fs-' + s[0] + '" aria-pressed="' + (RK.filter.soort === s[0]) + '">' + s[1] + '</button>';
      }).join('') +
      '<button class="chip" type="button" data-actie="filter-controle" data-fs="fs-controle" aria-pressed="' + staat.controle + '">' + ico('let') + 'Controle nodig (' + nCtrl + ')</button></div>';
  }
  function rittenKop() {
    return '<p class="bordje">' + ico('ritten') + 'Ritten</p><h1>' + F.maand(RK.filter.maand + '-01') + '</h1>';
  }
  R.ritten = function (ctx) {
    var lijst = filterLijst(), t = RK.totalen(RK.ritten({ maand: RK.filter.maand }));
    var acties = '<div class="knoppen knoppen--twee"><button class="knop knop--stil knop--klein" type="button" data-actie="handmatig">' + ico('plus') + 'Rit toevoegen</button>' +
      '<a class="knop knop--stil knop--klein" href="#route" data-ga="route">' + ico('kaart') + 'Route plannen</a></div>';
    if (ctx.breed) {
      var sel = RK.geselecteerd();
      var p = rittenKop() + totalenBlok(t) + '<div style="margin-top:18px">' + rittenFilters() + '</div>' + acties +
        '<h2 class="kopje">Ritten <span class="tel">' + lijst.length + '</span></h2>' + ritLijst(lijst, { ga: 'ritten', gekozenId: sel.id }).replace('data-rit="' + sel.id + '" data-ga="ritten"', 'data-rit="' + sel.id + '" data-ga="ritten" aria-current="true"') + protoRegel();
      var ov = '<div class="kv-rechts"><div class="kaartkaart"><p class="bordje bordje--stil">' + ico('ritten') + (sel.datum === D.vandaag ? 'Vandaag' : F.datumLang(sel.datum)) + '</p>' +
        '<h2>' + esc(sel.van) + ' → ' + esc(sel.naar) + '</h2><p class="meta">' + sel.start + '–' + sel.eind + ' · <b>' + F.km(sel.km) + '</b> GPS</p>' +
        '<div class="badges" style="margin-top:10px">' + soortBadge(sel.soort) + statusBadge(sel.status) + gatBadge(sel) + '</div>' +
        '<div class="knoppen"><a class="knop knop--hoofd" href="#rit" data-rit="' + sel.id + '">Rit bekijken</a><button class="knop knop--tweede" type="button" data-actie="corrigeer" data-rit="' + sel.id + '">' + ico('potlood') + 'Corrigeren</button></div></div></div>' +
        '<div class="kv-links">' + legenda() + '</div>';
      return lytDKaart(ctx, { actief: 'ritten', paneel: p, kaart: dKaart({ rit: sel, alle: lijst, zicht: [0.08, 0.1, 0.6, 0.72] }), overlays: ov });
    }
    var h = '<div class="pagina-kop">' + rittenKop() + '</div>' + totalenBlok(t) + '<div style="margin-top:20px">' + rittenFilters() + '</div>' + acties +
      '<h2 class="kopje">Ritten <span class="tel">' + lijst.length + '</span></h2>' + ritLijst(lijst) + protoRegel();
    return lytPagina(ctx, { actief: 'ritten', html: h });
  };

  /* ----- Ritdetail ----- */
  function ritDetail(ctx, r) {
    var gegevens = '<dl class="gegevens">' +
      '<div class="gegeven"><dt>Afstand</dt><dd>' + (r.gps === 'geen' ? F.km(r.km) + '<small>handmatig ingevoerd</small>' : F.km(r.km) + '<small>GPS, benadering</small>') + (r.kmCorrectie ? '<small>Jouw correctie: ' + F.km(r.kmCorrectie) + '</small>' : '') + '</dd></div>' +
      '<div class="gegeven"><dt>Tijd</dt><dd>' + r.start + '–' + r.eind + '<small>' + F.duur(F.minuten(r.start, r.eind)) + '</small></dd></div>' +
      '<div class="gegeven"><dt>Doel</dt><dd>' + (r.doel ? esc(r.doel) : '<small>Nog geen doel</small>') + '</dd></div>' +
      '<div class="gegeven"><dt>Bestuurder</dt><dd>' + esc(r.bestuurder) + '<small>' + esc(D.voertuig.kenteken) + '</small></dd></div></dl>';
    var h = bevestiging() + '<p class="bordje bordje--stil">' + ico('ritten') + (r.datum === D.vandaag ? 'Vandaag' : F.datumLang(r.datum)) + '</p>' +
      '<h1>' + esc(r.van) + ' → ' + esc(r.naar) + '</h1>' +
      '<div class="badges" style="margin-top:12px">' + soortBadge(r.soort) + statusBadge(r.status) + gatBadge(r) + (r.gecorrigeerd ? '<span class="badge">' + ico('potlood') + 'Gecorrigeerd</span>' : '') + '</div>';
    if (r.gps === 'gat') h += '<div class="notitie notitie--let">' + ico('gat') + '<div><p><b>GPS-gat van ca. ' + F.km(r.gatKm) + '</b> (' + r.gatMinuten + ' min).</p><p>' + esc(r.gatNoot) + '</p></div></div>';
    if (r.soort === 'open') h += '<div class="notitie notitie--oker">' + ico('vraag') + '<p><b>Nog kiezen.</b> Deze rit telt niet vanzelf als zakelijk.</p></div>';
    h += gegevens +
      '<h2 class="kopje">Privé of zakelijk</h2><div class="keuze-twee" style="margin-top:0">' + keuzeKnop('prive', r, 'rit') + keuzeKnop('zakelijk', r, 'rit') + '</div>' +
      '<div class="knoppen"><button class="knop knop--hoofd" type="button" data-actie="corrigeer" data-rit="' + r.id + '">' + ico('potlood') + 'Corrigeren</button></div>' +
      '<h2 class="kopje">' + 'Wijzigingsgeschiedenis</h2>' + tijdlijn(zorgGeschiedenis(r)) +
      '<div class="notitie notitie--mos">' + ico('schild') + '<p>Oorspronkelijke gegevens blijven bewaard. Elke wijziging staat hierboven, met wie en wanneer.</p></div>' + protoRegel();
    return h;
  }
  function berekendKnop(r) {
    if (r.gps === 'geen') return '';
    return '<button class="knop knop--stil knop--klein" type="button" data-actie="berekend" data-fs="berekend" aria-pressed="' + staat.berekend + '" style="width:100%;margin-bottom:6px">' + ico('kaart') +
      (staat.berekend ? 'Berekende route verbergen' : 'Berekende route tonen ter vergelijking (TomTom, later)') + '</button>';
  }
  R.rit = function (ctx) {
    var r = RK.geselecteerd();
    var tekent = !RK.schoon && !rustig() && !staat.getekend[r.id] && r.gps !== 'geen';
    staat.getekend[r.id] = true;
    var k = { rit: r, berekend: staat.berekend, tekent: tekent };
    if (ctx.breed) {
      var p = '<a class="link-rij" style="justify-content:flex-start;padding-left:0;margin:-12px 0 6px" href="#ritten" data-ga="ritten">' + ico('terug') + 'Terug naar ritten</a>' + ritDetail(ctx, r);
      var ov = '<div class="kv-links">' + legenda() + '<div style="margin-top:10px">' + berekendKnop(r) + '</div></div>';
      return lytDKaart(ctx, { actief: 'ritten', paneel: p, kaart: dKaart(Object.assign(k, { zicht: [0.08, 0.1, 0.92, 0.66] })), overlays: ov });
    }
    var s = legenda('legenda--strook') + berekendKnop(r) + '<div style="margin-top:18px">' + ritDetail(ctx, r) + '</div>';
    return lytBand(ctx, { actief: 'ritten', terug: 'ritten', terugLabel: 'ritten', kaart: kaart(Object.assign(k, { formaat: 'band' })), sheet: s });
  };

  /* ----- Rit corrigeren / handmatig toevoegen ----- */
  function adresLijst() { return '<datalist id="plekken">' + D.adressen.map(function (a) { return '<option value="' + esc(a.naam) + '">'; }).join('') + '</datalist>'; }
  function doelLijst() { return '<datalist id="doelen">' + RECENTE_DOELEN.map(function (d) { return '<option value="' + esc(d) + '">'; }).join('') + '</datalist>'; }
  function soortSegment(huidig) {
    var o = [['prive', 'Privé', 'huis'], ['zakelijk', 'Zakelijk', 'koffer'], ['open', 'Nog kiezen', 'vraag']];
    return '<fieldset class="segment"><legend>Soort</legend><div class="segment-opties" style="--n:3">' + o.map(function (x) {
      return '<label><input type="radio" name="soort" value="' + x[0] + '"' + (huidig === x[0] ? ' checked' : '') + '><span>' + ico(x[2]) + x[1] + '</span></label>';
    }).join('') + '</div></fieldset>';
  }
  function corrigeerFormulier(r, nieuw) {
    var v = nieuw ? { van: 'Thuis', naar: '', start: '', eind: '', km: '', doel: '', soort: 'open', datum: D.vandaag } : r;
    var h = '<form class="formulier" data-na="' + (nieuw ? 'ritten' : 'rit') + '" data-formulier="' + (nieuw ? 'handmatig' : 'corrigeren') + '" data-id="' + (r ? r.id : '') + '">' + adresLijst() + doelLijst();
    if (nieuw) h += '<div class="veld"><label for="f-datum">Datum</label><input class="invoer" id="f-datum" name="datum" type="date" value="' + v.datum + '" required></div>';
    h += soortSegment(v.soort) +
      '<div class="veld"><label for="f-doel">Doel <span class="optioneel">(bij zakelijk)</span></label><input class="invoer" id="f-doel" name="doel" list="doelen" autocomplete="off" value="' + esc(v.doel || '') + '"></div>' +
      '<div class="veld-twee"><div class="veld"><label for="f-van">Van</label><input class="invoer" id="f-van" name="van" list="plekken" autocomplete="off" value="' + esc(v.van) + '" required></div>' +
      '<div class="veld"><label for="f-naar">Naar</label><input class="invoer" id="f-naar" name="naar" list="plekken" autocomplete="off" value="' + esc(v.naar) + '" required></div></div>' +
      '<div class="veld-twee"><div class="veld"><label for="f-start">Vertrek</label><input class="invoer" id="f-start" name="start" type="time" value="' + v.start + '" required></div>' +
      '<div class="veld"><label for="f-eind">Aankomst</label><input class="invoer" id="f-eind" name="eind" type="time" value="' + v.eind + '" required></div></div>' +
      '<div class="veld"><label for="f-km">Afstand in km</label><input class="invoer" id="f-km" name="km" inputmode="decimal" autocomplete="off" value="' + (nieuw ? '' : F.getal1(r.kmCorrectie || r.km)) + '"' + (nieuw ? ' required' : '') + ' aria-describedby="f-km-hulp">' +
      '<p class="veld-hulp" id="f-km-hulp">' + (nieuw ? 'Lees de afstand af van je teller of routeplanner.' : 'GPS-afstand blijft bewaard (' + F.km(r.km) + '). Jouw correctie komt erbij.') + '</p></div>';
    if (nieuw) h += '<div class="veld"><label for="f-reden">Waarom handmatig? <span class="optioneel">(mag leeg)</span></label><textarea class="invoer" id="f-reden" name="reden" placeholder="Bijvoorbeeld: telefoon lag thuis"></textarea></div>';
    else h += '<div class="veld"><label for="f-reden">Reden van wijziging <span class="optioneel">(verplicht)</span></label><textarea class="invoer" id="f-reden" name="reden" required aria-describedby="f-reden-hulp" placeholder="Bijvoorbeeld: stuk bij de tunnel nagemeten met de teller"></textarea>' +
      '<p class="veld-hulp" id="f-reden-hulp">Komt in de wijzigingsgeschiedenis, met jouw naam en de tijd.</p></div>';
    h += '<div class="knoppen"><button class="knop knop--hoofd" type="submit">' + ico('check') + (nieuw ? 'Rit bewaren' : 'Correctie opslaan') + '</button>' +
      '<a class="knop knop--tweede" href="#' + (nieuw ? 'ritten' : 'rit') + '" data-ga="' + (nieuw ? 'ritten' : 'rit') + '">Annuleren</a></div></form>';
    return h;
  }
  R['rit-corrigeren'] = function (ctx) {
    var nieuw = staat.handmatig, r = nieuw ? null : RK.geselecteerd();
    var kop = nieuw ? '<p class="bordje">' + ico('plus') + 'Handmatig</p><h1>Rit toevoegen</h1><p class="meta" style="margin-top:8px">Voor een rit zonder GPS. Er komt geen kaartroute bij.</p>'
      : '<p class="bordje">' + ico('potlood') + 'Corrigeren</p><h1>' + esc(r.van) + ' → ' + esc(r.naar) + '</h1><p class="meta" style="margin-top:8px">' + F.datumLang(r.datum) + ' · ' + r.start + '–' + r.eind + '</p>';
    var inhoud = kop + corrigeerFormulier(r, nieuw) + protoRegel();
    if (ctx.breed) {
      var k = nieuw ? dKaart({ focusAlles: true, positie: 'Thuis', zicht: [0.1, 0.1, 0.9, 0.8] }) : dKaart({ rit: r });
      return lytDKaart(ctx, { actief: 'ritten', paneel: inhoud, kaart: k, overlays: nieuw ? '<div class="kv-links">' + kaartTag() + '</div>' : '<div class="kv-links">' + legenda() + '</div>' });
    }
    return lytPagina(ctx, { actief: 'ritten', terug: nieuw ? 'ritten' : 'rit', terugLabel: nieuw ? 'ritten' : 'de rit', kopTitel: nieuw ? 'Rit toevoegen' : 'Rit corrigeren', html: inhoud });
  };

  /* ----- Route plannen ----- */
  function routeInhoud() {
    var van = staat.routeVan, naar = staat.routeNaar, voorbeeld = van === 'Thuis' && naar === 'Klant Zuid';
    var opties = function (gekozen) { return D.adressen.map(function (a) { return '<option' + (a.naam === gekozen ? ' selected' : '') + '>' + esc(a.naam) + '</option>'; }).join(''); };
    var totaal = RK.routeAanwijzingen.reduce(function (s, a) { return s + a.km; }, 0);
    var h = '<p class="bordje">' + ico('kaart') + 'Route plannen</p><h1>' + esc(van) + ' → ' + esc(naar) + '</h1>' +
      '<div class="notitie notitie--oker">' + ico('info') + '<p><b>Kaartvoorbeeld.</b> TomTom-koppeling volgt later en is nog niet actief.</p></div>' +
      '<div class="veld-twee" style="margin-top:18px"><div class="veld"><label for="r-van">Van</label><select class="invoer" id="r-van" data-wissel="route-van" data-fs="r-van">' + opties(van) + '</select></div>' +
      '<div class="veld"><label for="r-naar">Naar</label><select class="invoer" id="r-naar" data-wissel="route-naar" data-fs="r-naar">' + opties(naar) + '</select></div></div>';
    if (voorbeeld) {
      h += '<h2 class="kopje">Aanwijzingen <span class="tel">ca. ' + F.km(totaal) + '</span></h2><ol class="aanwijzingen">' + RK.routeAanwijzingen.map(function (a) {
        return '<li class="aanwijzing"><span class="aw-ico">' + ico(a.pijl) + '</span><span>' + esc(a.tekst) + '</span><span class="aw-km">' + F.getal1(a.km) + ' km</span></li>';
      }).join('') + '</ol><p class="klein" style="margin-top:8px">Voorbeeldaanwijzingen, ter illustratie.</p>';
    } else {
      h += '<p class="notitie">' + ico('info') + '<span>Aanwijzingen staan in dit voorbeeld alleen bij Thuis → Klant Zuid.</span></p>';
    }
    h += '<div class="knoppen"><button class="knop knop--hoofd" type="button" disabled aria-describedby="nav-uitleg">' + ico('rechtdoor') + 'Navigatie starten</button></div>' +
      '<p class="klein" id="nav-uitleg" style="margin-top:8px">Kan nog niet: navigatie komt pas met de TomTom-koppeling. Je rit opnemen doe je met Start rit.</p>' + protoRegel();
    return h;
  }
  R.route = function (ctx) {
    var k = { alleenBerekend: true, van: staat.routeVan, naar: staat.routeNaar };
    if (ctx.breed) return lytDKaart(ctx, { actief: 'ritten', paneel: '<a class="link-rij" style="justify-content:flex-start;padding-left:0;margin:-12px 0 6px" href="#ritten" data-ga="ritten">' + ico('terug') + 'Terug naar ritten</a>' + routeInhoud(), kaart: dKaart(k), overlays: '<div class="kv-links">' + legenda() + '</div>' });
    return lytBand(ctx, { actief: 'ritten', terug: 'ritten', terugLabel: 'ritten', kaart: kaart(Object.assign(k, { formaat: 'band' })), sheet: legenda('legenda--strook') + routeInhoud() });
  };

  /* ----- Declaratie ----- */
  var DECL_ICO = { concept: 'potlood', verzonden: 'verzenden', bevestigd: 'schild', mislukt: 'let' };
  function declBadge(st) { return '<span class="badge badge--' + (st === 'bevestigd' ? 'ontvangen' : st === 'verzonden' ? 'wacht' : st === 'mislukt' ? 'controle' : 'uit') + '">' + ico(DECL_ICO[st]) + RK.DECL_STATUS[st].label + '</span>'; }
  var WAARSCH_ICO = { open: ['vraag', 'vraag'], gps: ['gat', 'gps'], teller: ['meter', 'let'], wacht: ['telefoon', 'info'], kenteken: ['let', 'let'] };
  function waarschuwingen(d) {
    if (!d.waarschuwingen.length) return '<div class="notitie notitie--mos">' + ico('check') + '<p>Alles is nagekeken.</p></div>';
    return d.waarschuwingen.map(function (w) {
      var i = WAARSCH_ICO[w.soort] || ['let', 'let'];
      return melding({ toon: i[1], icoon: i[0], titel: esc(w.tekst), rit: w.rit, ga: w.rit ? 'rit' : w.ga });
    }).join('');
  }
  function vergoedingBlok(d) {
    var t = d.tarief;
    return vink({ titel: 'Kilometervergoeding meenemen', sub: 'Optioneel · ' + F.euro(t.bedrag) + ' per km (voorbeeld) · geldig ' + F.datumKort(t.van) + ' – ' + F.datumKort(t.tot) + ' 2026', aan: D.vergoeding.aan, wissel: 'vergoeding' }) +
      '<div class="bedrag" data-toon-als="vergoeding"' + (D.vergoeding.aan ? '' : ' hidden') + '><span>Bedrag (voorbeeld)<br><span class="klein">' + F.getal1(d.zakelijkKm) + ' km × ' + F.euro(t.bedrag) + '</span></span><b>' + F.euro(d.bedrag) + '</b></div>' +
      '<p class="klein" style="margin-top:8px">Voorbeeldtarief. De echte afspraak met De Voetel vul je later in.</p>';
  }
  function eerdere() {
    return '<div class="eerder">' + D.declaraties.filter(function (x) { return x.status !== 'concept'; }).map(function (x) {
      var h = '<div class="eerder-item"><div class="eerder-kop"><h3>' + esc(x.periode) + '</h3>' + declBadge(x.status) + '</div>' +
        '<p class="meta" style="margin-top:4px"><b>' + F.km(x.km) + '</b> · ' + esc(x.nummer) + ' · verzonden ' + wanneer(x.verzonden) + '</p>';
      if (x.status === 'verzonden') h += '<p class="klein" style="margin-top:6px">' + ico('klok', 'ico-inline') + ' Ontvangst nog niet bevestigd. Dat kan alleen met bewijs.</p>';
      if (x.noot) h += '<p class="klein" style="margin-top:6px">' + esc(x.noot) + '</p>';
      if (x.versies) h += '<ol class="versies">' + x.versies.map(function (v) { return '<li class="versie"><b>v' + v.versie + '</b> · ' + esc(v.nummer) + ' · ' + F.km(v.km) + '<span class="klein">' + wanneer(v.verzonden) + ' · ' + esc(v.status) + '</span></li>'; }).join('') + '</ol>';
      if (x.bevestiging) h += '<p class="bewijs">' + ico('schild') + '<span>Bevestigd op ' + F.datum(x.bevestiging.datum) + '. Bewijs: ' + esc(x.bevestiging.bewijs) + '</span></p>';
      return h + '</div>';
    }).join('') + '</div>';
  }
  R.declaratie = function (ctx) {
    var d = RK.declaratie('2026-11');
    var kop = '<p class="bordje">' + ico('declaratie') + 'Declaratie · De Voetel</p><h1>November 2026</h1>';
    var status = '<div class="badges" style="margin-top:12px">' + declBadge('concept') + '<span class="badge badge--uit">' + ico('info') + 'Nog niet verzonden</span></div>';
    var cijfers = '<dl class="decl-cijfers"><div class="decl-cijfer decl-cijfer--hoofd"><dt>Zakelijk</dt><dd>' + F.getal1(d.zakelijkKm) + ' <small>km</small></dd></div>' +
      '<div class="decl-cijfer"><dt>Ritten</dt><dd>' + d.aantalZakelijk + ' <small>zakelijk</small></dd></div></dl>';
    var laag = '<div class="notitie">' + ico('info') + '<p>Dit is een declaratie bij je werkgever, <b>geen belastingaangifte</b>.</p></div>';
    var knoppen = '<div class="knoppen"><a class="knop knop--hoofd" href="#declaratie-verzenden" data-ga="declaratie-verzenden">' + ico('verzenden') + 'Controleren en verzenden</a>' +
      '<a class="knop knop--tweede" href="#rapporten" data-ga="rapporten">' + ico('download') + 'Rapporten</a></div>';
    var aanl = rijLink({ ga: 'aanlevering', icoon: 'klok', titel: 'Automatisch aanleveren', sub: 'Later · nog niet actief' });
    if (ctx.breed) {
      var h = '<div class="d-breed-kop"><div>' + kop + status + '</div><div class="knoppen"><a class="knop knop--tweede" href="#rapporten" data-ga="rapporten">' + ico('download') + 'Rapporten</a>' +
        '<a class="knop knop--hoofd" href="#declaratie-verzenden" data-ga="declaratie-verzenden">' + ico('verzenden') + 'Controleren en verzenden</a></div></div>' +
        '<div class="d-kolommen d-k3"><div class="d-kolom"><div class="blok"><h2>Overzicht</h2>' + cijfers + '<div style="margin-top:16px">' + vergoedingBlok(d) + '</div></div>' + laag + '</div>' +
        '<div class="d-kolom"><div class="blok"><h2>Eerst nakijken <span class="tel" style="font:600 .9rem var(--f-tekst);vertical-align:middle">' + d.waarschuwingen.length + '</span></h2>' + waarschuwingen(d) + '</div>' +
        '<div class="blok"><h2>Zakelijke ritten</h2>' + ritTabel(d.ritten) + '</div></div>' +
        '<div class="d-kolom"><div class="blok"><h2>Eerdere declaraties</h2>' + eerdere() + '</div><div class="blok">' + aanl + '</div></div></div>' + protoRegel();
      return lytDBreed(ctx, { actief: 'declaratie', html: h });
    }
    var m = '<div class="pagina-kop">' + kop + status + '</div>' + cijfers + '<div style="margin-top:12px">' + vergoedingBlok(d) + '</div>' + knoppen +
      '<h2 class="kopje">Eerst nakijken <span class="tel">' + d.waarschuwingen.length + '</span></h2>' + waarschuwingen(d) + laag +
      '<h2 class="kopje">Eerdere declaraties</h2>' + eerdere() + '<div style="margin-top:12px">' + aanl + '</div>' + protoRegel();
    return lytPagina(ctx, { actief: 'declaratie', html: m });
  };
  function ritTabel(lijst) {
    var tot = lijst.reduce(function (s, r) { return s + r.km; }, 0);
    return '<table class="tabel"><thead><tr><th scope="col">Datum</th><th scope="col">Rit</th><th scope="col" class="r">Km</th></tr></thead><tbody>' +
      lijst.slice().reverse().map(function (r) { return '<tr><td>' + F.datum(r.datum) + '</td><td><a href="#rit" data-rit="' + r.id + '" class="tabel-link">' + esc(r.van) + ' → ' + esc(r.naar) + '</a><br><span class="klein">' + esc(r.doel || '') + '</span></td><td class="r">' + F.getal1(r.km) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><td colspan="2">Totaal</td><td class="r">' + F.getal1(r1(tot)) + '</td></tr></tfoot></table>';
  }
  function ritRegels(lijst) {
    return '<div class="ritregels">' + lijst.slice().reverse().map(function (r) {
      return '<div class="ritregel"><span class="rg-route">' + esc(r.van) + ' → ' + esc(r.naar) + '</span><span class="rg-km">' + F.getal1(r.km) + '</span><span class="rg-meta">' + F.datum(r.datum) + ' · ' + esc(r.doel || '') + '</span></div>';
    }).join('') + '</div>';
  }

  /* ----- Declaratie controleren en verzenden ----- */
  R['declaratie-verzenden'] = function (ctx) {
    var d = RK.declaratie('2026-11'), ontv = D.declaraties[0].ontvanger;
    var kop = '<p class="bordje">' + ico('verzenden') + 'Laatste controle</p><h1>Controleren en verzenden</h1>';
    var brief = '<div class="brief"><div class="brief-kop"><span class="brief-nummer">' + d.nummer + '</span>' + declBadge('concept') + '</div><div class="brief-inhoud"><dl class="regels">' +
      '<div><dt>Ontvanger</dt><dd>' + esc(ontv) + '</dd></div><div><dt>Periode</dt><dd>' + d.periode + '</dd></div>' +
      '<div><dt>Versie</dt><dd>1 (eerste verzending)</dd></div><div><dt>Regels</dt><dd>' + meer(d.aantalZakelijk, 'zakelijke rit', 'zakelijke ritten') + '</dd></div>' +
      '<div><dt>Totaal</dt><dd>' + F.km(d.zakelijkKm) + '</dd></div>' +
      (D.vergoeding.aan ? '<div><dt>Vergoeding (voorbeeld)</dt><dd>' + F.euro(d.bedrag) + '</dd></div>' : '<div><dt>Vergoeding</dt><dd>Niet meegenomen</dd></div>') + '</dl></div></div>';
    var welNiet = '<div class="wel-niet"><div class="wn wn--wel"><h3>' + ico('check') + 'Gaat mee</h3><ul><li>Datum, van en naar (plaats)</li><li>Zakelijke kilometers en doel</li><li>Kenteken ' + esc(D.voertuig.kenteken) + '</li>' + (D.vergoeding.aan ? '<li>Tarief en bedrag</li>' : '') + '</ul></div>' +
      '<div class="wn wn--niet"><h3>' + ico('wolkUit') + 'Gaat niet mee</h3><ul><li>Privéritten (' + d.totalen.aantalPrive + ')</li><li>Ritten met ‘Nog kiezen’ (' + d.totalen.aantalOpen + ')</li><li>GPS-sporen en exacte adressen</li></ul></div></div>';
    var open = d.waarschuwingen.length ? melding({ toon: 'let', icoon: 'let', titel: 'Nog ' + meer(d.waarschuwingen.length, 'punt', 'punten') + ' open', sub: 'Bekijk ze eerst bij de declaratie', ga: 'declaratie' }) : '';
    var verzend = '<div class="knoppen"><button class="knop knop--hoofd" type="button" disabled aria-describedby="vz-uitleg">' + ico('verzenden') + 'Verzenden naar De Voetel</button></div>' +
      '<p class="klein" id="vz-uitleg" style="margin-top:8px">Uitgeschakeld in dit prototype: er wordt niets verstuurd.</p>';
    var stappen = '<h2 class="kopje">Status</h2>' + ladder(RK.STAPPEN_DECL, 'concept', { concept: 'Voorbereid', verzonden: 'Verzonden', bevestigd: 'Ontvangst bevestigd' }, { bevestigd: 'alleen met bewijs' }) +
      '<div class="notitie">' + ico('schild') + '<p><b>Nooit dubbel.</b> Elke versie krijgt een eigen nummer, zoals ' + d.nummer + '. Hetzelfde nummer gaat nooit twee keer weg. Een correctie wordt versie 2.</p></div>';
    if (ctx.breed) {
      var h = '<div class="d-breed-kop"><div>' + kop + '<p>Kijk alles na voordat de declaratie naar De Voetel gaat.</p></div><a class="knop knop--tweede" style="width:auto" href="#declaratie" data-ga="declaratie">' + ico('terug') + 'Terug naar declaratie</a></div>' +
        '<div class="d-kolommen d-k2-smal"><div class="d-kolom">' + brief + '<div class="blok"><h2>Regels</h2>' + ritTabel(d.ritten) + '</div></div>' +
        '<div class="d-kolom"><div class="blok">' + open + stappen + verzend + '</div><div class="blok">' + welNiet + '</div></div></div>' + protoRegel();
      return lytDBreed(ctx, { actief: 'declaratie', html: h });
    }
    var m = '<div class="pagina-kop">' + kop + '</div>' + open + '<div style="margin-top:14px">' + brief + '</div>' +
      '<h2 class="kopje">Regels</h2>' + ritRegels(d.ritten) + '<h2 class="kopje">Wat gaat mee</h2>' + welNiet + stappen + verzend + protoRegel();
    return lytPagina(ctx, { actief: 'declaratie', terug: 'declaratie', terugLabel: 'declaratie', kopTitel: 'Verzenden', html: m });
  };

  /* ----- Rapporten ----- */
  function rapLijst() {
    var l = RK.ritten({ maand: staat.rapMaand });
    return staat.rapPrive ? l : l.filter(function (r) { return r.soort !== 'prive'; });
  }
  function pdfVoorbeeld() {
    var l = RK.ritten({ maand: staat.rapMaand, soort: 'zakelijk' }), t = l.reduce(function (s, r) { return s + r.km; }, 0);
    return '<div class="pdf-pagina" role="img" aria-label="Voorbeeld van de eerste pagina van het PDF-rapport"><div class="pdf-kop"><div><h4>Rittenoverzicht</h4>' + F.maand(staat.rapMaand + '-01') + '</div>' + logo() + '</div>' +
      '<dl class="pdf-meta"><dt>Bestuurder</dt><dd>' + esc(D.gebruiker.naam) + '</dd><dt>Kenteken</dt><dd>' + esc(D.voertuig.kenteken) + '</dd><dt>Teller</dt><dd>' + F.teller(D.tellerControles[1].stand) + ' → ' + F.teller(D.tellerControles[0].stand) + '</dd></dl>' +
      '<table class="pdf-tabel"><thead><tr><th>Datum</th><th>Van → naar</th><th>Km</th></tr></thead><tbody>' +
      l.slice().reverse().slice(0, 9).map(function (r) { return '<tr><td>' + F.datumKort(r.datum) + '</td><td>' + esc(r.van) + ' → ' + esc(r.naar) + '</td><td>' + F.getal1(r.km) + '</td></tr>'; }).join('') +
      '<tr><td></td><td><b>Totaal zakelijk</b></td><td><b>' + F.getal1(r1(t)) + '</b></td></tr></tbody></table>' +
      '<span class="pdf-stempel">Voorbeeld</span><div class="pdf-voet">Overzicht voor je eigen administratie · synthetische gegevens</div></div>';
  }
  R.rapporten = function (ctx) {
    var kop = '<p class="bordje">' + ico('download') + 'Rapporten</p><h1>Rapporten downloaden</h1>';
    var keuze = '<div class="veld"><label for="rap-maand">Periode</label><select class="invoer" id="rap-maand" data-wissel="rap-maand" data-fs="rap-maand">' +
      [['2026-11', 'November 2026'], ['2026-12', 'December 2026 (tot nu)']].map(function (m) { return '<option value="' + m[0] + '"' + (staat.rapMaand === m[0] ? ' selected' : '') + '>' + m[1] + '</option>'; }).join('') + '</select></div>' +
      '<fieldset class="vinkgroep" style="margin-top:16px"><legend>Wat komt erin</legend><div style="display:grid;gap:8px">' +
      vink({ titel: 'Zakelijke ritten', sub: 'Altijd', aan: true, uit: true }) +
      vink({ titel: 'Privéritten', sub: 'Voor je eigen overzicht', aan: staat.rapPrive, wissel: 'rap-prive' }) +
      vink({ titel: 'Tellerstanden per controle', aan: staat.rapTeller, wissel: 'rap-teller' }) +
      vink({ titel: 'Kilometervergoeding', sub: 'Alleen als die aan staat', aan: D.vergoeding.aan, wissel: 'vergoeding' }) + '</div></fieldset>';
    var csv = '<div class="knoppen"><button class="knop knop--hoofd" type="button" data-actie="csv">' + ico('tabel') + 'CSV / Excel downloaden</button>' +
      '<button class="knop knop--tweede" type="button" data-actie="csv-tonen" aria-expanded="' + staat.csvTonen + '" data-fs="csv-tonen">' + (staat.csvTonen ? 'CSV-voorbeeld verbergen' : 'CSV-voorbeeld bekijken') + '</button></div>' +
      (staat.csvGestart ? '<div class="notitie notitie--mos" role="status">' + ico('check') + '<p>Download gestart (voorbeeldbestand). Lukt het niet? Het voorbeeld staat hieronder.</p></div>' : '') +
      (staat.csvTonen ? '<pre class="csv-voorbeeld" tabindex="0" aria-label="CSV-voorbeeld">' + esc(RK.csv(rapLijst(), { vergoeding: D.vergoeding.aan }).replace(/^﻿/, '')) + '</pre>' : '');
    var info = '<h2 class="kopje">Wat staat erin</h2><ul class="lijst-punten">' +
      ['Datum, vertrek- en aankomsttijd', 'Van en naar (adres)', 'Kilometers (GPS en jouw correctie)', 'Soort en doel', 'Kenteken', 'Tellerstanden per controle'].map(function (x) { return '<li>' + ico('check') + '<span>' + x + '</span></li>'; }).join('') + '</ul>' +
      '<div class="notitie">' + ico('info') + '<div><p>Overzicht voor je eigen administratie.</p><p>Vereiste gegevens voor de Belastingdienst controleren we later met officiële bronnen.</p></div></div>';
    if (ctx.breed) {
      var h = '<div class="d-breed-kop"><div>' + kop + '<p>Kies een periode en wat erin komt. Download als PDF of CSV voor Excel.</p></div></div>' +
        '<div class="d-kolommen d-k3"><div class="d-kolom"><div class="blok"><h2>Instellen</h2>' + keuze + '</div></div>' +
        '<div class="d-kolom"><div class="blok"><h2>CSV voor Excel</h2>' + csv + '</div><div class="blok">' + info + '</div></div>' +
        '<div class="d-kolom"><div class="blok"><h2>PDF-rapport</h2>' + pdfVoorbeeld() + '<p class="klein" style="margin-top:12px">PDF maken komt later. Dit is een voorbeeld van de eerste pagina.</p></div></div></div>' + protoRegel();
      return lytDBreed(ctx, { actief: 'declaratie', html: h });
    }
    var m = '<div class="pagina-kop">' + kop + '</div>' + keuze + '<h2 class="kopje">PDF-rapport</h2>' + pdfVoorbeeld() +
      '<p class="klein" style="margin-top:10px">PDF maken komt later. Dit is een voorbeeld van de eerste pagina.</p><h2 class="kopje">CSV voor Excel</h2>' + csv + info + protoRegel();
    return lytPagina(ctx, { actief: 'declaratie', terug: 'declaratie', terugLabel: 'declaratie', kopTitel: 'Rapporten', html: m });
  };

  /* ----- Automatisch aanleveren (later) ----- */
  R.aanlevering = function (ctx) {
    var A = D.aanlevering;
    var kop = '<p class="bordje bordje--stil">' + ico('klok') + 'Later · nog niet actief</p><h1>Automatisch aanleveren</h1>';
    var status = '<div class="badges" style="margin-top:12px"><span class="badge badge--uit">' + ico('wolkUit') + 'Uit</span></div>' +
      '<p class="meta" style="margin-top:10px">Later kan RitKompas de declaratie elke maand zelf klaarzetten en versturen. Nu staat alles uit.</p>';
    var blokken = [
      ['Ontvanger', '<dl class="regels"><div><dt>Naar</dt><dd>' + esc(A.ontvanger) + '</dd></div><div><dt>Organisatie</dt><dd>De Voetel</dd></div></dl>'],
      ['Kanaal', '<div style="display:grid;gap:8px">' + A.kanalen.map(function (k) { return '<div class="inst-rij" style="border:1px dashed var(--rand-invoer);border-radius:12px">' + ico(k.id === 'mail' ? 'mail' : 'link') + '<span class="m-tekst"><b>' + esc(k.naam) + '</b><span>' + esc(k.stand) + '</span></span></div>'; }).join('') + '</div>'],
      ['Periode en planning', '<p>' + esc(A.planning) + '.</p><p class="klein" style="margin-top:6px">Alleen afgesloten maanden. Ritten met ‘Nog kiezen’ gaan nooit mee.</p>'],
      ['Toestemming', vink({ titel: 'Ik geef toestemming om mijn declaratie automatisch te versturen', sub: 'Kan pas als ontvanger en kanaal zijn ingesteld', uit: true })],
      ['Wat gaat mee', '<div class="wel-niet"><div class="wn wn--wel"><h3>' + ico('check') + 'Wel</h3><ul>' + A.gegevens.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="wn wn--niet"><h3>' + ico('wolkUit') + 'Niet</h3><ul>' + A.nietMee.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div></div>'],
      ['Status en fouten', '<ul class="feiten"><li>' + ico('verzenden') + '<span>Per verzending zie je: verzonden, mislukt of ontvangst bevestigd.</span></li><li>' + ico('schild') + '<span>Ontvangst bevestigd alleen met bewijs, zoals een antwoordmail met kenmerk.</span></li><li>' + ico('let') + '<span>Mislukt? Je krijgt een melding in gewone taal en kunt opnieuw proberen.</span></li></ul>'],
      ['Nooit dubbel', '<p>Elke versie krijgt een uniek nummer, zoals <b>RK-2026-11-v1</b>. Een nummer gaat nooit twee keer weg. Een correctie wordt versie 2.</p>']
    ];
    var blok = function (b) { return '<div class="blok"><h2>' + b[0] + '</h2>' + b[1] + '</div>'; };
    if (ctx.breed) {
      var h = '<div class="d-breed-kop"><div>' + kop + status + '</div></div><div class="d-kolommen d-k3">' +
        '<div class="d-kolom">' + blok(blokken[0]) + blok(blokken[1]) + '</div><div class="d-kolom">' + blok(blokken[2]) + blok(blokken[3]) + blok(blokken[5]) + '</div><div class="d-kolom">' + blok(blokken[4]) + blok(blokken[6]) + '</div></div>' + protoRegel();
      return lytDBreed(ctx, { actief: 'declaratie', html: h });
    }
    var m = '<div class="pagina-kop">' + kop + status + '</div><div style="display:grid;gap:12px">' + blokken.map(blok).join('') + '</div>' + protoRegel();
    return lytPagina(ctx, { actief: 'declaratie', terug: 'declaratie', terugLabel: 'declaratie', kopTitel: 'Aanleveren', html: m });
  };

  /* ----- Mijn Jeep ----- */
  function aansluitingBlok() {
    var a = RK.aansluiting(), max = Math.max(a.tellerKm, a.gpsKm);
    var h = '<h2 class="kopje">Teller en ritten</h2><p class="meta">Van ' + F.datumKort(a.begin.datum) + ' tot ' + F.datumKort(a.eind.datum) + ' · ' + meer(a.aantalRitten, 'rit', 'ritten') + '</p>' +
      '<div class="aansluiting"><div class="as-rij"><span class="as-label">Teller</span><span class="as-balk"><span class="as-teller" style="width:' + (a.tellerKm / max * 100) + '%"></span></span><span class="as-getal">' + F.getal(a.tellerKm) + ' km</span></div>' +
      '<div class="as-rij"><span class="as-label">Ritten (GPS)</span><span class="as-balk"><span class="as-gps" style="width:' + (a.gpsKm / max * 100) + '%"></span><span class="as-gat" style="width:' + (Math.max(0, a.verschil) / max * 100) + '%"></span></span><span class="as-getal">' + F.getal1(a.gpsKm) + ' km</span></div></div>' +
      '<div class="notitie notitie--let">' + ico('meter') + '<div><p><b>' + F.km(Math.abs(a.verschil)) + ' verschil</b> tussen teller en ritten.</p><p class="klein">' + a.uitleg + '</p></div></div>';
    if (staat.aansluiting === 'staan') {
      h += '<div class="notitie notitie--mos" role="status">' + ico('check') + '<p>Je laat het verschil staan. Het blijft zichtbaar bij de declaratie.</p></div><div class="knoppen"><button class="knop knop--tweede" type="button" data-actie="aansluiting" data-waarde="">Ongedaan maken</button></div>';
    } else if (staat.aansluiting === 'toegelicht') {
      h += '<div class="notitie notitie--mos" role="status">' + ico('check') + '<p>Toelichting bewaard: “' + esc(staat.toelichting || 'Geen tekst') + '”</p></div><div class="knoppen"><button class="knop knop--tweede" type="button" data-actie="aansluiting" data-waarde="toelichting">Toelichting aanpassen</button></div>';
    } else if (staat.aansluiting === 'toelichting') {
      h += '<div class="veld" style="margin-top:16px"><label for="toelichting">Toelichting bij het verschil</label><textarea class="invoer" id="toelichting" placeholder="Bijvoorbeeld: rit naar de garage zonder app">' + esc(staat.toelichting) + '</textarea></div>' +
        '<div class="knoppen knoppen--twee"><button class="knop knop--hoofd" type="button" data-actie="toelichting-bewaar">Bewaren</button><button class="knop knop--tweede" type="button" data-actie="aansluiting" data-waarde="">Annuleren</button></div>';
    } else {
      h += '<p style="margin-top:16px;font-weight:600">Wat wil je doen?</p><div class="knoppen">' +
        '<button class="knop knop--stil" type="button" data-actie="handmatig">' + ico('plus') + 'Rit toevoegen</button>' +
        '<button class="knop knop--stil" type="button" data-actie="aansluiting" data-waarde="toelichting" data-fs="as-toelichting">' + ico('potlood') + 'Toelichting geven</button>' +
        '<button class="knop knop--stil" type="button" data-actie="aansluiting" data-waarde="staan" data-fs="as-staan">' + ico('check') + 'Laten staan</button></div>';
    }
    return h;
  }
  function tellerBlok() {
    var t = D.tellerControles[0], a = RK.aansluiting();
    return bevestiging() + '<h2 class="kopje">Kilometerstand</h2><div style="display:flex;align-items:center;flex-wrap:wrap;gap:6px">' + teller(t.stand) + '</div>' +
      '<p class="meta" style="margin-top:10px">Laatst afgelezen <b>' + F.datumLang(t.datum) + '</b> · ' + esc(t.bron) + ' (' + esc(t.door) + ')</p>' +
      '<p class="klein" style="margin-top:6px">Sinds laatste controle ca. ' + F.km(a.gpsSindsControle) + ' gereden (GPS, geen tellerstand).</p>' +
      '<div class="knoppen"><a class="knop knop--hoofd" href="#tellerstand" data-ga="tellerstand">' + ico('meter') + 'Tellerstand invoeren</a></div>';
  }
  function voertuigBlok() {
    var v = D.voertuig;
    return '<dl class="regels"><div><dt>Naam</dt><dd>' + esc(v.naam) + '</dd></div><div><dt>Kenteken</dt><dd><span class="kenteken" aria-label="Kenteken ' + esc(v.kenteken) + '"><span class="kt-band" aria-hidden="true">NL</span><span class="kt-tekst">' + esc(v.kenteken) + '</span></span></dd></div>' +
      '<div><dt>Eigendom</dt><dd>' + esc(v.eigendom) + '</dd></div></dl>' +
      '<p style="margin-top:12px"><b>' + esc(v.model) + '</b></p><p class="klein" style="margin-top:2px">' + esc(v.modelNoot) + '</p>' +
      '<div class="fotoplek" style="margin-top:16px">' + ico('camera') + '<span><b>Eigen foto toevoegen (later)</b><br><span class="klein">Hier komt jouw eigen foto van de Jeep.</span></span></div>';
  }
  function historieBlok() {
    var c = D.tellerControles;
    return '<h2 class="kopje">Controles</h2><ol class="tijdlijn">' + c.map(function (t, i) {
      var vorig = c[i + 1];
      return '<li class="tl-item tl-item--jan"><div class="tl-wat">' + F.teller(t.stand) + ' km</div><div class="tl-meta">' + F.datumLang(t.datum) + ' · ' + esc(t.bron) + ' · ' + esc(t.door) + '</div>' +
        (vorig ? '<div class="tl-meta">+' + F.getal(t.stand - vorig.stand) + ' km sinds ' + F.datumKort(vorig.datum) + '</div>' : '') + '</li>';
    }).join('') + '</ol>' +
      '<div class="rij-link" style="border:0">' + ico('bel') + '<span class="m-tekst"><b>Herinnering</b><span>' + esc(D.tellerHerinnering) + '</span></span></div>' +
      '<div class="notitie">' + ico('stekker') + '<p><b>OBD2: later onderzoeken.</b> Of de tellerstand uit te lezen is, moet eerst bewezen worden.</p></div>';
  }
  R.jeep = function (ctx) {
    if (ctx.breed) {
      var h = '<div class="d-horizon">' + horizon({ willys: true, vb: '0 150 800 320', par: 'xMidYMid slice', willysB: 200 }) + '<div class="d-horizon-tekst"><p class="bordje">' + ico('meter') + 'Voertuig</p><h1>Mijn Jeep</h1><p>' + esc(D.voertuig.model) + ' · ' + esc(D.voertuig.kenteken) + '</p><p class="willys-noot">Sfeertekening van een Willys MB (1941–1945), niet jouw auto.</p></div></div>' +
        '<div class="d-kolommen d-k3"><div class="d-kolom"><div class="blok"><h2>Voertuig</h2>' + voertuigBlok() + '</div></div>' +
        '<div class="d-kolom"><div class="blok">' + tellerBlok() + '</div><div class="blok">' + aansluitingBlok() + '</div></div>' +
        '<div class="d-kolom"><div class="blok">' + historieBlok() + '</div></div></div>' + protoRegel();
      return lytDBreed(ctx, { actief: 'jeep', html: h });
    }
    var s = '<p class="bordje">' + ico('meter') + 'Voertuig</p><h1>Mijn Jeep</h1><p class="meta willys-noot">De tekening hierboven is een Willys MB (1941–1945) als sfeerbeeld, niet jouw auto.</p>' + tellerBlok() + aansluitingBlok() +
      '<h2 class="kopje">Voertuig</h2>' + voertuigBlok() + historieBlok() + protoRegel();
    return '<div class="s s-jeep"><div class="jeep-band">' + horizon({ willys: true, willysB: 200 }) + kopMobiel(ctx, {}) + '</div>' +
      '<main class="sheet"><div class="greep" aria-hidden="true"></div>' + s + '</main>' + tabbalk(ctx, 'jeep') + '</div>';
  };

  /* ----- Tellerstand invoeren ----- */
  R.tellerstand = function (ctx) {
    var t = D.tellerControles[0];
    var kop = '<p class="bordje">' + ico('meter') + 'Mijn Jeep</p><h1>Tellerstand invoeren</h1><p class="meta" style="margin-top:8px">Lees de stand af op de kilometerteller. De teller is leidend.</p>';
    var form = '<form class="formulier" data-na="jeep" data-formulier="teller">' +
      '<div class="veld"><label for="stand">Stand op de teller (km)</label><input class="invoer invoer--teller" id="stand" name="stand" inputmode="numeric" autocomplete="off" placeholder="' + F.teller(t.stand) + '" required aria-describedby="stand-controle"></div>' +
      '<p class="notitie" id="stand-controle" role="status" aria-live="polite">' + ico('info') + '<span>Vorige stand: <b>' + F.teller(t.stand) + ' km</b> op ' + F.datumLang(t.datum) + '. De nieuwe stand moet hoger zijn.</span></p>' +
      '<div class="veld"><label for="stand-datum">Datum</label><input class="invoer" id="stand-datum" name="datum" type="date" value="' + D.vandaag + '"></div>' +
      '<div class="fotoplek">' + ico('camera') + '<span><b>Foto van de teller (later)</b><br><span class="klein">Een foto als bewijs komt in een volgende versie.</span></span></div>' +
      '<div class="knoppen"><button class="knop knop--hoofd" type="submit">' + ico('check') + 'Opslaan</button><a class="knop knop--tweede" href="#jeep" data-ga="jeep">Annuleren</a></div></form>';
    if (ctx.breed) {
      var h = '<div class="d-breed-kop"><div>' + kop + '</div></div><div class="d-kolommen d-k2-smal"><div class="d-kolom"><div class="blok">' + form + '</div></div>' +
        '<div class="d-kolom"><div class="blok"><h2>Laatste stand</h2><div style="margin-top:6px">' + teller(t.stand) + '</div>' + historieBlok() + '</div></div></div>' + protoRegel();
      return lytDBreed(ctx, { actief: 'jeep', html: h });
    }
    return lytPagina(ctx, { actief: 'jeep', terug: 'jeep', terugLabel: 'Mijn Jeep', kopTitel: 'Tellerstand', html: kop + form + protoRegel() });
  };

  /* ----- Instellingen ----- */
  function instSecties(ctx) {
    var a = D.registratie, t = RK.tarief(D.vandaag);
    var zak = D.adressen.filter(function (x) { return x.soort === 'zakelijk'; }).length;
    var andere = D.accounts.filter(function (x) { return !x.actief; })[0];
    return [
      ['account', 'Account', 'gebruiker', '<div class="inst-groep"><div class="inst-rij"><span class="account"><span class="avatar" aria-hidden="true">JV</span><span class="m-tekst"><b>' + esc(D.gebruiker.naam) + '</b><span>' + esc(D.gebruiker.email) + '</span></span></span></div>' +
        vink({ titel: 'Ingelogd blijven', sub: 'Op dit apparaat', aan: true }) +
        '<a class="inst-rij" href="#aanmelden" data-ga="aanmelden">' + ico('wissel') + '<span class="m-tekst"><b>Wisselen van account</b><span>Bijvoorbeeld naar ' + esc(andere.naam) + '</span></span>' + ico('verder', 'm-pijl') + '</a>' +
        '<a class="inst-rij inst-rij--gevaar" href="#aanmelden" data-ga="aanmelden">' + ico('uit') + '<span class="m-tekst"><b>Uitloggen</b></span></a></div>'],
      ['voertuig', 'Voertuig en tellercontrole', 'meter', '<div class="inst-groep"><a class="inst-rij" href="#jeep" data-ga="jeep">' + ico('meter') + '<span class="m-tekst"><b>Mijn Jeep</b><span>' + esc(D.voertuig.kenteken) + ' · ' + esc(D.voertuig.eigendom) + '</span></span>' + ico('verder', 'm-pijl') + '</a>' +
        '<a class="inst-rij" href="#tellerstand" data-ga="tellerstand">' + ico('bel') + '<span class="m-tekst"><b>Tellercontrole</b><span>Herinnering: ' + esc(D.tellerHerinnering.toLowerCase()) + '</span></span>' + ico('verder', 'm-pijl') + '</a></div>'],
      ['adressen', 'Adressen', 'pin', '<div class="inst-groep"><a class="inst-rij" href="#adressen" data-ga="adressen">' + ico('pin') + '<span class="m-tekst"><b>Zakelijke en privé-adressen</b><span>' + D.adressen.length + ' adressen · ' + zak + ' zakelijk</span></span>' + ico('verder', 'm-pijl') + '</a></div>'],
      ['toestemming', 'Locatie en meldingen', 'toestemming', '<div class="inst-groep"><div class="inst-rij">' + ico('pin') + '<span class="m-tekst"><b>Locatie</b><span>Nodig om ritten op te nemen</span></span><span class="waarde">' + esc(a.locatie) + '</span></div>' +
        '<div class="inst-rij">' + ico('bel') + '<span class="m-tekst"><b>Meldingen</b><span>Voor “Rit gestopt” en herinneringen</span></span><span class="waarde">' + esc(a.meldingen) + '</span></div>' +
        '<div class="inst-rij">' + ico('info') + '<span class="m-tekst"><span>Wijzig dit in <b style="color:var(--zand)">iOS-instellingen › RitKompas</b>. Dat kan de app niet zelf.</span></span></div></div>'],
      ['registratie', 'Automatische registratie', 'link', '<div class="inst-groep"><div class="inst-rij">' + ico('link') + '<span class="m-tekst"><b>Automatisch starten</b><span>Via Apple Opdrachten, bij verbinding met de Jeep</span></span><span class="badge badge--uit">' + esc(a.opdrachtAutoStart) + '</span></div>' +
        '<details class="uitklap"><summary>' + ico('verder') + 'Zo stel je het in</summary><div class="uitklap-inhoud"><ol class="stappen"><li>Open de app Opdrachten op je iPhone.</li><li>Maak een automatisering: “Als iPhone verbindt met de Jeep (Bluetooth)”.</li><li>Laat die “Start rit in RitKompas” doen.</li><li>Doe hetzelfde bij verbreken, met “Stop rit in RitKompas”.</li></ol><p class="klein" style="margin-top:10px">RitKompas zet zelf geen Bluetooth aan of uit.</p></div></details>' +
        '<div class="inst-rij">' + ico('microfoon') + '<span class="m-tekst"><b>Siri-zinnen</b><ul class="siri">' + a.siri.map(function (z) { return '<li>' + ico('microfoon') + '“' + esc(z) + '”</li>'; }).join('') + '</ul></span></div>' +
        '<div class="inst-rij">' + ico('pauze') + '<span class="m-tekst"><b>Stoppen na stilstand</b><span>Na ' + a.stopNaStilstand + ' min. Stoplicht of tanken telt niet.</span></span></div>' +
        '<div class="inst-rij">' + ico('telefoon') + '<span class="m-tekst"><b>CarPlay</b><span>Later, lage prioriteit</span></span><span class="badge badge--uit">Later</span></div>' +
        '<details class="uitklap"><summary>' + ico('verder') + 'CarPlay, Siri en Opdrachten: wat is het verschil?</summary><div class="uitklap-inhoud"><ul class="feiten"><li>' + ico('telefoon') + '<span><b>CarPlay</b>: RitKompas op het scherm in de auto (later).</span></li><li>' + ico('microfoon') + '<span><b>Siri</b>: jij zegt een zin, de app doet het.</span></li><li>' + ico('link') + '<span><b>Opdrachten</b>: je iPhone doet iets vanzelf, bijvoorbeeld bij verbinding met de Jeep.</span></li></ul></div></details></div>'],
      ['vergoeding', 'Kilometervergoeding', 'vergoeding', '<div class="inst-groep">' + vink({ titel: 'Vergoeding meenemen in de declaratie', sub: 'Optioneel', aan: D.vergoeding.aan, wissel: 'vergoeding' }) +
        '<div class="inst-rij">' + ico('vergoeding') + '<span class="m-tekst"><b>Tarief ' + F.euro(t.bedrag) + ' per km</b><span>Geldig ' + F.datumKort(t.van) + ' – ' + F.datumKort(t.tot) + ' 2026 · voorbeeld</span></span></div></div>'],
      ['declaratie', 'Declaratie', 'declaratie', '<div class="inst-groep"><div class="inst-rij">' + ico('mail') + '<span class="m-tekst"><b>Ontvanger</b><span>' + esc(D.declaraties[0].ontvanger) + '</span></span></div>' +
        '<a class="inst-rij" href="#aanlevering" data-ga="aanlevering">' + ico('klok') + '<span class="m-tekst"><b>Automatisch aanleveren</b><span>Later · nog niet actief</span></span>' + ico('verder', 'm-pijl') + '</a></div>'],
      ['over', 'Over', 'over', '<div class="inst-groep"><div class="inst-rij">' + logo() + '<span class="m-tekst"><b>RitKompas</b><span>Prototype fase 1 · richting Terrein</span></span></div>' +
        '<div class="inst-rij"><span class="m-tekst"><span>RitKompas is een eigen app en niet verbonden aan Jeep of Stellantis.</span></span></div>' +
        '<div class="inst-rij"><span class="m-tekst"><span>' + RK.PROTOTYPE_TEKST + '</span></span></div></div>']
    ];
  }
  R.instellingen = function (ctx) {
    var secties = instSecties(ctx);
    var sectie = function (s) { return '<section class="inst-sectie" id="inst-' + s[0] + '" aria-labelledby="h-' + s[0] + '"><h2 id="h-' + s[0] + '">' + ico(s[2]) + s[1] + '</h2>' + s[3] + '</section>'; };
    if (ctx.breed) {
      var links = secties.slice(0, 4), rechts = secties.slice(4);
      var h = '<div class="d-breed-kop"><div><p class="bordje bordje--stil">' + ico('instellingen') + 'Instellingen</p><h1>Instellingen</h1></div></div>' +
        '<div class="d-inst"><nav class="d-inst-menu" aria-label="Onderdelen">' + secties.map(function (s) { return '<a href="#instellingen" data-sectie="inst-' + s[0] + '" data-actie="naar-sectie">' + ico(s[2]) + s[1] + '</a>'; }).join('') + '</nav>' +
        '<div class="d-inst-raster"><div class="d-kolom">' + links.map(sectie).join('') + '</div><div class="d-kolom">' + rechts.map(sectie).join('') + '</div></div></div>';
      return lytDBreed(ctx, { actief: 'instellingen', html: h });
    }
    return lytPagina(ctx, { actief: 'instellingen', terug: thuisId(ctx), terugLabel: ctx.vorm === 'web' ? 'Overzicht' : 'Rit', kopTitel: 'Instellingen', html: '<div class="pagina-kop"><h1>Instellingen</h1></div>' + secties.map(sectie).join('') + protoRegel() });
  };

  /* ----- Adressen ----- */
  function adresRij(a) {
    return '<div class="adres"><div class="adres-kop"><span><span class="adres-naam">' + esc(a.naam) + '</span><br><span class="adres-straat">' + esc(a.adres) + '</span></span></div>' +
      '<fieldset class="segment"><legend class="vh">Soort voor ' + esc(a.naam) + '</legend><div class="segment-opties" style="--n:2">' +
      [['prive', 'Privé', 'huis'], ['zakelijk', 'Zakelijk', 'koffer']].map(function (x) {
        return '<label><input type="radio" name="soort-' + a.id + '" value="' + x[0] + '" data-wissel="adres" data-id="' + a.id + '" data-fs="adres-' + a.id + '-' + x[0] + '"' + (a.soort === x[0] ? ' checked' : '') + '><span>' + ico(x[2]) + x[1] + '</span></label>';
      }).join('') + '</div></fieldset></div>';
  }
  function adresNieuwBlok() {
    if (!staat.adresNieuw) return '<div class="knoppen"><button class="knop knop--hoofd" type="button" data-actie="adres-nieuw" data-fs="adres-nieuw">' + ico('plus') + 'Adres toevoegen</button></div>';
    return '<form class="blok formulier" data-formulier="adres" style="margin-top:18px"><h3>Nieuw adres</h3><div class="veld"><label for="a-naam">Naam</label><input class="invoer" id="a-naam" name="naam" required placeholder="Bijvoorbeeld: Klant Oost"></div>' +
      '<div class="veld"><label for="a-adres">Adres</label><input class="invoer" id="a-adres" name="adres" required placeholder="Straat en plaats"></div>' +
      '<fieldset class="segment"><legend>Soort</legend><div class="segment-opties" style="--n:2"><label><input type="radio" name="soort" value="prive" checked><span>' + ico('huis') + 'Privé</span></label><label><input type="radio" name="soort" value="zakelijk"><span>' + ico('koffer') + 'Zakelijk</span></label></div></fieldset>' +
      '<div class="knoppen knoppen--twee"><button class="knop knop--hoofd" type="submit">Bewaren</button><button class="knop knop--tweede" type="button" data-actie="adres-nieuw">Annuleren</button></div></form>';
  }
  R.adressen = function (ctx) {
    var groep = function (soort, titel) {
      var l = D.adressen.filter(function (a) { return a.soort === soort; });
      return '<h2 class="kopje">' + ico(SOORT_ICO[soort]) + titel + ' <span class="tel">' + l.length + '</span></h2><div class="inst-groep">' + l.map(adresRij).join('') + '</div>';
    };
    var kop = '<p class="bordje bordje--stil">' + ico('pin') + 'Instellingen</p><h1>Adressen</h1>';
    var uitleg = '<div class="voorstel">' + ico('info') + '<span><b>Een adres geeft een voorstel, jij beslist.</b> Rijd je naar een zakelijk adres, dan stelt RitKompas ‘Zakelijk’ voor. Het telt pas als jij het kiest.</span></div>';
    if (ctx.breed) {
      var h = '<div class="d-breed-kop"><div>' + kop + '</div><a class="knop knop--tweede" style="width:auto" href="#instellingen" data-ga="instellingen">' + ico('terug') + 'Terug naar instellingen</a></div>' +
        '<div class="d-kolommen d-k3"><div class="d-kolom">' + groep('zakelijk', 'Zakelijk') + '</div><div class="d-kolom">' + groep('prive', 'Privé') + '</div><div class="d-kolom"><div class="blok">' + uitleg + adresNieuwBlok() + '</div></div></div>' + protoRegel();
      return lytDBreed(ctx, { actief: 'instellingen', html: h });
    }
    return lytPagina(ctx, { actief: 'instellingen', terug: 'instellingen', terugLabel: 'instellingen', kopTitel: 'Adressen', html: '<div class="pagina-kop">' + kop + '</div>' + uitleg + groep('zakelijk', 'Zakelijk') + groep('prive', 'Privé') + adresNieuwBlok() + protoRegel() });
  };

  /* ----- Toestanden ----- */
  R.leeg = function (ctx) {
    var web = ctx.vorm === 'web';
    var actie = web ? '<div class="knoppen"><button class="knop knop--hoofd" type="button" data-actie="handmatig">' + ico('plus') + 'Rit handmatig toevoegen</button></div>'
      : '<div style="margin-top:22px">' + kompasKnop('start') + '</div><p class="meta" style="text-align:center;margin-top:12px">Start je eerste rit</p>';
    var tekst = '<p class="bordje">' + ico('ritten') + 'Ritten</p><h1>Nog geen ritten</h1><p style="margin-top:12px;font-size:1.125rem">' +
      (web ? 'Ritten die je iPhone opneemt, verschijnen hier vanzelf. Je kunt ook zelf een rit invullen.' : 'Je eerste rit verschijnt hier zodra je op Start tikt. De rest gaat vanzelf.') + '</p>';
    if (ctx.breed) return lytDKaart(ctx, { actief: 'ritten', paneel: '<div class="leeg-beeld" style="margin:-30px -30px 20px;height:240px">' + horizon({ paal: true }) + '</div>' + tekst + actie + protoRegel(), kaart: dKaart({ positie: 'Thuis', focusAlles: true }), overlays: '<div class="kv-links">' + kaartTag() + '</div>', dim: true });
    return lytPagina(ctx, { actief: 'ritten', html: '<div class="leeg-beeld">' + horizon({ paal: true }) + '</div>' + tekst + actie + protoRegel() });
  };
  R.offline = function (ctx) {
    var r = RK.ritten({ status: 'wacht' })[0] || laatsteRit();
    var n = RK.ritten({ status: 'wacht' }).length;
    var web = ctx.vorm === 'web';
    var s = '<p class="bordje bordje--stil">' + ico('wolkUit') + 'Offline</p><h1>Even geen internet</h1>' +
      '<p style="margin-top:10px">' + (web ? 'De website toont wat al geladen was. Ritten die je iPhone opneemt, blijven daar bewaard en komen vanzelf door.' : 'Geen zorgen. Opnemen werkt gewoon. Ritten blijven op deze iPhone bewaard en gaan vanzelf weg zodra er weer verbinding is.') + '</p>' +
      '<div class="notitie">' + ico('klok') + '<p><b>' + meer(n, 'rit wacht', 'ritten wachten') + '</b> op verzending. Nooit dubbel.</p></div>' +
      '<h2 class="kopje">Wacht op verzending</h2>' + ritKaartje(r) + ritLadder(r) + protoRegel();
    var chip = kaartTag('Kaartvoorbeeld · geen internet', 'wolkUit');
    if (ctx.breed) return lytDKaart(ctx, { actief: 'home', paneel: s, kaart: dKaart({ positie: 'Thuis', focusAlles: true }), overlays: '<div class="kv-links">' + chip + '</div>', dim: true });
    if (web) return lytPagina(ctx, { actief: 'home', html: s });
    return lytVol(ctx, { actief: 'home', kaart: kaart({ formaat: 'vol', positie: 'Thuis', focusAlles: true }), chips: chip, knop: kompasKnop('start'), sheet: s });
  };
  R.laden = function (ctx) {
    var naald = '<svg class="laad-kompas" viewBox="0 0 96 96" aria-hidden="true" focusable="false"><circle cx="48" cy="48" r="44" fill="#232A27" stroke="rgba(239,227,200,.3)" stroke-width="2"/>' +
      '<g class="naald"><path d="M48 12L55 48H41Z" fill="#E2A93B"/><path d="M48 84L55 48H41Z" fill="#8F8670"/></g><circle cx="48" cy="48" r="4" fill="#1C211F"/></svg>';
    var s = naald + '<h1 style="text-align:center;margin-top:12px">Ritten ophalen</h1><p class="meta" role="status" style="text-align:center;margin-top:8px">Even geduld. Dit duurt meestal een paar tellen.</p>' +
      '<div class="skelet" aria-hidden="true"><div class="sk sk--balk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>' + protoRegel();
    if (ctx.breed) return lytDKaart(ctx, { actief: 'ritten', paneel: s, kaart: dKaart({ positie: 'Thuis', focusAlles: true }), overlays: '<div class="kv-links">' + kaartTag('Kaartvoorbeeld · laden') + '</div>', dim: true });
    return lytPagina(ctx, { actief: 'ritten', html: '<div style="padding-top:20px">' + s + '</div>' });
  };
  R.fout = function (ctx) {
    var d = RK.declaratie('2026-11');
    var s = '<p class="bordje bordje--signaal">' + ico('let') + 'Niet gelukt</p><h1>Verzenden lukte niet</h1>' +
      '<p style="margin-top:12px;font-size:1.125rem">De declaratie van november is niet aangekomen bij De Voetel. Er was geen internetverbinding.</p>' +
      '<ul class="feiten feiten--mos" style="margin-top:18px"><li>' + ico('schild') + '<span><b>Niets is dubbel verstuurd.</b></span></li><li>' + ico('telefoon') + '<span>Alles staat veilig op deze ' + (ctx.vorm === 'web' ? 'computer' : 'iPhone') + '.</span></li></ul>' +
      '<dl class="regels" style="margin-top:14px"><div><dt>Nummer</dt><dd>' + d.nummer + '</dd></div><div><dt>Poging</dt><dd>wo 2 dec 09:14 (voorbeeld)</dd></div></dl>' +
      '<div class="knoppen"><a class="knop knop--hoofd" href="#herstel" data-ga="herstel">' + ico('herstel') + 'Opnieuw proberen</a><a class="knop knop--tweede" href="#declaratie" data-ga="declaratie">Later</a></div>' + protoRegel();
    if (ctx.breed) return lytDBreed(ctx, { actief: 'declaratie', html: '<div class="d-kolommen d-k2-smal"><div class="blok" style="padding:32px">' + s + '</div><div class="blok"><h2>Statusladder</h2>' + ladder(RK.STAPPEN_DECL, 'concept', { concept: 'Voorbereid', verzonden: 'Verzonden', bevestigd: 'Ontvangst bevestigd' }, { verzonden: 'mislukt, opnieuw proberen', bevestigd: 'alleen met bewijs' }) + '</div></div>' });
    return lytPagina(ctx, { actief: 'declaratie', html: '<div style="padding-top:8px">' + s + '</div>' });
  };
  R.herstel = function (ctx) {
    var r = RK.zorgNieuweRit();
    var s = '<p class="bordje bordje--mos">' + ico('herstel') + 'Hersteld</p><h1>Je rit is hersteld</h1>' +
      '<p style="margin-top:10px;font-size:1.125rem">Je rit van vanochtend is hersteld na het afsluiten van de app.</p>' +
      '<div style="margin-top:16px">' + ritKaartje(r) + '</div>' +
      '<div class="notitie notitie--mos">' + ico('wolkCheck') + '<p><b>Verbinding terug:</b> 1 rit verstuurd.</p></div>' +
      '<div class="knoppen"><a class="knop knop--hoofd" href="#rit" data-rit="nieuw">Rit bekijken</a><a class="knop knop--tweede" href="#ritten" data-ga="ritten">Naar je ritten</a></div>' + protoRegel();
    if (ctx.breed) return lytDKaart(ctx, { actief: 'ritten', paneel: s, kaart: dKaart({ rit: r }), overlays: '<div class="kv-links">' + legenda() + '</div>' });
    return lytBand(ctx, { actief: 'ritten', kaart: kaart({ formaat: 'band', rit: r }), sheet: legenda('legenda--strook') + s });
  };

  /* ================= Acties ================= */
  var laatsteFs = null, laatsteY = 0, laatstePaneelY = 0, vorigScherm = null, introTimer = null;
  function herteken(fs) { if (fs) laatsteFs = fs; RK.herteken(); }

  RK.actie('toon-ww', function (el) {
    var inv = document.getElementById('ww'); if (!inv) return;
    var toon = inv.type === 'password'; inv.type = toon ? 'text' : 'password';
    el.setAttribute('aria-pressed', String(toon));
    el.innerHTML = ico(toon ? 'oogDicht' : 'oog') + '<span>' + (toon ? 'Verbergen' : 'Tonen') + '</span>';
  });
  function stopIntro(focus) {
    clearTimeout(introTimer);
    document.querySelectorAll('.horizon.intro').forEach(function (h) { h.classList.remove('intro'); });
    var b = document.querySelector('.knop-overslaan');
    var hadFocus = b && document.activeElement === b;
    if (b) b.remove();
    if (focus || hadFocus) { var e = document.getElementById('email'); if (e) e.focus(); }
  }
  RK.actie('overslaan', function () { stopIntro(true); });
  RK.actie('kies-soort', function (el) {
    var soort = el.getAttribute('data-soort'), id = el.getAttribute('data-rit') || 'nieuw', ga = el.getAttribute('data-ga') || 'home-na';
    var doelVeld = document.getElementById('doel');
    var r = RK.ritById(id) || RK.zorgNieuweRit();
    var oud = r.soort;
    RK.kiesSoort(soort, id, soort === 'zakelijk' && doelVeld && doelVeld.value.trim() ? doelVeld.value.trim() : null);
    if (oud !== soort && id !== 'nieuw') {
      var h = zorgGeschiedenis(r);
      h.push({ wanneer: D.vandaag + ' ' + nuTijd(), wie: D.gebruiker.voornaam, wat: 'Soort gewijzigd', oud: RK.SOORT[oud].label, nieuw: RK.SOORT[soort].label, vers: true });
    }
    laatsteFs = 'keuze-' + soort;
    if (RK.huidig() === ga) RK.herteken(); else RK.ga(ga);
  });
  RK.actie('doel', function (el) { var d = document.getElementById('doel'); if (d) { d.value = el.getAttribute('data-waarde'); d.focus(); } });
  RK.actie('berekend', function () { staat.berekend = !staat.berekend; herteken('berekend'); });
  RK.actie('filter-soort', function (el) { RK.filter.soort = el.getAttribute('data-waarde'); herteken('fs-' + RK.filter.soort); });
  RK.actie('filter-controle', function () { staat.controle = !staat.controle; herteken('fs-controle'); });
  RK.actie('corrigeer', function (el) { RK.selecteer(el.getAttribute('data-rit')); staat.handmatig = false; RK.ga('rit-corrigeren'); });
  RK.actie('handmatig', function () { staat.handmatig = true; RK.ga('rit-corrigeren'); });
  RK.actie('csv', function () {
    var tekst = RK.csv(rapLijst(), { vergoeding: D.vergoeding.aan });
    var gelukt = RK.probeerDownload('ritkompas-' + staat.rapMaand + '-voorbeeld.csv', 'text/csv;charset=utf-8', tekst);
    staat.csvGestart = gelukt; if (!gelukt) staat.csvTonen = true;
    herteken('csv-tonen');
  });
  RK.actie('csv-tonen', function () { staat.csvTonen = !staat.csvTonen; herteken('csv-tonen'); });
  RK.actie('aansluiting', function (el) { staat.aansluiting = el.getAttribute('data-waarde') || null; herteken(staat.aansluiting ? null : 'as-toelichting'); if (staat.aansluiting === 'toelichting') { var t = document.getElementById('toelichting'); if (t) t.focus(); } });
  RK.actie('toelichting-bewaar', function () { var t = document.getElementById('toelichting'); staat.toelichting = t ? t.value.trim() : ''; staat.aansluiting = 'toegelicht'; herteken(); });
  RK.actie('adres-nieuw', function () { staat.adresNieuw = !staat.adresNieuw; herteken('adres-nieuw'); if (staat.adresNieuw) { var n = document.getElementById('a-naam'); if (n) n.focus(); } });
  RK.actie('naar-sectie', function (el) { var s = document.getElementById(el.getAttribute('data-sectie')); if (s) { s.scrollIntoView({ behavior: rustig() ? 'auto' : 'smooth', block: 'start' }); var h = s.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } } });

  // Keuzelijsten en vinkjes
  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-wissel]'); if (!el) return;
    var w = el.getAttribute('data-wissel');
    if (w === 'vergoeding') {
      D.vergoeding.aan = el.checked;
      document.querySelectorAll('[data-toon-als="vergoeding"]').forEach(function (x) { x.hidden = !el.checked; });
      document.querySelectorAll('[data-wissel="vergoeding"]').forEach(function (x) { x.checked = el.checked; });
      if (RK.huidig() === 'rapporten' && staat.csvTonen) herteken();
    } else if (w === 'maand') { RK.filter.maand = el.value; herteken('maand'); }
    else if (w === 'route-van') { staat.routeVan = el.value; herteken('r-van'); }
    else if (w === 'route-naar') { staat.routeNaar = el.value; herteken('r-naar'); }
    else if (w === 'rap-maand') { staat.rapMaand = el.value; herteken('rap-maand'); }
    else if (w === 'rap-prive') { staat.rapPrive = el.checked; if (staat.csvTonen) herteken(); }
    else if (w === 'rap-teller') { staat.rapTeller = el.checked; }
    else if (w === 'adres') {
      var a = D.adressen.filter(function (x) { return x.id === el.getAttribute('data-id'); })[0];
      if (a) { a.soort = el.value; herteken('adres-' + a.id + '-' + a.soort); }
    }
  });

  // Formulieren (eigen afhandeling; zie rapport: data-ga op een formulier vangt elke klik erin)
  document.addEventListener('submit', function (e) {
    var f = e.target; e.preventDefault();
    var soort = f.getAttribute('data-formulier');
    if (soort === 'corrigeren') bewaarCorrectie(f);
    else if (soort === 'handmatig') bewaarHandmatig(f);
    else if (soort === 'teller') { var v = parseInt((f.stand.value || '').replace(/\D/g, ''), 10); staat.melding = isNaN(v) ? null : 'Tellerstand ' + F.teller(v) + ' km bewaard (voorbeeld, niet echt opgeslagen).'; }
    else if (soort === 'adres') {
      var fd = new FormData(f);
      D.adressen.push({ id: 'a' + (D.adressen.length + 1) + 'n', naam: String(fd.get('naam')).trim(), soort: fd.get('soort'), adres: String(fd.get('adres')).trim() });
      staat.adresNieuw = false; herteken('adres-nieuw'); return;
    }
    var na = f.getAttribute('data-na'); if (na) RK.ga(na);
  });
  function bewaarCorrectie(f) {
    var r = RK.ritById(f.getAttribute('data-id')); if (!r) return;
    var fd = new FormData(f), reden = String(fd.get('reden') || '').trim(), h = zorgGeschiedenis(r), t = D.vandaag + ' ' + nuTijd(), wie = D.gebruiker.voornaam;
    var log = function (wat, oud, nieuw) { h.push({ wanneer: t, wie: wie, wat: wat, oud: oud, nieuw: nieuw, reden: reden, vers: true }); };
    var soort = fd.get('soort');
    if (soort && soort !== r.soort) { log('Soort gecorrigeerd', RK.SOORT[r.soort].label, RK.SOORT[soort].label); r.soort = soort; }
    var doel = String(fd.get('doel') || '').trim();
    if (doel !== (r.doel || '')) { log('Doel gecorrigeerd', r.doel || '', doel); r.doel = doel; }
    ['van', 'naar', 'start', 'eind'].forEach(function (k) {
      var v = String(fd.get(k) || '').trim();
      if (v && v !== r[k]) { log({ van: 'Vertrekplaats', naar: 'Bestemming', start: 'Vertrektijd', eind: 'Aankomsttijd' }[k] + ' gecorrigeerd', r[k], v); r[k] = v; }
    });
    var km = parseFloat(String(fd.get('km') || '').replace(',', '.'));
    var huidig = r.kmCorrectie || r.km;
    if (!isNaN(km) && Math.abs(km - huidig) >= 0.05) { log('Afstand gecorrigeerd', F.km(huidig) + (r.kmCorrectie ? '' : ' (GPS)'), F.km(km) + ' (jouw correctie)'); r.kmCorrectie = km; }
    if (h[h.length - 1].wanneer !== t || !h[h.length - 1].vers) log('Gecontroleerd', null, 'Geen gegevens gewijzigd');
    r.gecorrigeerd = true;
    staat.melding = 'Correctie opgeslagen. Oorspronkelijke gegevens blijven bewaard.';
  }
  function bewaarHandmatig(f) {
    var fd = new FormData(f), id = 'h' + (++staat.nHandmatig);
    var km = parseFloat(String(fd.get('km') || '0').replace(',', '.')) || 0;
    var r = { id: id, datum: fd.get('datum') || D.vandaag, van: String(fd.get('van')).trim(), naar: String(fd.get('naar')).trim(), start: fd.get('start') || '00:00', eind: fd.get('eind') || '00:00',
      km: r1(km), soort: fd.get('soort') || 'open', doel: String(fd.get('doel') || '').trim(), status: 'ontvangen', gps: 'geen', bestuurder: D.gebruiker.voornaam };
    D.ritten.push(r);
    var reden = String(fd.get('reden') || '').trim();
    D.geschiedenis[id] = [{ wanneer: D.vandaag + ' ' + nuTijd(), wie: D.gebruiker.voornaam, wat: 'Rit handmatig toegevoegd', oud: null, nieuw: F.km(r.km) + ', ' + r.start + '–' + r.eind, reden: reden, vers: true }];
    RK.filter.maand = r.datum.slice(0, 7); RK.filter.soort = 'alle'; staat.controle = false;
    RK.selecteer(id);
    staat.handmatig = false;
  }

  // Scroll- en focusherstel als hetzelfde scherm opnieuw wordt getekend
  window.addEventListener('scroll', function () { laatsteY = window.scrollY; }, { passive: true });
  document.addEventListener('scroll', function (e) { if (e.target && e.target.classList && e.target.classList.contains('paneel')) laatstePaneelY = e.target.scrollTop; }, true);
  document.addEventListener('focusin', function (e) { var x = e.target.closest && e.target.closest('[data-fs]'); laatsteFs = x ? x.getAttribute('data-fs') : laatsteFs; });

  function naRender(id) {
    if (id === vorigScherm) {
      var y = laatsteY, py = laatstePaneelY, fs = laatsteFs;
      requestAnimationFrame(function () {
        window.scrollTo(0, y);
        var p = document.querySelector('.paneel'); if (p) p.scrollTop = py;
        if (fs && (!document.activeElement || document.activeElement === document.body)) {
          var el = document.querySelector('[data-fs="' + fs + '"]'); if (el) el.focus({ preventScroll: true });
        }
      });
    } else { laatsteY = 0; laatstePaneelY = 0; laatsteFs = null; }
    vorigScherm = id;
    if (document.querySelector('.horizon.intro')) { clearTimeout(introTimer); introTimer = setTimeout(function () { stopIntro(false); }, 2500); }
    var stand = document.getElementById('stand');
    if (stand) stand.addEventListener('input', function () { controleerStand(stand); });
  }
  function controleerStand(inv) {
    var uit = document.getElementById('stand-controle'), vorige = D.tellerControles[0], v = parseInt(inv.value.replace(/\D/g, ''), 10);
    if (!uit) return;
    if (isNaN(v)) { uit.className = 'notitie'; uit.innerHTML = ico('info') + '<span>Vorige stand: <b>' + F.teller(vorige.stand) + ' km</b> op ' + F.datumLang(vorige.datum) + '. De nieuwe stand moet hoger zijn.</span>'; return; }
    if (v > vorige.stand) { uit.className = 'notitie notitie--mos'; uit.innerHTML = ico('check') + '<span><b>Hoger dan de vorige stand. Klopt.</b> ' + F.getal(v - vorige.stand) + ' km sinds ' + F.datumKort(vorige.datum) + '.</span>'; }
    else { uit.className = 'notitie notitie--let'; uit.innerHTML = ico('let') + '<span><b>Niet hoger dan de vorige stand</b> (' + F.teller(vorige.stand) + ' km). Kijk nog eens op de teller.</span>'; }
  }

  RK.start({ renderers: R, standaard: 'aanmelden', naam: 'Terrein', naRender: naRender });
})();
