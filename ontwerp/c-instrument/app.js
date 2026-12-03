/*
 * RitKompas · ontwerprichting C "Instrument"
 * Zo duidelijk als een dashboardklok: licht aluminium paneel, zwarte meters, één grote hoofdknop.
 * Navigatie: hub-en-spaak. Home is het instrumentenpaneel, elk ander scherm heeft "← Start".
 * Alleen ontwerp en klikbaar prototype. Niets werkt echt.
 */
(function () {
  'use strict';
  var RK = window.RK, D = RK.data, F = RK.fmt;

  /* ---------- Toestand van dit prototype (alleen in het geheugen) ---------- */
  var S = {
    vergoeding: !!D.vergoeding.aan,
    berekend: false,
    handmatig: false,
    controle: false,
    gerold: {},
    melding: null,
    verschil: null,
    toelichting: '',
    nieuweStand: null,
    csv: null,
    rapport: { maand: '2026-11', zakelijk: true, prive: false, open: false },
    adresNieuw: false,
    adresBewerk: null,
    accountMelding: null
  };
  var uid = 0;

  /* ---------- Hulpjes ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cap(s) { s = String(s); return s.charAt(0).toUpperCase() + s.slice(1); }
  function bewegingMag() { return !RK.schoon && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function nuTijd() { if (RK.schoon) return '10:15'; var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function wanneer(w) { return F.datumKort(w.slice(0, 10)) + ' · ' + w.slice(11, 16); }
  var PIJL = '<span aria-hidden="true"> → </span><span class="vh"> naar </span>';
  function rij(label, waarde) { return '<div class="rij"><dt>' + label + '</dt><dd>' + waarde + '</dd></div>'; }
  function meervoud(n, een, veel) { return n + ' ' + (n === 1 ? een : veel); }

  function laatsteStand() { return S.nieuweStand || D.tellerControles[0]; }
  function vorigeStand() { return S.nieuweStand ? D.tellerControles[0] : D.tellerControles[1]; }

  function hertekenFocus(id) {
    var actief = id || (document.activeElement && document.activeElement.id);
    RK.herteken();
    if (actief) { var el = document.getElementById(actief); if (el) el.focus({ preventScroll: true }); }
  }
  function naar(id) { if (RK.huidig() === id) hertekenFocus(); else RK.ga(id); }

  /* ---------- Iconen (eigen lijntekeningen, 24 × 24) ---------- */
  function tandwiel() {
    var n = 8, R = 9.6, r = 7.2, t = Math.PI / n, pts = [];
    for (var i = 0; i < n; i++) {
      var m = (i / n) * Math.PI * 2;
      pts.push([m - t * 0.62, r], [m - t * 0.36, R], [m + t * 0.36, R], [m + t * 0.62, r]);
    }
    return '<path d="M' + pts.map(function (p) { return (12 + p[1] * Math.cos(p[0])).toFixed(2) + ' ' + (12 + p[1] * Math.sin(p[0])).toFixed(2); }).join('L') + 'Z"/><circle cx="12" cy="12" r="3"/>';
  }
  var PIN = '<path d="M12 21s-6.5-6.1-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.9 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.4"/>';
  var I = {
    kompas: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z"/>',
    ritten: '<path d="M9.5 6.5h10.5M9.5 12h10.5M9.5 17.5h10.5"/><path d="M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" stroke-width="3.2"/>',
    declaratie: '<path d="M6.5 3h8l4 4v14h-12z"/><path d="M14 3v4.5h4.5"/><path d="M9.5 12.5h6M9.5 16.5h4"/>',
    stuur: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2.3"/><path d="M3.6 11.2h6.2M14.2 11.2h6.2M12 14.3v6.2"/>',
    tandwiel: tandwiel(),
    play: '<path d="M7.5 4.8v14.4L19.5 12z" fill="currentColor"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
    pijlL: '<path d="M20 12H5M11 5.5L4.5 12l6.5 6.5"/>',
    pijlR: '<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5"/>',
    chevron: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
    check: '<path d="M4.5 12.5l5 5L19.5 7"/>',
    kruis: '<path d="M6 6l12 12M18 6L6 18"/>',
    let: '<path d="M12 3.6L2.8 19.6h18.4z"/><path d="M12 9.6v4.8"/><path d="M12 17.1v.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><path d="M12 7.6v.3"/>',
    vraag: '<circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 1 1 3.9 2.4c-.8.4-1.3 1-1.3 1.9v.6"/><path d="M12 17.1v.3"/>',
    koffer: '<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    huis: '<path d="M3.5 11.5L12 4.5l8.5 7"/><path d="M6 9.8V20h12V9.8"/><path d="M10 20v-5h4v5"/>',
    klok: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/>',
    telefoon: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    pin: PIN,
    gpsgat: PIN + '<path d="M3.5 3.5l17 17"/>',
    wifiUit: '<path d="M2.5 8.8a14 14 0 0 1 6-3.1M13.5 5.4a14 14 0 0 1 8 3.4M5.6 12.2a9.5 9.5 0 0 1 3.9-2.2M15.7 10.4a9.5 9.5 0 0 1 2.7 1.8M8.8 15.6a5 5 0 0 1 6.4 0"/><path d="M12 19.2v.3"/><path d="M3.5 3.5l17 17"/>',
    slot: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    download: '<path d="M12 3.5v11.5M7 10l5 5 5-5M4.5 20h15"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.8 6.6L12 13l8.2-6.4"/>',
    kaart: '<path d="M9 4.5l-5.5 2v13l5.5-2 6 2 5.5-2v-13l-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    potlood: '<path d="M4 20h4.2L19.4 8.8a2 2 0 0 0 0-2.8l-1.4-1.4a2 2 0 0 0-2.8 0L4 15.8z"/><path d="M13.5 6.5l4 4"/>',
    historie: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/><path d="M12 8v4.3l3 1.7"/>',
    persoon: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    uitloggen: '<path d="M14.5 4.5h4v15h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    meter: '<path d="M3.8 17a8.5 8.5 0 1 1 16.4 0"/><path d="M12 14.6l4.2-4.8"/><circle cx="12" cy="15.2" r="1.4"/>',
    navigatie: '<path d="M12 2.8l7.5 18.4-7.5-4.2-7.5 4.2z"/>',
    rechtdoor: '<path d="M12 20.5V4M6.5 9.5L12 4l5.5 5.5"/>',
    rechts: '<path d="M7 20.5V12a4 4 0 0 1 4-4h8.5M14.5 3l5 5-5 5"/>',
    links: '<path d="M17 20.5V12a4 4 0 0 0-4-4H4.5M9.5 3l-5 5 5 5"/>',
    vlag: '<path d="M5.5 21V3.5M5.5 4h12l-2.5 4.5 2.5 4.5h-12"/>',
    camera: '<path d="M3.5 8.5h3.5l2-2.5h6l2 2.5h3.5V19h-17z"/><circle cx="12" cy="13.2" r="3.5"/>',
    schild: '<path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.1-7.5 9.5-4.3-1.4-7.5-4.9-7.5-9.5V6z"/><path d="M8.6 12.2l2.4 2.4 4.4-4.6"/>',
    oog: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    oogDicht: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
    microfoon: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    opnieuw: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4h-4"/>',
    tabel: '<path d="M6.5 3h8l4 4v14h-12z"/><path d="M14 3v4.5h4.5"/><path d="M9 12h6.5M9 15.5h6.5M9 19h6.5M12 12v7"/>',
    bliksem: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    adres: '<path d="M4 5.5h16v13H4z"/><circle cx="9" cy="11" r="2"/><path d="M6 16a3 3 0 0 1 6 0M14 9.5h4M14 13h4"/>',
    wolk: '<path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.6 4.5 4.5 0 0 0 7 18.5z"/><path d="M9.5 13.8l2 2 3.5-3.6"/>'
  };
  function ic(n, k) {
    return '<svg class="ic' + (k ? ' ' + k : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (I[n] || '') + '</svg>';
  }

  /* RitKompas-logo: kompas als meterwijzer (eigen ontwerp) */
  function logo(k) {
    var t = '';
    for (var i = 0; i < 12; i++) {
      var groot = i % 3 === 0;
      t += '<line x1="24" y1="6" x2="24" y2="' + (groot ? 10.8 : 8.8) + '" transform="rotate(' + (i * 30) + ' 24 24)" stroke="' + (i === 0 ? '#F2B705' : '#FFFFFF') + '" stroke-width="' + (groot ? 2.6 : 1.5) + '" stroke-linecap="round"/>';
    }
    return '<svg class="logo' + (k ? ' ' + k : '') + '" viewBox="0 0 48 48" aria-hidden="true" focusable="false">' +
      '<circle cx="24" cy="24" r="23.6" fill="#8F9692"/><circle cx="24" cy="24" r="22.6" fill="#DADEDB"/><circle cx="24" cy="24" r="20.4" fill="#0E1011"/>' + t +
      '<g transform="rotate(45 24 24)"><path d="M24 9.6L27.4 24H20.6Z" fill="#F2B705"/><path d="M24 33.8L27.4 24H20.6Z" fill="#DADEDB"/></g>' +
      '<circle cx="24" cy="24" r="3.4" fill="#E6E8E6" stroke="#0E1011" stroke-width="1.6"/></svg>';
  }
  function proto() { return '<footer class="proto"><span class="proto-lamp">' + ic('info') + '</span><p>' + RK.PROTOTYPE_TEKST + '</p></footer>'; }

  /* ---------- Bouwstenen ---------- */
  function lamp(kleur, icoon, k) { return '<span class="lamp lamp--' + kleur + (k ? ' ' + k : '') + '" aria-hidden="true">' + ic(icoon) + '</span>'; }
  var SOORT_IC = { zakelijk: 'koffer', prive: 'huis', open: 'vraag' };
  function soortTag(s) { return '<span class="tag tag--' + s + '">' + ic(SOORT_IC[s]) + RK.SOORT[s].label + '</span>'; }
  var STATUS_LAMP = { opname: ['rood', 'pin'], lokaal: ['uit', 'telefoon'], wacht: ['amber', 'klok'], ontvangen: ['groen', 'check'], controle: ['amber', 'let'] };
  function statusTag(st) { var l = STATUS_LAMP[st] || ['uit', 'info']; return '<span class="status">' + lamp(l[0], l[1], 'lamp--klein') + RK.STATUS[st].kort + '</span>'; }

  // Mechanische kilometerteller: zwarte trommels met witte cijfers. Rolt één keer van de vorige naar de laatste afgelezen stand.
  var STROOK = (function () { var h = ''; for (var i = 0; i < 20; i++) h += '<span>' + (i % 10) + '</span>'; return h; })();
  function tellerRollen(stand, vorige, o) {
    o = o || {};
    var s = String(stand).padStart(6, '0'), v = String(vorige == null ? stand : vorige).padStart(6, '0');
    var eerste = s.search(/[1-9]/), h = '';
    for (var i = 0; i < 6; i++) {
      var c = +s[i], van = +v[i], tot = c >= van ? c : c + 10;
      var nul = eerste === -1 ? i < 5 : i < eerste;
      h += '<span class="trommel' + (nul ? ' trommel--nul' : '') + '" data-van="' + van + '" data-tot="' + tot + '" style="--pos:' + tot + '"><span class="strook">' + STROOK + '</span></span>';
    }
    return '<div class="teller" data-rol="1" role="img" aria-label="Kilometerteller: ' + F.teller(stand) + ' kilometer">' + h + '<span class="teller-km">km</span></div>';
  }
  function tellerBlok(o) {
    o = o || {};
    var st = laatsteStand(), vo = vorigeStand();
    return '<div class="teller-blok">' +
      '<div class="inst-kop"><h2 class="inst-label" id="k-teller">Kilometerteller</h2><p class="inst-sub">laatst afgelezen ' + F.datumKort(st.datum) + '</p></div>' +
      tellerRollen(st.stand, vo.stand) +
      '<p class="inst-noot">' + ic('camera') + '<span>' + F.teller(st.stand) + ' km · ' + esc(st.bron) + ' · door ' + esc(st.door) + '</span></p>' +
      '</div>';
  }

  // Ronde meter (270°) met schaalstreepjes
  function pol(cx, cy, r, deg) { var a = deg * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function boog(cx, cy, r, a1, a2) {
    var p = pol(cx, cy, r, a1), q = pol(cx, cy, r, a2);
    return 'M' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + 'A' + r + ' ' + r + ' 0 ' + (a2 - a1 > 180 ? 1 : 0) + ' 1 ' + q[0].toFixed(2) + ' ' + q[1].toFixed(2);
  }
  function ring(waarde, max, label, sub, soort) {
    var frac = Math.max(0, Math.min(1, waarde / max)), tikken = '';
    for (var i = 0; i <= 10; i++) {
      var d = 135 + i * 27, groot = i % 5 === 0, p = pol(60, 60, groot ? 48 : 50.5, d), q = pol(60, 60, 55.5, d);
      tikken += '<line x1="' + p[0].toFixed(2) + '" y1="' + p[1].toFixed(2) + '" x2="' + q[0].toFixed(2) + '" y2="' + q[1].toFixed(2) + '" class="tik' + (groot ? ' tik--groot' : '') + '"/>';
    }
    return '<figure class="meter"><div class="meter-wijzer">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + tikken +
      '<path d="' + boog(60, 60, 39, 135, 405) + '" class="meter-baan"/>' +
      (frac > 0.004 ? '<path d="' + boog(60, 60, 39, 135, 135 + 270 * frac) + '" class="meter-vul' + (soort === 'prive' ? ' meter-vul--prive' : '') + '"/>' : '') +
      '</svg>' +
      '<div class="meter-midden"><span class="meter-getal mono">' + F.getal1(waarde) + '</span><span class="meter-eenheid">km</span></div>' +
      '<div class="meter-schaal" aria-hidden="true"><span>0</span><span>' + max + '</span></div>' +
      '</div><figcaption><strong>' + label + '</strong><span>' + sub + '</span></figcaption></figure>';
  }
  function maandMeters(maand) {
    var t = RK.totalen(RK.ritten({ maand: maand }));
    return '<div class="meters-blok">' +
      '<div class="inst-kop"><h2 class="inst-label">Kilometers ' + F.maand(maand + '-01') + '</h2><p class="inst-sub">GPS, benadering</p></div>' +
      '<div class="meters">' +
      ring(t.zakelijk, 500, 'Zakelijk', meervoud(t.aantalZakelijk, 'rit', 'ritten'), 'zakelijk') +
      ring(t.prive, 500, 'Privé', meervoud(t.aantalPrive, 'rit', 'ritten'), 'prive') +
      '</div>' +
      '<dl class="uitlezing">' +
      '<div><dt>Nog kiezen</dt><dd><span class="mono">' + F.getal1(t.open) + '</span> km · ' + meervoud(t.aantalOpen, 'rit', 'ritten') + '</dd></div>' +
      '<div><dt>Totaal</dt><dd><span class="mono">' + F.getal1(t.km) + '</span> km · ' + meervoud(t.aantal, 'rit', 'ritten') + '</dd></div>' +
      '</dl></div>';
  }

  // Declaratiemeter: drie standen, wijzer op de huidige stand
  function declMeter(status) {
    var idx = Math.max(0, RK.STAPPEN_DECL.indexOf(status)), segs = '', nrs = '';
    for (var i = 0; i < 3; i++) {
      var a1 = 180 + i * 61.33, a2 = a1 + 57.33, mid = (a1 + a2) / 2, p = pol(110, 118, 104, mid);
      segs += '<path d="' + boog(110, 118, 84, a1, a2) + '" class="dial-seg' + (i < idx ? ' dial-seg--klaar' : i === idx ? ' dial-seg--nu' : '') + '"/>';
      nrs += '<text x="' + p[0].toFixed(1) + '" y="' + p[1].toFixed(1) + '" class="dial-nr' + (i === idx ? ' dial-nr--nu' : '') + '">' + (i + 1) + '</text>';
    }
    var na = 180 + idx * 61.33 + 28.67, tip = pol(110, 118, 76, na), staart = pol(110, 118, 14, na + 180);
    var stappen = RK.STAPPEN_DECL.map(function (k, i) {
      return '<li' + (i === idx ? ' aria-current="step"' : '') + '><span class="nr">' + (i + 1) + '</span><span>' + RK.DECL_STATUS[k].label + (k === 'bevestigd' ? ' (alleen met bewijs)' : '') + '</span></li>';
    }).join('');
    return '<div class="dial"><svg viewBox="0 0 220 132" aria-hidden="true" focusable="false">' + segs + nrs +
      '<line x1="' + staart[0].toFixed(1) + '" y1="' + staart[1].toFixed(1) + '" x2="' + tip[0].toFixed(1) + '" y2="' + tip[1].toFixed(1) + '" class="dial-naald"/>' +
      '<circle cx="110" cy="118" r="9" class="dial-as"/></svg>' +
      '<p class="dial-status"><strong>' + RK.DECL_STATUS[RK.STAPPEN_DECL[idx]].label + '</strong><span>' + RK.DECL_STATUS[RK.STAPPEN_DECL[idx]].uitleg + '</span></p>' +
      '<ol class="dial-stappen" aria-label="Stappen van de declaratie">' + stappen + '</ol></div>';
  }
  function declBlok(o) {
    o = o || {};
    var decl = D.declaraties[0], d = RK.declaratie('2026-11');
    return '<div class="decl-blok meters-blok">' +
      '<div class="inst-kop"><h2 class="inst-label">Declaratie ' + F.maand('2026-11-01') + '</h2><p class="inst-sub">aan De Voetel</p></div>' +
      declMeter(decl.status) +
      (o.link ? '<a class="lamp-regel" href="#declaratie" data-ga="declaratie">' + lamp('amber', 'let') + '<span>' + d.waarschuwingen.length + ' punten nalopen</span>' + ic('chevron', 'ic-chevron') + '</a>' : '') +
      '</div>';
  }

  // Statusladder
  function ladder(stappen, idx, laatsteKlaar) {
    return '<ol class="ladder">' + stappen.map(function (s, i) {
      var klaar = i < idx || (laatsteKlaar && i === idx && i === stappen.length - 1);
      var k = (klaar ? 'klaar ' : '') + (i === idx ? 'nu' : i > idx ? 'later' : '');
      var vh = klaar ? 'klaar' : i === idx ? 'nu' : 'nog niet';
      return '<li class="' + k + '"' + (i === idx ? ' aria-current="step"' : '') + '><span class="ladder-lamp" aria-hidden="true">' + (klaar ? ic('check') : (i + 1)) + '</span>' +
        '<span class="ladder-tekst"><span class="ladder-label"><span class="vh">Stap ' + (i + 1) + ', ' + vh + ': </span>' + s.label + (i === idx && !klaar ? '<span class="ladder-nu" aria-hidden="true">Nu</span>' : '') + '</span>' +
        (i === idx && s.uitleg ? '<span class="ladder-uitleg">' + s.uitleg + '</span>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }

  // Kaartvoorbeeld met eigen leesbare labels
  function kaartvak(rit, opties) {
    opties = Object.assign({ labels: false }, opties || {});
    var svg = RK.kaart(rit, opties);
    function num(re) { var m = svg.match(re); return m ? [parseFloat(m[1]), parseFloat(m[2])] : null; }
    var a = num(/rk-punt-start" cx="([\d.-]+)" cy="([\d.-]+)"/);
    var b = num(/rk-punt-eind" x="([\d.-]+)" y="([\d.-]+)"/); if (b) b = [b[0] + 8, b[1] + 8];
    var gaten = [], re = /rk-route-gat-eind" cx="([\d.-]+)" cy="([\d.-]+)"/g, m;
    while ((m = re.exec(svg))) gaten.push([+m[1], +m[2]]);
    var van = rit ? rit.van : opties.van, nr = rit ? rit.naar : opties.naar;
    function pos(p) { return 'left:' + (p[0] / 4).toFixed(2) + '%;top:' + (p[1] / 2.6).toFixed(2) + '%'; }
    var labels = '';
    // Label naast het punt, aan de kant die van de route af ligt; anders erboven of eronder.
    function plaats(p, q) {
      var rechts = p[0] >= q[0];
      if (rechts && 400 - p[0] > 100) return 'r-m';
      if (!rechts && p[0] > 100) return 'l-m';
      return p[1] > 130 ? (260 - p[1] > 46 ? 'c-o' : 'c-b') : (p[1] > 46 ? 'c-b' : 'c-o');
    }
    if (a && b) {
      labels += '<span class="kaart-plek kaart-plek--' + plaats(a, b) + '" style="' + pos(a) + '" aria-hidden="true">' + esc(van) + '</span>';
      labels += '<span class="kaart-plek kaart-plek--' + plaats(b, a) + '" style="' + pos(b) + '" aria-hidden="true">' + esc(nr) + '</span>';
    }
    if (gaten.length === 2 && rit) labels += '<span class="kaart-gat" style="' + pos([(gaten[0][0] + gaten[1][0]) / 2, (gaten[0][1] + gaten[1][1]) / 2]) + '" aria-hidden="true">' + ic('gpsgat') + 'GPS-gat ' + F.getal1(rit.gatKm) + ' km</span>';
    return '<figure class="kaart"><div class="kaartvak">' + svg + labels + '<span class="kaart-chip" aria-hidden="true">Kaartvoorbeeld</span></div>' + legenda(opties) + '</figure>';
  }
  function legenda(o) {
    var it = [];
    if (!o.alleenBerekend) it.push('<li><svg viewBox="0 0 48 16" aria-hidden="true"><line x1="4" y1="8" x2="44" y2="8" stroke="var(--kaart-gps)" stroke-width="5" stroke-linecap="round"/></svg><span>Opgenomen GPS-route (doorgetrokken)</span></li>');
    it.push('<li><svg viewBox="0 0 48 16" aria-hidden="true"><line x1="4" y1="8" x2="44" y2="8" stroke="var(--kaart-berekend)" stroke-width="4" stroke-dasharray="1.5 7" stroke-linecap="round"/></svg><span>Berekende route, alleen ter vergelijking (gestippeld)</span></li>');
    if (!o.alleenBerekend) it.push('<li><svg viewBox="0 0 48 16" aria-hidden="true"><line x1="3" y1="8" x2="11" y2="8" stroke="var(--kaart-gps)" stroke-width="5" stroke-linecap="round"/><circle cx="16" cy="8" r="4.5" fill="#fff" stroke="var(--kaart-gat)" stroke-width="3"/><circle cx="32" cy="8" r="4.5" fill="#fff" stroke="var(--kaart-gat)" stroke-width="3"/><line x1="37" y1="8" x2="45" y2="8" stroke="var(--kaart-gps)" stroke-width="5" stroke-linecap="round"/></svg><span>GPS-gat: geen ontvangst, open gelaten</span></li>');
    it.push('<li><svg viewBox="0 0 48 16" aria-hidden="true"><circle cx="11" cy="8" r="6" fill="var(--kaart-punt)" stroke="#fff" stroke-width="2"/><rect x="28" y="2" width="12" height="12" rx="2" fill="var(--kaart-punt)" stroke="#fff" stroke-width="2"/></svg><span>Vertrek (rond) en aankomst (vierkant)</span></li>');
    return '<figcaption class="legenda-blok"><p class="gravure">' + RK.KAART_TEKST + '</p><ul class="legenda">' + it.join('') + '</ul></figcaption>';
  }

  // Ritregels
  function ritRij(r) {
    return '<li><a class="rit-rij" href="#rit" data-rit="' + r.id + '">' +
      '<span class="rit-tijd mono">' + r.start + '</span>' +
      '<span class="rit-route">' + esc(r.van) + PIJL + esc(r.naar) + '</span>' +
      '<span class="rit-km mono">' + F.getal1(r.km) + '<small> km</small></span>' + ic('chevron', 'ic-chevron') +
      '<span class="rit-tags">' + soortTag(r.soort) + statusTag(r.status) + (r.gps === 'gat' ? '<span class="status">' + lamp('amber', 'gpsgat', 'lamp--klein') + 'GPS-gat</span>' : '') + '</span></a></li>';
  }
  function ritLijst(lijst) {
    if (!lijst.length) return '<p class="leeg-tekst">Geen ritten met deze keuze.</p>';
    var dagen = {}, volgorde = [];
    lijst.forEach(function (r) { if (!dagen[r.datum]) { dagen[r.datum] = []; volgorde.push(r.datum); } dagen[r.datum].push(r); });
    return volgorde.map(function (d) { return '<section class="dag"><h3 class="dag-kop">' + F.datum(d) + '</h3><ul class="ritlijst">' + dagen[d].map(ritRij).join('') + '</ul></section>'; }).join('');
  }
  function rittenTabel(lijst, o) {
    o = o || {};
    if (!lijst.length) return '<p class="leeg-tekst">Geen ritten met deze keuze.</p>';
    return '<table class="tabel"><caption class="vh">' + (o.titel || 'Ritten') + '</caption><thead><tr>' +
      '<th scope="col">Datum</th>' + (o.tijd === false ? '' : '<th scope="col">Tijd</th>') + '<th scope="col">Rit</th><th scope="col" class="r">Afstand</th><th scope="col">Soort</th><th scope="col">Status</th>' + (o.bestuurder === false ? '' : '<th scope="col">Bestuurder</th>') +
      '</tr></thead><tbody>' + lijst.map(function (r) {
        return '<tr data-rit="' + r.id + '"><td class="nowrap">' + F.datum(r.datum) + '</td>' + (o.tijd === false ? '' : '<td class="mono nowrap">' + r.start + '–' + r.eind + '</td>') +
          '<td><a class="rij-link" href="#rit" data-rit="' + r.id + '">' + esc(r.van) + PIJL + esc(r.naar) + (r.gps === 'gat' ? '<span class="tabel-noot">' + ic('gpsgat') + 'GPS-gat</span>' : '') + (r.handmatig ? '<span class="tabel-noot">Handmatig</span>' : '') + '</a></td>' +
          '<td class="r mono nowrap">' + F.km(r.km) + '</td><td>' + soortTag(r.soort) + '</td><td>' + statusTag(r.status) + '</td>' +
          (o.bestuurder === false ? '' : '<td>' + esc(r.bestuurder || '') + '</td>') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  /* ---------- Schil: telefoon of desktop ---------- */
  var NAV = [
    { id: 'home', label: 'Start', icoon: 'kompas' },
    { id: 'ritten', label: 'Ritten', icoon: 'ritten' },
    { id: 'declaratie', label: 'Declaratie', icoon: 'declaratie' },
    { id: 'jeep', label: 'Mijn Jeep', icoon: 'stuur' },
    { id: 'instellingen', label: 'Instellingen', icoon: 'tandwiel' }
  ];
  var OUDER = { rit: 'ritten', 'rit-corrigeren': 'ritten', route: 'ritten', 'declaratie-verzenden': 'declaratie', rapporten: 'declaratie', aanlevering: 'declaratie', tellerstand: 'jeep', adressen: 'instellingen', fout: 'declaratie' };
  function navVan(id) { for (var i = 0; i < NAV.length; i++) if (NAV[i].id === id) return id; return OUDER[id] || 'home'; }
  function labelVan(id) { for (var i = 0; i < NAV.length; i++) if (NAV[i].id === id) return NAV[i].label; return ''; }

  function zijnav(id) {
    var actief = navVan(id);
    return '<nav class="zijnav" aria-label="Hoofdmenu"><div class="zijnav-merk">' + logo() + '<span class="woordmerk">RitKompas</span></div><ul>' +
      NAV.map(function (n) { return '<li><a href="#' + n.id + '" data-ga="' + n.id + '"' + (n.id === actief ? ' aria-current="page"' : '') + '>' + ic(n.icoon) + '<span>' + n.label + '</span></a></li>'; }).join('') +
      '</ul><div class="zijnav-voet"><p class="zijnav-gebruiker">' + ic('persoon') + '<span>' + esc(D.gebruiker.naam) + '</span></p>' +
      '<a class="zijnav-uit" href="#aanmelden" data-ga="aanmelden">' + ic('uitloggen') + '<span>Uitloggen</span></a></div></nav>';
  }
  function merkbalk(h1) {
    var t = h1 ? 'h1' : 'p';
    return '<header class="merkbalk"><' + t + ' class="merk">' + logo() + '<span class="woordmerk">RitKompas</span></' + t + '><p class="merkbalk-datum">' + F.datum(D.vandaag) + '</p></header>';
  }
  function scherm(ctx, o) {
    var id = ctx.route.id, ouder = OUDER[id], boven = '';
    if (ctx.breed) {
      if (ouder) boven = '<nav class="kruimels" aria-label="Terug"><a class="kruimel" href="#' + ouder + '" data-ga="' + ouder + '">' + ic('pijlL') + '<span>' + labelVan(ouder) + '</span></a></nav>';
    } else if (o.merkbalk) {
      boven = merkbalk(o.merkH1);
    } else {
      boven = '<nav class="terugbalk" aria-label="Terug"><a class="knop-terug" href="#home" data-ga="home" aria-label="Terug naar Start">' + ic('pijlL') + '<span>Start</span></a>' +
        (ouder ? '<a class="knop-kruimel" href="#' + ouder + '" data-ga="' + ouder + '">' + labelVan(ouder) + '</a>' : '') + logo('terugbalk-logo') + '</nav>';
    }
    var kop = o.geenKop ? '' : '<header class="kop"><div class="kop-tekst">' + (o.boven ? '<p class="gravure">' + o.boven + '</p>' : '') + '<h1>' + o.titel + '</h1>' + (o.sub ? '<p class="kop-sub">' + o.sub + '</p>' : '') + '</div>' +
      (o.kopRechts ? '<div class="kop-rechts' + (o.kopKolom ? ' kop-rechts--kolom' : '') + '">' + o.kopRechts + '</div>' : '') + '</header>';
    var main = '<main class="hoofd' + (o.klasse ? ' ' + o.klasse : '') + '" id="inhoud">' + boven + kop + o.inhoud + proto() + '</main>';
    return ctx.breed ? '<div class="rk rk--breed">' + zijnav(id) + main + '</div>' : '<div class="rk rk--smal">' + main + '</div>';
  }
  function webBanner(ctx) {
    return ctx.vorm === 'web' ? '<p class="banner banner--amber">' + lamp('amber', 'telefoon') + '<span><strong>Voorbeeld uit de iPhone-app.</strong> Op de website kun je geen rit opnemen: een website kan je route niet op de achtergrond bijhouden.</span></p>' : '';
  }
  function meldingBanner(route) {
    if (!S.melding || S.melding.route !== route) return '';
    return '<p class="banner banner--groen" role="status">' + lamp('groen', 'check') + '<span>' + S.melding.tekst + '</span></p>';
  }

  /* ---------- Home-onderdelen ---------- */
  function homeLampen() {
    var open = RK.ritten({}).filter(function (r) { return r.soort === 'open'; });
    var a = RK.aansluiting(), h = '<li><span class="lamp-regel">' + lamp('groen', 'check') + '<span>Klaar om te rijden</span></span></li>';
    if (open.length === 1) h += '<li><a class="lamp-regel" href="#rit" data-rit="' + open[0].id + '">' + lamp('amber', 'vraag') + '<span>1 rit nog kiezen</span>' + ic('chevron', 'ic-chevron') + '</a></li>';
    else if (open.length > 1) h += '<li><a class="lamp-regel" href="#ritten" data-actie="toon-open">' + lamp('amber', 'vraag') + '<span>' + open.length + ' ritten nog kiezen</span>' + ic('chevron', 'ic-chevron') + '</a></li>';
    if (Math.abs(a.verschil) >= 1 && !S.verschil) h += '<li><a class="lamp-regel" href="#jeep" data-ga="jeep">' + lamp('amber', 'meter') + '<span>' + F.getal(Math.abs(a.verschil)) + ' km verschil met teller</span>' + ic('chevron', 'ic-chevron') + '</a></li>';
    return '<ul class="lampen" aria-label="Meldingen">' + h + '</ul>';
  }
  function startKnop(tekst) {
    return '<button type="button" class="knop-start" data-actie="start-rit"><span class="knop-ring" aria-hidden="true">' + ic('play') + '</span><span>' + (tekst || 'Start rit') + '</span></button>';
  }
  function autoStartRegel() {
    return '<a class="regel-link plaat" href="#instellingen" data-ga="instellingen">' + lamp('uit', 'bliksem') + '<span><strong>Automatisch starten</strong><span class="klein">Via Apple Opdrachten · nog niet ingesteld</span></span>' + ic('chevron', 'ic-chevron') + '</a>';
  }
  function tegels() {
    var t = RK.totalen(RK.ritten({ maand: '2026-11' })), st = laatsteStand();
    var lijst = [
      { id: 'ritten', label: 'Ritten', icoon: 'ritten', sub: t.aantal + ' in november' },
      { id: 'declaratie', label: 'Declaratie', icoon: 'declaratie', sub: 'November · ' + RK.DECL_STATUS[D.declaraties[0].status].label.toLowerCase() },
      { id: 'jeep', label: 'Mijn Jeep', icoon: 'stuur', sub: 'Teller ' + F.datumKort(st.datum) },
      { id: 'instellingen', label: 'Instellingen', icoon: 'tandwiel', sub: 'Account en meer' }
    ];
    return '<nav aria-label="Onderdelen"><ul class="tegels">' + lijst.map(function (x) {
      return '<li><a class="tegel plaat plaat--schroef" href="#' + x.id + '" data-ga="' + x.id + '"><span class="tegel-ic" aria-hidden="true">' + ic(x.icoon) + '</span><span><span class="tegel-label">' + x.label + '</span><span class="tegel-sub">' + x.sub + '</span></span></a></li>';
    }).join('') + '</ul></nav>';
  }
  function laatsteRit() {
    var r = RK.ritten({})[0];
    if (!r) return '';
    return '<section class="plaat" aria-labelledby="k-laatste"><h2 class="gravure" id="k-laatste">Laatste rit</h2><ul class="ritlijst">' + ritRij(r) + '</ul></section>';
  }
  function aandachtPlaat() {
    var d = RK.declaratie('2026-11');
    return '<section class="plaat" aria-labelledby="k-aandacht"><h2 class="plaat-kop" id="k-aandacht">Nalopen <span class="teller-badge">' + d.waarschuwingen.length + '</span></h2>' + waarschuwingLijst(d.waarschuwingen) + '</section>';
  }
  var WICON = { open: 'vraag', gps: 'gpsgat', teller: 'meter', wacht: 'telefoon', kenteken: 'let' };
  function waarschuwingLijst(w) {
    return '<ul class="let-lijst">' + w.map(function (x) {
      var doel = x.rit ? 'href="#rit" data-rit="' + x.rit + '"' : 'href="#' + x.ga + '" data-ga="' + x.ga + '"';
      return '<li><a class="let-regel" ' + doel + '>' + lamp('amber', WICON[x.soort] || 'let') + '<span>' + esc(x.tekst) + '</span>' + ic('chevron', 'ic-chevron') + '</a></li>';
    }).join('') + '</ul>';
  }
  function handmatigKnop(k) { return '<button type="button" class="knop ' + (k || '') + '" data-actie="handmatig">' + ic('plus') + 'Rit handmatig toevoegen</button>'; }
  function webHoofdactie() {
    return '<div class="knoppen">' + handmatigKnop('knop--hoofd knop--breed') +
      '<p class="noot">' + ic('telefoon') + '<span>Ritten opnemen doe je met de iPhone-app. Een website kan je route niet op de achtergrond bijhouden.</span></p></div>';
  }

  /* ---------- Schermen ---------- */
  var R = {};

  // Aanmelden
  function aanmeldSchil(ctx, inhoudRechts, metWillys) {
    var merk = '<div class="aanmeld-merk"><div class="aanmeld-logo">' + logo() + '<p class="woordmerk woordmerk--groot">RitKompas</p></div>' +
      '<p class="aanmeld-slogan">Je ritten, zo duidelijk als een dashboardklok.</p>' +
      (metWillys ? '<div class="graveerplaat">' + RK.willys({ stijl: 'lijn', klasse: 'willys', titel: 'Gegraveerde lijntekening van een Willys MB uit 1941–1945, als sfeerbeeld' }) + '</div>' : '') + '</div>';
    return '<div class="rk rk--aanmeld"><main class="hoofd hoofd--aanmeld" id="inhoud">' + merk + '<div class="aanmeld-rechts">' + inhoudRechts + proto() + '</div></main></div>';
  }
  R.aanmelden = function (ctx) {
    var form = '<form class="plaat formulier aanmeld-form" data-ga="home" aria-labelledby="k-aanmelden">' +
      '<h1 id="k-aanmelden">Aanmelden</h1>' +
      '<div class="veld"><label for="email">E-mailadres</label><input class="invoer" id="email" name="email" type="email" autocomplete="username" inputmode="email" value="' + esc(D.gebruiker.email) + '"></div>' +
      '<div class="veld"><label for="ww">Wachtwoord</label><div class="invoer-groep"><input class="invoer" id="ww" name="ww" type="password" autocomplete="current-password" value="voorbeeld"><button type="button" class="knop knop--naast" id="ww-knop" data-actie="toon-wachtwoord" aria-pressed="false" aria-controls="ww">' + ic('oog') + '<span>Tonen</span></button></div></div>' +
      '<label class="schakel" for="blijf"><span>Ingelogd blijven</span><span class="schakel-rechts"><span class="schakel-stand" id="blijf-stand" aria-hidden="true">Aan</span><input type="checkbox" role="switch" id="blijf" checked data-stand="blijf-stand"></span></label>' +
      '<button type="submit" class="knop knop--hoofd knop--breed">Inloggen</button>' +
      '<a class="link-knop" href="#wachtwoord" data-ga="wachtwoord">Wachtwoord vergeten?</a></form>' +
      '<p class="disclaimer">' + ic('info') + '<span>RitKompas is een eigen app en niet verbonden aan Jeep of Stellantis.</span></p>';
    return aanmeldSchil(ctx, form, true);
  };
  R.wachtwoord = function (ctx) {
    var form = '<form class="plaat formulier" data-ga="wachtwoord-verstuurd" aria-labelledby="k-ww">' +
      '<h1 id="k-ww">Wachtwoord vergeten</h1><p>Vul je e-mailadres in. Je krijgt een mail om een nieuw wachtwoord te kiezen.</p>' +
      '<div class="veld"><label for="email-herstel">E-mailadres</label><input class="invoer" id="email-herstel" type="email" autocomplete="email" inputmode="email" value="' + esc(D.gebruiker.email) + '"></div>' +
      '<button type="submit" class="knop knop--hoofd knop--breed">' + ic('mail') + 'Stuur herstelmail</button>' +
      '<a class="link-knop" href="#aanmelden" data-ga="aanmelden">← Terug naar aanmelden</a></form>';
    return aanmeldSchil(ctx, form, false);
  };
  R['wachtwoord-verstuurd'] = function (ctx) {
    var blok = '<section class="plaat" aria-labelledby="k-mail"><div class="groot-lamp">' + lamp('groen', 'mail', 'lamp--groot') + '<h1 id="k-mail">Kijk in je mail</h1></div>' +
      '<p>Als dit adres bij ons bekend is, krijg je binnen enkele minuten een mail.</p>' +
      '<p class="klein">Niets gekregen? Kijk ook bij ongewenste mail.</p>' +
      '<a class="knop knop--hoofd knop--breed" href="#aanmelden" data-ga="aanmelden">' + ic('pijlL') + 'Terug naar aanmelden</a></section>';
    return aanmeldSchil(ctx, blok, false);
  };

  // Home vóór de rit
  function homeBreed(ctx, extra) {
    extra = extra || {};
    var inhoud = (extra.boven || '') +
      '<section class="dashboard instrument" aria-label="Instrumenten">' +
      '<div class="dash-vak">' + (extra.tellerVak || (tellerBlok() + homeLampen())) + '</div>' +
      '<div class="dash-vak">' + maandMeters('2026-11') + '</div>' +
      '<div class="dash-vak">' + declBlok({ link: true }) + '</div></section>' +
      '<div class="raster-home">' +
      '<section class="plaat" aria-labelledby="k-recent"><div class="plaat-kopregel"><h2 id="k-recent">Laatste ritten</h2><a class="knop knop--klein" href="#ritten" data-ga="ritten">Alle ritten' + ic('pijlR') + '</a></div>' + rittenTabel(RK.ritten({}).slice(0, 8), { titel: 'Laatste ritten', bestuurder: false, tijd: false }) + '</section>' +
      '<div class="kolom">' + aandachtPlaat() + autoStartRegel() + '</div></div>';
    return scherm(ctx, {
      titel: 'Hallo ' + esc(D.gebruiker.voornaam), boven: F.datumLang(D.vandaag), inhoud: inhoud, kopKolom: true,
      kopRechts: handmatigKnop('knop--hoofd') + '<p class="kop-noot">' + ic('telefoon') + 'Ritten opnemen doe je met de iPhone-app.</p>'
    });
  }
  R.home = function (ctx) {
    if (ctx.breed) return homeBreed(ctx);
    var web = ctx.vorm === 'web';
    var inhoud = '<section class="instrument" aria-labelledby="k-teller">' + tellerBlok() + homeLampen() + '</section>' +
      (web ? webHoofdactie() : startKnop()) +
      tegels() + laatsteRit() + (web ? '' : autoStartRegel());
    return scherm(ctx, { merkbalk: true, merkH1: true, geenKop: true, inhoud: inhoud, klasse: 'hoofd--home' });
  };

  // Home tijdens de rit
  R['home-rit'] = function (ctx) {
    var live = RK.ritLive();
    var instr = '<section class="instrument" aria-label="Rit loopt">' +
      '<div class="opname-kop">' + lamp('rood', 'pin', 'lamp--puls') + '<strong>' + RK.STATUS.opname.label + '</strong></div>' +
      '<div class="live-grid"><div class="live"><span class="inst-label">Duur</span><span class="live-getal" data-live="duur">' + live.duur + '</span></div>' +
      '<div class="live"><span class="inst-label">Afstand GPS</span><span class="live-getal"><span data-live="km">' + live.kmTekst + '</span> <small>km</small></span></div></div>' +
      '<p class="inst-noot">' + ic('info') + '<span>GPS-afstand is een benadering, geen tellerstand.</span></p></section>';
    var stop = '<button type="button" class="knop-stop" data-actie="stop-rit"><span class="knop-ring" aria-hidden="true">' + ic('stop') + '</span><span>Stop rit</span></button>';
    var feiten = '<ul class="feiten plaat">' +
      '<li>' + lamp('groen', 'slot') + '<span><strong>Gaat door met scherm op slot</strong><span class="klein">Je mag de iPhone gewoon wegleggen.</span></span></li>' +
      '<li>' + lamp('uit', 'klok') + '<span><strong>Stopt vanzelf na ' + D.registratie.stopNaStilstand + ' min stilstand</strong><span class="klein">Stoplicht of tanken telt niet als einde.</span></span></li></ul>';
    var vergrendel = '<figure class="vergrendel"><figcaption class="gravure">Voorbeeld: melding op het vergrendelscherm</figcaption>' +
      '<div class="vergrendel-scherm" role="img" aria-label="Voorbeeld van de melding op het vergrendelscherm: rit loopt, met duur en afstand">' +
      '<p class="vergrendel-klok">' + (RK.schoon ? '8:14' : nuTijd().replace(/^0/, '')) + '</p><p class="vergrendel-datum">woensdag 2 december</p>' +
      '<div class="live-activiteit"><div class="la-links">' + logo() + '<div><p class="la-titel">Rit loopt</p><p class="la-sub"><span class="la-punt"></span>RitKompas</p></div></div>' +
      '<div class="la-rechts"><p data-live="duur">' + live.duur + '</p><p><span data-live="km">' + live.kmTekst + '</span> km</p></div></div></div></figure>';
    if (ctx.breed) {
      return scherm(ctx, { titel: 'Rit loopt', sub: 'Thuis, vertrokken om ' + (RK.schoon ? '07:51' : 'zojuist'), inhoud: webBanner(ctx) + '<div class="kolommen"><div class="kolom">' + instr + stop + '</div><div class="kolom">' + feiten + vergrendel + '</div></div>' });
    }
    return scherm(ctx, { merkbalk: true, titel: 'Rit loopt', inhoud: webBanner(ctx) + instr + stop + feiten + vergrendel });
  };

  // Home na de rit
  function voorstel(r) {
    var s = r.suggestie;
    if (!s) return '';
    return '<p class="voorstel">' + lamp('wit', 'kompas') + '<span><strong>Voorstel: ' + RK.SOORT[s.soort].label + '.</strong> ' + esc(s.reden) + '. Jij beslist.</span></p>';
  }
  function keuzeKnoppen(r, gaZakelijk, gaPrive, compact) {
    var sug = r.suggestie && r.soort === 'open' ? r.suggestie.soort : null;
    return '<div class="keuze' + (compact ? ' keuze--compact' : '') + '" role="group" aria-label="Privé of zakelijk">' + ['prive', 'zakelijk'].map(function (s) {
      return '<button type="button" class="keuze-knop" id="keuze-' + s + '" data-actie="kies-soort" data-soort="' + s + '" data-rit="' + r.id + '" data-ga="' + (s === 'zakelijk' ? gaZakelijk : gaPrive) + '" aria-pressed="' + (r.soort === s) + '">' +
        (sug === s ? '<span class="voorstel-label">Voorstel</span>' : '') + ic(SOORT_IC[s]) + '<span>' + RK.SOORT[s].label + '</span></button>';
    }).join('') + '</div>';
  }
  function ritLadder(r) {
    var idx = { lokaal: 0, wacht: 1, ontvangen: 2 }[r.status];
    if (idx == null) idx = 0;
    return ladder(['lokaal', 'wacht', 'ontvangen'].map(function (k) { return { label: RK.STATUS[k].label, uitleg: RK.STATUS[k].uitleg }; }), idx, true);
  }
  R['home-na'] = function (ctx) {
    var r = RK.zorgNieuweRit();
    var samen = '<section class="instrument" aria-label="Samenvatting van de nieuwe rit">' +
      '<div class="inst-kop"><p class="inst-label">Nieuwe rit</p><p class="inst-sub">' + F.datum(r.datum) + ' · ' + r.start + '–' + r.eind + '</p></div>' +
      '<p class="samen-route">' + esc(r.van) + PIJL + esc(r.naar) + '</p>' +
      '<dl class="uitlezing uitlezing--groot"><div><dt>Afstand GPS</dt><dd><span class="mono">' + F.getal1(r.km) + '</span> km</dd></div>' +
      '<div><dt>Duur</dt><dd><span class="mono">' + F.minuten(r.start, r.eind) + '</span> min</dd></div></dl></section>';
    var keuze = r.soort === 'open'
      ? '<section class="plaat" aria-labelledby="k-keuze"><h2 class="plaat-kop" id="k-keuze">Privé of zakelijk?</h2>' + voorstel(r) + keuzeKnoppen(r, 'home-na', 'home-na', true) +
        '<div class="knoppenrij knoppenrij--licht"><a class="knop knop--tekst" href="#soort" data-ga="soort">Doel toevoegen</a><a class="knop knop--tekst" href="#home" data-ga="home">Later kiezen</a></div></section>'
      : '<section class="plaat" aria-labelledby="k-gekozen"><h2 class="plaat-kop" id="k-gekozen">Gekozen</h2><div class="gekozen">' + soortTag(r.soort) + (r.doel ? '<span>' + esc(r.doel) + '</span>' : '') + '<a class="knop knop--klein" href="#soort" data-ga="soort">' + ic('potlood') + 'Wijzigen</a></div><p class="klein">' + RK.SOORT[r.soort].uitleg + '</p></section>';
    var status = '<section class="plaat" aria-labelledby="k-status"><h2 class="plaat-kop" id="k-status">Status van de rit</h2><div aria-live="polite">' + ritLadder(r) + '</div>' +
      (r.soort === 'open' ? '<p class="klein">De rit staat veilig op je iPhone. Na je keuze wordt hij verstuurd.</p>' : '') + '</section>';
    var klaar = '<a class="knop knop--hoofd knop--breed" href="#home" data-ga="home">' + ic('check') + 'Klaar</a>';
    if (ctx.breed) return scherm(ctx, { titel: 'Rit gestopt', sub: 'Kies of deze rit privé of zakelijk was.', inhoud: webBanner(ctx) + '<div class="kolommen"><div class="kolom">' + samen + status + '</div><div class="kolom">' + keuze + klaar + '</div></div>' });
    return scherm(ctx, { merkbalk: true, titel: 'Rit gestopt', inhoud: webBanner(ctx) + samen + keuze + status + klaar });
  };

  // Privé of zakelijk kiezen
  var DOELEN = ['Overleg planning', 'Materiaal ophalen', 'Oplevering werk', 'Opname nieuwe klus'];
  R.soort = function (ctx) {
    var r = RK.zorgNieuweRit();
    var doel = r.soort === 'zakelijk' ? '<section class="plaat" aria-labelledby="k-doel"><fieldset><legend id="k-doel">Doel van de rit <span class="klein">(mag leeg blijven)</span></legend>' +
      '<div class="filters">' + DOELEN.map(function (d, i) {
        return '<label class="radio-tegel"><input type="radio" name="doel" id="doel-' + i + '" value="' + esc(d) + '" data-doel' + (r.doel === d ? ' checked' : '') + '><span>' + esc(d) + '</span></label>';
      }).join('') + '</div>' +
      '<div class="veld"><label for="doel-anders">Ander doel</label><input class="invoer" id="doel-anders" type="text" autocomplete="off" value="' + (DOELEN.indexOf(r.doel) < 0 ? esc(r.doel || '') : '') + '" placeholder="Bijvoorbeeld: offerte bespreken"></div></fieldset></section>' : '';
    var inhoud = '<p class="kop-sub">' + esc(r.van) + PIJL + esc(r.naar) + ' · ' + F.km(r.km) + ' · ' + r.start + '–' + r.eind + '</p>' +
      (r.soort === 'open' ? voorstel(r) : '') +
      keuzeKnoppen(r, 'soort', 'home-na') + doel +
      (r.soort === 'open'
        ? '<p class="tip plaat">' + lamp('wit', 'microfoon') + '<span>Tip: zeg <q>Zakelijk in RitKompas</q> tegen Siri.</span></p><a class="knop knop--breed" href="#home" data-ga="home">Later kiezen</a><p class="klein">De rit blijft op ‘Nog kiezen’ staan en telt niet als zakelijk.</p>'
        : '<a class="knop knop--hoofd knop--breed" href="#home-na" data-ga="home-na">' + ic('check') + 'Klaar</a>');
    return scherm(ctx, { titel: 'Privé of zakelijk?', inhoud: ctx.breed ? '<div class="kolommen"><div class="kolom">' + inhoud + '</div><div class="kolom"></div></div>' : inhoud });
  };

  // Rittenlijst
  R.ritten = function (ctx) {
    var f = RK.filter;
    var lijst = RK.ritten({ maand: f.maand, soort: f.soort, status: S.controle ? 'controle' : undefined });
    var periode = '<div class="veld"><label for="periode">Periode</label><select class="invoer" id="periode" data-filter="maand">' + ['2026-11', '2026-12'].map(function (m) { return '<option value="' + m + '"' + (m === f.maand ? ' selected' : '') + '>' + cap(F.maand(m + '-01')) + '</option>'; }).join('') + '</select></div>';
    var soorten = [['alle', 'Alle'], ['zakelijk', 'Zakelijk'], ['prive', 'Privé'], ['open', 'Nog kiezen']];
    var filters = '<div class="filters" role="group" aria-label="Filter op soort">' + soorten.map(function (s) {
      return '<button type="button" class="chip" id="f-' + s[0] + '" data-actie="filter-soort" data-waarde="' + s[0] + '" aria-pressed="' + (f.soort === s[0]) + '">' + (f.soort === s[0] ? ic('check') : '') + s[1] + '</button>';
    }).join('') + '<button type="button" class="chip" id="f-controle" data-actie="filter-controle" aria-pressed="' + S.controle + '">' + ic(S.controle ? 'check' : 'let') + 'Controle nodig</button></div>';
    var totalen = '<section class="instrument instrument--meters" aria-label="Totalen van de maand">' + maandMeters(f.maand) + '</section>';
    var acties = '<div class="knoppenrij">' + handmatigKnop() + '<a class="knop" href="#route" data-ga="route">' + ic('kaart') + 'Route plannen</a></div>';
    if (ctx.breed) {
      return scherm(ctx, { titel: 'Ritten', sub: cap(F.maand(f.maand + '-01')) + ' · ' + meervoud(lijst.length, 'rit', 'ritten') + ' in beeld', kopRechts: periode + acties,
        inhoud: totalen + '<section class="plaat" aria-label="Rittenlijst">' + filters + rittenTabel(lijst, { titel: 'Ritten ' + F.maand(f.maand + '-01') }) + '</section>' });
    }
    return scherm(ctx, { titel: 'Ritten', inhoud: periode + totalen + filters + '<div class="plaat plaat--lijst">' + ritLijst(lijst) + '</div>' + acties });
  };

  // Ritdetail
  function historieLijst(id) {
    var h = D.geschiedenis[id] || [];
    if (!h.length) return '<p class="klein">Nog geen wijzigingen.</p>';
    return '<ol class="historie">' + h.map(function (w) {
      var waarde = '';
      if (w.nieuw != null && w.nieuw !== '') {
        waarde = '<p class="historie-waarde">' + (w.oud != null && w.oud !== '' ? '<span class="oud"><span class="vh">Was: </span>' + esc(w.oud) + '</span><span aria-hidden="true">→</span>' : '') + '<span class="nieuw"><span class="vh">Nu: </span>' + esc(w.nieuw) + '</span></p>';
      }
      return '<li><span class="historie-punt" aria-hidden="true"></span><div class="historie-tekst"><p class="historie-kop"><strong>' + esc(w.wat) + '</strong> <span class="klein">door ' + esc(w.wie) + '</span></p>' +
        '<p class="historie-tijd mono">' + wanneer(w.wanneer) + '</p>' + waarde + (w.reden ? '<p class="historie-reden">Reden: ' + esc(w.reden) + '</p>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  function adresBij(naam) { var a = RK.adres(naam); return a ? '<span class="klein">' + esc(a.adres) + '</span>' : ''; }
  R.rit = function (ctx) {
    var r = RK.geselecteerd();
    var lampen = [];
    if (r.gps === 'gat') lampen.push('<li class="lamp-regel">' + lamp('amber', 'gpsgat') + '<span><strong>GPS-gat van ca. ' + F.km(r.gatKm) + '</strong><span class="klein"> ' + esc(r.gatNoot || '') + '</span></span></li>');
    if (r.status === 'controle') lampen.push('<li class="lamp-regel">' + lamp('amber', 'let') + '<span><strong>' + RK.STATUS.controle.label + '</strong><span class="klein"> ' + RK.STATUS.controle.uitleg + '</span></span></li>');
    if (r.soort === 'open') lampen.push('<li class="lamp-regel">' + lamp('amber', 'vraag') + '<span><strong>Nog kiezen</strong><span class="klein"> ' + RK.SOORT.open.uitleg + '</span></span></li>');
    var meldingen = lampen.length ? '<section class="plaat" aria-label="Aandachtspunten"><ul class="let-lijst">' + lampen.join('') + '</ul></section>' : '';
    var kaart = r.handmatig || r.gps === 'handmatig'
      ? '<div class="plaat geen-kaart">' + lamp('uit', 'kaart') + '<p>Handmatig ingevoerd. Er is geen GPS-route.</p></div>'
      : kaartvak(r, { berekend: S.berekend }) + '<button type="button" class="knop knop--breed" id="knop-berekend" data-actie="wissel-berekend" aria-pressed="' + S.berekend + '">' + ic('navigatie') + '<span>' + (S.berekend ? 'Berekende route verbergen' : 'Berekende route tonen ter vergelijking') + ' <small>(TomTom, later)</small></span></button>';
    var km = '<span class="mono">' + F.km(r.km) + '</span> <span class="klein">' + (r.handmatig ? 'Eigen opgave' : 'GPS, benadering') + '</span>' + (r.kmCorrectie != null ? '<span class="klein">Jouw correctie: <strong class="mono">' + F.km(r.kmCorrectie) + '</strong></span>' : '');
    var gegevens = '<section class="plaat" aria-labelledby="k-gegevens"><h2 class="plaat-kop" id="k-gegevens">Gegevens</h2><dl class="rijen">' +
      rij('Datum', cap(F.datumLang(r.datum))) +
      rij('Tijd', '<span class="mono">' + r.start + '–' + r.eind + '</span> · ' + F.duur(F.minuten(r.start, r.eind))) +
      rij('Van', esc(r.van) + adresBij(r.van)) + rij('Naar', esc(r.naar) + adresBij(r.naar)) +
      rij('Afstand', km) + rij('Doel', r.doel ? esc(r.doel) : '<span class="klein">Geen doel</span>') +
      rij('Bestuurder', esc(r.bestuurder || '')) + rij('Status', statusTag(r.status) + '<span class="klein">' + RK.STATUS[r.status].uitleg + '</span>') +
      '</dl></section>';
    var soortBlok = '<section class="plaat" aria-labelledby="k-soort"><h2 class="plaat-kop" id="k-soort">Soort</h2><div class="segment" role="group" aria-labelledby="k-soort">' +
      ['prive', 'zakelijk', 'open'].map(function (s) { return '<button type="button" id="soort-' + s + '" data-actie="kies-soort" data-soort="' + s + '" data-rit="' + r.id + '" data-ga="rit" aria-pressed="' + (r.soort === s) + '">' + ic(SOORT_IC[s]) + RK.SOORT[s].label + '</button>'; }).join('') +
      '</div><p class="klein">' + RK.SOORT[r.soort].uitleg + '</p></section>';
    var corr = '<button type="button" class="knop knop--hoofd knop--breed" data-actie="corrigeer">' + ic('potlood') + 'Corrigeren</button>';
    var hist = '<section class="plaat" aria-labelledby="k-hist"><h2 class="plaat-kop" id="k-hist">' + ic('historie') + 'Wijzigingsgeschiedenis</h2>' + historieLijst(r.id) +
      '<p class="noot">' + ic('schild') + '<span>Oorspronkelijke gegevens blijven bewaard.</span></p></section>';
    var titel = 'Rit ' + F.datum(r.datum);
    var sub = esc(r.van) + PIJL + esc(r.naar);
    if (ctx.breed) return scherm(ctx, { titel: titel, sub: sub, inhoud: meldingBanner('rit') + '<div class="detail-raster"><div class="kolom">' + meldingen + kaart + '</div><div class="kolom">' + gegevens + soortBlok + corr + hist + '</div></div>' });
    return scherm(ctx, { titel: titel, sub: sub, inhoud: meldingBanner('rit') + meldingen + kaart + gegevens + soortBlok + corr + hist });
  };

  // Rit corrigeren (of handmatig toevoegen)
  R['rit-corrigeren'] = function (ctx) {
    var hand = S.handmatig, r = hand ? null : RK.geselecteerd();
    var w = hand ? { soort: 'open', doel: '', van: 'Thuis', naar: 'Klant Noord', start: '', eind: '', km: '' } : { soort: r.soort, doel: r.doel || '', van: r.van, naar: r.naar, start: r.start, eind: r.eind, km: F.getal1(r.kmCorrectie != null ? r.kmCorrectie : r.km) };
    function opties(sel) { return D.adressen.map(function (a) { return '<option' + (a.naam === sel ? ' selected' : '') + '>' + esc(a.naam) + '</option>'; }).join(''); }
    var form = '<form class="plaat formulier" data-form="' + (hand ? 'handmatig' : 'corrigeren') + '" data-ga="rit" aria-label="' + (hand ? 'Rit toevoegen' : 'Rit corrigeren') + '">' +
      '<fieldset><legend>Soort</legend><div class="radio-tegels">' + ['prive', 'zakelijk', 'open'].map(function (s) {
        return '<label class="radio-tegel"><input type="radio" name="soort" value="' + s + '"' + (w.soort === s ? ' checked' : '') + '><span>' + ic(SOORT_IC[s]) + RK.SOORT[s].label + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<div class="veld"><label for="c-doel">Doel van de rit</label><input class="invoer" id="c-doel" name="doel" type="text" list="doelen" autocomplete="off" value="' + esc(w.doel) + '"><datalist id="doelen">' + DOELEN.map(function (d) { return '<option value="' + esc(d) + '">'; }).join('') + '</datalist></div>' +
      (hand ? '<div class="veld"><label for="c-datum">Datum</label><input class="invoer" id="c-datum" name="datum" type="date" value="' + D.vandaag + '" required></div>' : '') +
      '<div class="twee"><div class="veld"><label for="c-van">Van</label><select class="invoer" id="c-van" name="van">' + opties(w.van) + '</select></div>' +
      '<div class="veld"><label for="c-naar">Naar</label><select class="invoer" id="c-naar" name="naar">' + opties(w.naar) + '</select></div></div>' +
      '<div class="twee"><div class="veld"><label for="c-start">Vertrek</label><input class="invoer" id="c-start" name="start" type="time" value="' + w.start + '"' + (hand ? ' required' : '') + '></div>' +
      '<div class="veld"><label for="c-eind">Aankomst</label><input class="invoer" id="c-eind" name="eind" type="time" value="' + w.eind + '"' + (hand ? ' required' : '') + '></div></div>' +
      '<div class="veld"><label for="c-km">Afstand in km</label><input class="invoer mono" id="c-km" name="km" type="text" inputmode="decimal" autocomplete="off" value="' + w.km + '"' + (hand ? ' required' : '') + ' aria-describedby="c-km-uitleg">' +
      '<p class="veld-hint" id="c-km-uitleg">' + (hand ? 'Lees het af van de teller of schat het. Er is geen GPS-route.' : 'GPS-afstand blijft bewaard; jouw correctie komt erbij.') + '</p></div>' +
      '<div class="veld"><label for="c-reden">' + (hand ? 'Waarom handmatig?' : 'Reden van wijziging') + ' <span class="verplicht">(verplicht)</span></label><textarea class="invoer" id="c-reden" name="reden" required aria-required="true" placeholder="' + (hand ? 'Bijvoorbeeld: iPhone lag thuis' : 'Bijvoorbeeld: omweg door afgesloten weg') + '"></textarea></div>' +
      '<div class="formulier-knoppen"><button type="submit" class="knop knop--hoofd knop--breed">' + ic('check') + 'Opslaan</button>' +
      '<a class="knop knop--breed" href="#' + (hand ? 'ritten' : 'rit') + '" data-ga="' + (hand ? 'ritten' : 'rit') + '">Annuleren</a></div></form>';
    var orig = hand ? '<section class="plaat"><h2 class="plaat-kop">' + ic('info') + 'Goed om te weten</h2><p>Een handmatige rit krijgt het label ‘Handmatig’. Kies ‘Nog kiezen’ als je het niet zeker weet: dan telt hij niet als zakelijk.</p></section>'
      : '<section class="plaat" aria-labelledby="k-orig"><h2 class="plaat-kop" id="k-orig">' + ic('schild') + 'Huidige gegevens</h2><dl class="rijen rijen--klein">' +
        rij('Datum', F.datum(r.datum)) + rij('Rit', esc(r.van) + PIJL + esc(r.naar)) + rij('Tijd', '<span class="mono">' + r.start + '–' + r.eind + '</span>') + rij('GPS-afstand', '<span class="mono">' + F.km(r.km) + '</span>') + rij('Soort', soortTag(r.soort)) +
        '</dl><p class="noot">' + ic('historie') + '<span>Oorspronkelijke gegevens blijven bewaard. Je wijziging komt in de geschiedenis, met jouw reden.</span></p></section>';
    var titel = hand ? 'Rit handmatig toevoegen' : 'Rit corrigeren';
    var sub = hand ? 'Voor een rit die niet is opgenomen.' : F.datum(r.datum) + ' · ' + esc(r.van) + PIJL + esc(r.naar);
    return scherm(ctx, { titel: titel, sub: sub, inhoud: ctx.breed ? '<div class="kolommen kolommen--7-5">' + form + '<div class="kolom">' + orig + '</div></div>' : orig + form });
  };

  // Route plannen
  var PIJLEN = { rechtdoor: 'rechtdoor', rechts: 'rechts', links: 'links', aankomst: 'vlag' };
  R.route = function (ctx) {
    var totaal = RK.routeAanwijzingen.reduce(function (a, s) { return a + s.km; }, 0);
    var label = '<p class="banner banner--amber">' + lamp('amber', 'info') + '<span><strong>Kaartvoorbeeld</strong> — TomTom-koppeling volgt later, nog niet actief.</span></p>';
    var routeKop = '<section class="plaat" aria-label="Voorbeeldroute"><p class="gravure">Voorbeeldroute</p><p class="route-kop">' + ic('huis') + 'Thuis' + PIJL + ic('koffer') + 'Klant Zuid</p><p class="klein">Ca. ' + F.km(totaal) + ' · route en tijden zijn verzonnen.</p></section>';
    var kaart = kaartvak(null, { alleenBerekend: true, van: 'Thuis', naar: 'Klant Zuid' });
    var aanw = '<section class="plaat" aria-labelledby="k-aanw"><h2 class="plaat-kop" id="k-aanw">Aanwijzingen</h2><ol class="aanwijzingen">' + RK.routeAanwijzingen.map(function (s) {
      return '<li><span class="aanw-pijl" aria-hidden="true">' + ic(PIJLEN[s.pijl] || 'rechtdoor') + '</span><span>' + esc(s.tekst) + '</span><span class="mono">' + F.km(s.km) + '</span></li>';
    }).join('') + '</ol></section>';
    var nav = '<div class="knoppen"><button type="button" class="knop knop--hoofd knop--breed" disabled aria-describedby="nav-uitleg">' + ic('navigatie') + 'Start navigatie</button>' +
      '<p class="uitleg" id="nav-uitleg">' + ic('slot') + '<span>Navigeren kan nog niet. Dat komt pas met de TomTom-koppeling.</span></p></div>';
    if (ctx.breed) return scherm(ctx, { titel: 'Route plannen', sub: 'Vooraf bekijken hoe je rijdt.', inhoud: label + '<div class="detail-raster"><div class="kolom">' + kaart + '</div><div class="kolom">' + routeKop + aanw + nav + '</div></div>' });
    return scherm(ctx, { titel: 'Route plannen', sub: 'Vooraf bekijken hoe je rijdt.', inhoud: label + routeKop + kaart + aanw + nav });
  };

  // Declaratie
  function eerdereDeclaraties() {
    return D.declaraties.filter(function (x) { return x.status !== 'concept'; }).map(function (x) {
      var bev = x.status === 'bevestigd';
      var versies = x.versies ? '<ol class="versies" aria-label="Versies">' + x.versies.map(function (v, i) {
        return (i ? '<li class="versie-pijl" aria-hidden="true">→</li>' : '') + '<li class="versie' + (i < x.versies.length - 1 ? ' versie--oud' : '') + '"><strong>v' + v.versie + ' · ' + v.nummer + '</strong><span class="klein">' + esc(v.status) + '</span></li>';
      }).join('') + '</ol>' + (x.noot ? '<p class="klein">' + esc(x.noot) + '</p>' : '') : '';
      return '<article class="decl-kaart"><header><h3>' + x.periode + '</h3><span class="status">' + lamp(bev ? 'groen' : 'amber', bev ? 'schild' : 'klok', 'lamp--klein') + RK.DECL_STATUS[x.status].label + '</span></header>' +
        '<dl class="rijen rijen--klein">' + rij('Nummer', '<span class="mono">' + x.nummer + '</span>') + rij('Verzonden', wanneer(x.verzonden)) + rij('Zakelijk', '<span class="mono">' + F.km(x.km) + '</span>') +
        (bev ? rij('Bewijs', esc(x.bevestiging.bewijs) + ' · ' + F.datumKort(x.bevestiging.datum)) : rij('Ontvangst', 'Nog niet bevestigd. Er is nog geen bewijs.')) + '</dl>' + versies + '</article>';
    }).join('');
  }
  function vergoedingPlaat(d) {
    var t = d.tarief;
    return '<section class="plaat" aria-labelledby="k-verg"><h2 class="plaat-kop" id="k-verg">' + ic('declaratie') + 'Kilometervergoeding</h2>' +
      '<label class="vink"><input type="checkbox" id="vergoeding" data-wissel="vergoeding"' + (S.vergoeding ? ' checked' : '') + '><span class="vink-tekst"><strong>Vergoeding meesturen</strong><span class="klein">Optioneel. Alleen als je dat met De Voetel hebt afgesproken.</span></span></label>' +
      (t ? '<div class="tarief"><p class="tarief-regel">Tarief <span class="mono">' + F.euro(t.bedrag) + '</span> per km <span class="tag tag--voorbeeld">Voorbeeld</span></p><p class="klein">Geldig van ' + F.datumKort(t.van) + ' 2026 t/m ' + F.datumKort(t.tot) + ' 2026. ' + esc(t.bron) + '.</p></div>' : '') +
      (S.vergoeding && d.bedrag != null ? '<p class="bedrag"><span>' + F.getal1(d.zakelijkKm) + ' km × ' + F.euro(t.bedrag) + '</span><strong class="mono">' + F.euro(d.bedrag) + '</strong></p>' : '') + '</section>';
  }
  R.declaratie = function (ctx) {
    var d = RK.declaratie('2026-11');
    var instr = '<section class="instrument instrument--decl" aria-label="Declaratie november">' + declBlok() +
      '<dl class="uitlezing"><div><dt>Zakelijk</dt><dd><span class="mono">' + F.getal1(d.zakelijkKm) + '</span> km</dd></div><div><dt>Ritten</dt><dd><span class="mono">' + d.aantalZakelijk + '</span> zakelijk</dd></div></dl></section>';
    var waarsch = '<section class="plaat" aria-labelledby="k-let"><h2 class="plaat-kop" id="k-let">Nalopen vóór verzenden <span class="teller-badge">' + d.waarschuwingen.length + '</span></h2>' + waarschuwingLijst(d.waarschuwingen) +
      '<p class="klein">Een rit op ‘Nog kiezen’ gaat niet mee. Een verschil met de teller wordt nooit vanzelf verdeeld.</p></section>';
    var knoppen = '<div class="knoppen"><a class="knop knop--hoofd knop--breed" href="#declaratie-verzenden" data-ga="declaratie-verzenden">' + ic('check') + 'Controleren en verzenden</a>' +
      '<a class="knop knop--breed" href="#rapporten" data-ga="rapporten">' + ic('download') + 'Rapporten</a>' +
      '<a class="regel-link plaat" href="#aanlevering" data-ga="aanlevering">' + lamp('uit', 'bliksem') + '<span><strong>Automatisch aanleveren</strong><span class="klein">Later · nog niet actief</span></span>' + ic('chevron', 'ic-chevron') + '</a></div>';
    var eerder = '<section class="plaat" aria-labelledby="k-eerder"><h2 class="plaat-kop" id="k-eerder">' + ic('historie') + 'Eerdere declaraties</h2>' + eerdereDeclaraties() + '</section>';
    var noot = '<p class="noot">' + ic('info') + '<span>Een declaratie is geen belastingaangifte. Het overzicht is ook bruikbaar voor je eigen administratie.</span></p>';
    if (ctx.breed) return scherm(ctx, { titel: 'Declaratie', sub: cap(d.periode) + ' · aan De Voetel', inhoud: '<div class="kolommen kolommen--5-7"><div class="kolom">' + instr + knoppen + '</div><div class="kolom">' + waarsch + vergoedingPlaat(d) + eerder + noot + '</div></div>' });
    return scherm(ctx, { titel: 'Declaratie', sub: cap(d.periode) + ' · aan De Voetel', inhoud: instr + waarsch + vergoedingPlaat(d) + knoppen + eerder + noot });
  };

  R['declaratie-verzenden'] = function (ctx) {
    var d = RK.declaratie('2026-11'), decl = D.declaraties[0], t = d.totalen;
    var overzicht = '<section class="plaat" aria-labelledby="k-ov"><h2 class="plaat-kop" id="k-ov">Overzicht</h2><dl class="rijen">' +
      rij('Ontvanger', esc(decl.ontvanger)) + rij('Periode', cap(d.periode) + ' <span class="klein">1 t/m 30 november</span>') +
      rij('Nummer', '<span class="mono">' + d.nummer + '</span> <span class="klein">versie 1</span>') + rij('Ritten', d.aantalZakelijk + ' zakelijke ritten') +
      rij('Totaal', '<strong class="mono">' + F.km(d.zakelijkKm) + '</strong>') +
      rij('Vergoeding', S.vergoeding && d.bedrag != null ? '<span class="mono">' + F.euro(d.bedrag) + '</span> <span class="klein">' + F.euro(d.tarief.bedrag) + ' per km, voorbeeld</span>' : 'Niet meegestuurd') + '</dl></section>';
    var regels = '<section class="plaat" aria-labelledby="k-regels"><h2 class="plaat-kop" id="k-regels">Regels (' + d.ritten.length + ')</h2><ol class="regels">' + d.ritten.slice().reverse().map(function (r) {
      return '<li><span class="mono">' + F.datumKort(r.datum) + '</span><span><span>' + esc(r.van) + PIJL + esc(r.naar) + '</span><span class="klein">' + esc(r.doel || '') + '</span></span><span class="mono">' + F.getal1(r.km) + '</span></li>';
    }).join('') + '</ol><p class="regels-totaal"><span>Totaal</span><strong class="mono">' + F.km(d.zakelijkKm) + '</strong></p></section>';
    var mee = '<section class="plaat" aria-labelledby="k-mee"><h2 class="plaat-kop" id="k-mee">Wat gaat mee</h2><ul class="mee">' +
      '<li class="ja">' + ic('check') + '<span>Zakelijke ritten: datum, van en naar, km en doel</span></li>' +
      '<li class="ja">' + ic('check') + '<span>Kenteken ' + esc(D.voertuig.kenteken) + '</span></li>' +
      '<li class="ja">' + ic('check') + '<span>Tarief en bedrag, alleen als de vergoeding aan staat</span></li>' +
      '<li class="nee">' + ic('kruis') + '<span>Geen privéritten (' + t.aantalPrive + ')</span></li>' +
      '<li class="nee">' + ic('kruis') + '<span>Geen ritten op ‘Nog kiezen’ (' + t.aantalOpen + ')</span></li>' +
      '<li class="nee">' + ic('kruis') + '<span>Geen GPS-sporen, exacte adressen of tellerfoto’s</span></li></ul></section>';
    var open = d.waarschuwingen.length ? '<a class="let-regel plaat" href="#declaratie" data-ga="declaratie">' + lamp('amber', 'let') + '<span>Nog ' + d.waarschuwingen.length + ' punten om na te lopen</span>' + ic('chevron', 'ic-chevron') + '</a>' : '';
    var verzend = '<section class="plaat" aria-labelledby="k-verz"><h2 class="plaat-kop" id="k-verz">Verzenden</h2>' +
      ladder(RK.STAPPEN_DECL.map(function (k) { return { label: RK.DECL_STATUS[k].label, uitleg: RK.DECL_STATUS[k].uitleg }; }), 0) +
      '<button type="button" class="knop knop--hoofd knop--breed" disabled aria-describedby="verz-uitleg">' + ic('mail') + 'Verzenden naar De Voetel</button>' +
      '<p class="uitleg" id="verz-uitleg">' + ic('slot') + '<span>In dit prototype wordt niets verzonden. Daarom staat deze knop uit.</span></p>' +
      '<p class="uitleg">' + ic('schild') + '<span>Nooit dubbel: elke versie heeft een eigen nummer (' + d.nummer + '). Nog eens drukken maakt geen tweede declaratie. Een correctie wordt versie 2.</span></p>' +
      '<p class="uitleg">' + ic('info') + '<span>‘Ontvangst bevestigd’ alleen met bewijs, zoals een antwoordmail met kenmerk.</span></p></section>';
    if (ctx.breed) return scherm(ctx, { titel: 'Controleren en verzenden', sub: 'Laatste controle vóór je de declaratie verstuurt.', inhoud: '<div class="kolommen"><div class="kolom">' + overzicht + regels + '</div><div class="kolom">' + open + mee + verzend + '</div></div>' });
    return scherm(ctx, { titel: 'Controleren en verzenden', sub: 'Laatste controle vóór je de declaratie verstuurt.', inhoud: open + overzicht + regels + mee + verzend });
  };

  // Rapporten
  function rapportLijst() {
    return RK.ritten({ maand: S.rapport.maand }).filter(function (r) { return (r.soort === 'zakelijk' && S.rapport.zakelijk) || (r.soort === 'prive' && S.rapport.prive) || (r.soort === 'open' && S.rapport.open); });
  }
  function pdfVoorbeeld() {
    var lijst = rapportLijst(), t = RK.totalen(lijst), toon = lijst.slice().reverse().slice(0, 6);
    var cs = D.tellerControles;
    return '<figure class="pdf"><figcaption class="gravure">Voorbeeld van pagina 1 (PDF)</figcaption><div class="pdf-blad">' +
      '<header class="pdf-kop">' + logo() + '<div><p class="pdf-titel">Rittenoverzicht ' + F.maand(S.rapport.maand + '-01') + '</p><p>' + esc(D.gebruiker.naam) + ' · ' + esc(D.voertuig.naam) + ' · ' + esc(D.voertuig.kenteken) + '</p></div></header>' +
      (toon.length ? '<table class="pdf-tabel"><thead><tr><th scope="col">Datum</th><th scope="col">Rit</th><th scope="col">Soort</th><th scope="col" class="r">Km</th></tr></thead><tbody>' + toon.map(function (r) {
        return '<tr><td class="mono">' + F.datumKort(r.datum) + '</td><td>' + esc(r.van) + PIJL + esc(r.naar) + (r.doel ? '<br>' + esc(r.doel) : '') + '</td><td>' + RK.SOORT[r.soort].label + '</td><td class="r mono">' + F.getal1(r.km) + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p>Geen ritten gekozen.</p>') +
      (lijst.length > 6 ? '<p class="klein">… en nog ' + (lijst.length - 6) + ' ritten</p>' : '') +
      '<p class="pdf-totaal"><span>Totaal</span><span class="mono">' + F.km(t.km) + '</span></p>' +
      '<p class="klein">Tellerstanden: ' + F.datumKort(cs[1].datum) + ' ' + F.teller(cs[1].stand) + ' · ' + F.datumKort(cs[0].datum) + ' ' + F.teller(cs[0].stand) + '</p>' +
      '<footer class="pdf-voet">Overzicht voor je eigen administratie. Geen belastingaangifte. Voorbeeldgegevens.</footer></div></figure>';
  }
  R.rapporten = function (ctx) {
    var r = S.rapport;
    var keuze = '<section class="plaat" aria-labelledby="k-rap"><h2 class="plaat-kop" id="k-rap">Wat wil je downloaden?</h2>' +
      '<div class="veld"><label for="rap-maand">Periode</label><select class="invoer" id="rap-maand" data-rapport="maand">' + ['2026-11', '2026-12'].map(function (m) { return '<option value="' + m + '"' + (m === r.maand ? ' selected' : '') + '>' + cap(F.maand(m + '-01')) + '</option>'; }).join('') + '</select></div>' +
      '<fieldset><legend>Wat komt erin</legend>' +
      [['zakelijk', 'Zakelijke ritten'], ['prive', 'Privéritten'], ['open', 'Ritten op ‘Nog kiezen’']].map(function (x) {
        return '<label class="vink"><input type="checkbox" id="rap-' + x[0] + '" data-rapport="' + x[0] + '"' + (r[x[0]] ? ' checked' : '') + '><span class="vink-tekst"><strong>' + x[1] + '</strong></span></label>';
      }).join('') +
      '<label class="vink"><input type="checkbox" id="rap-verg" data-wissel="vergoeding"' + (S.vergoeding ? ' checked' : '') + '><span class="vink-tekst"><strong>Kilometervergoeding</strong><span class="klein">Tarief is een voorbeeld</span></span></label></fieldset>' +
      '<div class="knoppen"><button type="button" class="knop knop--hoofd knop--breed" id="csv-knop" data-actie="csv">' + ic('tabel') + 'CSV voor Excel downloaden</button>' +
      '<a class="knop knop--breed" href="#rap-pdf" data-actie="naar-pdf">' + ic('declaratie') + 'PDF-rapport bekijken (voorbeeld)</a></div>' +
      (S.csv ? (S.csv.gelukt
        ? '<p class="banner banner--groen" role="status">' + lamp('groen', 'check') + '<span>Bestand <strong>' + esc(S.csv.naam) + '</strong> is gedownload. Voorbeeldgegevens.</span></p><details class="uitklap"><summary>CSV-tekst bekijken</summary><pre class="csv-tekst">' + esc(S.csv.tekst) + '</pre></details>'
        : '<p class="banner banner--amber" role="status">' + lamp('amber', 'info') + '<span>Downloaden lukt hier niet. Dit is de inhoud van het bestand:</span></p><pre class="csv-tekst">' + esc(S.csv.tekst) + '</pre>') : '') +
      '</section>';
    var inhoudUitleg = '<section class="plaat" aria-labelledby="k-erin"><h2 class="plaat-kop" id="k-erin">Welke gegevens staan erin</h2><ul class="ic-lijst">' +
      ['Datum, vertrek- en aankomsttijd', 'Adres van vertrek en aankomst', 'Kilometers (GPS, benadering)', 'Soort en doel van de rit', 'Kenteken', 'Tellerstanden per controle'].map(function (x) { return '<li>' + ic('check') + '<span>' + x + '</span></li>'; }).join('') +
      '</ul><p class="noot">' + ic('info') + '<span>Vereiste gegevens voor de Belastingdienst controleren we later met officiële bronnen.</span></p></section>';
    var pdf = '<div id="rap-pdf">' + pdfVoorbeeld() + '</div>';
    if (ctx.breed) return scherm(ctx, { titel: 'Rapporten', sub: 'Download je ritten als bestand.', inhoud: '<div class="kolommen"><div class="kolom">' + keuze + inhoudUitleg + '</div><div class="kolom">' + pdf + '</div></div>' });
    return scherm(ctx, { titel: 'Rapporten', sub: 'Download je ritten als bestand.', inhoud: keuze + pdf + inhoudUitleg });
  };

  // Automatisch aanleveren (later)
  R.aanlevering = function (ctx) {
    var a = D.aanlevering;
    var status = '<section class="instrument" aria-label="Status"><div class="groot-lamp">' + lamp('uit', 'bliksem', 'lamp--groot') + '<div><strong>Uit · nog niet actief</strong><span class="inst-sub">Hier stel je later in dat de declaratie vanzelf naar De Voetel gaat.</span></div></div></section>';
    var instel = '<section class="plaat" aria-labelledby="k-al"><h2 class="plaat-kop" id="k-al">Instellingen voor later</h2>' +
      '<div class="instel-rij"><span><strong>Ontvanger</strong></span><span class="instel-waarde">' + esc(a.ontvanger) + '</span></div>' +
      a.kanalen.map(function (k) { return '<div class="instel-rij"><span><strong>Kanaal: ' + esc(k.naam) + '</strong><span class="klein">' + esc(k.stand) + '</span></span><span class="status">' + lamp('uit', k.id === 'mail' ? 'mail' : 'info', 'lamp--klein') + 'Uit</span></div>'; }).join('') +
      '<div class="instel-rij"><span><strong>Periode en planning</strong><span class="klein">' + esc(a.planning) + '</span></span></div>' +
      '<label class="vink vink--uit"><input type="checkbox" disabled aria-describedby="toest-uitleg"><span class="vink-tekst"><strong>Ik geef toestemming om mijn declaratie automatisch te versturen</strong><span class="klein" id="toest-uitleg">Kan pas als de koppeling klaar en getest is. Altijd jouw expliciete keuze.</span></span></label></section>';
    var gegevens = '<section class="plaat" aria-labelledby="k-gg"><h2 class="plaat-kop" id="k-gg">Welke gegevens</h2><ul class="mee">' +
      a.gegevens.map(function (g) { return '<li class="ja">' + ic('check') + '<span>' + esc(g) + '</span></li>'; }).join('') +
      a.nietMee.map(function (g) { return '<li class="nee">' + ic('kruis') + '<span>Niet: ' + esc(g) + '</span></li>'; }).join('') + '</ul></section>';
    var bewaking = '<section class="plaat" aria-labelledby="k-bew"><h2 class="plaat-kop" id="k-bew">Verzendstatus</h2>' +
      '<p class="lamp-regel">' + lamp('uit', 'mail') + '<span>Nog niets verzonden. Hier zie je straks: verzonden, fouten en ontvangstbevestiging.</span></p>' +
      '<p class="uitleg">' + ic('schild') + '<span>Nooit dubbel: elke versie krijgt een uniek nummer, zoals RK-2026-11-v1. Hetzelfde nummer gaat nooit twee keer weg.</span></p>' +
      '<p class="uitleg">' + ic('info') + '<span>Microsoft Copilot via MCP: eerst onderzoeken of De Voetel de licentie en koppeling heeft.</span></p></section>';
    if (ctx.breed) return scherm(ctx, { titel: 'Automatisch aanleveren', sub: 'Later. Nu staat alles uit.', inhoud: status + '<div class="kolommen"><div class="kolom">' + instel + '</div><div class="kolom">' + gegevens + bewaking + '</div></div>' });
    return scherm(ctx, { titel: 'Automatisch aanleveren', sub: 'Later. Nu staat alles uit.', inhoud: status + instel + gegevens + bewaking });
  };

  // Mijn Jeep
  function verschilActies() {
    if (S.verschil === 'toelichting-open') {
      return '<form class="formulier" data-form="toelichting" aria-label="Toelichting op het verschil"><div class="veld"><label for="toel">Toelichting</label><textarea class="invoer" id="toel" required placeholder="Bijvoorbeeld: korte rit naar de buren niet opgenomen">' + esc(S.toelichting) + '</textarea></div>' +
        '<div class="knoppenrij"><button type="submit" class="knop knop--hoofd">' + ic('check') + 'Opslaan</button><button type="button" class="knop" data-actie="verschil" data-waarde="">Annuleren</button></div></form>';
    }
    if (S.verschil === 'toelichting') return '<p class="banner banner--groen" role="status">' + lamp('groen', 'check') + '<span><strong>Toelichting opgeslagen:</strong> ' + esc(S.toelichting) + '</span></p><button type="button" class="knop knop--klein" data-actie="verschil" data-waarde="toelichting-open">' + ic('potlood') + 'Toelichting wijzigen</button>';
    if (S.verschil === 'laten') return '<p class="banner" role="status">' + lamp('uit', 'check') + '<span>Je laat het verschil staan. Het blijft zichtbaar in het overzicht.</span></p><button type="button" class="knop knop--klein" data-actie="verschil" data-waarde="">Ongedaan maken</button>';
    return '<div class="knoppen" role="group" aria-label="Wat doe je met het verschil?">' + handmatigKnop('knop--breed') +
      '<button type="button" class="knop knop--breed" data-actie="verschil" data-waarde="toelichting-open">' + ic('potlood') + 'Toelichting geven</button>' +
      '<button type="button" class="knop knop--breed" data-actie="verschil" data-waarde="laten">' + ic('check') + 'Laten staan</button></div>';
  }
  R.jeep = function (ctx) {
    var v = D.voertuig, a = RK.aansluiting();
    var naamplaat = '<section class="plaat plaat--schroef naamplaat" aria-labelledby="k-voertuig"><div class="graveerplaat">' + RK.willys({ stijl: 'lijn', klasse: 'willys', titel: 'Gegraveerde lijntekening van een Willys MB, als sfeerbeeld' }) + '</div>' +
      '<div class="naamplaat-tekst"><h2 class="gravure" id="k-voertuig">Voertuig</h2><p class="naamplaat-naam">' + esc(v.naam) + '</p><p>' + esc(v.model) + '</p><p class="klein">' + esc(v.modelNoot) + '</p><p class="klein willys-noot">Tekening: Willys MB (1941–1945) als sfeerbeeld, niet jouw auto.</p>' +
      '<p class="kenteken" aria-label="Kenteken ' + esc(v.kenteken) + '"><span class="kenteken-nl" aria-hidden="true">NL</span><span aria-hidden="true">' + esc(v.kenteken) + '</span></p><p class="klein">' + esc(v.eigendom) + '</p></div></section>';
    var foto = '<div class="fotoplek">' + ic('camera') + '<p><strong>Eigen foto toevoegen (later)</strong><span class="klein">Hier komt straks een foto van je eigen Jeep.</span></p></div>';
    var teller = '<section class="instrument jeep-teller" aria-labelledby="k-teller">' + tellerBlok() +
      (S.nieuweStand ? '' : '<p class="inst-noot">' + ic('pin') + '<span>Sinds de laatste controle ca. ' + F.km(a.gpsSindsControle) + ' gereden (GPS, geen tellerstand).</span></p>') +
      '<a class="knop knop--amber knop--breed" href="#tellerstand" data-ga="tellerstand">' + ic('potlood') + 'Tellerstand invoeren</a></section>';
    var aans = '<section class="plaat" aria-labelledby="k-aans"><h2 class="plaat-kop" id="k-aans">' + ic('meter') + 'Teller en ritten vergelijken</h2>' +
      '<p class="klein">Tussen de controles van ' + F.datumKort(a.begin.datum) + ' en ' + F.datumKort(a.eind.datum) + '</p>' +
      '<dl class="vergelijk"><div><dt>Teller</dt><dd><span class="mono">' + F.getal(a.tellerKm) + '</span> km</dd><dd class="klein">' + F.teller(a.begin.stand) + ' → ' + F.teller(a.eind.stand) + '</dd></div>' +
      '<div><dt>Ritten</dt><dd><span class="mono">' + F.getal1(a.gpsKm) + '</span> km</dd><dd class="klein">' + a.aantalRitten + ' ritten, GPS</dd></div>' +
      '<div class="vergelijk-verschil"><dt>Verschil</dt><dd><span class="mono">' + F.getal1(a.verschil) + '</span> km</dd><dd class="klein">Niet verdeeld</dd></div></dl>' +
      '<p>' + a.uitleg + '</p>' + verschilActies() + '</section>';
    var cs = (S.nieuweStand ? [S.nieuweStand] : []).concat(D.tellerControles);
    var hist = '<section class="plaat" aria-labelledby="k-ctrl"><h2 class="plaat-kop" id="k-ctrl">' + ic('historie') + 'Tellercontroles</h2><ol class="controles">' + cs.map(function (c, i) {
      var vo = cs[i + 1];
      return '<li><span class="mono controle-stand">' + F.teller(c.stand) + '</span><span>' + F.datum(c.datum) + (c === S.nieuweStand ? '<span class="nieuw-label">Nieuw</span>' : '') + '</span>' +
        '<span class="mono controle-plus">' + (vo ? '+' + F.getal(c.stand - vo.stand) + ' km' : '') + '</span><span class="klein controle-meta">' + esc(c.bron) + ' · door ' + esc(c.door) + '</span></li>';
    }).join('') + '</ol>' +
      '<p class="lamp-regel">' + lamp('uit', 'klok') + '<span>Herinnering: ' + esc(D.tellerHerinnering).toLowerCase() + '. Volgende: 31 dec.</span></p></section>';
    var obd = '<section class="plaat" aria-labelledby="k-obd"><h2 class="plaat-kop" id="k-obd">Tellerstand automatisch uitlezen?</h2><p class="lamp-regel">' + lamp('uit', 'info') + '<span>Met een OBD2-lezer: later onderzoeken. Of de tellerstand uit te lezen is, moet eerst bewezen worden.</span></p></section>';
    if (ctx.breed) return scherm(ctx, { titel: 'Mijn Jeep', inhoud: meldingBanner('jeep') + '<div class="kolommen"><div class="kolom">' + naamplaat + foto + hist + '</div><div class="kolom">' + teller + aans + obd + '</div></div>' });
    return scherm(ctx, { titel: 'Mijn Jeep', inhoud: meldingBanner('jeep') + teller + naamplaat + foto + aans + hist + obd });
  };

  R.tellerstand = function (ctx) {
    var vo = laatsteStand();
    var form = '<form class="plaat formulier" data-form="tellerstand" data-ga="jeep" aria-label="Tellerstand invoeren">' +
      '<p class="lamp-regel">' + lamp('wit', 'historie') + '<span>Vorige stand: <strong class="mono">' + F.teller(vo.stand) + '</strong> km op ' + F.datumKort(vo.datum) + '</span></p>' +
      '<div class="veld"><label for="stand">Stand op de teller (km)</label><input class="invoer invoer--teller" id="stand" name="stand" type="text" inputmode="numeric" autocomplete="off" required placeholder="' + F.teller(vo.stand) + '" aria-describedby="stand-check"></div>' +
      '<p class="teller-check" id="stand-check" aria-live="polite">' + lamp('uit', 'info') + '<span>Vul de stand in zoals hij op de teller staat.</span></p>' +
      '<div class="veld"><label for="stand-datum">Datum</label><input class="invoer" id="stand-datum" name="datum" type="date" value="' + D.vandaag + '" required></div>' +
      '<div class="fotoplek">' + ic('camera') + '<p><strong>Foto van de teller (later)</strong><span class="klein">Een foto als bewijs komt in een volgende versie.</span></p></div>' +
      '<div class="formulier-knoppen"><button type="submit" class="knop knop--hoofd knop--breed">' + ic('check') + 'Opslaan</button><a class="knop knop--breed" href="#jeep" data-ga="jeep">Annuleren</a></div></form>';
    var uitleg = '<p class="noot">' + ic('info') + '<span>Lees de stand af van de teller in de auto. GPS telt nooit als tellerstand.</span></p>';
    if (ctx.breed) return scherm(ctx, { titel: 'Tellerstand invoeren', inhoud: '<div class="kolommen kolommen--7-5">' + form + '<div class="kolom"><section class="instrument" aria-labelledby="k-teller">' + tellerBlok() + '</section>' + uitleg + '</div></div>' });
    return scherm(ctx, { titel: 'Tellerstand invoeren', inhoud: form + uitleg });
  };

  // Instellingen
  R.instellingen = function (ctx) {
    var g = D.gebruiker, reg = D.registratie, t = D.vergoeding.tarieven[0];
    var account = '<section class="plaat" aria-labelledby="k-acc"><h2 class="plaat-kop" id="k-acc">' + ic('persoon') + 'Account</h2>' +
      (S.accountMelding ? '<p class="banner banner--groen" role="status">' + lamp('groen', 'check') + '<span>' + esc(S.accountMelding) + '</span></p>' : '') +
      '<div class="instel-rij"><span><strong>' + esc(g.naam) + '</strong><span class="klein">' + esc(g.email) + '</span></span></div>' +
      '<label class="schakel instel-rij" for="blijf2"><span>Ingelogd blijven</span><span class="schakel-rechts"><span class="schakel-stand" id="blijf2-stand" aria-hidden="true">Aan</span><input type="checkbox" role="switch" id="blijf2" checked data-stand="blijf2-stand"></span></label>' +
      '<h3>Wisselen van account</h3><ul class="accounts">' + D.accounts.map(function (a) {
        return '<li class="account"><span><strong>' + esc(a.naam) + '</strong><span class="klein">' + esc(a.email) + '</span></span>' +
          (a.actief ? '<span class="status">' + lamp('groen', 'check', 'lamp--klein') + 'Actief</span>' : '<button type="button" class="knop knop--klein" id="wissel-' + a.id + '" data-actie="wissel-account" data-id="' + a.id + '">Wissel</button>') + '</li>';
      }).join('') + '</ul>' +
      '<a class="knop knop--breed" href="#aanmelden" data-ga="aanmelden">' + ic('uitloggen') + 'Uitloggen</a></section>';
    var voertuig = '<section class="plaat" aria-labelledby="k-vt"><h2 class="plaat-kop" id="k-vt">' + ic('stuur') + 'Voertuig en tellercontrole</h2>' +
      '<a class="instel-rij" href="#jeep" data-ga="jeep"><span><strong>' + esc(D.voertuig.naam) + '</strong><span class="klein">' + esc(D.voertuig.kenteken) + '</span></span>' + ic('chevron', 'ic-chevron') + '</a>' +
      '<a class="instel-rij" href="#jeep" data-ga="jeep"><span><strong>Herinnering tellerstand</strong><span class="klein">' + esc(D.tellerHerinnering) + '</span></span>' + ic('chevron', 'ic-chevron') + '</a></section>';
    var adr = D.adressen, nz = adr.filter(function (a) { return a.soort === 'zakelijk'; }).length;
    var adressen = '<section class="plaat" aria-labelledby="k-adr"><h2 class="plaat-kop" id="k-adr">' + ic('adres') + 'Adressen</h2>' +
      '<a class="instel-rij" href="#adressen" data-ga="adressen"><span><strong>' + adr.length + ' adressen</strong><span class="klein">' + nz + ' zakelijk, ' + (adr.length - nz) + ' privé</span></span>' + ic('chevron', 'ic-chevron') + '</a></section>';
    var toest = '<section class="plaat" aria-labelledby="k-toe"><h2 class="plaat-kop" id="k-toe">' + ic('pin') + 'Toestemming op de iPhone</h2>' +
      '<div class="instel-rij"><span><strong>Locatie</strong></span><span class="status">' + lamp('groen', 'check', 'lamp--klein') + esc(reg.locatie) + '</span></div>' +
      '<div class="instel-rij"><span><strong>Meldingen</strong></span><span class="status">' + lamp('groen', 'check', 'lamp--klein') + esc(reg.meldingen) + '</span></div>' +
      '<p class="uitleg">' + ic('info') + '<span>Wijzigen doe je in iOS-instellingen › RitKompas. De app kan dit niet zelf aanzetten.</span></p></section>';
    var auto = '<section class="plaat" aria-labelledby="k-auto"><h2 class="plaat-kop" id="k-auto">' + ic('bliksem') + 'Automatisch registreren</h2>' +
      '<div class="instel-rij"><span><strong>Starten bij verbinding met de Jeep</strong><span class="klein">Via een automatisering in Apple Opdrachten</span></span><span class="status">' + lamp('uit', 'bliksem', 'lamp--klein') + esc(reg.opdrachtAutoStart) + '</span></div>' +
      '<details class="uitklap"><summary>Zo stel je het in</summary><ol><li>Open de app Opdrachten op je iPhone.</li><li>Kies Automatisering › Nieuwe automatisering › Bluetooth en kies je Jeep.</li><li>Voeg de actie ‘Start rit in RitKompas’ toe.</li></ol><p class="klein">RitKompas kan dit niet zelf aanzetten. Het staat in jouw Opdrachten-app.</p></details>' +
      '<div class="instel-rij"><span><strong>Stoppen na stilstand</strong><span class="klein">Stoplicht of tanken telt niet</span></span><span class="instel-waarde mono">' + reg.stopNaStilstand + ' min</span></div>' +
      '<h3>Siri-zinnen</h3><ul class="siri">' + reg.siri.map(function (z) { return '<li>' + ic('microfoon') + '<q>' + esc(z) + '</q></li>'; }).join('') + '</ul>' +
      '<div class="instel-rij"><span><strong>CarPlay</strong><span class="klein">Later, lage prioriteit</span></span><span class="status">' + lamp('uit', 'klok', 'lamp--klein') + 'Later</span></div>' +
      '<details class="uitklap"><summary>Wat is het verschil?</summary><p>CarPlay is het scherm in de auto. Siri is praten tegen je iPhone. Opdrachten zijn automatische acties op je iPhone. Het zijn drie verschillende dingen.</p></details></section>';
    var verg = '<section class="plaat" aria-labelledby="k-kmv"><h2 class="plaat-kop" id="k-kmv">' + ic('declaratie') + 'Kilometervergoeding</h2>' +
      '<label class="vink"><input type="checkbox" id="vergoeding-inst" data-wissel="vergoeding"' + (S.vergoeding ? ' checked' : '') + '><span class="vink-tekst"><strong>Vergoeding gebruiken</strong><span class="klein">Optioneel</span></span></label>' +
      '<p class="tarief-regel">Tarief <span class="mono">' + F.euro(t.bedrag) + '</span> per km <span class="tag tag--voorbeeld">Voorbeeld</span></p><p class="klein">Geldig ' + F.datumKort(t.van) + ' t/m ' + F.datumKort(t.tot) + ' 2026. ' + esc(t.bron) + '.</p></section>';
    var decl = '<section class="plaat" aria-labelledby="k-dcl"><h2 class="plaat-kop" id="k-dcl">' + ic('mail') + 'Declaratie</h2>' +
      '<div class="instel-rij"><span><strong>Ontvanger</strong><span class="klein">' + esc(D.declaraties[0].ontvanger) + '</span></span></div>' +
      '<a class="instel-rij" href="#aanlevering" data-ga="aanlevering"><span><strong>Automatisch aanleveren</strong><span class="klein">Later · nog niet actief</span></span>' + ic('chevron', 'ic-chevron') + '</a></section>';
    var over = '<section class="plaat plaat--schroef" aria-labelledby="k-over"><h2 class="plaat-kop" id="k-over">' + logo() + 'Over RitKompas</h2>' +
      '<div class="instel-rij"><span><strong>Versie</strong></span><span class="instel-waarde">Prototype fase 1 · Instrument</span></div>' +
      '<p class="disclaimer">' + ic('info') + '<span>RitKompas is een eigen app en niet verbonden aan Jeep of Stellantis.</span></p></section>';
    var inhoud = ctx.breed
      ? '<div class="instel-raster"><div class="kolom">' + account + voertuig + adressen + toest + '</div><div class="kolom">' + auto + verg + decl + over + '</div></div>'
      : account + voertuig + adressen + toest + auto + verg + decl + over;
    return scherm(ctx, { titel: 'Instellingen', inhoud: inhoud });
  };

  // Adressen
  function adresForm(a) {
    var nieuw = !a; a = a || { naam: '', adres: '', soort: 'prive' };
    return '<form class="formulier adres-form" data-form="adres" data-id="' + (nieuw ? '' : a.id) + '" aria-label="' + (nieuw ? 'Adres toevoegen' : 'Adres aanpassen') + '">' +
      '<div class="veld"><label for="adr-naam">Naam</label><input class="invoer" id="adr-naam" name="naam" type="text" required value="' + esc(a.naam) + '" placeholder="Bijvoorbeeld: Klant West"></div>' +
      '<div class="veld"><label for="adr-adres">Adres</label><input class="invoer" id="adr-adres" name="adres" type="text" required value="' + esc(a.adres) + '" placeholder="Straat en plaats"></div>' +
      '<fieldset><legend>Soort</legend><div class="radio-tegels" style="grid-template-columns:1fr 1fr">' + ['zakelijk', 'prive'].map(function (s) {
        return '<label class="radio-tegel"><input type="radio" name="soort" value="' + s + '"' + (a.soort === s ? ' checked' : '') + '><span>' + ic(SOORT_IC[s]) + RK.SOORT[s].label + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<div class="knoppenrij"><button type="submit" class="knop knop--hoofd">' + ic('check') + 'Opslaan</button><button type="button" class="knop" data-actie="adres-annuleer">Annuleren</button></div></form>';
  }
  function adresRij(a) {
    if (S.adresBewerk === a.id) return '<li class="adres">' + adresForm(a) + '</li>';
    return '<li class="adres"><div><p class="adres-naam">' + esc(a.naam) + '</p><p class="klein">' + esc(a.adres) + '</p></div><div class="adres-acties">' +
      '<div class="segment segment--klein" role="group" aria-label="Soort voor ' + esc(a.naam) + '">' + ['zakelijk', 'prive'].map(function (s) {
        return '<button type="button" id="adr-' + a.id + '-' + s + '" data-actie="adres-soort" data-id="' + a.id + '" data-soort="' + s + '" aria-pressed="' + (a.soort === s) + '">' + RK.SOORT[s].label + '</button>';
      }).join('') + '</div><button type="button" class="knop knop--klein" data-actie="adres-bewerk" data-id="' + a.id + '" aria-label="' + esc(a.naam) + ' aanpassen">' + ic('potlood') + 'Aanpassen</button></div></li>';
  }
  R.adressen = function (ctx) {
    function groep(soort, titel) {
      return '<section class="plaat" aria-labelledby="k-g-' + soort + '"><h2 class="plaat-kop" id="k-g-' + soort + '">' + ic(SOORT_IC[soort]) + titel + '</h2><ul class="adreslijst">' + D.adressen.filter(function (a) { return a.soort === soort; }).map(adresRij).join('') + '</ul></section>';
    }
    var uitleg = '<p class="banner">' + lamp('wit', 'kompas') + '<span>Een adres geeft een voorstel, jij beslist.</span></p>';
    var toevoegen = S.adresNieuw ? '<section class="plaat" aria-label="Nieuw adres">' + adresForm(null) + '</section>' : '<button type="button" class="knop knop--hoofd knop--breed" id="adres-nieuw" data-actie="adres-nieuw">' + ic('plus') + 'Adres toevoegen</button>';
    if (ctx.breed) return scherm(ctx, { titel: 'Adressen', inhoud: uitleg + '<div class="kolommen"><div class="kolom">' + groep('zakelijk', 'Zakelijk') + toevoegen + '</div><div class="kolom">' + groep('prive', 'Privé') + '</div></div>' });
    return scherm(ctx, { titel: 'Adressen', inhoud: uitleg + toevoegen + groep('zakelijk', 'Zakelijk') + groep('prive', 'Privé') });
  };

  // Toestanden
  R.leeg = function (ctx) {
    var web = ctx.vorm === 'web';
    var instr = '<section class="instrument" aria-label="Nog geen ritten"><div class="inst-kop"><p class="inst-label">Ritten</p><p class="inst-sub">nog niets opgenomen</p></div>' +
      '<div class="teller teller-leeg" role="img" aria-label="Nog geen ritten">' + ('<span class="trommel"><span class="strook">' + STROOK + '</span></span>').repeat(3) + '<span class="teller-km">ritten</span></div>' +
      '<p class="inst-noot">' + ic('info') + '<span>Hier komen je ritten te staan, met de kilometers per maand.</span></p></section>';
    var actie = web ? handmatigKnop('knop--hoofd knop--breed') : startKnop('Start je eerste rit').replace('class="knop-start"', 'class="knop-start knop-start--lang"');
    var inhoud = instr + actie;
    if (ctx.breed) return scherm(ctx, { titel: 'Welkom, ' + esc(D.gebruiker.voornaam), sub: 'Nog geen ritten. Fijn dat je er bent.', inhoud: '<div class="kolommen"><div class="kolom">' + inhoud + '</div><div class="kolom"></div></div>' });
    return scherm(ctx, { merkbalk: true, titel: 'Welkom, ' + esc(D.gebruiker.voornaam), sub: 'Nog geen ritten. Fijn dat je er bent.', inhoud: inhoud });
  };
  R.offline = function (ctx) {
    var web = ctx.vorm === 'web';
    var instr = '<section class="instrument" aria-label="Geen internet"><div class="groot-lamp">' + lamp('amber', 'wifiUit', 'lamp--groot') + '<div><strong>Geen internet</strong><span class="inst-sub">Geen zorgen, er gaat niets verloren.</span></div></div>' +
      '<p class="wacht-teller"><span class="mono">1</span><span>rit wacht</span></p>' +
      '<p class="inst-noot">' + ic('telefoon') + '<span>Ritten worden op deze iPhone bewaard en vanzelf verstuurd zodra er weer internet is.</span></p></section>';
    var ritje = '<section class="plaat" aria-labelledby="k-wacht"><h2 class="gravure" id="k-wacht">Wacht op verzending</h2><ul class="ritlijst">' + ritRij(RK.ritById('r20')) + '</ul></section>';
    var inhoud = instr + (web ? '' : startKnop() + '<p class="hoofdactie-noot">Opnemen werkt ook zonder internet.</p>') + ritje;
    if (ctx.breed) return scherm(ctx, { titel: 'Even geen verbinding', inhoud: '<div class="kolommen"><div class="kolom">' + instr + '</div><div class="kolom">' + ritje + '</div></div>' });
    return scherm(ctx, { merkbalk: true, titel: 'Even geen verbinding', inhoud: inhoud });
  };
  R.laden = function (ctx) {
    var trommels = ''; for (var i = 0; i < 6; i++) trommels += '<span class="trommel"><span class="strook" style="transform:none"><span>&nbsp;</span></span></span>';
    var instr = '<section class="instrument laden-puls" aria-busy="true" aria-label="Gegevens worden opgehaald"><div class="inst-kop"><p class="inst-label">Kilometerteller</p><p class="inst-sub">ophalen…</p></div>' +
      '<div class="teller teller-leeg" aria-hidden="true">' + trommels + '<span class="teller-km">km</span></div>' +
      '<div class="laad-balk" aria-hidden="true"><span></span></div><p class="inst-noot" role="status">' + ic('klok') + '<span>Even geduld, je gegevens worden opgehaald.</span></p></section>';
    var skelet = '<div class="tegels" aria-hidden="true">' + '<div class="plaat" style="min-height:140px"><span class="skelet skelet--licht" style="width:52px;height:52px;border-radius:50%"></span><span class="skelet skelet--licht" style="height:22px;width:70%"></span></div>'.repeat(4) + '</div>';
    if (ctx.breed) return scherm(ctx, { titel: 'Even geduld', inhoud: '<div class="kolommen"><div class="kolom">' + instr + '</div><div class="kolom">' + skelet + '</div></div>' });
    return scherm(ctx, { merkbalk: true, titel: 'Even geduld', inhoud: instr + skelet });
  };
  R.fout = function (ctx) {
    var blok = '<section class="plaat" aria-labelledby="k-fout-wat"><div class="groot-lamp">' + lamp('rood', 'let', 'lamp--groot') + '<div><strong id="k-fout-wat">' + RK.DECL_STATUS.mislukt.label + '</strong><span class="klein">Declaratie november, ' + RK.declaratie('2026-11').nummer + '</span></div></div>' +
      '<p>De declaratie kon De Voetel niet bereiken. Er was op dat moment geen verbinding.</p>' +
      '<p class="banner banner--groen">' + lamp('groen', 'schild') + '<span><strong>Niets is dubbel verstuurd.</strong> Je declaratie staat nog klaar, precies zoals hij was.</span></p>' +
      '<div class="knoppen"><a class="knop knop--hoofd knop--breed" href="#declaratie-verzenden" data-ga="declaratie-verzenden">' + ic('opnieuw') + 'Opnieuw proberen</a><a class="knop knop--breed" href="#home" data-ga="home">Later proberen</a></div></section>';
    return scherm(ctx, { titel: 'Verzenden is niet gelukt', inhoud: ctx.breed ? '<div class="kolommen"><div class="kolom">' + blok + '</div><div class="kolom"></div></div>' : blok });
  };
  R.herstel = function (ctx) {
    var r = RK.zorgNieuweRit();
    var blok = '<section class="instrument" aria-label="Hersteld"><div class="groot-lamp">' + lamp('groen', 'check', 'lamp--groot') + '<div><strong>Je rit van vanochtend is hersteld</strong><span class="inst-sub">na het afsluiten van de app</span></div></div>' +
      '<p class="lamp-regel">' + lamp('groen', 'wolk') + '<span>Verbinding terug: 1 rit verstuurd</span></p></section>';
    var rit = '<section class="plaat" aria-labelledby="k-herst"><h2 class="gravure" id="k-herst">Herstelde rit</h2><ul class="ritlijst">' + ritRij(r) + '</ul></section>';
    var knop = '<a class="knop knop--hoofd knop--breed" href="#home" data-ga="home">' + ic('check') + 'Naar Start</a>';
    if (ctx.breed) return scherm(ctx, { titel: 'Alles is weer bij', inhoud: '<div class="kolommen"><div class="kolom">' + blok + knop + '</div><div class="kolom">' + rit + '</div></div>' });
    return scherm(ctx, { merkbalk: true, titel: 'Alles is weer bij', inhoud: blok + rit + knop });
  };

  /* ---------- Eigen acties ---------- */
  function logWijziging(id, wat, oud, nieuw, reden) {
    if (!D.geschiedenis[id]) D.geschiedenis[id] = [];
    D.geschiedenis[id].push({ wanneer: D.vandaag + ' ' + nuTijd(), wie: D.gebruiker.voornaam, wat: wat, oud: oud, nieuw: nieuw, reden: reden });
  }
  // Keuze privé/zakelijk. Voor de nieuwe rit werkt de status zelf bij (zoals de kern), maar zonder dat het scherm verspringt.
  RK.actie('kies-soort', function (el) {
    var soort = el.getAttribute('data-soort'), id = el.getAttribute('data-rit') || 'nieuw', ga = el.getAttribute('data-ga') || 'home-na';
    if (id === 'nieuw') {
      var r = RK.zorgNieuweRit();
      r.soort = soort;
      if (r.status === 'lokaal' || r.status === 'wacht') {
        if (soort === 'open') r.status = 'lokaal';
        else {
          r.status = 'wacht';
          if (!RK.offline) setTimeout(function () { if (r.status === 'wacht') { r.status = 'ontvangen'; hertekenFocus(); } }, RK.schoon ? 0 : 1400);
        }
      }
    } else {
      var rit = RK.ritById(id), oud = rit ? rit.soort : null;
      RK.kiesSoort(soort, id);
      if (rit && oud !== soort) logWijziging(id, 'Soort gewijzigd', RK.SOORT[oud].label, RK.SOORT[soort].label);
    }
    if (RK.huidig() === ga) hertekenFocus(el.id); else RK.ga(ga);
  });
  RK.actie('filter-soort', function (el) { RK.filter.soort = el.getAttribute('data-waarde'); hertekenFocus(el.id); });
  RK.actie('filter-controle', function (el) { S.controle = !S.controle; hertekenFocus(el.id); });
  RK.actie('toon-open', function () { RK.filter.soort = 'open'; S.controle = false; RK.ga('ritten'); });
  RK.actie('handmatig', function () { S.handmatig = true; RK.ga('rit-corrigeren'); });
  RK.actie('corrigeer', function () { S.handmatig = false; RK.ga('rit-corrigeren'); });
  RK.actie('wissel-berekend', function (el) { S.berekend = !S.berekend; hertekenFocus(el.id); });
  RK.actie('toon-wachtwoord', function (el) {
    var inp = document.getElementById('ww'), toon = inp.type === 'password';
    inp.type = toon ? 'text' : 'password';
    el.setAttribute('aria-pressed', String(toon));
    el.innerHTML = ic(toon ? 'oogDicht' : 'oog') + '<span>' + (toon ? 'Verbergen' : 'Tonen') + '</span>';
  });
  RK.actie('csv', function () {
    var tekst = RK.csv(rapportLijst(), { vergoeding: S.vergoeding });
    var naam = 'ritkompas-' + S.rapport.maand + '-voorbeeld.csv';
    var gelukt = RK.probeerDownload(naam, 'text/csv;charset=utf-8', tekst);
    S.csv = { gelukt: gelukt, tekst: tekst, naam: naam };
    hertekenFocus('csv-knop');
  });
  RK.actie('naar-pdf', function () { var p = document.getElementById('rap-pdf'); if (p) { p.scrollIntoView({ behavior: bewegingMag() ? 'smooth' : 'auto', block: 'start' }); p.setAttribute('tabindex', '-1'); p.focus({ preventScroll: true }); } });
  RK.actie('verschil', function (el) { S.verschil = el.getAttribute('data-waarde') || null; hertekenFocus(); var t = document.getElementById('toel'); if (t) t.focus(); });
  RK.actie('wissel-account', function (el) {
    var id = el.getAttribute('data-id'), acc = null;
    D.accounts.forEach(function (a) { a.actief = a.id === id; if (a.actief) acc = a; });
    if (!acc) return;
    D.gebruiker = { id: acc.id, naam: acc.naam, voornaam: acc.naam.split(' ')[0], email: acc.email };
    S.accountMelding = 'Gewisseld naar ' + acc.naam + ' (voorbeeld).';
    hertekenFocus();
  });
  RK.actie('adres-soort', function (el) {
    var a = null; D.adressen.forEach(function (x) { if (x.id === el.getAttribute('data-id')) a = x; });
    if (a) a.soort = el.getAttribute('data-soort');
    hertekenFocus(el.id);
  });
  RK.actie('adres-nieuw', function () { S.adresNieuw = true; S.adresBewerk = null; hertekenFocus('adr-naam'); });
  RK.actie('adres-bewerk', function (el) { S.adresBewerk = el.getAttribute('data-id'); S.adresNieuw = false; hertekenFocus('adr-naam'); });
  RK.actie('adres-annuleer', function () { S.adresBewerk = null; S.adresNieuw = false; hertekenFocus(); });

  /* ---------- Formulieren (vóór RK.start, zodat dit vóór de kern-navigatie gebeurt) ---------- */
  document.addEventListener('submit', function (e) {
    var f = e.target, soort = f.getAttribute('data-form');
    if (!soort) return;
    function v(n) { var el = f.elements[n]; return el ? String(el.value || '').trim() : ''; }
    function km(s) { var n = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return isNaN(n) ? null : Math.round(n * 10) / 10; }
    if (soort === 'corrigeren') {
      var r = RK.geselecteerd(), reden = v('reden'), n = 0;
      function wijzig(veld, wat, oud, nieuw) { if (nieuw !== oud) { logWijziging(r.id, wat, oud, nieuw, reden); r[veld] = nieuw; n++; } }
      if (v('soort') && v('soort') !== r.soort) { logWijziging(r.id, 'Soort gecorrigeerd', RK.SOORT[r.soort].label, RK.SOORT[v('soort')].label, reden); r.soort = v('soort'); n++; }
      wijzig('doel', 'Doel aangepast', r.doel || '', v('doel'));
      wijzig('van', 'Vertrekadres gecorrigeerd', r.van, v('van'));
      wijzig('naar', 'Aankomstadres gecorrigeerd', r.naar, v('naar'));
      if (v('start')) wijzig('start', 'Vertrektijd gecorrigeerd', r.start, v('start'));
      if (v('eind')) wijzig('eind', 'Aankomsttijd gecorrigeerd', r.eind, v('eind'));
      var k = km(v('km')), huidig = r.kmCorrectie != null ? r.kmCorrectie : r.km;
      if (k != null && Math.abs(k - huidig) >= 0.05) { logWijziging(r.id, 'Afstand gecorrigeerd', F.km(huidig) + (r.kmCorrectie != null ? '' : ' (GPS)'), F.km(k), reden); r.kmCorrectie = k; n++; }
      if (!n) logWijziging(r.id, 'Gecontroleerd, niets gewijzigd', null, '', reden);
      r.gecorrigeerd = true;
      S.melding = { route: 'rit', tekst: '<strong>Correctie opgeslagen.</strong> De oorspronkelijke gegevens blijven bewaard.' };
    } else if (soort === 'handmatig') {
      var id = 'h' + (++uid), kmw = km(v('km')) || 0;
      D.ritten.push({ id: id, datum: v('datum') || D.vandaag, van: v('van'), naar: v('naar'), start: v('start'), eind: v('eind'), km: kmw, soort: v('soort') || 'open', doel: v('doel'), status: 'ontvangen', gps: 'handmatig', handmatig: true, bestuurder: D.gebruiker.voornaam });
      D.geschiedenis[id] = [{ wanneer: D.vandaag + ' ' + nuTijd(), wie: D.gebruiker.voornaam, wat: 'Rit handmatig toegevoegd', oud: null, nieuw: F.km(kmw) + ', ' + v('start') + '–' + v('eind'), reden: v('reden') }];
      RK.selecteer(id);
      S.handmatig = false;
      S.melding = { route: 'rit', tekst: '<strong>Rit toegevoegd.</strong> Gemarkeerd als handmatig.' };
    } else if (soort === 'tellerstand') {
      var st = parseInt(v('stand').replace(/\D/g, ''), 10);
      if (!isNaN(st)) {
        S.nieuweStand = { id: 'nieuw', datum: v('datum') || D.vandaag, stand: st, bron: 'Handmatig ingevoerd', door: D.gebruiker.voornaam };
        S.gerold.jeep = false;
        S.melding = { route: 'jeep', tekst: '<strong>Tellerstand ' + F.teller(st) + ' opgeslagen.</strong> In dit prototype alleen tijdelijk.' };
      }
    } else if (soort === 'toelichting') {
      S.toelichting = (document.getElementById('toel') || {}).value || '';
      S.verschil = 'toelichting';
      hertekenFocus();
    } else if (soort === 'adres') {
      var aid = f.getAttribute('data-id');
      if (aid) { D.adressen.forEach(function (a) { if (a.id === aid) { a.naam = v('naam'); a.adres = v('adres'); a.soort = v('soort') || a.soort; } }); }
      else D.adressen.push({ id: 'a' + (100 + (++uid)), naam: v('naam'), adres: v('adres'), soort: v('soort') || 'prive' });
      S.adresNieuw = false; S.adresBewerk = null;
      hertekenFocus('adres-nieuw');
    }
  });

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.matches('[data-filter="maand"]')) { RK.filter.maand = t.value; hertekenFocus(t.id); }
    else if (t.matches('[data-wissel="vergoeding"]')) { S.vergoeding = t.checked; S.csv = null; hertekenFocus(t.id); }
    else if (t.matches('[data-rapport]')) { S.rapport[t.getAttribute('data-rapport')] = t.type === 'checkbox' ? t.checked : t.value; S.csv = null; hertekenFocus(t.id); }
    else if (t.matches('[data-doel]')) { RK.zorgNieuweRit().doel = t.value; var an = document.getElementById('doel-anders'); if (an) an.value = ''; }
    else if (t.matches('[data-stand]')) { var s = document.getElementById(t.getAttribute('data-stand')); if (s) s.textContent = t.checked ? 'Aan' : 'Uit'; }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'doel-anders') {
      RK.zorgNieuweRit().doel = t.value;
      document.querySelectorAll('[data-doel]').forEach(function (x) { x.checked = false; });
    }
    if (t.id === 'stand') {
      var uit = document.getElementById('stand-check'), n = parseInt(t.value.replace(/\D/g, ''), 10), vo = laatsteStand();
      var k = 'uit', i = 'info', tekst = 'Vul de stand in zoals hij op de teller staat.';
      t.setCustomValidity('');
      if (!isNaN(n)) {
        if (n < vo.stand) { k = 'rood'; i = 'let'; tekst = 'Lager dan de vorige stand (' + F.teller(vo.stand) + '). Kijk nog eens op de teller.'; t.setCustomValidity('De stand is lager dan de vorige stand van ' + F.teller(vo.stand) + '.'); }
        else if (n === vo.stand) { k = 'amber'; i = 'vraag'; tekst = 'Gelijk aan de vorige stand. Klopt dat?'; }
        else if (n - vo.stand > 3000) { k = 'amber'; i = 'let'; tekst = F.getal(n - vo.stand) + ' km meer dan op ' + F.datumKort(vo.datum) + '. Dat is veel. Klopt het?'; }
        else { k = 'groen'; i = 'check'; tekst = 'Hoger dan de vorige stand: klopt. +' + F.getal(n - vo.stand) + ' km sinds ' + F.datumKort(vo.datum) + '.'; }
      }
      if (uit) uit.innerHTML = lamp(k, i) + '<span>' + tekst + '</span>';
    }
  });

  /* ---------- Na elke weergave ---------- */
  function rolTellers(id) {
    var tellers = document.querySelectorAll('.teller[data-rol="1"]');
    if (!tellers.length || S.gerold[id]) return;
    S.gerold[id] = true;
    if (!bewegingMag()) return;
    var trommels = [];
    tellers.forEach(function (t) { t.querySelectorAll('.trommel').forEach(function (tr) { trommels.push(tr); tr.style.setProperty('--pos', tr.getAttribute('data-van')); }); });
    void document.body.offsetWidth;
    requestAnimationFrame(function () {
      trommels.forEach(function (tr) { tr.classList.add('rolt'); tr.style.setProperty('--pos', tr.getAttribute('data-tot')); });
    });
  }
  function naRender(id) {
    if (id !== 'rit-corrigeren') S.handmatig = false;
    if (S.melding && S.melding.route !== id) S.melding = null;
    if (id !== 'instellingen') S.accountMelding = null;
    if (id !== 'adressen') { S.adresNieuw = false; S.adresBewerk = null; }
    if (id !== 'rapporten') S.csv = null;
    rolTellers(id);
  }

  RK.start({ renderers: R, standaard: 'aanmelden', naam: 'Instrument', naRender: naRender });
})();
