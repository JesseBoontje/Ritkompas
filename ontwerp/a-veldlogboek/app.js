/*
 * RitKompas — ontwerprichting A "Veldlogboek".
 * Klikbaar prototype. Alle gegevens zijn voorbeeld (RK_DATA uit ../gedeeld).
 * Niets werkt echt: geen GPS, inlog, opslag of verzending.
 */
(function () {
  'use strict';
  var RK = window.RK, D = RK.data, F = RK.fmt;

  /* ---------- Toestand van dit prototype (alleen in het geheugen) ---------- */
  var staat = {
    toonBerekend: false,
    vergoeding: !!D.vergoeding.aan,
    blijven: true,
    toevoegen: false,
    melding: null,
    gestempeld: 0,
    controleFilter: false,
    accountsOpen: false,
    verschil: null,
    toelichting: '',
    adresBewerk: null,
    doel: '',
    csvGelukt: null,
    rapport: { maand: '2026-11', zakelijk: true, prive: true, open: true, teller: true }
  };

  /* ---------- Hulpjes ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hoofd(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function aantal(n, enk, mv) { return n + ' ' + (n === 1 ? enk : mv); }
  function tijden(r) { return r.start + '–' + r.eind; }
  function adresTekst(naam) { var a = RK.adres(naam); return a ? a.adres : ''; }
  function pad(n) { return String(n).padStart(2, '0'); }
  function nuTijd() { if (RK.schoon) return '09:12'; var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function wanneer(s) { return s ? F.datumKort(s.slice(0, 10)) + ' ' + s.slice(11) : ''; }
  function maandNaam(m) { return hoofd(F.maand(m + '-01')); }
  function route(r, kop) {
    return esc(r.van) + ' <span class="pijl' + (kop ? ' pijl-kop' : '') + '" aria-hidden="true">→</span><span class="vh"> naar </span> ' + esc(r.naar);
  }
  function parseKm(s) { if (!s) return null; var n = parseFloat(String(s).replace(/\./g, '').replace(',', '.')); return isFinite(n) && n > 0 ? Math.round(n * 10) / 10 : null; }
  var VORIG = { '2026-12': '2026-11' }, VOLG = { '2026-11': '2026-12' };

  /* ---------- Iconen (eigen tekeningen, 24×24) ---------- */
  function tandwiel() {
    var p = [], n = 8, ri = 7.2, ro = 9.8;
    for (var i = 0; i < n; i++) {
      var a = i * 2 * Math.PI / n - Math.PI / 2;
      [[-0.25, ri], [-0.14, ro], [0.14, ro], [0.25, ri]].forEach(function (q) {
        var b = a + q[0];
        p.push((12 + q[1] * Math.cos(b)).toFixed(2) + ' ' + (12 + q[1] * Math.sin(b)).toFixed(2));
      });
    }
    return '<path d="M' + p.join(' L') + ' Z"/><circle cx="12" cy="12" r="3.2"/>';
  }
  var IC = {
    kompas: '<circle cx="12" cy="12" r="9"/><path d="M12 5.8l2.3 6.2H9.7z" fill="currentColor"/><path d="M12 18.2l2.3-6.2H9.7z"/>',
    boek: '<path d="M6 3.5h12.5v17H6.5A2.5 2.5 0 0 1 4 18V6a2.5 2.5 0 0 1 2-2.5z"/><path d="M4 18a2.5 2.5 0 0 1 2.5-2.5h12"/><path d="M8.5 7.5h6.5M8.5 11h6.5"/>',
    document: '<path d="M6.5 3h8l4 4v14h-12z"/><path d="M14.5 3v4h4"/><path d="M9.5 11.5h6M9.5 14.5h6M9.5 17.5h3.5"/>',
    stuur: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.4"/><path d="M3.2 12h6.4M14.4 12h6.4M12 14.4V21"/>',
    tandwiel: tandwiel(),
    play: '<path d="M8 5.2v13.6L18.8 12z" fill="currentColor"/>',
    stop: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5" fill="currentColor"/>',
    terug: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
    verder: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
    vink: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    vinkrond: '<circle cx="12" cy="12" r="9"/><path d="M7.8 12.4l3 3 5.4-5.8"/>',
    kruis: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    let: '<path d="M12 3.8l9.2 16H2.8z"/><path d="M12 10v4.6"/><circle cx="12" cy="17.4" r=".7" fill="currentColor"/>',
    klok: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
    telefoon: '<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.3h3"/>',
    wifiuit: '<path d="M3.5 9a12.5 12.5 0 0 1 17 0M6.8 12.6a7.6 7.6 0 0 1 10.4 0M9.9 16a3 3 0 0 1 4.2 0"/><circle cx="12" cy="19.2" r=".9" fill="currentColor"/><path d="M4 3.5l16 17"/>',
    potlood: '<path d="M4 20l1.1-4.6L15.4 5.1a2 2 0 0 1 2.9 0l.6.6a2 2 0 0 1 0 2.9L8.6 18.9z"/><path d="M13.4 7.1l3.5 3.5"/>',
    kaart: '<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19.5h14"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3.6 6.6l8.4 6.4 8.4-6.4"/>',
    oog: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    oogdicht: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pin: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".7" fill="currentColor"/>',
    slot: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
    pijl: '<path d="M4 12h15M14 7l5 5-5 5"/>',
    rechtdoor: '<path d="M12 20V5M7 10l5-5 5 5"/>',
    rechts: '<path d="M7 20v-7a3 3 0 0 1 3-3h9M15 6l4 4-4 4"/>',
    links: '<path d="M17 20v-7a3 3 0 0 0-3-3H5M9 6l-4 4 4 4"/>',
    aankomst: '<path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4" fill="currentColor"/>',
    foto: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    teller: '<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><path d="M4 19.5h16"/>',
    uitlog: '<path d="M14 4h5v16h-5"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
    wissel: '<path d="M5 9h13l-3.5-3.5M19 15H6l3.5 3.5"/>',
    herstel: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    verzend: '<path d="M3.5 11.5L20.5 4l-6 16.5-3-6.5z"/><path d="M11.5 14l9-10"/>',
    kalender: '<rect x="4" y="5.5" width="16" height="15" rx="1.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    tabel: '<rect x="3.5" y="4.5" width="17" height="15" rx="1"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>',
    huis: '<path d="M4 11l8-6.5 8 6.5V20H4z"/><path d="M10 20v-5h4v5"/>',
    werk: '<rect x="3.5" y="7.5" width="17" height="12" rx="1.5"/><path d="M9 7.5V5.5h6v2M3.5 12.5h17"/>'
  };
  function ic(naam, kl) {
    return '<svg class="ic' + (kl ? ' ' + kl : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (IC[naam] || '') + '</svg>';
  }

  /* Eigen RitKompas-merk: logboek met ringen + kompas. Geen voertuigmerk. */
  function logoMerk(kl) {
    return '<svg class="logo-merk' + (kl ? ' ' + kl : '') + '" viewBox="0 0 40 40" aria-hidden="true" focusable="false">' +
      '<rect x="8" y="4" width="27" height="32" rx="3" fill="var(--logo-vlak, #F7F2E4)" stroke="currentColor" stroke-width="2.6"/>' +
      '<path d="M14 4v32" stroke="currentColor" stroke-width="2.2"/>' +
      '<path d="M4.5 11h7M4.5 20h7M4.5 29h7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>' +
      '<circle cx="24.5" cy="20" r="7.6" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M24.5 11.6l2.7 8.4h-5.4z" fill="var(--logo-naald, #9E2B1F)"/>' +
      '<path d="M24.5 28.4l2.7-8.4h-5.4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>' +
      '</svg>';
  }
  function woordmerk() { return '<span class="woordmerk">Rit<span>Kompas</span></span>'; }

  /* ---------- Bouwstenen ---------- */
  var STEMPELS = {
    zakelijk: ['Zakelijk', 'st-zak'], prive: ['Privé', 'st-prive'], open: ['Nog kiezen', 'st-open'],
    controle: ['Controle', 'st-controle'], verzonden: ['Verzonden', 'st-prive'], bevestigd: ['Ontvangst bevestigd', 'st-zak'],
    concept: ['Voorbereid', 'st-open'], mislukt: ['Niet verzonden', 'st-controle'], uit: ['Nog niet actief', 'st-open'],
    voorbeeld: ['Voorbeeld', 'st-open'], actief: ['Actief', 'st-zak'], gecorrigeerd: ['Gecorrigeerd', 'st-prive']
  };
  function stempel(sleutel, kl) {
    var s = STEMPELS[sleutel];
    var uitroep = sleutel === 'controle' || sleutel === 'mislukt' ? '<span aria-hidden="true">! </span>' : '';
    return '<span class="stempel ' + s[1] + (kl ? ' ' + kl : '') + '">' + uitroep + s[0] + '</span>';
  }
  var ST_IC = { opname: 'stop', lokaal: 'telefoon', wacht: 'klok', ontvangen: 'vinkrond', controle: 'let' };
  function status(st, lang) {
    var label = lang ? RK.STATUS[st].label : (st === 'controle' ? 'Controle nodig' : RK.STATUS[st].kort);
    return '<span class="status st-' + st + '">' + ic(ST_IC[st]) + '<span>' + label + '</span></span>';
  }
  function plaat(o) {
    return '<div class="plaat ' + (o.licht ? 'plaat-licht' : 'plaat-donker') + (o.kl ? ' ' + o.kl : '') + '">' +
      (o.label ? '<p class="plaat-label">' + o.label + '</p>' : '') +
      (o.waarde != null ? '<p class="plaat-waarde">' + o.waarde + (o.eenheid ? '<span class="plaat-eenheid"> ' + o.eenheid + '</span>' : '') + '</p>' : '') +
      (o.inhoud || '') +
      (o.onder ? '<p class="plaat-onder">' + o.onder + '</p>' : '') + '</div>';
  }
  function odometer(stand) {
    return '<span class="odo" role="img" aria-label="' + F.teller(stand) + ' kilometer">' +
      String(stand).split('').map(function (c) { return '<span class="odo-cijfer" aria-hidden="true">' + c + '</span>'; }).join('') +
      '<span class="odo-km" aria-hidden="true">km</span></span>';
  }
  function vinkje(id, label, aan, uitleg, extra) {
    return '<div class="vinkje"><input type="checkbox" id="' + id + '"' + (aan ? ' checked' : '') + (extra ? ' ' + extra : '') + '>' +
      '<label for="' + id + '"><span class="vinkje-label">' + label + '</span>' + (uitleg ? '<span class="vinkje-uitleg">' + uitleg + '</span>' : '') + '</label></div>';
  }
  function ladder(stappen, huidig, labels, extra) {
    var idx = stappen.indexOf(huidig);
    return '<ol class="ladder">' + stappen.map(function (s, i) {
      var nu = i === idx, klaar = i < idx || (nu && i === stappen.length - 1);
      return '<li class="' + (klaar ? 'is-klaar ' : '') + (nu ? 'is-nu' : '') + '"' + (nu ? ' aria-current="step"' : '') + '>' +
        '<span class="ladder-punt" aria-hidden="true">' + (klaar ? ic('vink') : (i + 1)) + '</span>' +
        '<span class="ladder-tekst">' + labels[s].label + (nu ? ' <span class="ladder-nu">nu</span>' : '') + (klaar && !nu ? '<span class="vh"> (gedaan)</span>' : '') +
        (extra && extra[s] ? '<span class="ladder-sub">' + extra[s] + '</span>' : '') + '</span></li>';
    }).join('') + '</ol>';
  }
  function kopBlok(boven, titel, na, kl) {
    return '<div class="kop-blok' + (kl ? ' ' + kl : '') + '">' + (boven ? '<p class="rubriek-boven">' + boven + '</p>' : '') + '<h1>' + titel + '</h1>' + (na || '') + '</div>';
  }
  function rubriek(tekst, niveau, id) {
    niveau = niveau || 2;
    return '<h' + niveau + ' class="rubriek"' + (id ? ' id="' + id + '"' : '') + '>' + tekst + '</h' + niveau + '>';
  }
  function proto() { return '<p class="proto">' + ic('info') + '<span>' + RK.PROTOTYPE_TEKST + '</span></p>'; }

  /* Willys MB als technische tekening, met correcte hoofdmaten. */
  function tekening(o) {
    o = o || {};
    var w = RK.willys({ stijl: 'lijn', klasse: 'willys' })
      .replace('<svg', '<svg x="-8" y="0" width="556" height="300"')
      .replace('role="img"', 'aria-hidden="true"')
      .replace(/<title>[^<]*<\/title>/, '');
    var arc = '';
    for (var x = -12; x < 540; x += 14) arc += 'M' + x + ' 296 l-9 11 ';
    function pijl(px, py, links) { return links ? 'M' + px + ' ' + py + ' l12 -5 v10 z ' : 'M' + px + ' ' + py + ' l-12 -5 v10 z '; }
    var maten = '<g class="maat">' +
      '<path class="maat-as" d="M84 150 V346 M404 150 V346"/>' +
      '<path class="maat-hulp" d="M0 240 V392 M522.4 212 V392"/>' +
      '<path class="maat-lijn" d="M84 336 H404 M0 382 H522.4"/>' +
      '<path class="maat-pijl" d="' + pijl(84, 336, true) + pijl(404, 336) + pijl(0, 382, true) + pijl(522.4, 382) + '"/>' +
      '<text x="244" y="327">wielbasis 2,03 m</text>' +
      '<text x="261" y="373">lengte ca. 3,36 m</text></g>';
    return '<figure class="tekening' + (o.kl ? ' ' + o.kl : '') + '">' +
      '<div class="tekening-vel">' +
      '<svg class="tekening-svg" viewBox="-24 4 580 396" role="img" aria-label="Lijntekening van een Willys MB uit 1941–1945, zijaanzicht. Wielbasis 2,03 meter, lengte ongeveer 3,36 meter.">' +
      '<path class="grond-arcering" d="' + arc + '"/><path class="grond" d="M-20 296 H544"/>' + w + maten + '</svg></div>' +
      '<figcaption class="titelblok">' +
      '<span><small>Tekening</small>Willys MB, 1941–1945</span>' +
      '<span><small>Aanzicht</small>Zijkant links</span>' +
      '<span><small>Bron</small>Eigen lijntekening</span>' +
      '</figcaption></figure>';
  }

  /* Kaartvoorbeeld via de kern, als oude stafkaart. Groter label voor het GPS-gat. */
  function groterGatLabel(svg) {
    return svg.replace(/<g class="rk-route-gat-label"><rect x="([\d.-]+)" y="([\d.-]+)"[^>]*fill="([^"]+)"\/><text x="([\d.-]+)"[^>]*>([^<]*)<\/text><\/g>/,
      function (m, x, y, fill, tx, tekst) {
        var w = 136, h = 28, rx = Math.max(4, Math.min(396 - w, +tx - w / 2)), ry = Math.max(4, +y - 6);
        return '<g class="rk-route-gat-label"><rect x="' + rx + '" y="' + ry + '" width="' + w + '" height="' + h + '" rx="3" fill="' + fill + '" stroke="#F7F2E4" stroke-width="2"/>' +
          '<text x="' + (rx + w / 2) + '" y="' + (ry + 19.5) + '" text-anchor="middle" font-size="16" font-weight="700" fill="#FFFFFF">' + tekst + '</text></g>';
      });
  }
  function kaartFiguur(rit, o) {
    o = o || {};
    var svg = RK.kaart(rit, { berekend: o.berekend, alleenBerekend: o.alleenBerekend, van: o.van, naar: o.naar, topo: true, labels: true, klasse: 'kaart-svg' });
    svg = groterGatLabel(svg);
    var lg = '<ul class="legenda">';
    if (!o.alleenBerekend) lg += '<li><svg viewBox="0 0 44 12" aria-hidden="true"><path class="lg-gps" d="M3 6h38"/></svg><span>Opgenomen GPS-route</span></li>';
    lg += '<li><svg viewBox="0 0 44 12" aria-hidden="true"><path class="lg-berekend" d="M3 6h38"/></svg><span>Berekende route' + (o.alleenBerekend ? ' (voorbeeld)' : ', ter vergelijking') +
      (!o.alleenBerekend && !o.berekend ? ' <em>(nu verborgen)</em>' : '') + '</span></li>';
    if (!o.alleenBerekend) lg += '<li><svg viewBox="0 0 44 12" aria-hidden="true"><path class="lg-gps" d="M3 6h9M32 6h9"/><circle class="lg-gat" cx="15" cy="6" r="3.4"/><circle class="lg-gat" cx="29" cy="6" r="3.4"/></svg><span>GPS-gat: open gelaten, niet ingevuld</span></li>';
    lg += '<li><svg viewBox="0 0 44 12" aria-hidden="true"><circle class="lg-punt" cx="10" cy="6" r="4.5"/><rect class="lg-punt" x="27" y="1.5" width="9" height="9" rx="1.5"/></svg><span>Vertrek en aankomst</span></li></ul>';
    return '<figure class="kaartvak' + (o.kl ? ' ' + o.kl : '') + '">' +
      '<div class="kaart-doek">' + svg +
      '<span class="kaart-tag">' + RK.KAART_TEKST + '</span>' +
      '<svg class="kaart-noord" viewBox="0 0 24 34" aria-hidden="true"><path d="M12 2l6 18-6-4-6 4z"/><text x="12" y="32" text-anchor="middle">N</text></svg>' +
      '</div><figcaption>' + lg + '</figcaption></figure>';
  }

  /* ---------- Grootboek (rittenlijst) ---------- */
  function datumCel(r, zelfde) {
    var d = new Date(r.datum + 'T12:00:00');
    if (zelfde) return '<span class="gb-ditto" aria-hidden="true">〃</span><span class="vh">' + F.datum(r.datum) + '</span>';
    return '<span class="gb-wd">' + F.datum(r.datum).split(' ')[0] + '</span><span class="gb-dag">' + d.getDate() + '</span><span class="gb-mnd">' + F.datumKort(r.datum).split(' ')[1] + '</span>';
  }
  function grootboekRijen(lijst, gekozenId) {
    var vorige = null;
    return lijst.map(function (r) {
      var zelfde = vorige === r.datum; vorige = r.datum;
      var gek = gekozenId === r.id;
      return '<a class="gb-rij' + (gek ? ' is-gekozen' : '') + '" href="#rit" data-rit="' + r.id + '"' + (gek ? ' aria-current="true"' : '') + '>' +
        '<span class="gb-datum">' + datumCel(r, zelfde) + '</span>' +
        '<span class="gb-rit"><span class="gb-route">' + route(r) + '</span>' +
        '<span class="gb-tijd">' + tijden(r) + (r.doel ? ' · ' + esc(r.doel) : '') + '</span>' +
        '<span class="gb-labels">' + stempel(r.soort) + status(r.status) + (r.gps === 'gat' ? '<span class="gb-gat">GPS-gat</span>' : '') + '</span></span>' +
        '<span class="gb-km"><span class="gb-getal">' + F.getal1(r.kmCorrectie != null ? r.kmCorrectie : r.km) + '</span><span class="gb-eenheid">km</span></span></a>';
    }).join('');
  }
  function gbKop() {
    return '<div class="gb-kop" aria-hidden="true"><span>Datum</span><span>Rit</span><span>Km</span></div>';
  }
  function grootboekTabel(lijst, gekozenId) {
    var vorige = null, t = RK.totalen(lijst);
    var rijen = lijst.map(function (r) {
      var zelfde = vorige === r.datum; vorige = r.datum;
      var gek = r.id === gekozenId;
      return '<tr data-rit="' + r.id + '"' + (gek ? ' class="is-gekozen" aria-current="true"' : '') + '>' +
        '<td class="td-datum"><a href="#rit" data-rit="' + r.id + '">' + (zelfde ? '<span class="gb-ditto" aria-hidden="true">〃</span><span class="vh">' + F.datum(r.datum) + '</span>' : F.datum(r.datum)) + '</a></td>' +
        '<td class="td-tijd">' + tijden(r) + '</td>' +
        '<td>' + esc(r.van) + '</td><td>' + esc(r.naar) + '</td>' +
        '<td class="td-km">' + F.getal1(r.kmCorrectie != null ? r.kmCorrectie : r.km) + '</td>' +
        '<td class="td-soort">' + stempel(r.soort) + '</td>' +
        '<td class="td-doel">' + (r.doel ? esc(r.doel) : '<span class="leeg-streep">–</span>') + '</td>' +
        '<td class="td-status">' + status(r.status) + (r.gps === 'gat' ? '<span class="gb-gat">GPS-gat</span>' : '') + '</td></tr>';
    }).join('');
    return '<div class="gb-tabel-vak"><table class="gb-tabel"><caption class="vh">Ritten, nieuwste eerst. Kies een rit voor details.</caption>' +
      '<thead><tr><th scope="col">Datum</th><th scope="col">Tijd</th><th scope="col">Van</th><th scope="col">Naar</th><th scope="col" class="td-km">Km</th><th scope="col">Soort</th><th scope="col">Doel</th><th scope="col">Status</th></tr></thead>' +
      '<tbody>' + (rijen || '<tr><td colspan="8" class="gb-leeg">Geen ritten met dit filter.</td></tr>') + '</tbody>' +
      '<tfoot><tr><th scope="row" colspan="4">Totaal · ' + aantal(t.aantal, 'rit', 'ritten') + '</th><td class="td-km">' + F.getal1(t.km) + '</td>' +
      '<td colspan="3">Zakelijk ' + F.km(t.zakelijk) + ' · Privé ' + F.km(t.prive) + ' · Nog kiezen ' + F.km(t.open) + '</td></tr></tfoot></table></div>';
  }
  function totaalPlaten(t) {
    return '<div class="totalen">' +
      plaat({ licht: true, kl: 'tp-zak', label: 'Zakelijk', waarde: F.getal1(t.zakelijk), eenheid: 'km', onder: aantal(t.aantalZakelijk, 'rit', 'ritten') }) +
      plaat({ licht: true, kl: 'tp-prive', label: 'Privé', waarde: F.getal1(t.prive), eenheid: 'km', onder: aantal(t.aantalPrive, 'rit', 'ritten') }) +
      plaat({ licht: true, kl: 'tp-open', label: 'Nog kiezen', waarde: F.getal1(t.open), eenheid: 'km', onder: aantal(t.aantalOpen, 'rit', 'ritten') }) +
      plaat({ licht: true, kl: 'tp-totaal', label: 'Totaal', waarde: F.getal1(t.km), eenheid: 'km', onder: aantal(t.aantal, 'rit', 'ritten') }) + '</div>';
  }
  function gefilterd(maand) {
    var f = { maand: maand, soort: RK.filter.soort };
    if (staat.controleFilter) f.status = 'controle';
    return RK.ritten(f);
  }
  function periodeKiezer(maand) {
    var v = VORIG[maand], n = VOLG[maand];
    return '<div class="periode" role="group" aria-label="Periode">' +
      '<button type="button" class="periode-knop" data-actie="maand" data-maand="' + (v || '') + '"' + (v ? '' : ' disabled') + ' aria-label="' + (v ? 'Vorige maand, ' + F.maand(v + '-01') : 'Geen eerdere maand met ritdetails') + '">' + ic('terug') + '</button>' +
      '<p class="periode-naam"><span class="vh">Periode: </span>' + maandNaam(maand) + '</p>' +
      '<button type="button" class="periode-knop" data-actie="maand" data-maand="' + (n || '') + '"' + (n ? '' : ' disabled') + ' aria-label="' + (n ? 'Volgende maand, ' + F.maand(n + '-01') : 'Geen latere maand') + '">' + ic('verder') + '</button></div>';
  }
  function filterTabs(alle) {
    var t = RK.totalen(alle);
    var opties = [['alle', 'Alle', t.aantal], ['zakelijk', 'Zakelijk', t.aantalZakelijk], ['prive', 'Privé', t.aantalPrive], ['open', 'Nog kiezen', t.aantalOpen]];
    return '<div class="filters"><div class="indextabs" role="group" aria-label="Toon soort">' + opties.map(function (o) {
      var aan = RK.filter.soort === o[0];
      return '<button type="button" class="indextab' + (aan ? ' is-actief' : '') + '" aria-pressed="' + aan + '" data-actie="filter" data-soort="' + o[0] + '">' + o[1] + ' <span class="indextab-n">' + o[2] + '</span></button>';
    }).join('') + '</div>' +
      '<button type="button" class="filterknop' + (staat.controleFilter ? ' is-aan' : '') + '" aria-pressed="' + staat.controleFilter + '" data-actie="controle">' +
      ic(staat.controleFilter ? 'vink' : 'let') + '<span>Alleen ‘Controle nodig’ (' + t.controle + ')</span></button></div>';
  }

  /* ---------- Schil: iPhone/mobiel en desktop ---------- */
  var TABS = [
    { id: 'rit', ga: 'home', label: 'Rit', labelWeb: 'Overzicht', ic: 'kompas' },
    { id: 'ritten', ga: 'ritten', label: 'Ritten', ic: 'boek' },
    { id: 'declaratie', ga: 'declaratie', label: 'Declaratie', ic: 'document' },
    { id: 'jeep', ga: 'jeep', label: 'Mijn Jeep', ic: 'stuur' }
  ];
  var TAB_VAN = {
    home: 'rit', 'home-rit': 'rit', 'home-na': 'rit', soort: 'rit', offline: 'rit', fout: 'rit', herstel: 'rit',
    ritten: 'ritten', rit: 'ritten', 'rit-corrigeren': 'ritten', route: 'ritten', leeg: 'ritten', laden: 'ritten',
    declaratie: 'declaratie', 'declaratie-verzenden': 'declaratie', rapporten: 'declaratie', aanlevering: 'declaratie',
    jeep: 'jeep', tellerstand: 'jeep', instellingen: 'instellingen', adressen: 'instellingen'
  };
  var TERUG = {
    rit: ['ritten', 'Ritten'], 'rit-corrigeren': ['rit', 'Rit'], route: ['ritten', 'Ritten'],
    'declaratie-verzenden': ['declaratie', 'Declaratie'], rapporten: ['declaratie', 'Declaratie'], aanlevering: ['declaratie', 'Declaratie'],
    tellerstand: ['jeep', 'Mijn Jeep'], adressen: ['instellingen', 'Instellingen'], soort: ['home-na', 'Rit']
  };
  function melding() {
    if (!staat.melding) return '';
    var m = staat.melding; staat.melding = null;
    return '<div class="melding" role="status">' + ic('vinkrond') + '<p>' + m + '</p></div>';
  }
  function schil(ctx, inhoud, o) {
    o = o || {};
    if (ctx.breed) return bureau(ctx, inhoud, o);
    var id = ctx.route.id, tab = TAB_VAN[id], web = ctx.vorm === 'web';
    var terug = TERUG[id];
    if (id === 'rit-corrigeren' && staat.toevoegen) terug = ['ritten', 'Ritten'];
    var links = terug
      ? '<a class="kop-terug" href="#' + terug[0] + '" data-ga="' + terug[0] + '">' + ic('terug') + '<span>' + terug[1] + '</span></a>'
      : '<a class="kop-merk" href="#home" data-ga="home" aria-label="RitKompas, naar het begin">' + logoMerk() + woordmerk() + '</a>';
    var inst = '<a class="kop-inst" href="#instellingen" data-ga="instellingen"' + (tab === 'instellingen' ? ' aria-current="page"' : '') + '>' + ic('tandwiel') + '<span>Instellingen</span></a>';
    var tabs = '<nav class="tabbalk" aria-label="Hoofdmenu"><ul>' + TABS.map(function (t) {
      var aan = t.id === tab;
      return '<li><a href="#' + t.ga + '" data-ga="' + t.ga + '" class="tab' + (aan ? ' is-actief' : '') + '"' + (aan ? ' aria-current="page"' : '') + '>' + ic(t.ic) + '<span>' + (web && t.labelWeb ? t.labelWeb : t.label) + '</span></a></li>';
    }).join('') + '</ul><p class="tabbalk-proto">Prototype · voorbeeldgegevens</p></nav>';
    return '<div class="scherm ' + (web ? 'is-web' : 'is-app') + '">' +
      '<header class="kop">' + links + inst + '</header>' +
      '<main class="inhoud" id="inhoud">' + melding() + inhoud + proto() + '</main>' + tabs + '</div>';
  }
  function bureau(ctx, inhoud, o) {
    var id = ctx.route.id, tab = TAB_VAN[id], r = RK.route(id);
    var tabs = TABS.concat([{ id: 'instellingen', ga: 'instellingen', label: 'Instellingen', ic: 'tandwiel' }]);
    return '<div class="bureau">' +
      '<nav class="archief" aria-label="Hoofdmenu">' +
      '<a class="archief-merk" href="#home" data-ga="home" aria-label="RitKompas, naar het overzicht">' + logoMerk() + woordmerk() + '</a>' +
      '<ul class="archief-tabs">' + tabs.map(function (t) {
        var aan = t.id === tab;
        return '<li' + (t.id === 'instellingen' ? ' class="archief-los"' : '') + '><a href="#' + t.ga + '" data-ga="' + t.ga + '" class="archief-tab' + (aan ? ' is-actief' : '') + '"' + (aan ? ' aria-current="page"' : '') + '>' + ic(t.ic) + '<span>' + (t.labelWeb || t.label) + '</span></a></li>';
      }).join('') + '</ul>' +
      '<div class="archief-voet"><p>Ingelogd als<br><strong>' + esc(D.gebruiker.naam) + '</strong></p></div></nav>' +
      '<div class="blad"><header class="blad-kop"><p class="blad-pad"><span>' + esc(r ? r.groep : '') + '</span>' + ic('verder') + '<span>' + esc(r ? r.titel : id) + '</span></p>' +
      '<p class="blad-datum">' + hoofd(F.datumLang(D.vandaag)) + '</p>' +
      '<p class="blad-proto">' + ic('info') + '<span>' + RK.PROTOTYPE_TEKST + '</span></p></header>' +
      '<main class="blad-inhoud' + (o.kl ? ' ' + o.kl : '') + '" id="inhoud">' + melding() + inhoud + '</main></div></div>';
  }
  function aanmeldSchil(ctx, inhoud, metTekening) {
    var beeld = (ctx.breed || metTekening) ? tekening({ kl: 'tekening-aanmeld' }) : '';
    return '<div class="aanmeld' + (beeld ? '' : ' aanmeld-zonder') + '">' +
      '<div class="aanmeld-beeld"><p class="proto-tag">' + ic('info') + '<span>Prototype · voorbeeldgegevens</span></p>' +
      '<div class="merk-groot">' + logoMerk() + '<div><p class="merk-naam">' + woordmerk() + '</p><p class="merk-onder">Het logboek voor je ritten</p></div></div>' + beeld + '</div>' +
      '<main class="aanmeld-paneel" id="inhoud">' + inhoud +
      '<p class="disclaimer">RitKompas is een eigen app en niet verbonden aan Jeep of Stellantis.</p>' + proto() + '</main></div>';
  }

  /* ---------- Aandachtspunten ---------- */
  function aandachtPunten() {
    var p = [];
    var open = RK.ritten({ soort: 'open' });
    if (open.length) p.push({ ic: 'let', tekst: aantal(open.length, 'rit', 'ritten') + ' nog kiezen', sub: 'Privé of zakelijk', attr: 'href="#ritten" data-actie="filter" data-soort="open"', kl: 'is-open' });
    RK.ritten().filter(function (r) { return r.gps === 'gat'; }).forEach(function (r) {
      p.push({ ic: 'let', tekst: 'GPS-gat in rit van ' + F.datumKort(r.datum), sub: 'Controle nodig · ' + esc(r.van) + ' → ' + esc(r.naar), attr: 'href="#rit" data-rit="' + r.id + '"', kl: 'is-rood' });
    });
    var a = RK.aansluiting();
    if (Math.abs(a.verschil) >= 1) p.push({ ic: 'teller', tekst: F.km(Math.abs(a.verschil)) + ' verschil met teller', sub: 'Teller is leidend · bekijk bij Mijn Jeep', attr: 'href="#jeep" data-ga="jeep"', kl: 'is-open' });
    return p;
  }
  function aandacht(niveau) {
    var p = aandachtPunten();
    if (!p.length) return '<p class="goed-blok">' + ic('vinkrond') + '<span>Alles nagekeken. Geen open punten.</span></p>';
    return '<section class="sectie aantekening" aria-labelledby="h-aandacht">' + rubriek('Aandacht (' + p.length + ')', niveau, 'h-aandacht') +
      '<ul class="regels">' + p.map(function (x) {
        return '<li><a class="regel ' + x.kl + '" ' + x.attr + '><span class="regel-ic">' + ic(x.ic) + '</span><span class="regel-tekst"><strong>' + x.tekst + '</strong><span class="regel-sub">' + x.sub + '</span></span>' + ic('verder', 'regel-pijl') + '</a></li>';
      }).join('') + '</ul></section>';
  }
  function regelLink(o) {
    return '<a class="regel regel-los" href="#' + o.ga + '" ' + (o.attr || 'data-ga="' + o.ga + '"') + '><span class="regel-ic">' + ic(o.ic) + '</span><span class="regel-tekst"><strong>' + o.tekst + '</strong>' + (o.sub ? '<span class="regel-sub">' + o.sub + '</span>' : '') + '</span>' + ic('verder', 'regel-pijl') + '</a>';
  }

  var R = {};

  /* ---------- Aanmelden ---------- */
  R.aanmelden = function (ctx) {
    return aanmeldSchil(ctx,
      '<h1>Aanmelden</h1>' +
      '<form class="formulier" data-ga="home" novalidate>' +
      '<div class="veld"><label for="email">E-mailadres</label><input id="email" name="email" type="email" inputmode="email" autocomplete="username" value="' + esc(D.gebruiker.email) + '"></div>' +
      '<div class="veld"><label for="ww">Wachtwoord</label><div class="ww-rij"><input id="ww" name="ww" type="password" autocomplete="current-password" value="voorbeeld">' +
      '<button type="button" class="ww-knop" data-actie="toon-ww" aria-controls="ww" aria-pressed="false">' + ic('oog') + '<span>Tonen</span></button></div></div>' +
      vinkje('blijven', 'Ingelogd blijven', staat.blijven, null, 'data-wissel="blijven"') +
      '<button class="hoofdknop" type="submit">' + ic('slot') + '<span>Inloggen</span></button>' +
      '<a class="tekstknop" href="#wachtwoord" data-ga="wachtwoord">Wachtwoord vergeten?</a></form>', true);
  };
  R.wachtwoord = function (ctx) {
    return aanmeldSchil(ctx,
      '<a class="kop-terug" href="#aanmelden" data-ga="aanmelden">' + ic('terug') + '<span>Aanmelden</span></a>' +
      '<h1>Wachtwoord vergeten</h1><p>Vul je e-mailadres in. Je krijgt dan een mail om een nieuw wachtwoord te maken.</p>' +
      '<form class="formulier" data-ga="wachtwoord-verstuurd" novalidate>' +
      '<div class="veld"><label for="hemail">E-mailadres</label><input id="hemail" type="email" inputmode="email" autocomplete="username" value="' + esc(D.gebruiker.email) + '"></div>' +
      '<button class="hoofdknop" type="submit">' + ic('mail') + '<span>Stuur herstelmail</span></button>' +
      '<a class="tekstknop" href="#aanmelden" data-ga="aanmelden">Terug naar aanmelden</a></form>', false);
  };
  R['wachtwoord-verstuurd'] = function (ctx) {
    return aanmeldSchil(ctx,
      '<div class="brief" aria-hidden="true">' + ic('mail') + '</div>' +
      '<h1>Kijk in je mail</h1>' +
      '<p class="rustig">Als dit adres bij ons bekend is, krijg je binnen enkele minuten een mail.</p>' +
      '<p class="noot">Niets ontvangen? Kijk ook bij ongewenste mail. In dit prototype wordt geen mail verstuurd.</p>' +
      '<a class="hoofdknop" href="#aanmelden" data-ga="aanmelden">' + ic('terug') + '<span>Terug naar aanmelden</span></a>', false);
  };

  /* ---------- Home ---------- */
  R.home = function (ctx) {
    if (ctx.vorm === 'web') return schil(ctx, homeWeb(ctx));
    var laatste = RK.ritten()[0];
    var teller = D.tellerControles[0];
    var inhoud =
      '<div class="kop-blok"><p class="datumregel">' + hoofd(F.datumLang(D.vandaag)) + '</p><h1>Klaar voor de rit</h1></div>' +
      '<div class="plaat plaat-donker dashplaat">' +
      '<div class="dash-veld"><p class="plaat-label">Ritstatus</p><p class="dash-waarde"><span class="lamp lamp-groen" aria-hidden="true"></span>Klaar</p><p class="plaat-onder">Geen rit bezig</p></div>' +
      '<div class="dash-veld"><p class="plaat-label">Tellerstand</p><p class="dash-waarde mono">' + F.teller(teller.stand) + '<span class="plaat-eenheid"> km</span></p><p class="plaat-onder">Afgelezen ' + F.datumKort(teller.datum) + '</p></div></div>' +
      '<button type="button" class="hoofdknop hoofdknop-start" data-actie="start-rit">' + ic('play') + '<span>Start rit</span></button>' +
      regelLink({ ga: 'instellingen', ic: 'klok', tekst: 'Automatisch starten', sub: 'Via Apple Opdrachten · nog niet ingesteld' }) +
      aandacht() +
      '<section class="sectie">' + rubriek('Laatste rit') + '<div class="grootboek grootboek-los">' + grootboekRijen([laatste]) + '</div></section>';
    return schil(ctx, inhoud);
  };
  function homeWeb(ctx) {
    var nov = RK.totalen(RK.ritten({ maand: '2026-11' }));
    var recent = RK.ritten().slice(0, ctx.breed ? 6 : 3);
    var teller = D.tellerControles[0];
    return '<div class="kop-blok"><p class="datumregel">' + hoofd(F.datumLang(D.vandaag)) + '</p><h1>Overzicht</h1></div>' +
      '<div class="home-raster"><div class="home-zij">' +
      '<button type="button" class="hoofdknop" data-actie="toevoegen">' + ic('plus') + '<span>Rit handmatig toevoegen</span></button>' +
      '<div class="app-noot">' + ic('telefoon') + '<p><strong>Ritten opnemen doe je met de iPhone-app.</strong> Een website kan niet op de achtergrond je route bijhouden.</p></div>' +
      aandacht() +
      plaat({ kl: 'kmplaat', label: 'Kilometerstand Mijn Jeep', inhoud: odometer(teller.stand), onder: 'Afgelezen ' + F.datumKort(teller.datum) + ' · ' + teller.bron }) +
      '</div><div class="home-hoofd">' +
      '<section class="sectie">' + rubriek('November 2026') + totaalPlaten(nov) + '</section>' +
      '<section class="sectie">' + rubriek('Laatste ritten') + '<div class="grootboek">' + gbKop() + grootboekRijen(recent) + '</div>' +
      '<a class="knop" href="#ritten" data-ga="ritten">' + ic('boek') + '<span>Alle ritten</span></a></section></div></div>';
  }
  function alleenInApp(ctx) {
    return kopBlok('Rit opnemen', 'Opnemen gaat in de app') +
      '<p class="rustig">Een website kan niet op de achtergrond je route bijhouden. Daarom neem je ritten op met de iPhone-app. Daarna zie je ze hier terug.</p>' +
      '<div class="app-voorbeeld"><p class="voorbeeld-label">Zo ziet het eruit in de iPhone-app (voorbeeld)</p>' +
      plaat({ kl: 'opnameplaat', label: '<span class="lamp lamp-rood" aria-hidden="true"></span>Rit wordt opgenomen', inhoud: '<div class="opname-tellers"><div><span class="opname-getal">23:14</span><span class="opname-eenheid">Duur</span></div><div><span class="opname-getal">18,6</span><span class="opname-eenheid">km volgens GPS</span></div></div>' }) + '</div>' +
      '<div class="knoppen-stapel"><button type="button" class="hoofdknop" data-actie="toevoegen">' + ic('plus') + '<span>Rit handmatig toevoegen</span></button>' +
      '<a class="knop" href="#ritten" data-ga="ritten">' + ic('boek') + '<span>Naar je ritten</span></a></div>';
  }
  R['home-rit'] = function (ctx) {
    if (ctx.vorm === 'web') return schil(ctx, alleenInApp(ctx), { kl: 'blad-smal' });
    var l = RK.ritLive();
    var inhoud =
      '<div class="kop-blok"><p class="datumregel">Vandaag · ' + F.datumKort(D.vandaag) + '</p><h1>Rit loopt</h1></div>' +
      '<div class="plaat plaat-donker opnameplaat"><p class="plaat-label"><span class="lamp lamp-rood" aria-hidden="true"></span>Rit wordt opgenomen</p>' +
      '<div class="opname-tellers"><div><span class="opname-getal" data-live="duur">' + l.duur + '</span><span class="opname-eenheid">Duur (min:sec)</span></div>' +
      '<div><span class="opname-getal" data-live="km">' + l.kmTekst + '</span><span class="opname-eenheid">km volgens GPS</span></div></div>' +
      '<p class="plaat-onder">GPS-afstand is een benadering, geen tellerstand.</p></div>' +
      '<button type="button" class="hoofdknop hoofdknop-stop" data-actie="stop-rit">' + ic('stop') + '<span>Stop rit</span></button>' +
      '<ul class="feitjes">' +
      '<li>' + ic('slot') + '<span><strong>Gaat door met scherm op slot.</strong> Leg je iPhone gerust weg.</span></li>' +
      '<li>' + ic('klok') + '<span><strong>Stopt vanzelf na 5 min stilstand.</strong> Korte stops, zoals een stoplicht of tanken, tellen niet.</span></li></ul>' +
      '<figure class="liveact"><figcaption>Voorbeeld: zo kan het op je vergrendelscherm staan (later)</figcaption>' +
      '<div class="liveact-scherm" aria-hidden="true"><div class="liveact-klok">8:14</div><div class="liveact-kaart">' +
      '<div class="liveact-kop">' + logoMerk() + '<span>RitKompas</span><span class="liveact-rec">● Rit loopt</span></div>' +
      '<div class="liveact-cijfers"><span><b data-live="duur">' + l.duur + '</b> duur</span><span><b data-live="km">' + l.kmTekst + '</b> km</span></div></div></div></figure>';
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };
  function vers() { return Date.now() - staat.gestempeld < 700 ? ' is-vers' : ''; }
  function keuzeKnoppen(r, ga, groot) {
    var s = r.suggestie || {};
    return '<div class="stempelkeuze' + (groot ? ' stempelkeuze-groot' : '') + '">' + ['prive', 'zakelijk'].map(function (k) {
      var aan = r.soort === k;
      return '<button type="button" class="stempelknop sk-' + k + (s.soort === k ? ' is-voorstel' : '') + '" aria-pressed="' + aan + '" data-actie="kies-soort" data-soort="' + k + '" data-rit="' + r.id + '" data-ga="' + (typeof ga === 'function' ? ga(k) : ga) + '">' +
        (s.soort === k ? '<span class="sk-tag">Voorstel</span>' : '') +
        '<span class="sk-woord">' + RK.SOORT[k].label + '</span><span class="sk-uitleg">' + (k === 'prive' ? 'Telt niet mee voor de declaratie' : 'Telt mee voor de declaratie') + '</span></button>';
    }).join('') + '</div>';
  }
  function voorstel(r) {
    if (!r.suggestie) return '';
    return '<p class="voorstel">' + ic('info') + '<span><strong>Voorstel: ' + RK.SOORT[r.suggestie.soort].label.toLowerCase() + '.</strong> ' + esc(r.suggestie.reden) + '. Jij beslist.</span></p>';
  }
  R['home-na'] = function (ctx) {
    var r = RK.zorgNieuweRit();
    var gekozen = r.soort !== 'open';
    var inhoud =
      '<div class="kop-blok"><p class="datumregel">Vandaag · ' + tijden(r) + '</p><h1>Rit bewaard</h1></div>' +
      '<article class="ritkaart"><p class="ritkaart-route">' + route(r) + '</p>' +
      '<dl class="ritkaart-feiten"><div><dt>Tijd</dt><dd>' + tijden(r) + '</dd></div><div><dt>Duur</dt><dd>' + F.duur(F.minuten(r.start, r.eind)) + '</dd></div><div><dt>Afstand</dt><dd>' + F.km(r.km) + '<span class="dd-sub">GPS, benadering</span></dd></div></dl>' +
      '<div class="ritkaart-stempel">' + stempel(r.soort, 'stempel-groot' + vers()) + '</div></article>' +
      (gekozen
        ? '<section class="sectie">' + rubriek('Soort') + '<p>Je koos <strong>' + RK.SOORT[r.soort].label.toLowerCase() + '</strong>. ' + RK.SOORT[r.soort].uitleg + (r.doel ? ' Doel: ' + esc(r.doel) + '.' : '') + '</p>' +
          '<a class="knop knop-smal" href="#soort" data-ga="soort">' + ic('potlood') + '<span>Wijzigen of doel toevoegen</span></a></section>'
        : '<section class="sectie keuze">' + rubriek('Privé of zakelijk?') + voorstel(r) + keuzeKnoppen(r, 'home-na') +
          '<a class="tekstknop" href="#soort" data-ga="soort">Doel toevoegen of later kiezen</a></section>') +
      '<section class="sectie">' + rubriek('Status') + ladder(['lokaal', 'wacht', 'ontvangen'], r.status, RK.STATUS, { lokaal: 'Op deze iPhone', wacht: 'Gaat vanzelf, nooit dubbel', ontvangen: 'In je account' }) +
      '<p class="status-zin" role="status">Status: <strong>' + RK.STATUS[r.status].label + '</strong></p></section>' +
      (gekozen ? '<a class="hoofdknop" href="#home" data-ga="home">' + ic('vink') + '<span>Klaar</span></a>' : '');
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };
  function recenteDoelen() {
    var gezien = {}, uit = [];
    RK.ritten().forEach(function (r) {
      if (r.soort === 'zakelijk' && r.doel && !/^Terug/.test(r.doel) && !gezien[r.doel]) { gezien[r.doel] = 1; uit.push(r.doel); }
    });
    return uit.slice(0, 4);
  }
  R.soort = function (ctx) {
    var r = RK.zorgNieuweRit();
    var doel = staat.doel || r.doel || '';
    var inhoud =
      '<div class="kop-blok"><p class="datumregel">Vandaag · ' + tijden(r) + ' · ' + F.km(r.km) + '</p><h1>Privé of zakelijk?</h1></div>' +
      '<p class="ritregel">' + route(r) + '</p>' + voorstel(r) +
      keuzeKnoppen(r, function (k) { return k === 'zakelijk' ? 'soort' : 'home-na'; }, true) +
      (r.soort === 'zakelijk'
        ? '<section class="sectie doelvak"><div class="veld"><label for="doel">Doel van de rit <span class="label-sub">(mag leeg)</span></label>' +
          '<input id="doel" type="text" autocomplete="off" value="' + esc(doel) + '" placeholder="Bijvoorbeeld: overleg planning"></div>' +
          '<p class="chips-titel">Recent gebruikt</p><div class="chips">' + recenteDoelen().map(function (d) {
            return '<button type="button" class="chip" data-actie="doel" data-waarde="' + esc(d) + '" aria-pressed="' + (d === doel) + '">' + esc(d) + '</button>';
          }).join('') + '</div></section>' +
          '<button type="button" class="hoofdknop" data-actie="doel-klaar">' + ic('vink') + '<span>Opslaan en klaar</span></button>'
        : r.soort === 'open'
          ? '<button type="button" class="knop" data-actie="later">' + ic('klok') + '<span>Later kiezen</span></button><p class="noot">De rit blijft op ‘Nog kiezen’ en telt niet vanzelf als zakelijk.</p>'
          : '<a class="hoofdknop" href="#home-na" data-ga="home-na">' + ic('vink') + '<span>Klaar</span></a>') +
      '<p class="siri-tip">' + ic('mic') + '<span>Tip: zeg tegen Siri <strong>“Zakelijk in RitKompas”</strong>.</span></p>';
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };

  /* ---------- Ritten ---------- */
  R.ritten = function (ctx) {
    if (ctx.breed) return schil(ctx, grootboekBureau(ctx, null, false));
    var maand = RK.filter.maand, alle = RK.ritten({ maand: maand }), lijst = gefilterd(maand);
    var inhoud =
      '<div class="kop-blok kop-blok-rij"><div><p class="rubriek-boven">Logboek</p><h1>Ritten</h1></div>' +
      '<a class="knop knop-smal" href="#route" data-ga="route">' + ic('kaart') + '<span>Route plannen</span></a></div>' +
      periodeKiezer(maand) + totaalPlaten(RK.totalen(alle)) + filterTabs(alle) +
      '<div class="grootboek">' + gbKop() + (lijst.length ? grootboekRijen(lijst) : '<p class="gb-leeg">Geen ritten met dit filter.</p>') + '</div>' +
      '<button type="button" class="knop" data-actie="toevoegen">' + ic('plus') + '<span>Rit handmatig toevoegen</span></button>';
    return schil(ctx, inhoud);
  };
  function grootboekBureau(ctx, paneel, h1InPaneel) {
    var maand = RK.filter.maand, alle = RK.ritten({ maand: maand }), lijst = gefilterd(maand), gekozen = RK.geselecteerd();
    var H = h1InPaneel ? 'h2' : 'h1';
    return '<div class="gb-scherm"><section class="gb-midden" aria-labelledby="h-gb">' +
      '<div class="gb-midden-kop"><div><p class="rubriek-boven">Logboek</p><' + H + ' id="h-gb" class="h1-stijl">Ritten</' + H + '></div>' +
      periodeKiezer(maand) +
      '<div class="gb-acties"><a class="knop knop-smal" href="#route" data-ga="route">' + ic('kaart') + '<span>Route plannen</span></a>' +
      '<button type="button" class="knop knop-smal" data-actie="toevoegen">' + ic('plus') + '<span>Rit toevoegen</span></button></div></div>' +
      totaalPlaten(RK.totalen(alle)) + filterTabs(alle) + grootboekTabel(lijst, gekozen && gekozen.id) + '</section>' +
      '<aside class="gb-paneel" aria-label="Gekozen rit">' + (paneel || ritDetail(gekozen, false)) + '</aside></div>';
  }
  function basisGeschiedenis(r) {
    return [{ wanneer: r.datum + ' ' + r.eind, wie: 'RitKompas', wat: r.gps === 'handmatig' ? 'Rit handmatig toegevoegd' : 'Rit opgenomen met GPS', oud: null, nieuw: F.km(r.km) + ', ' + tijden(r) }];
  }
  function geschiedenis(r) {
    var g = D.geschiedenis[r.id] || basisGeschiedenis(r);
    return '<ol class="mutaties">' + g.map(function (m) {
      var wijz = m.oud == null
        ? '<p class="mutatie-wijz"><ins>' + esc(m.nieuw) + '</ins></p>'
        : '<p class="mutatie-wijz"><del><span class="vh">oud: </span>' + (m.oud === '' ? '(leeg)' : esc(m.oud)) + '</del>' + ic('pijl') + '<ins><span class="vh">nieuw: </span>' + esc(m.nieuw) + '</ins></p>';
      return '<li class="mutatie"><p class="mutatie-kop"><span>' + wanneer(m.wanneer) + '</span><span>' + esc(m.wie) + '</span></p>' +
        '<p class="mutatie-wat">' + esc(m.wat) + '</p>' + wijz + (m.reden ? '<p class="mutatie-reden">Reden: ' + esc(m.reden) + '</p>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function ritGegevens(r) {
    var rijen = [
      ['Datum', hoofd(F.datumLang(r.datum))],
      ['Tijd', tijden(r) + '<span class="dd-sub">' + F.duur(F.minuten(r.start, r.eind)) + '</span>'],
      ['Van', esc(r.van) + '<span class="dd-sub">' + esc(adresTekst(r.van)) + '</span>'],
      ['Naar', esc(r.naar) + '<span class="dd-sub">' + esc(adresTekst(r.naar)) + '</span>'],
      ['Afstand', F.km(r.km) + '<span class="dd-sub">' + (r.gps === 'handmatig' ? 'Handmatig ingevoerd' : 'Volgens GPS: benadering, geen tellerstand') + '</span>'],
      r.kmCorrectie != null ? ['Correctie', F.km(r.kmCorrectie) + '<span class="dd-sub">Door jou ingevuld. GPS-afstand blijft bewaard.</span>'] : null,
      ['Soort', RK.SOORT[r.soort].label],
      ['Doel', r.doel ? esc(r.doel) : '<span class="leeg-streep">–</span>'],
      ['Bestuurder', esc(r.bestuurder || '')],
      ['Kenteken', '<span class="mono">' + esc(D.voertuig.kenteken) + '</span>'],
      ['Status', status(r.status, true) + '<span class="dd-sub">' + RK.STATUS[r.status].uitleg + '</span>']
    ].filter(Boolean);
    return '<dl class="logvelden">' + rijen.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  function soortWissel(r) {
    return '<div class="segment" role="group" aria-label="Soort van deze rit">' + ['prive', 'zakelijk'].map(function (s) {
      var aan = r.soort === s;
      return '<button type="button" class="segment-knop' + (aan ? ' is-aan' : '') + '" aria-pressed="' + aan + '" data-actie="kies-soort" data-soort="' + s + '" data-rit="' + r.id + '" data-ga="rit">' + (aan ? ic('vink') : '') + '<span>' + RK.SOORT[s].label + '</span></button>';
    }).join('') + '</div>' + (r.soort === 'open' ? '<p class="noot">Nu: nog kiezen. Telt niet vanzelf als zakelijk.</p>' : '');
  }
  function ritDetail(r, metH1) {
    var H = metH1 ? 'h1' : 'h2', n = metH1 ? 2 : 3;
    return '<div class="kop-blok"><p class="datumregel">' + hoofd(F.datum(r.datum)) + ' ' + r.datum.slice(0, 4) + ' · ' + tijden(r) + '</p>' +
      '<' + H + ' class="h1-stijl rit-titel">' + route(r, true) + '</' + H + '>' +
      '<div class="stempelrij">' + stempel(r.soort, vers()) + (r.status === 'controle' ? stempel('controle') : '') + (r.gecorrigeerd ? stempel('gecorrigeerd') : '') + '</div></div>' +
      (r.gps === 'handmatig'
        ? '<p class="labelbalk">' + ic('info') + '<span>Geen GPS-route: deze rit is handmatig toegevoegd.</span></p>'
        : kaartFiguur(r, { berekend: staat.toonBerekend }) +
          '<button type="button" class="knop knop-breed" data-actie="berekend" aria-pressed="' + staat.toonBerekend + '">' + ic('kaart') +
          '<span>' + (staat.toonBerekend ? 'Berekende route verbergen' : 'Berekende route tonen ter vergelijking') + '<span class="knop-sub">TomTom, later · nu een voorbeeld</span></span></button>') +
      (r.gps === 'gat' ? '<div class="let-blok">' + ic('let') + '<div><p><strong>GPS-gat van ca. ' + F.km(r.gatKm) + '</strong> (' + r.gatMinuten + ' min).</p><p>' + esc(r.gatNoot) + '</p></div></div>' : '') +
      '<section class="sectie">' + rubriek('Gegevens', n) + ritGegevens(r) + '</section>' +
      '<section class="sectie">' + rubriek('Soort wijzigen', n) + soortWissel(r) + '</section>' +
      '<a class="hoofdknop hoofdknop-tweede" href="#rit-corrigeren" data-actie="corrigeren">' + ic('potlood') + '<span>Corrigeren</span></a>' +
      '<section class="sectie">' + rubriek('Wijzigingsgeschiedenis', n) + geschiedenis(r) +
      '<p class="noot noot-ic">' + ic('slot') + '<span>Oorspronkelijke gegevens blijven bewaard.</span></p></section>';
  }
  R.rit = function (ctx) {
    var r = RK.geselecteerd();
    if (ctx.breed) return schil(ctx, grootboekBureau(ctx, ritDetail(r, true), true));
    return schil(ctx, ritDetail(r, true));
  };
  function correctieFormulier(r) {
    var nieuw = !r;
    var namen = D.adressen.map(function (a) { return a.naam; });
    function keuze(id, label, waarde) {
      return '<div class="veld"><label for="' + id + '">' + label + '</label><select id="' + id + '" name="' + id + '">' +
        namen.map(function (n) { return '<option' + (n === waarde ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div>';
    }
    var soort = r ? r.soort : 'zakelijk';
    return '<div class="kop-blok"><p class="datumregel">' + (nieuw ? 'Nieuwe rit · zonder GPS' : hoofd(F.datum(r.datum)) + ' · ' + esc(r.van) + ' → ' + esc(r.naar)) + '</p>' +
      '<h1 class="h1-stijl">' + (nieuw ? 'Rit handmatig toevoegen' : 'Rit corrigeren') + '</h1></div>' +
      '<form id="ritformulier" class="formulier" data-ga="rit" novalidate>' +
      '<fieldset class="veld"><legend>Soort</legend><div class="segment">' + ['prive', 'zakelijk', 'open'].map(function (s) {
        return '<label class="segment-knop"><input class="vh" type="radio" name="soort" value="' + s + '"' + (soort === s ? ' checked' : '') + '><span>' + RK.SOORT[s].label + '</span></label>';
      }).join('') + '</div></fieldset>' +
      (nieuw ? '<div class="veld"><label for="datum">Datum</label><input id="datum" name="datum" type="date" value="' + D.vandaag + '" max="' + D.vandaag + '"></div>' : '') +
      '<div class="veld"><label for="cdoel">Doel <span class="label-sub">(bij zakelijk)</span></label><input id="cdoel" name="doel" type="text" value="' + esc(r ? r.doel || '' : '') + '"></div>' +
      '<div class="veld-rij">' + keuze('van', 'Van', r ? r.van : 'Thuis') + keuze('naar', 'Naar', r ? r.naar : 'Klant Noord') + '</div>' +
      '<div class="veld-rij"><div class="veld"><label for="start">Vertrek</label><input id="start" name="start" type="time" value="' + (r ? r.start : '08:00') + '"></div>' +
      '<div class="veld"><label for="eind">Aankomst</label><input id="eind" name="eind" type="time" value="' + (r ? r.eind : '08:30') + '"></div></div>' +
      '<div class="veld"><label for="afstand">' + (nieuw ? 'Afstand' : 'Gecorrigeerde afstand') + ' <span class="label-sub">in km' + (nieuw ? '' : ', mag leeg') + '</span></label>' +
      '<div class="invoer-eenheid"><input id="afstand" name="afstand" type="text" inputmode="decimal" autocomplete="off" value="' + (r && r.kmCorrectie != null ? F.getal1(r.kmCorrectie) : '') + '" placeholder="' + (r ? F.getal1(r.km) : 'bijv. 24,5') + '" aria-describedby="afstand-noot"><span>km</span></div>' +
      '<p class="noot" id="afstand-noot">' + (nieuw ? 'Bijvoorbeeld volgens de kilometerteller.' : 'GPS-afstand (' + F.km(r.km) + ') blijft bewaard; jouw correctie komt erbij.') + '</p></div>' +
      '<div class="veld"><label for="reden">' + (nieuw ? 'Toelichting <span class="label-sub">(mag leeg)</span>' : 'Reden van wijziging <span class="verplicht">verplicht</span>') + '</label>' +
      '<textarea id="reden" name="reden" rows="3"' + (nieuw ? '' : ' required aria-required="true"') + ' placeholder="' + (nieuw ? 'Bijvoorbeeld: telefoon lag thuis' : 'Bijvoorbeeld: omweg door wegwerkzaamheden') + '"></textarea></div>' +
      '<div class="knoppen-stapel"><button class="hoofdknop" type="submit">' + ic('vink') + '<span>Opslaan</span></button>' +
      '<a class="knop" href="#' + (nieuw ? 'ritten' : 'rit') + '" data-ga="' + (nieuw ? 'ritten' : 'rit') + '">Annuleren</a></div></form>';
  }
  R['rit-corrigeren'] = function (ctx) {
    var form = correctieFormulier(staat.toevoegen ? null : RK.geselecteerd());
    if (ctx.breed) return schil(ctx, grootboekBureau(ctx, form, true));
    return schil(ctx, form);
  };
  R.route = function (ctx) {
    var van = 'Thuis', naar = 'Klant Zuid';
    var totaal = RK.routeAanwijzingen.reduce(function (a, s) { return a + s.km; }, 0);
    var inhoud = kopBlok('Vooraf plannen', 'Route plannen') +
      '<p class="labelbalk">' + ic('info') + '<span><strong>Kaartvoorbeeld</strong> — TomTom-koppeling volgt later, nog niet actief.</span></p>' +
      '<div class="route-raster"><div class="route-kaart">' +
      '<div class="route-vannaar"><div>' + ic('huis') + '<p><span class="rv-label">Van</span><strong>' + van + '</strong><span class="dd-sub">' + adresTekst(van) + '</span></p></div>' +
      '<div>' + ic('aankomst') + '<p><span class="rv-label">Naar</span><strong>' + naar + '</strong><span class="dd-sub">' + adresTekst(naar) + '</span></p></div></div>' +
      kaartFiguur(null, { alleenBerekend: true, van: van, naar: naar, kl: 'kaart-groot' }) + '</div>' +
      '<div class="route-zij"><section class="sectie">' + rubriek('Aanwijzingen <span class="rubriek-sub">(voorbeeld)</span>') +
      '<ol class="aanwijzingen">' + RK.routeAanwijzingen.map(function (s) {
        return '<li><span class="aw-ic">' + ic(s.pijl) + '</span><span class="aw-tekst">' + esc(s.tekst) + '</span><span class="aw-km">' + F.km(s.km) + '</span></li>';
      }).join('') + '</ol><p class="route-totaal">Totaal ca. <strong>' + F.km(totaal) + '</strong></p></section>' +
      '<button type="button" class="hoofdknop" disabled aria-describedby="nav-uitleg">' + ic('verzend') + '<span>Start navigatie</span></button>' +
      '<p class="noot" id="nav-uitleg">Kan nog niet: navigatie komt pas met de TomTom-koppeling. Gebruik tot die tijd je eigen navigatie-app.</p></div></div>';
    return schil(ctx, inhoud);
  };

  /* ---------- Declaratie ---------- */
  var W_IC = { open: 'let', gps: 'let', teller: 'teller', wacht: 'telefoon', kenteken: 'info' };
  function waarschuwingen(d, n) {
    if (!d.waarschuwingen.length) return '<p class="goed-blok">' + ic('vinkrond') + '<span>Alles nagekeken. Klaar om te verzenden.</span></p>';
    return '<section class="sectie aantekening">' + rubriek('Eerst nakijken (' + d.waarschuwingen.length + ')', n) + '<ul class="regels">' + d.waarschuwingen.map(function (w) {
      var attr = w.rit ? 'href="#rit" data-rit="' + w.rit + '"' : 'href="#' + w.ga + '" data-ga="' + w.ga + '"';
      return '<li><a class="regel ' + (w.soort === 'gps' ? 'is-rood' : 'is-open') + '" ' + attr + '><span class="regel-ic">' + ic(W_IC[w.soort] || 'let') + '</span><span class="regel-tekst">' + esc(w.tekst) + '</span>' + ic('verder', 'regel-pijl') + '</a></li>';
    }).join('') + '</ul><p class="noot">Tik op een punt om het na te kijken.</p></section>';
  }
  function tariefTekst(t) {
    return F.euro(t.bedrag) + ' per km · geldig ' + F.datumKort(t.van) + ' t/m ' + F.datumKort(t.tot) + ' ' + t.tot.slice(0, 4);
  }
  function vergoedingBlok(d, n, id) {
    var t = d.tarief;
    return '<section class="sectie vergoeding">' + rubriek('Kilometervergoeding', n) +
      vinkje(id || 'vergoeding', 'Vergoeding meenemen', staat.vergoeding, 'Optioneel. Alleen als je dit met De Voetel hebt afgesproken.', 'data-wissel="vergoeding"') +
      '<p class="tarief"><span>Tarief: <strong>' + tariefTekst(t) + '</strong></span>' + stempel('voorbeeld', 'stempel-klein') + '</p>' +
      '<p class="noot">' + esc(t.bron) + '.</p>' +
      (staat.vergoeding ? '<p class="bedrag"><span>' + F.getal1(d.zakelijkKm) + ' km × ' + F.euro(t.bedrag) + '</span><strong>' + F.euro(d.bedrag) + '</strong></p>' : '') + '</section>';
  }
  function eerdere(n) {
    var lijst = D.declaraties.filter(function (x) { return x.status !== 'concept'; });
    return '<section class="sectie">' + rubriek('Eerdere declaraties', n) + '<ul class="dossiers">' + lijst.map(function (x) {
      return '<li class="dossier"><div class="dossier-kop"><p class="dossier-periode">' + esc(x.periode) + '</p>' + stempel(x.status, 'stempel-klein') + '</div>' +
        '<p class="dossier-meta"><span class="mono">' + x.nummer + '</span> · ' + F.km(x.km) + ' · verzonden ' + wanneer(x.verzonden) + '</p>' +
        (x.status === 'bevestigd'
          ? '<p class="dossier-regel is-goed">' + ic('vinkrond') + '<span>Ontvangst bevestigd op ' + F.datumKort(x.bevestiging.datum) + '. Bewijs: ' + esc(x.bevestiging.bewijs) + '.</span></p>'
          : '<p class="dossier-regel">' + ic('klok') + '<span>Ontvangst nog niet bevestigd: er is nog geen bewijs.</span></p>') +
        (x.versies ? '<ol class="versies">' + x.versies.map(function (v) {
          return '<li><span class="versie-nr">v' + v.versie + '</span><span><span class="mono">' + v.nummer + '</span> · ' + F.km(v.km) + '<span class="dd-sub">' + esc(v.status) + '</span></span></li>';
        }).join('') + '</ol><p class="noot">' + esc(x.noot) + '</p>' : '') + '</li>';
    }).join('') + '</ul></section>';
  }
  function documentVel(d) {
    var a = RK.aansluiting(), verg = staat.vergoeding && d.tarief;
    var rijen = d.ritten.slice().reverse().map(function (r) {
      return '<tr><td>' + F.datumKort(r.datum) + '</td><td>' + esc(r.van) + ' → ' + esc(r.naar) + (r.doel ? '<span class="dd-sub">' + esc(r.doel) + '</span>' : '') + '</td>' +
        '<td class="r mono">' + F.getal1(r.km) + '</td>' + (verg ? '<td class="r mono">' + F.euro(Math.round(r.km * d.tarief.bedrag * 100) / 100) + '</td>' : '') + '</tr>';
    }).join('');
    return '<article class="document" aria-label="Declaratie ' + d.nummer + '">' +
      '<header class="doc-kop"><div class="doc-merk">' + logoMerk() + '<div><p class="doc-titel">Declaratie kilometers</p><p class="doc-sub">Opgesteld met RitKompas</p></div></div>' +
      '<dl class="doc-nummer"><div><dt>Nummer</dt><dd class="mono">' + d.nummer + '</dd></div><div><dt>Versie</dt><dd>1 · voorbereid</dd></div></dl>' +
      '<span class="doc-stempel" aria-hidden="true">Voorbeeld</span></header>' +
      '<dl class="doc-gegevens"><div><dt>Aan</dt><dd>' + esc(D.declaraties[0].ontvanger) + '</dd></div>' +
      '<div><dt>Van</dt><dd>' + esc(D.gebruiker.naam) + '</dd></div>' +
      '<div><dt>Periode</dt><dd>' + hoofd(d.periode) + '</dd></div>' +
      '<div><dt>Voertuig</dt><dd>' + esc(D.voertuig.naam) + ' · <span class="mono">' + esc(D.voertuig.kenteken) + '</span> · ' + esc(D.voertuig.eigendom) + '</dd></div></dl>' +
      '<table class="doc-tabel"><caption class="vh">Zakelijke ritten ' + d.periode + '</caption><thead><tr><th scope="col">Datum</th><th scope="col">Rit en doel</th><th scope="col" class="r">Km</th>' + (verg ? '<th scope="col" class="r">Bedrag</th>' : '') + '</tr></thead>' +
      '<tbody>' + rijen + '</tbody><tfoot><tr><th scope="row" colspan="2">Totaal zakelijk · ' + aantal(d.aantalZakelijk, 'rit', 'ritten') + '</th><td class="r mono">' + F.getal1(d.zakelijkKm) + '</td>' + (verg ? '<td class="r mono">' + F.euro(d.bedrag) + '</td>' : '') + '</tr></tfoot></table>' +
      '<p class="doc-noot">Kilometers volgens GPS (benadering). De kilometerteller is leidend: verschil in ' + d.periode.split(' ')[0] + ' ' + F.km(a.verschil) + ', niet verdeeld. Privéritten gaan niet mee.' + (verg ? ' Tarief is een voorbeeld.' : '') + '</p></article>';
  }
  R.declaratie = function (ctx) {
    var d = RK.declaratie('2026-11');
    var knoppen = '<div class="knoppen-stapel"><a class="hoofdknop" href="#declaratie-verzenden" data-ga="declaratie-verzenden">' + ic('verzend') + '<span>Controleren en verzenden</span></a>' +
      '<a class="knop" href="#rapporten" data-ga="rapporten">' + ic('download') + '<span>Rapporten</span></a></div>';
    var kmPlaat = plaat({ kl: 'decl-plaat', label: 'Zakelijke kilometers', waarde: F.getal1(d.zakelijkKm), eenheid: 'km', onder: aantal(d.aantalZakelijk, 'zakelijke rit', 'zakelijke ritten') + ' · <span class="mono">' + d.nummer + '</span>' });
    var slot = regelLink({ ga: 'aanlevering', ic: 'klok', tekst: 'Automatisch aanleveren', sub: 'Later · nu nog niet actief' }) +
      '<p class="noot noot-ic">' + ic('info') + '<span>Een declaratie is geen belastingaangifte. Een overzicht voor je eigen administratie maak je bij Rapporten.</span></p>';
    if (ctx.breed) {
      return schil(ctx, kopBlok('Aan De Voetel', 'Declaratie november 2026', '<p class="kop-sub">' + stempel('concept') + '<span>Nog niet verzonden. Je kunt alles nog controleren.</span></p>') +
        '<div class="decl-raster"><div class="decl-doc">' + documentVel(d) + '</div><div class="decl-zij">' + kmPlaat + knoppen + waarschuwingen(d) + vergoedingBlok(d) + eerdere() + slot + '</div></div>');
    }
    return schil(ctx, kopBlok('Aan De Voetel', 'Declaratie november 2026') + kmPlaat + waarschuwingen(d) + vergoedingBlok(d) + knoppen + eerdere() + slot);
  };
  R['declaratie-verzenden'] = function (ctx) {
    var d = RK.declaratie('2026-11'), t = d.totalen;
    var mee = ['Zakelijke ritten: ' + aantal(d.aantalZakelijk, 'rit', 'ritten') + ', ' + F.km(d.zakelijkKm), 'Per rit: datum, van en naar, doel en kilometers', 'Kenteken ' + D.voertuig.kenteken];
    if (staat.vergoeding) mee.push('Kilometervergoeding ' + F.euro(d.bedrag) + ' (voorbeeldtarief)');
    var niet = ['Privéritten (' + t.aantalPrive + ')', 'Ritten met ‘Nog kiezen’ (' + t.aantalOpen + ')', 'GPS-sporen en exacte adressen'];
    var zij = '<section class="sectie">' + rubriek('Gaat mee') + '<ul class="lijst-ic is-goed">' + mee.map(function (x) { return '<li>' + ic('vink') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="sectie">' + rubriek('Gaat niet mee') + '<ul class="lijst-ic is-niet">' + niet.map(function (x) { return '<li>' + ic('kruis') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></section>' +
      (d.waarschuwingen.length ? '<a class="let-blok let-link" href="#declaratie" data-ga="declaratie">' + ic('let') + '<span><strong>Nog ' + d.waarschuwingen.length + ' punten om na te kijken.</strong> Bekijk ze eerst bij de declaratie.</span>' + ic('verder', 'regel-pijl') + '</a>' : '') +
      '<section class="sectie">' + rubriek('Status') + ladder(RK.STAPPEN_DECL, 'concept', RK.DECL_STATUS, { concept: 'Nog niet verzonden', verzonden: 'Verstuurd, nog geen bewijs', bevestigd: 'Alleen met bewijs, zoals een antwoordmail met kenmerk' }) + '</section>' +
      '<button type="button" class="hoofdknop" disabled aria-describedby="verzend-uitleg">' + ic('verzend') + '<span>Verzenden</span></button>' +
      '<p class="noot" id="verzend-uitleg"><strong>Uitgeschakeld in dit prototype:</strong> er wordt niets verzonden.</p>' +
      '<p class="beveiligd">' + ic('slot') + '<span><strong>Nooit dubbel.</strong> Deze versie heeft een eigen nummer (<span class="mono">' + d.nummer + '</span>). Nog eens drukken verstuurt hem niet opnieuw. Een correctie wordt versie 2.</span></p>';
    return schil(ctx, kopBlok('Laatste controle', 'Controleren en verzenden') +
      '<div class="verzend-raster"><div>' + documentVel(d) + '</div><div class="verzend-zij">' + zij + '</div></div>');
  };
  function rapportLijst() {
    var rp = staat.rapport;
    return RK.ritten({ maand: rp.maand }).filter(function (r) { return rp[r.soort]; });
  }
  R.rapporten = function (ctx) {
    var rp = staat.rapport, lijst = rapportLijst(), t = RK.totalen(lijst);
    var csv = RK.csv(lijst, { vergoeding: staat.vergoeding });
    var csvDeel = staat.csvGelukt === true
      ? '<p class="goed-blok">' + ic('vinkrond') + '<span>Download gestart: <span class="mono">ritkompas-' + rp.maand + '.csv</span> (voorbeeldgegevens).</span></p><details class="uitklap"><summary>CSV-tekst bekijken</summary><pre class="csv" tabindex="0">' + esc(csv) + '</pre></details>'
      : staat.csvGelukt === false
        ? '<p class="labelbalk">' + ic('info') + '<span>Downloaden lukt hier niet. Zo ziet de CSV-tekst eruit:</span></p><pre class="csv" tabindex="0" aria-label="CSV-tekst als voorbeeld">' + esc(csv) + '</pre>'
        : '';
    var pdfRijen = lijst.slice(0, 7).map(function (r) {
      return '<tr><td>' + F.datumKort(r.datum) + '</td><td>' + esc(r.van) + ' → ' + esc(r.naar) + '</td><td>' + RK.SOORT[r.soort].label + '</td><td class="r">' + F.getal1(r.km) + '</td></tr>';
    }).join('');
    var inhoud = kopBlok('Voor je eigen administratie', 'Rapporten') +
      '<div class="rapport-raster"><div class="rapport-keuze">' +
      '<section class="sectie">' + rubriek('Periode') + '<div class="veld"><label for="r-maand">Maand</label><select id="r-maand" data-wissel="rapport-maand">' +
      '<option value="2026-11"' + (rp.maand === '2026-11' ? ' selected' : '') + '>November 2026</option><option value="2026-12"' + (rp.maand === '2026-12' ? ' selected' : '') + '>December 2026 (loopt nog)</option></select></div></section>' +
      '<section class="sectie">' + rubriek('Wat komt erin') +
      vinkje('r-zakelijk', 'Zakelijke ritten', rp.zakelijk, null, 'data-wissel="rapport-zakelijk"') +
      vinkje('r-prive', 'Privéritten', rp.prive, null, 'data-wissel="rapport-prive"') +
      vinkje('r-open', 'Ritten met ‘Nog kiezen’', rp.open, null, 'data-wissel="rapport-open"') +
      vinkje('r-teller', 'Tellerstanden per controle', rp.teller, null, 'data-wissel="rapport-teller"') +
      vinkje('r-verg', 'Kilometervergoeding', staat.vergoeding, 'Voorbeeldtarief', 'data-wissel="vergoeding"') + '</section>' +
      '<section class="sectie">' + rubriek('Deze gegevens staan erin') + '<p>Datum, vertrek- en aankomsttijd, adressen van vertrek en aankomst, kilometers, soort, doel, kenteken en de tellerstanden per controle.</p>' +
      '<p class="noot noot-ic">' + ic('info') + '<span>Vereiste gegevens voor de Belastingdienst controleren we later met officiële bronnen.</span></p></section></div>' +
      '<div class="rapport-uit">' +
      '<section class="sectie">' + rubriek('PDF-rapport') +
      '<div class="pdf-pagina" role="img" aria-label="Voorbeeldweergave van pagina 1 van het PDF-rapport">' +
      '<div class="pdf-kop"><span class="pdf-merk">' + logoMerk() + 'RitKompas</span><span>Rittenoverzicht ' + F.maand(rp.maand + '-01') + '</span></div>' +
      '<p class="pdf-meta">' + esc(D.gebruiker.naam) + ' · ' + esc(D.voertuig.kenteken) + ' · ' + aantal(t.aantal, 'rit', 'ritten') + ' · ' + F.km(t.km) + '</p>' +
      '<table aria-hidden="true"><thead><tr><th>Datum</th><th>Rit</th><th>Soort</th><th class="r">Km</th></tr></thead><tbody>' + pdfRijen + '</tbody></table>' +
      '<p class="pdf-voet">Pagina 1 · voorbeeld</p></div>' +
      '<button type="button" class="knop" disabled aria-describedby="pdf-noot">' + ic('download') + '<span>PDF downloaden</span></button>' +
      '<p class="noot" id="pdf-noot">In dit prototype alleen deze voorbeeldpagina.</p></section>' +
      '<section class="sectie">' + rubriek('CSV voor Excel') + '<p>' + aantal(lijst.length, 'rit', 'ritten') + ', kolommen gescheiden door een puntkomma.</p>' +
      '<button type="button" class="hoofdknop" data-actie="csv">' + ic('tabel') + '<span>CSV downloaden</span></button>' + csvDeel + '</section></div></div>';
    return schil(ctx, inhoud);
  };
  R.aanlevering = function (ctx) {
    var A = D.aanlevering;
    var inhoud = kopBlok('Voor later', 'Automatisch aanleveren', '<p class="kop-sub">' + stempel('uit') + '<span>Staat uit. Er wordt niets automatisch verstuurd.</span></p>') +
      '<div class="secties">' +
      '<section class="sectie">' + rubriek('Ontvanger') + '<dl class="logvelden"><div><dt>Naar</dt><dd>' + esc(A.ontvanger) + '<span class="dd-sub">Bijvoorbeeld de administratie van De Voetel</span></dd></div></dl></section>' +
      '<section class="sectie">' + rubriek('Kanaal') + '<ul class="kanalen">' + A.kanalen.map(function (k) {
        return '<li>' + ic(k.id === 'mail' ? 'mail' : 'info') + '<span><strong>' + esc(k.naam) + '</strong><span class="dd-sub">' + esc(k.stand) + '</span></span></li>';
      }).join('') + '</ul></section>' +
      '<section class="sectie">' + rubriek('Periode en planning') + '<p>' + esc(A.planning) + '.</p><p class="noot">Steeds één afgesloten maand.</p></section>' +
      '<section class="sectie">' + rubriek('Toestemming') + vinkje('toestemming', 'Ik geef toestemming om mijn declaratie automatisch te versturen', false, 'Kan pas als ontvanger en kanaal zijn ingesteld.', 'disabled') + '</section>' +
      '<section class="sectie">' + rubriek('Gaat wel mee') + '<ul class="lijst-ic is-goed">' + A.gegevens.map(function (x) { return '<li>' + ic('vink') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="sectie">' + rubriek('Gaat niet mee') + '<ul class="lijst-ic is-niet">' + A.nietMee.map(function (x) { return '<li>' + ic('kruis') + '<span>' + esc(x) + '</span></li>'; }).join('') + '</ul></section>' +
      '<section class="sectie">' + rubriek('Verzendstatus') + '<dl class="logvelden"><div><dt>Laatste</dt><dd>Nog niets verzonden</dd></div><div><dt>Fouten</dt><dd>Geen</dd></div><div><dt>Ontvangst</dt><dd>‘Bevestigd’ alleen met bewijs, zoals een antwoordmail met kenmerk</dd></div></dl></section>' +
      '<section class="sectie">' + rubriek('Nooit dubbel') + '<p>Elke versie krijgt een eigen nummer, zoals <span class="mono">RK-2026-11-v1</span>. Een nummer gaat maar één keer weg. Een correctie wordt een nieuwe versie (v2).</p></section></div>';
    return schil(ctx, inhoud);
  };

  /* ---------- Mijn Jeep ---------- */
  function verschilBlok() {
    if (staat.verschil === 'toelichting') {
      return '<form id="toelichtingformulier" class="formulier toelichting"><div class="veld"><label for="toelichting">Toelichting bij het verschil</label>' +
        '<textarea id="toelichting" rows="3" placeholder="Bijvoorbeeld: korte rit naar de garage niet opgenomen">' + esc(staat.toelichting) + '</textarea></div>' +
        '<button class="knop" type="submit">' + ic('vink') + '<span>Toelichting opslaan</span></button></form>';
    }
    if (staat.verschil === 'laten') return '<p class="goed-blok">' + ic('vinkrond') + '<span>Je laat het verschil staan. Het blijft zichtbaar en wordt niet verdeeld.</span></p>';
    if (staat.verschil === 'klaar') return '<p class="goed-blok">' + ic('vinkrond') + '<span>Toelichting: “' + esc(staat.toelichting) + '”</span></p>';
    return '';
  }
  R.jeep = function (ctx) {
    var v = D.voertuig, a = RK.aansluiting(), c = D.tellerControles, laatst = c[0];
    var keuzes = [['rit', 'plus', 'Rit toevoegen'], ['toelichting', 'potlood', 'Toelichting geven'], ['laten', 'vink', 'Laten staan']];
    var inhoud = kopBlok('Voertuig', 'Mijn Jeep') +
      '<div class="jeep-raster"><div class="jeep-beeld">' + tekening({ kl: 'tekening-jeep' }) +
      '<p class="noot tekening-noot">Sfeertekening van de Willys MB. Niet jouw auto.</p>' +
      '<div class="fotoplek">' + ic('foto') + '<p><strong>Eigen foto toevoegen (later)</strong><span>Hier komt straks een foto van je eigen auto.</span></p></div></div>' +
      '<div class="jeep-gegevens">' +
      '<div class="plaat plaat-donker typeplaat"><p class="plaat-label">Voertuig</p><dl class="plaat-dl">' +
      '<div><dt>Naam</dt><dd>' + esc(v.naam) + '</dd></div><div><dt>Model</dt><dd>' + esc(v.model) + '</dd></div>' +
      '<div><dt>Kenteken</dt><dd class="mono">' + esc(v.kenteken) + '</dd></div><div><dt>Soort</dt><dd>' + esc(v.eigendom) + '</dd></div></dl>' +
      '<p class="plaat-onder">' + esc(v.modelNoot) + '</p></div>' +
      plaat({ kl: 'kmplaat', label: 'Kilometerstand', inhoud: odometer(laatst.stand), onder: 'Afgelezen ' + F.datumLang(laatst.datum) + ' · ' + esc(laatst.bron) + ' · ' + esc(laatst.door) }) +
      '<p class="sinds">' + ic('kompas') + '<span>Sinds de laatste controle ca. <strong>' + F.km(a.gpsSindsControle) + '</strong> gereden (GPS, geen tellerstand).</span></p>' +
      '<a class="hoofdknop" href="#tellerstand" data-ga="tellerstand">' + ic('teller') + '<span>Tellerstand invoeren</span></a></div></div>' +
      '<div class="secties secties-jeep">' +
      '<section class="sectie aansluiting">' + rubriek('Klopt de teller met de ritten?') +
      '<p class="periode-tekst">' + F.datumKort(a.begin.datum) + ' – ' + F.datumKort(a.eind.datum) + ' ' + a.eind.datum.slice(0, 4) + ' · ' + aantal(a.aantalRitten, 'rit', 'ritten') + '</p>' +
      '<table class="aansluit"><tbody><tr><th scope="row">Volgens de teller</th><td class="mono">' + F.getal(a.tellerKm) + ' km</td></tr>' +
      '<tr><th scope="row">Volgens GPS (ritten)</th><td class="mono">' + F.km(a.gpsKm) + '</td></tr>' +
      '<tr class="is-verschil"><th scope="row">Verschil</th><td class="mono">' + F.km(a.verschil) + '</td></tr></tbody></table>' +
      '<p class="noot">' + esc(a.uitleg) + '</p><p class="keuze-vraag"><strong>Wat wil je doen?</strong></p>' +
      '<div class="keuze3">' + keuzes.map(function (k) {
        var aan = staat.verschil === k[0] || (k[0] === 'toelichting' && staat.verschil === 'klaar');
        return '<button type="button" class="knop' + (aan ? ' is-aan' : '') + '" aria-pressed="' + aan + '" data-actie="verschil" data-waarde="' + k[0] + '">' + ic(k[1]) + '<span>' + k[2] + '</span></button>';
      }).join('') + '</div>' + verschilBlok() + '</section>' +
      '<section class="sectie">' + rubriek('Eerdere controles') + '<table class="controles"><thead><tr><th scope="col">Datum</th><th scope="col" class="r">Stand</th><th scope="col" class="r">Gereden</th><th scope="col">Bron</th></tr></thead><tbody>' +
      c.map(function (x, i) {
        var vorige = c[i + 1];
        return '<tr><td>' + F.datumKort(x.datum) + '</td><td class="r mono">' + F.teller(x.stand) + '</td><td class="r mono">' + (vorige ? '+' + F.getal(x.stand - vorige.stand) : '–') + '</td><td>' + esc(x.bron) + '<span class="dd-sub">' + esc(x.door) + '</span></td></tr>';
      }).join('') + '</tbody></table></section>' +
      '<section class="sectie">' + rubriek('Herinnering') + '<p class="noot-ic">' + ic('kalender') + '<span>Tellerstand aflezen: <strong>' + esc(D.tellerHerinnering.toLowerCase()) + '</strong>.</span></p></section>' +
      '<section class="sectie">' + rubriek('Uitlezen via OBD2') + '<p>Later onderzoeken. Of de tellerstand zo uit te lezen is, moet eerst bewezen worden. Tot die tijd lees je de teller zelf af.</p></section></div>';
    return schil(ctx, inhoud);
  };
  R.tellerstand = function (ctx) {
    var vorige = D.tellerControles[0];
    var inhoud = kopBlok('Mijn Jeep', 'Tellerstand invoeren') +
      '<form id="tellerformulier" class="formulier teller-form" data-ga="jeep" novalidate>' +
      '<div class="veld"><label for="stand">Tellerstand <span class="label-sub">in hele kilometers</span></label>' +
      '<div class="teller-invoer"><input id="stand" name="stand" type="text" inputmode="numeric" autocomplete="off" placeholder="Typ de stand" aria-describedby="stand-check"><span aria-hidden="true">km</span></div>' +
      '<p class="check" id="stand-check" aria-live="polite">' + ic('info') + '<span>Vorige stand: <strong>' + F.teller(vorige.stand) + ' km</strong> op ' + F.datumKort(vorige.datum) + '. De nieuwe stand moet hoger zijn.</span></p></div>' +
      '<div class="veld"><label for="tdatum">Datum</label><input id="tdatum" name="datum" type="date" value="' + D.vandaag + '" max="' + D.vandaag + '"></div>' +
      '<div class="fotoplek fotoplek-klein">' + ic('foto') + '<p><strong>Foto van de teller (later)</strong><span>Straks kun je een foto als bewijs bewaren.</span></p></div>' +
      '<div class="knoppen-stapel"><button class="hoofdknop" type="submit">' + ic('vink') + '<span>Opslaan</span></button>' +
      '<a class="knop" href="#jeep" data-ga="jeep">Annuleren</a></div></form>';
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };

  /* ---------- Instellingen ---------- */
  function instRij(label, waarde, sub) {
    return '<div><dt>' + label + '</dt><dd>' + waarde + (sub ? '<span class="dd-sub">' + sub + '</span>' : '') + '</dd></div>';
  }
  R.instellingen = function (ctx) {
    var g = D.gebruiker, reg = D.registratie, t = RK.tarief(D.vandaag) || D.vergoeding.tarieven[0];
    var nz = D.adressen.filter(function (a) { return a.soort === 'zakelijk'; }).length;
    var accounts = staat.accountsOpen ? '<ul class="accounts">' + D.accounts.map(function (a) {
      return '<li><span><strong>' + esc(a.naam) + '</strong><span class="dd-sub">' + esc(a.email) + '</span></span>' +
        (a.actief ? stempel('actief', 'stempel-klein') : '<button type="button" class="knop knop-smal" data-actie="wissel-account" data-id="' + a.id + '">' + ic('wissel') + '<span>Wissel</span></button>') + '</li>';
    }).join('') + '</ul><p class="noot">In dit prototype wissel je alleen de naam in beeld.</p>' : '';
    var inhoud = kopBlok(null, 'Instellingen') + '<div class="secties">' +
      '<section class="sectie">' + rubriek('Account') + '<dl class="logvelden">' + instRij('Naam', esc(g.naam)) + instRij('E-mail', esc(g.email)) + '</dl>' +
      vinkje('blijven2', 'Ingelogd blijven', staat.blijven, 'Op deze iPhone', 'data-wissel="blijven"') +
      '<div class="knoppen-stapel"><button type="button" class="knop" data-actie="accounts" aria-expanded="' + staat.accountsOpen + '">' + ic('wissel') + '<span>Wisselen van account</span></button>' + accounts +
      '<a class="knop knop-rood" href="#aanmelden" data-ga="aanmelden">' + ic('uitlog') + '<span>Uitloggen</span></a></div></section>' +
      '<section class="sectie">' + rubriek('Voertuig en tellercontrole') +
      regelLink({ ga: 'jeep', ic: 'stuur', tekst: esc(D.voertuig.naam), sub: esc(D.voertuig.kenteken) + ' · ' + esc(D.voertuig.eigendom) }) +
      regelLink({ ga: 'tellerstand', ic: 'teller', tekst: 'Tellerstand invoeren', sub: 'Herinnering: ' + esc(D.tellerHerinnering.toLowerCase()) }) + '</section>' +
      '<section class="sectie">' + rubriek('Adressen') + regelLink({ ga: 'adressen', ic: 'pin', tekst: 'Adressen beheren', sub: nz + ' zakelijk · ' + (D.adressen.length - nz) + ' privé. Een adres geeft een voorstel, jij beslist.' }) + '</section>' +
      '<section class="sectie">' + rubriek('Toestemmingen') + '<dl class="logvelden">' +
      instRij('Locatie', status('ontvangen').replace('Ontvangen', esc(reg.locatie)), 'Nodig om ritten op te nemen') +
      instRij('Meldingen', status('ontvangen').replace('Ontvangen', esc(reg.meldingen)), 'Voor herinneringen en de rit-melding') + '</dl>' +
      '<p class="noot noot-ic">' + ic('info') + '<span>Wijzigen gaat in de iOS-instellingen: Instellingen › RitKompas.</span></p></section>' +
      '<section class="sectie">' + rubriek('Automatisch registreren') + '<dl class="logvelden">' +
      instRij('Automatisch starten', 'Via Apple Opdrachten', '<strong>' + esc(reg.opdrachtAutoStart) + '.</strong> Start een rit zodra je iPhone verbinding maakt met Mijn Jeep.') +
      instRij('Stoppen', 'Na ' + reg.stopNaStilstand + ' min stilstand', 'Korte stops, zoals een stoplicht of tanken, tellen niet.') +
      instRij('CarPlay', 'Later', 'Lage prioriteit') + '</dl>' +
      '<details class="uitklap"><summary>Zo stel je automatisch starten in</summary><ol class="stappen"><li>Open de app <strong>Opdrachten</strong> op je iPhone.</li><li>Kies <strong>Automatisering</strong> en dan <strong>Nieuwe automatisering</strong>.</li><li>Kies <strong>Bluetooth</strong> of <strong>CarPlay</strong> en dan Mijn Jeep.</li><li>Kies de actie <strong>Start rit in RitKompas</strong>.</li></ol></details>' +
      '<p class="chips-titel">Siri-zinnen</p><ul class="siri">' + reg.siri.map(function (z) { return '<li>' + ic('mic') + '<span>“' + esc(z) + '”</span></li>'; }).join('') + '</ul>' +
      '<details class="uitklap"><summary>CarPlay, Siri en Opdrachten: het verschil</summary><p><strong>CarPlay</strong> is het scherm in je auto. <strong>Siri</strong> is de spraakhulp: je zegt iets en het gebeurt. <strong>Opdrachten</strong> voert vanzelf stappen uit, bijvoorbeeld als je iPhone verbinding maakt met de auto. Het zijn drie losse dingen.</p></details></section>' +
      '<section class="sectie">' + rubriek('Kilometervergoeding') + vinkje('vergoeding3', 'Vergoeding meenemen in de declaratie', staat.vergoeding, 'Optioneel', 'data-wissel="vergoeding"') +
      '<p class="tarief"><span>Tarief: <strong>' + tariefTekst(t) + '</strong></span>' + stempel('voorbeeld', 'stempel-klein') + '</p></section>' +
      '<section class="sectie">' + rubriek('Declaratie') + '<dl class="logvelden">' + instRij('Ontvanger', esc(D.declaraties[0].ontvanger)) + '</dl>' +
      regelLink({ ga: 'aanlevering', ic: 'klok', tekst: 'Automatisch aanleveren', sub: 'Later · nu nog niet actief' }) + '</section>' +
      '<section class="sectie">' + rubriek('Over') + '<dl class="logvelden">' + instRij('Versie', 'Prototype fase 1', 'Ontwerp A · Veldlogboek') + '</dl>' +
      '<p class="disclaimer">RitKompas is een eigen app en niet verbonden aan Jeep of Stellantis.</p>' +
      '<p class="noot">De Willys MB-tekening is een eigen lijntekening.</p></section></div>';
    return schil(ctx, inhoud);
  };
  function adresFormulier(a) {
    var soort = a ? a.soort : 'zakelijk';
    return '<form id="adresformulier" class="formulier adresform" data-id="' + (a ? a.id : 'nieuw') + '">' +
      '<p class="adresform-titel">' + (a ? 'Adres aanpassen' : 'Nieuw adres') + '</p>' +
      '<div class="veld"><label for="a-naam">Naam</label><input id="a-naam" name="naam" type="text" value="' + esc(a ? a.naam : '') + '" placeholder="Bijvoorbeeld: Klant West"></div>' +
      '<div class="veld"><label for="a-adres">Adres</label><input id="a-adres" name="adres" type="text" value="' + esc(a ? a.adres : '') + '" placeholder="Straat, plaats"></div>' +
      '<fieldset class="veld"><legend>Soort</legend><div class="segment">' + ['zakelijk', 'prive'].map(function (s) {
        return '<label class="segment-knop"><input class="vh" type="radio" name="asoort" value="' + s + '"' + (soort === s ? ' checked' : '') + '><span>' + RK.SOORT[s].label + '</span></label>';
      }).join('') + '</div></fieldset>' +
      '<div class="knoppen-rij"><button class="knop knop-vol" type="submit">' + ic('vink') + '<span>Opslaan</span></button><button type="button" class="knop" data-actie="adres-annuleer">Annuleren</button></div></form>';
  }
  R.adressen = function (ctx) {
    var groepen = [['zakelijk', 'Zakelijke adressen'], ['prive', 'Privé-adressen']];
    var inhoud = kopBlok('Instellingen', 'Adressen') +
      '<p class="labelbalk">' + ic('info') + '<span><strong>Een adres geeft een voorstel, jij beslist.</strong> Rijd je naar een zakelijk adres, dan stelt RitKompas ‘zakelijk’ voor.</span></p>' +
      (staat.adresBewerk === 'nieuw' ? adresFormulier(null) : '<button type="button" class="knop" data-actie="adres-bewerk" data-id="nieuw">' + ic('plus') + '<span>Adres toevoegen</span></button>') +
      '<div class="secties">' + groepen.map(function (gr) {
        return '<section class="sectie">' + rubriek(gr[1]) + '<ul class="adressen">' + D.adressen.filter(function (a) { return a.soort === gr[0]; }).map(function (a) {
          if (staat.adresBewerk === a.id) return '<li>' + adresFormulier(a) + '</li>';
          return '<li class="adres"><span class="adres-ic">' + ic(gr[0] === 'zakelijk' ? 'werk' : 'huis') + '</span><div class="adres-tekst"><p class="adres-naam">' + esc(a.naam) + '</p><p class="adres-regel">' + esc(a.adres) + '</p></div>' +
            '<button type="button" class="knop knop-smal" data-actie="adres-bewerk" data-id="' + a.id + '" aria-label="' + esc(a.naam) + ' aanpassen">' + ic('potlood') + '<span>Aanpassen</span></button></li>';
        }).join('') + '</ul></section>';
      }).join('') + '</div>';
    return schil(ctx, inhoud);
  };

  /* ---------- Toestanden ---------- */
  R.leeg = function (ctx) {
    var web = ctx.vorm === 'web';
    var regels = '';
    for (var i = 0; i < 5; i++) regels += '<span class="gb-rij-leeg"><span></span><span></span><span></span></span>';
    var inhoud = kopBlok('Logboek', 'Nog geen ritten') +
      '<div class="leeg-vel" aria-hidden="true">' + gbKop() + regels + '<span class="leeg-merk">' + logoMerk() + '</span></div>' +
      '<p class="rustig">Je logboek is nog leeg. ' + (web ? 'Voeg een rit toe, of neem ritten op met de iPhone-app.' : 'Je eerste rit komt hier te staan.') + '</p>' +
      (web ? '<button type="button" class="hoofdknop" data-actie="toevoegen">' + ic('plus') + '<span>Rit handmatig toevoegen</span></button>'
        : '<button type="button" class="hoofdknop hoofdknop-start hoofdknop-lang" data-actie="start-rit">' + ic('play') + '<span>Start je eerste rit</span></button>');
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };
  R.offline = function (ctx) {
    var web = ctx.vorm === 'web', wacht = RK.ritten({ status: 'wacht' });
    var inhoud = '<div class="kop-blok kop-blok-ic"><span class="groot-ic" aria-hidden="true">' + ic('wifiuit') + '</span><div><p class="rubriek-boven">Verbinding</p><h1>Geen internet</h1></div></div>' +
      '<p class="rustig">' + (web ? 'Je ziet de laatst geladen gegevens. Wijzigen kan weer zodra de verbinding terug is. Ritten die de iPhone-app opneemt, worden daar bewaard.'
        : 'Geen probleem. Je ritten worden op deze iPhone bewaard en vanzelf verstuurd zodra er weer internet is.') + '</p>' +
      plaat({ kl: 'wachtplaat', label: 'Wacht op verzending', waarde: wacht.length, eenheid: wacht.length === 1 ? 'rit wacht' : 'ritten wachten', onder: 'Gaat vanzelf weg. Nooit dubbel.' }) +
      '<div class="grootboek grootboek-los">' + grootboekRijen(wacht) + '</div>' +
      (web ? '' : '<button type="button" class="hoofdknop hoofdknop-start" data-actie="start-rit">' + ic('play') + '<span>Start rit</span></button><p class="noot">Een rit opnemen kan ook zonder internet.</p>');
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };
  R.laden = function (ctx) {
    var rijen = '';
    for (var i = 0; i < 6; i++) rijen += '<span class="gb-rij-leeg is-skelet"><span><i></i></span><span><i></i><i></i></span><span><i></i></span></span>';
    var inhoud = kopBlok('Logboek', 'Ritten laden') +
      '<p class="laden-tekst" role="status">' + logoMerk('laden-merk') + '<span>Even geduld. Je ritten worden opgehaald.</span></p>' +
      '<div class="totalen skelet-platen" aria-hidden="true"><span></span><span></span><span></span><span></span></div>' +
      '<div class="leeg-vel" aria-hidden="true">' + gbKop() + rijen + '</div>';
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };
  R.fout = function (ctx) {
    var web = ctx.vorm === 'web', r = RK.ritById('r22');
    var inhoud = kopBlok('Verzenden', 'Verzenden niet gelukt', stempel('mislukt', 'stempel-groot')) +
      '<p class="rustig">' + (web ? 'Je wijziging kon niet worden opgeslagen, omdat de verbinding wegviel.'
        : 'De rit van ' + F.datum(r.datum) + ' kon niet naar je account worden gestuurd. Er was even geen verbinding.') + '</p>' +
      '<ul class="feitjes"><li>' + ic('slot') + '<span><strong>Niets is kwijt.</strong> ' + (web ? 'Je invoer staat nog klaar.' : 'De rit staat veilig op deze iPhone.') + '</span></li>' +
      '<li>' + ic('vinkrond') + '<span><strong>Niets is dubbel verstuurd.</strong> Opnieuw proberen is veilig.</span></li></ul>' +
      '<div class="grootboek grootboek-los">' + grootboekRijen([r]) + '</div>' +
      '<div class="knoppen-stapel"><a class="hoofdknop" href="#herstel" data-ga="herstel">' + ic('herstel') + '<span>Opnieuw proberen</span></a>' +
      '<a class="knop" href="#home" data-ga="home">Later</a></div>';
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };
  R.herstel = function (ctx) {
    var web = ctx.vorm === 'web';
    var inhoud = kopBlok('Alles weer bij', 'Hersteld') +
      '<ul class="herstel-lijst">' +
      (web ? '' : '<li>' + ic('vinkrond') + '<div><p><strong>Je rit van vanochtend is hersteld</strong> na het afsluiten van de app.</p><p class="noot">Thuis → Klant Noord · 07:51–08:14 · niets is verloren.</p></div></li>') +
      '<li>' + ic('vinkrond') + '<div><p><strong>Verbinding terug: 1 rit verstuurd.</strong></p><p class="noot">Status: Centraal ontvangen. Niets is dubbel.</p></div></li></ul>' +
      '<a class="hoofdknop" href="#ritten" data-ga="ritten">' + ic('boek') + '<span>Naar je ritten</span></a>';
    return schil(ctx, inhoud, { kl: 'blad-smal' });
  };

  /* ---------- Acties ---------- */
  function voegMutatieToe(id, m) {
    var r = RK.ritById(id);
    if (!r) return;
    if (!D.geschiedenis[id]) D.geschiedenis[id] = basisGeschiedenis(r);
    m.wanneer = D.vandaag + ' ' + nuTijd(); m.wie = D.gebruiker.voornaam;
    D.geschiedenis[id].push(m);
  }
  function focusSleutel(el) {
    if (el.id) return '#' + el.id;
    var s = '[data-actie="' + el.getAttribute('data-actie') + '"]';
    ['data-soort', 'data-maand', 'data-id', 'data-waarde'].forEach(function (a) { if (el.hasAttribute(a)) s += '[' + a + '="' + el.getAttribute(a) + '"]'; });
    return s;
  }
  function hertekenMetFocus(el) {
    var s = el ? focusSleutel(el) : null;
    RK.herteken();
    if (s) { var n = document.querySelector(s); if (n) n.focus({ preventScroll: true }); }
  }
  RK.actie('kies-soort', function (el) {
    var soort = el.getAttribute('data-soort'), id = el.getAttribute('data-rit') || 'nieuw';
    var r = id === 'nieuw' ? RK.zorgNieuweRit() : RK.ritById(id);
    var oud = r ? r.soort : null;
    RK.kiesSoort(soort, id);
    if (r && id !== 'nieuw' && oud !== soort) voegMutatieToe(id, { wat: 'Soort gewijzigd', oud: RK.SOORT[oud].label, nieuw: RK.SOORT[soort].label });
    staat.gestempeld = Date.now();
    RK.ga(el.getAttribute('data-ga') || 'home-na');
  });
  RK.actie('toon-ww', function (el) {
    var inp = document.getElementById('ww'); if (!inp) return;
    var toon = inp.type === 'password';
    inp.type = toon ? 'text' : 'password';
    el.setAttribute('aria-pressed', String(toon));
    el.innerHTML = ic(toon ? 'oogdicht' : 'oog') + '<span>' + (toon ? 'Verbergen' : 'Tonen') + '</span>';
  });
  function ritScherm() { var h = RK.huidig(); return h === 'ritten' || (RK.isBreed() && (h === 'rit' || h === 'rit-corrigeren')); }
  RK.actie('filter', function (el) {
    RK.filter.soort = el.getAttribute('data-soort') || 'alle';
    if (!el.closest('.indextabs')) staat.controleFilter = false;
    if (ritScherm()) hertekenMetFocus(el); else RK.ga('ritten');
  });
  RK.actie('controle', function (el) { staat.controleFilter = !staat.controleFilter; hertekenMetFocus(el); });
  RK.actie('maand', function (el) { var m = el.getAttribute('data-maand'); if (m) { RK.filter.maand = m; hertekenMetFocus(el); } });
  RK.actie('berekend', function (el) { staat.toonBerekend = !staat.toonBerekend; hertekenMetFocus(el); });
  RK.actie('toevoegen', function () { staat.toevoegen = true; RK.ga('rit-corrigeren'); });
  RK.actie('corrigeren', function () { staat.toevoegen = false; RK.ga('rit-corrigeren'); });
  RK.actie('doel', function (el) {
    var inp = document.getElementById('doel'); if (!inp) return;
    inp.value = el.getAttribute('data-waarde'); staat.doel = inp.value;
    document.querySelectorAll('.chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c === el)); });
  });
  RK.actie('doel-klaar', function () {
    var r = RK.zorgNieuweRit(), inp = document.getElementById('doel');
    var v = inp ? inp.value.trim() : staat.doel.trim();
    if (v) r.doel = v;
    staat.doel = '';
    RK.ga('home-na');
  });
  RK.actie('later', function () { staat.melding = 'De rit blijft op ‘Nog kiezen’. Je vindt hem bij Ritten.'; RK.ga('home'); });
  RK.actie('accounts', function (el) { staat.accountsOpen = !staat.accountsOpen; hertekenMetFocus(el); });
  RK.actie('wissel-account', function (el) {
    var id = el.getAttribute('data-id');
    D.accounts.forEach(function (a) {
      a.actief = a.id === id;
      if (a.actief) { D.gebruiker.id = a.id; D.gebruiker.naam = a.naam; D.gebruiker.email = a.email; D.gebruiker.voornaam = a.naam.split(' ')[0]; }
    });
    staat.melding = 'Je bent nu ingelogd als ' + esc(D.gebruiker.naam) + ' (voorbeeld).';
    staat.accountsOpen = false;
    RK.herteken();
  });
  RK.actie('verschil', function (el) {
    var w = el.getAttribute('data-waarde');
    if (w === 'rit') { staat.toevoegen = true; RK.ga('rit-corrigeren'); return; }
    staat.verschil = w;
    hertekenMetFocus(el);
    if (w === 'toelichting') { var t = document.getElementById('toelichting'); if (t) t.focus(); }
  });
  RK.actie('adres-bewerk', function (el) {
    staat.adresBewerk = el.getAttribute('data-id');
    RK.herteken();
    var n = document.getElementById('a-naam'); if (n) n.focus();
  });
  RK.actie('adres-annuleer', function () { staat.adresBewerk = null; RK.herteken(); });
  RK.actie('csv', function (el) {
    var rp = staat.rapport;
    staat.csvGelukt = RK.probeerDownload('ritkompas-' + rp.maand + '.csv', 'text/csv;charset=utf-8', RK.csv(rapportLijst(), { vergoeding: staat.vergoeding }));
    hertekenMetFocus(el);
  });

  /* ---------- Formulieren (vóór de kern, zodat ongeldige invoer niet doorgaat) ---------- */
  function toonFout(veld, tekst) {
    if (!veld) return;
    var id = veld.id + '-fout', oud = document.getElementById(id);
    if (oud) oud.remove();
    veld.setAttribute('aria-invalid', 'true');
    var p = document.createElement('p');
    p.className = 'fout-tekst'; p.id = id;
    p.innerHTML = ic('let') + '<span>' + tekst + '</span>';
    var houder = veld.closest('.veld') || veld.parentNode;
    houder.appendChild(p);
    veld.setAttribute('aria-describedby', ((veld.getAttribute('aria-describedby') || '') + ' ' + id).trim());
    veld.focus();
  }
  function slaRitOp(f) {
    function v(n) { return f.elements[n] ? String(f.elements[n].value || '').trim() : ''; }
    var soortVeld = f.querySelector('input[name="soort"]:checked'), soort = soortVeld ? soortVeld.value : 'open';
    if (staat.toevoegen) {
      var km = parseKm(v('afstand'));
      if (!km) { toonFout(f.elements.afstand, 'Vul de afstand in kilometers in, bijvoorbeeld 24,5.'); return false; }
      var id = 'h' + (D.ritten.length + 1);
      var r = { id: id, datum: v('datum') || D.vandaag, van: v('van'), naar: v('naar'), start: v('start') || '08:00', eind: v('eind') || '08:30', km: km,
        soort: soort, doel: v('doel') || undefined, status: RK.vorm() === 'web' ? 'ontvangen' : 'lokaal', gps: 'handmatig', bestuurder: D.gebruiker.voornaam };
      D.ritten.push(r);
      D.geschiedenis[id] = [{ wanneer: D.vandaag + ' ' + nuTijd(), wie: D.gebruiker.voornaam, wat: 'Rit handmatig toegevoegd', oud: null, nieuw: F.km(km) + ', ' + r.start + '–' + r.eind, reden: v('reden') || undefined }];
      RK.selecteer(id);
      staat.toevoegen = false;
      staat.melding = 'Rit toegevoegd aan je logboek.';
      return true;
    }
    var reden = v('reden');
    if (!reden) { toonFout(f.elements.reden, 'Vul een reden in. Die komt in de wijzigingsgeschiedenis.'); return false; }
    var rit = RK.geselecteerd(), wijz = [];
    function vgl(veld, label, nieuw) {
      var oud = rit[veld] || '';
      if (oud !== nieuw) { wijz.push({ wat: label + ' gecorrigeerd', oud: oud, nieuw: nieuw || '(leeg)', reden: reden }); rit[veld] = nieuw || undefined; }
    }
    if (soort !== rit.soort) { wijz.push({ wat: 'Soort gecorrigeerd', oud: RK.SOORT[rit.soort].label, nieuw: RK.SOORT[soort].label, reden: reden }); rit.soort = soort; }
    vgl('doel', 'Doel', v('doel')); vgl('van', 'Van', v('van')); vgl('naar', 'Naar', v('naar')); vgl('start', 'Vertrek', v('start')); vgl('eind', 'Aankomst', v('eind'));
    var km2 = parseKm(v('afstand'));
    if (km2 && km2 !== rit.kmCorrectie) {
      wijz.push({ wat: 'Afstand gecorrigeerd', oud: F.km(rit.kmCorrectie != null ? rit.kmCorrectie : rit.km) + (rit.kmCorrectie != null ? '' : ' (GPS)'), nieuw: F.km(km2), reden: reden });
      rit.kmCorrectie = km2;
    }
    if (!wijz.length) wijz.push({ wat: 'Rit nagekeken', oud: null, nieuw: 'Geen gegevens gewijzigd', reden: reden });
    wijz.forEach(function (m) { voegMutatieToe(rit.id, m); });
    rit.gecorrigeerd = true;
    staat.melding = 'Correctie opgeslagen. De oorspronkelijke gegevens blijven bewaard.';
    return true;
  }
  function leesStand(s) { var n = parseInt(String(s || '').replace(/[^\d]/g, ''), 10); return isFinite(n) ? n : null; }
  function tellerCheck(inp) {
    var p = document.getElementById('stand-check'); if (!p) return;
    var vorige = D.tellerControles[0], n = leesStand(inp.value);
    var tekst, kl = '';
    if (n == null) { tekst = ic('info') + '<span>Vorige stand: <strong>' + F.teller(vorige.stand) + ' km</strong> op ' + F.datumKort(vorige.datum) + '. De nieuwe stand moet hoger zijn.</span>'; }
    else if (n <= vorige.stand) { kl = 'is-let'; tekst = ic('let') + '<span><strong>Lager dan de vorige stand</strong> (' + F.teller(vorige.stand) + ' km). Kijk nog eens op de teller.</span>'; }
    else if (n - vorige.stand > 5000) { kl = 'is-let'; tekst = ic('let') + '<span><strong>Dat is veel:</strong> ' + F.getal(n - vorige.stand) + ' km sinds ' + F.datumKort(vorige.datum) + '. Klopt het?</span>'; }
    else { kl = 'is-goed'; tekst = ic('vinkrond') + '<span><strong>Hoger dan de vorige stand: klopt.</strong> ' + F.getal(n - vorige.stand) + ' km sinds ' + F.datumKort(vorige.datum) + '.</span>'; }
    p.className = 'check ' + kl; p.innerHTML = tekst;
  }
  function slaTellerOp(f) {
    var n = leesStand(f.elements.stand.value), vorige = D.tellerControles[0];
    if (n == null) { toonFout(f.elements.stand, 'Vul de tellerstand in.'); return false; }
    if (n <= vorige.stand) { toonFout(f.elements.stand, 'De stand moet hoger zijn dan ' + F.teller(vorige.stand) + ' km.'); return false; }
    var datum = f.elements.datum.value || D.vandaag;
    D.tellerControles.unshift({ id: 't' + (D.tellerControles.length + 1), datum: datum, stand: n, bron: 'Handmatig ingevoerd', door: D.gebruiker.voornaam });
    staat.melding = 'Tellerstand opgeslagen: ' + F.teller(n) + ' km.';
    return true;
  }
  function slaAdresOp(f) {
    var id = f.getAttribute('data-id'), naam = f.elements.naam.value.trim(), adres = f.elements.adres.value.trim();
    var soortVeld = f.querySelector('input[name="asoort"]:checked'), soort = soortVeld ? soortVeld.value : 'zakelijk';
    if (!naam) { toonFout(f.elements.naam, 'Geef het adres een naam.'); return false; }
    if (id === 'nieuw') D.adressen.push({ id: 'a' + (D.adressen.length + 1), naam: naam, soort: soort, adres: adres });
    else D.adressen.forEach(function (a) { if (a.id === id) { a.naam = naam; a.adres = adres; a.soort = soort; } });
    staat.adresBewerk = null;
    staat.melding = 'Adres ‘' + esc(naam) + '’ opgeslagen.';
    return true;
  }
  var laatsteKlik = 0, scrollY = 0, focusId = null, laatsteRoute = null;
  document.addEventListener('click', function () { laatsteKlik = Date.now(); }, true);
  document.addEventListener('keydown', function () { laatsteKlik = Date.now(); }, true);
  window.addEventListener('hashchange', function () { laatsteKlik = Date.now(); }, true);
  window.addEventListener('scroll', function () { scrollY = window.scrollY; }, { passive: true });
  document.addEventListener('focusin', function (e) { focusId = e.target && e.target.id ? e.target.id : null; });
  document.addEventListener('submit', function (e) {
    var f = e.target;
    function stop() { e.preventDefault(); e.stopImmediatePropagation(); }
    laatsteKlik = Date.now();
    if (f.id === 'ritformulier') { if (!slaRitOp(f)) stop(); }
    else if (f.id === 'tellerformulier') { if (!slaTellerOp(f)) stop(); }
    else if (f.id === 'adresformulier') { stop(); if (slaAdresOp(f)) RK.herteken(); }
    else if (f.id === 'toelichtingformulier') {
      stop();
      var t = document.getElementById('toelichting'), v = t ? t.value.trim() : '';
      if (!v) { toonFout(t, 'Schrijf kort waar het verschil vandaan komt.'); return; }
      staat.toelichting = v; staat.verschil = 'klaar'; staat.melding = 'Toelichting opgeslagen. Het verschil blijft zichtbaar.';
      RK.herteken();
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target, w = t.getAttribute && t.getAttribute('data-wissel');
    if (!w) return;
    if (w === 'vergoeding') staat.vergoeding = t.checked;
    else if (w === 'blijven') staat.blijven = t.checked;
    else if (w.indexOf('rapport-') === 0) { staat.rapport[w.slice(8)] = t.type === 'checkbox' ? t.checked : t.value; staat.csvGelukt = null; }
    var id = t.id;
    RK.herteken();
    var n = id && document.getElementById(id); if (n) n.focus({ preventScroll: true });
  });
  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'doel') staat.doel = t.value;
    if (t.id === 'stand') tellerCheck(t);
    if (t.getAttribute('aria-invalid') === 'true') {
      t.removeAttribute('aria-invalid');
      var f = document.getElementById(t.id + '-fout'); if (f) f.remove();
    }
  });

  function naRender(id) {
    // Een tussentijdse update van de kern (zoals de status na verzending) mag de plek op het scherm niet kwijtraken.
    var achtergrond = id === laatsteRoute && Date.now() - laatsteKlik > 700;
    if (achtergrond) {
      var y = scrollY, f = focusId;
      setTimeout(function () {
        window.scrollTo(0, y);
        var el = f && document.getElementById(f);
        if (el) el.focus({ preventScroll: true });
      }, 0);
    }
    laatsteRoute = id;
    if (id !== 'rit-corrigeren') staat.toevoegen = false;
    if (id !== 'soort') staat.doel = '';
    if (id !== 'rapporten') staat.csvGelukt = null;
  }

  RK.start({ renderers: R, standaard: 'aanmelden', naam: 'Veldlogboek', naRender: naRender });
})();
