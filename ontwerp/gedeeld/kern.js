/*
 * RitKompas — gedeelde prototypekern (fase 1, alleen ontwerp).
 * Geen echte GPS, accounts, opslag, verzending of koppelingen.
 * Alle drie de ontwerprichtingen gebruiken deze kern, zodat inhoud en schermen gelijk zijn
 * en alleen de vormgeving verschilt.
 *
 * Vereist vooraf: voorbeelddata.js en willys.js.
 */
(function () {
  var D = window.RK_DATA;
  var RK = {};
  RK.data = D;

  /* ---------- Opmaak (Nederlands) ---------- */
  var nf1 = new Intl.NumberFormat('nl-NL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var nf0 = new Intl.NumberFormat('nl-NL', { maximumFractionDigits: 0 });
  var nfEuro = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });
  var DAG = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DAG_LANG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAAND = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  var MAAND_LANG = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  function dt(iso) { return new Date(iso.slice(0, 10) + 'T12:00:00'); }

  RK.fmt = {
    km: function (n) { return nf1.format(n) + ' km'; },          // 28,4 km
    getal1: function (n) { return nf1.format(n); },              // 28,4
    getal: function (n) { return nf0.format(n); },               // 48.346
    teller: function (n) { return nf0.format(n); },              // 48.346 (alleen echte tellerstanden)
    euro: function (n) { return nfEuro.format(n); },             // € 68,52
    datum: function (iso) { var d = dt(iso); return DAG[d.getDay()] + ' ' + d.getDate() + ' ' + MAAND[d.getMonth()]; },          // di 3 nov
    datumLang: function (iso) { var d = dt(iso); return DAG_LANG[d.getDay()] + ' ' + d.getDate() + ' ' + MAAND_LANG[d.getMonth()] + ' ' + d.getFullYear(); },
    datumKort: function (iso) { var d = dt(iso); return d.getDate() + ' ' + MAAND[d.getMonth()]; },                         // 3 nov
    maand: function (iso) { var d = dt(iso); return MAAND_LANG[d.getMonth()] + ' ' + d.getFullYear(); },
    duur: function (min) { min = Math.round(min); if (min < 60) return min + ' min'; return Math.floor(min / 60) + ' u ' + String(min % 60).padStart(2, '0') + ' min'; },
    minuten: function (start, eind) { var a = start.split(':'), b = eind.split(':'); return (+b[0] * 60 + +b[1]) - (+a[0] * 60 + +a[1]); }
  };

  /* ---------- Vaste begrippen ---------- */
  RK.SOORT = {
    zakelijk: { label: 'Zakelijk', uitleg: 'Telt mee voor de declaratie bij De Voetel.' },
    prive: { label: 'Privé', uitleg: 'Telt niet mee voor de declaratie.' },
    open: { label: 'Nog kiezen', uitleg: 'Nog geen keuze. Telt niet vanzelf als zakelijk.' }
  };

  // Status van een rit, in volgorde. 'controle' kan bij elke stap extra gelden.
  RK.STATUS = {
    opname: { label: 'Rit wordt opgenomen', kort: 'Opnemen', uitleg: 'GPS staat aan. Gaat door als het scherm op slot gaat.' },
    lokaal: { label: 'Lokaal bewaard', kort: 'Op iPhone', uitleg: 'Veilig bewaard op deze iPhone. Nog niet verstuurd.' },
    wacht: { label: 'Wacht op verzending', kort: 'Wacht', uitleg: 'Gaat vanzelf weg zodra er internet is. Nooit dubbel.' },
    ontvangen: { label: 'Centraal ontvangen', kort: 'Ontvangen', uitleg: 'Opgeslagen in je account. Zichtbaar in app en website.' },
    controle: { label: 'Controle nodig', kort: 'Controleren', uitleg: 'Hier moet je nog even naar kijken.' }
  };
  RK.STAPPEN_RIT = ['opname', 'lokaal', 'wacht', 'ontvangen'];

  RK.DECL_STATUS = {
    concept: { label: 'Voorbereid', uitleg: 'Nog niet verzonden. Je kunt alles nog controleren.' },
    verzonden: { label: 'Declaratie verzonden', uitleg: 'Verstuurd. Ontvangst is nog niet bevestigd.' },
    bevestigd: { label: 'Ontvangst bevestigd', uitleg: 'Alleen als er bewijs is, zoals een antwoordmail met kenmerk.' },
    mislukt: { label: 'Verzenden mislukt', uitleg: 'Niet aangekomen. Niets is dubbel verstuurd.' }
  };
  RK.STAPPEN_DECL = ['concept', 'verzonden', 'bevestigd'];

  RK.PROTOTYPE_TEKST = 'Prototype met voorbeeldgegevens. Geen echte GPS, inlog of verzending.';
  RK.KAART_TEKST = 'Kaartvoorbeeld, geen echte kaart';

  /* ---------- Schermen (zelfde lijst in elke richting) ---------- */
  RK.ROUTES = [
    { id: 'aanmelden', titel: 'Aanmelden', groep: 'Aanmelden' },
    { id: 'wachtwoord', titel: 'Wachtwoord vergeten', groep: 'Aanmelden' },
    { id: 'wachtwoord-verstuurd', titel: 'Wachtwoord: mail verstuurd', groep: 'Aanmelden' },
    { id: 'home', titel: 'Home vóór de rit', groep: 'Home' },
    { id: 'home-rit', titel: 'Home tijdens de rit', groep: 'Home' },
    { id: 'home-na', titel: 'Home na de rit', groep: 'Home' },
    { id: 'soort', titel: 'Privé of zakelijk kiezen', groep: 'Home' },
    { id: 'ritten', titel: 'Rittenlijst', groep: 'Ritten' },
    { id: 'rit', titel: 'Ritdetail', groep: 'Ritten' },
    { id: 'rit-corrigeren', titel: 'Rit corrigeren', groep: 'Ritten' },
    { id: 'route', titel: 'Route plannen', groep: 'Ritten' },
    { id: 'declaratie', titel: 'Declaratie De Voetel', groep: 'Declaratie' },
    { id: 'declaratie-verzenden', titel: 'Declaratie controleren en verzenden', groep: 'Declaratie' },
    { id: 'rapporten', titel: 'Rapporten downloaden', groep: 'Declaratie' },
    { id: 'aanlevering', titel: 'Automatisch aanleveren (later)', groep: 'Declaratie' },
    { id: 'jeep', titel: 'Mijn Jeep', groep: 'Mijn Jeep' },
    { id: 'tellerstand', titel: 'Tellerstand invoeren', groep: 'Mijn Jeep' },
    { id: 'instellingen', titel: 'Instellingen', groep: 'Instellingen' },
    { id: 'adressen', titel: 'Adressen', groep: 'Instellingen' },
    { id: 'leeg', titel: 'Leeg: nog geen ritten', groep: 'Toestanden' },
    { id: 'offline', titel: 'Offline', groep: 'Toestanden' },
    { id: 'laden', titel: 'Laden', groep: 'Toestanden' },
    { id: 'fout', titel: 'Fout bij verzenden', groep: 'Toestanden' },
    { id: 'herstel', titel: 'Hersteld', groep: 'Toestanden' }
  ];
  RK.route = function (id) { for (var i = 0; i < RK.ROUTES.length; i++) if (RK.ROUTES[i].id === id) return RK.ROUTES[i]; return null; };

  /* ---------- Weergavevorm: iPhone-app of website ---------- */
  var params = new URLSearchParams(location.search);
  RK.schoon = params.get('schoon') === '1';          // voor schermafdrukken: geen beoordelingsbalk, vaste tijden
  var vorm = params.get('vorm');
  if (!vorm) { try { vorm = sessionStorage.getItem('rk-vorm'); } catch (e) { vorm = null; } }
  if (vorm !== 'web') vorm = 'app';
  RK.vorm = function () { return RK.isBreed() ? 'web' : vorm; };   // breed scherm is altijd de website
  RK.setVorm = function (v) { vorm = v === 'web' ? 'web' : 'app'; try { sessionStorage.setItem('rk-vorm', vorm); } catch (e) {} herteken(); };
  RK.isBreed = function () { return window.matchMedia('(min-width: 1024px)').matches; };
  RK.offline = false;

  /* ---------- Ritten en berekeningen ---------- */
  RK.ritById = function (id) {
    if (id === 'nieuw') return RK.rit.nieuw;
    for (var i = 0; i < D.ritten.length; i++) if (D.ritten[i].id === id) return D.ritten[i];
    return null;
  };
  RK.adres = function (naam) { for (var i = 0; i < D.adressen.length; i++) if (D.adressen[i].naam === naam) return D.adressen[i]; return null; };

  // filter: { maand: '2026-11', soort: 'zakelijk'|'prive'|'open'|'alle', status: 'controle' }
  RK.ritten = function (filter) {
    filter = filter || {};
    var lijst = D.ritten.slice();
    if (RK.rit.nieuw) lijst.push(RK.rit.nieuw);
    return lijst.filter(function (r) {
      if (filter.maand && r.datum.slice(0, 7) !== filter.maand) return false;
      if (filter.soort && filter.soort !== 'alle' && r.soort !== filter.soort) return false;
      if (filter.status && r.status !== filter.status) return false;
      return true;
    }).sort(function (a, b) { return (b.datum + b.start).localeCompare(a.datum + a.start); });
  };

  RK.totalen = function (lijst) {
    var t = { aantal: lijst.length, km: 0, zakelijk: 0, prive: 0, open: 0, aantalZakelijk: 0, aantalPrive: 0, aantalOpen: 0, controle: 0, nietVerstuurd: 0 };
    lijst.forEach(function (r) {
      t.km += r.km;
      if (r.soort === 'zakelijk') { t.zakelijk += r.km; t.aantalZakelijk++; }
      else if (r.soort === 'prive') { t.prive += r.km; t.aantalPrive++; }
      else { t.open += r.km; t.aantalOpen++; }
      if (r.status === 'controle') t.controle++;
      if (r.status === 'lokaal' || r.status === 'wacht') t.nietVerstuurd++;
    });
    ['km', 'zakelijk', 'prive', 'open'].forEach(function (k) { t[k] = Math.round(t[k] * 10) / 10; });
    return t;
  };

  // Eerdere maanden: synthetische totalen (geen ritdetails in het prototype)
  RK.maandTotalen = function () {
    var nov = RK.totalen(RK.ritten({ maand: '2026-11' }));
    return [
      { maand: '2026-09', label: 'sep', zakelijk: 402.0, prive: 131.5, open: 0 },
      { maand: '2026-10', label: 'okt', zakelijk: 418.6, prive: 119.4, open: 0 },
      { maand: '2026-11', label: 'nov', zakelijk: nov.zakelijk, prive: nov.prive, open: nov.open }
    ];
  };

  // Aansluiting met de kilometerteller tussen de twee laatste controles.
  // Verschil wordt alleen getoond, nooit verdeeld of aangevuld.
  RK.aansluiting = function () {
    var c = D.tellerControles; // nieuwste eerst
    var eind = c[0], begin = c[1];
    var lijst = D.ritten.filter(function (r) { return r.datum > begin.datum && r.datum <= eind.datum; });
    var gps = Math.round(lijst.reduce(function (a, r) { return a + r.km; }, 0) * 10) / 10;
    var teller = eind.stand - begin.stand;
    var sinds = D.ritten.filter(function (r) { return r.datum > eind.datum; });
    var gpsSinds = Math.round(sinds.reduce(function (a, r) { return a + r.km; }, 0) * 10) / 10;
    return {
      begin: begin, eind: eind, tellerKm: teller, gpsKm: gps, verschil: Math.round((teller - gps) * 10) / 10,
      aantalRitten: lijst.length, gpsSindsControle: gpsSinds,
      uitleg: 'GPS-afstand is een benadering. De teller is leidend. Een verschil wordt nooit vanzelf verdeeld.'
    };
  };

  RK.tarief = function (datum) {
    var t = D.vergoeding.tarieven;
    for (var i = 0; i < t.length; i++) if (datum >= t[i].van && datum <= t[i].tot) return t[i];
    return null;
  };

  // Overzicht voor de declaratie van een maand, met waarschuwingen vóór verzending.
  RK.declaratie = function (maand) {
    maand = maand || '2026-11';
    var lijst = RK.ritten({ maand: maand });
    var t = RK.totalen(lijst);
    var zak = lijst.filter(function (r) { return r.soort === 'zakelijk'; });
    var tarief = RK.tarief(maand + '-15');
    var w = [];
    lijst.forEach(function (r) {
      if (r.soort === 'open') w.push({ soort: 'open', rit: r.id, tekst: 'Rit ' + RK.fmt.datum(r.datum) + ' ' + r.van + ' → ' + r.naar + ': nog privé of zakelijk kiezen' });
    });
    lijst.forEach(function (r) {
      if (r.gps === 'gat') w.push({ soort: 'gps', rit: r.id, tekst: 'Rit ' + RK.fmt.datum(r.datum) + ': GPS-gat van ca. ' + RK.fmt.km(r.gatKm) + ', niet aangevuld' });
    });
    var a = RK.aansluiting();
    if (a.eind.datum.slice(0, 7) === maand && Math.abs(a.verschil) >= 1) {
      w.push({ soort: 'teller', ga: 'jeep', tekst: RK.fmt.km(Math.abs(a.verschil)) + ' verschil met de kilometerteller' });
    }
    lijst.forEach(function (r) {
      if (r.status === 'lokaal' || r.status === 'wacht') w.push({ soort: 'wacht', rit: r.id, tekst: 'Rit ' + RK.fmt.datum(r.datum) + ' staat nog alleen op de iPhone' });
    });
    if (!D.voertuig.kenteken) w.push({ soort: 'kenteken', ga: 'instellingen', tekst: 'Kenteken ontbreekt' });
    return {
      maand: maand, periode: RK.fmt.maand(maand + '-01'), ritten: zak, alleRitten: lijst, totalen: t,
      zakelijkKm: t.zakelijk, aantalZakelijk: zak.length,
      vergoedingAan: D.vergoeding.aan, tarief: tarief,
      bedrag: tarief ? Math.round(t.zakelijk * tarief.bedrag * 100) / 100 : null,
      waarschuwingen: w, klaar: w.length === 0,
      nummer: 'RK-' + maand + '-v1'
    };
  };

  /* ---------- Export (CSV, Excel-geschikt) ---------- */
  RK.csv = function (lijst, opties) {
    opties = opties || {};
    var kol = ['Datum', 'Vertrek', 'Aankomst', 'Van', 'Naar', 'Afstand GPS (km)', 'Soort', 'Doel', 'Bestuurder', 'Kenteken', 'Status', 'Opmerking'];
    if (opties.vergoeding) kol.push('Tarief per km', 'Bedrag');
    var rijen = [['RitKompas voorbeeldexport - synthetische gegevens, niet echt'], kol];
    lijst.slice().reverse().forEach(function (r) {
      var t = RK.tarief(r.datum);
      var rij = [r.datum, r.start, r.eind, r.van, r.naar, RK.fmt.getal1(r.km), RK.SOORT[r.soort].label, r.doel || '', r.bestuurder || '', D.voertuig.kenteken,
        RK.STATUS[r.status].label, r.gps === 'gat' ? 'GPS-gat ca. ' + RK.fmt.getal1(r.gatKm) + ' km, niet aangevuld' : ''];
      if (opties.vergoeding) rij.push(t && r.soort === 'zakelijk' ? RK.fmt.euro(t.bedrag) : '', t && r.soort === 'zakelijk' ? RK.fmt.euro(Math.round(r.km * t.bedrag * 100) / 100) : '');
      rijen.push(rij);
    });
    return '﻿' + rijen.map(function (r) {
      return r.map(function (v) { v = String(v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';');
    }).join('\r\n');
  };

  // Probeert een bestand te downloaden. Geeft false terug als de omgeving dat blokkeert
  // (bijvoorbeeld in de beoordelingsweergave); toon dan zelf de tekst als voorbeeld.
  RK.probeerDownload = function (naam, mime, tekst) {
    try {
      var blob = new Blob([tekst], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = naam; document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
      return !(window.self !== window.top); // in een ingesloten weergave werkt het vaak niet
    } catch (e) { return false; }
  };

  /* ---------- Kaartvoorbeeld (SVG, geen echte kaart) ---------- */
  var PLEK = {
    'Thuis': [118, 156], 'Familie': [330, 66], 'Sportclub': [150, 118], 'Bouwmarkt': [212, 184],
    'Klant Noord': [286, 40], 'Klant Zuid': [338, 222], 'Leverancier': [236, 120]
  };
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

  /*
   * RK.kaart(rit, opties) -> SVG-tekst. Stijl via CSS-variabelen:
   *  --kaart-grond --kaart-water --kaart-bos --kaart-bebouwing --kaart-weg --kaart-weg-hoofd
   *  --kaart-gps --kaart-berekend --kaart-gat --kaart-punt --kaart-punt-rand --kaart-tekst --kaart-contour
   * opties: { berekend: bool  (toon berekende route gestippeld, ter vergelijking)
   *           alleenBerekend: bool (routeplanner: alleen berekende route)
   *           topo: bool (hoogtelijnen), labels: bool (plaatsnamen), klasse: '' , titel: '' }
   * Opgenomen GPS-route = doorgetrokken lijn. Berekende route = gestippeld. GPS-gat = open plek met eindpunten.
   */
  RK.kaart = function (rit, opties) {
    opties = opties || {};
    var van = rit ? rit.van : opties.van, naar = rit ? rit.naar : opties.naar;
    var sleutel = (rit ? rit.id : 'plan') + van + naar;
    var pts = routePunten(van, naar, sleutel, 1);
    var ber = routePunten(van, naar, sleutel + 'b', 0.5);
    var titel = opties.titel || ('Kaartvoorbeeld van ' + van + ' naar ' + naar);
    var s = '<svg class="rk-kaart' + (opties.klasse ? ' ' + opties.klasse : '') + '" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + titel + '" xmlns="http://www.w3.org/2000/svg">';
    s += '<rect class="rk-kaart-grond" width="400" height="260" fill="var(--kaart-grond, #ebe6da)"/>';
    s += '<path class="rk-kaart-bos" d="M0,0 L70,0 C80,30 60,52 30,60 C15,64 0,58 0,50 Z M360,120 C380,110 400,118 400,130 L400,190 C380,196 362,178 356,160 C352,146 350,128 360,120 Z" fill="var(--kaart-bos, #dfe3cf)"/>';
    s += '<path class="rk-kaart-water" d="M0,214 C40,200 70,226 112,220 C150,214 170,236 200,260 L0,260 Z" fill="var(--kaart-water, #cfdde3)"/>';
    if (opties.topo) {
      var c = '';
      for (var k = 0; k < 7; k++) {
        c += '<ellipse cx="' + (250 + k * 2) + '" cy="' + (118 - k) + '" rx="' + (30 + k * 22) + '" ry="' + (18 + k * 14) + '" />';
      }
      s += '<g class="rk-kaart-contour" fill="none" stroke="var(--kaart-contour, rgba(0,0,0,.12))" stroke-width="1">' + c + '</g>';
    }
    s += '<g class="rk-kaart-bebouwing" fill="var(--kaart-bebouwing, #ddd6c6)">';
    Object.keys(PLEK).forEach(function (n) { var p = PLEK[n]; s += '<rect x="' + (p[0] - 14) + '" y="' + (p[1] - 10) + '" width="28" height="20" rx="4"/>'; });
    s += '</g>';
    s += '<g class="rk-kaart-wegen" fill="none" stroke-linecap="round">';
    s += '<path class="rk-kaart-weg-hoofd" d="M-10,150 C90,140 180,100 240,118 C300,136 340,90 410,70" stroke="var(--kaart-weg-hoofd, #fff)" stroke-width="7"/>';
    s += '<path class="rk-kaart-weg" d="M120,270 C126,200 112,120 150,60 C170,28 230,20 290,-10 M200,270 C214,220 236,160 236,120 M236,120 C280,150 320,200 360,270 M0,90 C60,96 120,118 150,118" stroke="var(--kaart-weg, #f6f2ea)" stroke-width="4"/>';
    s += '</g>';
    if (!opties.alleenBerekend && rit) {
      if (rit.gps === 'gat') {
        var g1 = 13, g2 = 17;
        s += '<polyline class="rk-route-gps" points="' + lijn(pts.slice(0, g1 + 1)) + '" fill="none" stroke="var(--kaart-gps, #2d4f8a)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
        s += '<polyline class="rk-route-gps" points="' + lijn(pts.slice(g2)) + '" fill="none" stroke="var(--kaart-gps, #2d4f8a)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
        [pts[g1], pts[g2]].forEach(function (p) {
          s += '<circle class="rk-route-gat-eind" cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="var(--kaart-grond, #ebe6da)" stroke="var(--kaart-gat, #b3261e)" stroke-width="3"/>';
        });
        var m = pts[15];
        s += '<g class="rk-route-gat-label"><rect x="' + (m[0] - 46) + '" y="' + (m[1] - 30) + '" width="92" height="20" rx="4" fill="var(--kaart-gat, #b3261e)"/><text x="' + m[0] + '" y="' + (m[1] - 16) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#fff" font-family="inherit">GPS-gat ' + RK.fmt.getal1(rit.gatKm) + ' km</text></g>';
      } else {
        s += '<polyline class="rk-route-gps" points="' + lijn(pts) + '" fill="none" stroke="var(--kaart-gps, #2d4f8a)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';
      }
    }
    if (opties.berekend || opties.alleenBerekend) {
      s += '<polyline class="rk-route-berekend" points="' + lijn(ber) + '" fill="none" stroke="var(--kaart-berekend, #8a5a00)" stroke-width="4" stroke-dasharray="2 9" stroke-linecap="round"/>';
    }
    var a = pts[0], b = pts[pts.length - 1];
    s += '<circle class="rk-punt-start" cx="' + a[0] + '" cy="' + a[1] + '" r="8" fill="var(--kaart-punt, #1f2326)" stroke="var(--kaart-punt-rand, #fff)" stroke-width="3"/>';
    s += '<rect class="rk-punt-eind" x="' + (b[0] - 8) + '" y="' + (b[1] - 8) + '" width="16" height="16" rx="3" fill="var(--kaart-punt, #1f2326)" stroke="var(--kaart-punt-rand, #fff)" stroke-width="3"/>';
    if (opties.labels !== false) {
      s += '<g class="rk-kaart-label" font-size="12" font-weight="700" font-family="inherit" fill="var(--kaart-tekst, #1f2326)" paint-order="stroke" stroke="var(--kaart-grond, #ebe6da)" stroke-width="4" stroke-linejoin="round">';
      s += '<text x="' + (a[0] + 12) + '" y="' + (a[1] + 22) + '">' + van + '</text>';
      s += '<text x="' + (b[0] + (b[0] > 300 ? -12 : 12)) + '" y="' + (b[1] + (b[1] < 60 ? 26 : -14)) + '" text-anchor="' + (b[0] > 300 ? 'end' : 'start') + '">' + naar + '</text>';
      s += '</g>';
    }
    s += '</svg>';
    return s;
  };

  // Voorbeeld-routeaanwijzingen voor de routeplanner (verzonnen, ter illustratie)
  RK.routeAanwijzingen = [
    { pijl: 'rechtdoor', tekst: 'Vertrek via de Voorbeeldlaan', km: 0.4 },
    { pijl: 'rechts', tekst: 'Rechtsaf naar de provinciale weg', km: 2.6 },
    { pijl: 'rechtdoor', tekst: 'Volg de provinciale weg', km: 31.8 },
    { pijl: 'links', tekst: 'Linksaf richting Zuidstad', km: 9.2 },
    { pijl: 'aankomst', tekst: 'Aankomst Klant Zuid, Zuiderkade 40', km: 2.1 }
  ];

  RK.willys = function (opts) { return window.RKWillys ? window.RKWillys(opts) : ''; };

  /* ---------- Ritopname (gesimuleerd) ---------- */
  RK.rit = { actief: false, startMs: 0, nieuw: null };
  var VAST_MIN = 23, VAST_SEC = 14, VAST_KM = 18.6; // vaste waarden voor schermafdrukken en directe link
  RK.ritLive = function () {
    var sec;
    if (RK.schoon || !RK.rit.actief) sec = VAST_MIN * 60 + VAST_SEC;
    else sec = Math.floor((Date.now() - RK.rit.startMs) / 1000);
    var km = (RK.schoon || !RK.rit.actief) ? VAST_KM : Math.round(sec * 0.0145 * 10) / 10;
    var m = Math.floor(sec / 60), s = sec % 60;
    return { seconden: sec, minuten: m, km: km, duur: m + ':' + String(s).padStart(2, '0'), kmTekst: RK.fmt.getal1(km) };
  };
  RK.startRit = function () {
    RK.rit.actief = true; RK.rit.startMs = Date.now() - (5 * 1000); RK.rit.nieuw = null;
    RK.ga('home-rit');
  };
  RK.stopRit = function () {
    var live = RK.ritLive();
    var nu = new Date();
    var eind = String(nu.getHours()).padStart(2, '0') + ':' + String(nu.getMinutes()).padStart(2, '0');
    var startD = new Date(nu.getTime() - live.seconden * 1000);
    var start = String(startD.getHours()).padStart(2, '0') + ':' + String(startD.getMinutes()).padStart(2, '0');
    if (RK.schoon) { start = '07:51'; eind = '08:14'; }
    RK.rit.actief = false;
    RK.rit.nieuw = { id: 'nieuw', datum: D.vandaag, van: 'Thuis', naar: 'Klant Noord', start: start, eind: eind,
      km: Math.max(live.km, 0.1), soort: 'open', status: 'lokaal', gps: 'volledig', bestuurder: D.gebruiker.voornaam,
      suggestie: { soort: 'zakelijk', reden: 'Klant Noord staat bij je zakelijke adressen' } };
    RK.ga('home-na');
  };
  RK.zorgNieuweRit = function () {
    if (!RK.rit.nieuw) {
      RK.rit.nieuw = { id: 'nieuw', datum: D.vandaag, van: 'Thuis', naar: 'Klant Noord', start: '07:51', eind: '08:14',
        km: VAST_KM, soort: 'open', status: 'lokaal', gps: 'volledig', bestuurder: D.gebruiker.voornaam,
        suggestie: { soort: 'zakelijk', reden: 'Klant Noord staat bij je zakelijke adressen' } };
    }
    return RK.rit.nieuw;
  };
  // Keuze privé/zakelijk voor de nieuwe rit (of een bestaande rit via id)
  RK.kiesSoort = function (soort, ritId, doel) {
    var r = ritId && ritId !== 'nieuw' ? RK.ritById(ritId) : RK.zorgNieuweRit();
    if (!r) return;
    r.soort = soort;
    if (doel) r.doel = doel;
    if (r.id === 'nieuw') {
      r.status = 'wacht';
      if (!RK.offline) setTimeout(function () { if (r.status === 'wacht') { r.status = 'ontvangen'; herteken(); } }, RK.schoon ? 0 : 1400);
    } else if (r.status === 'controle' && r.gps !== 'gat') {
      r.status = 'ontvangen';
    }
  };

  /* ---------- Geselecteerde rit en filters (alleen in het geheugen) ---------- */
  var geselecteerd = 'r12';
  RK.selecteer = function (id) { if (RK.ritById(id)) geselecteerd = id; };
  RK.geselecteerd = function () { return RK.ritById(geselecteerd) || RK.ritById('r12'); };
  RK.filter = { maand: '2026-11', soort: 'alle' };

  /* ---------- Router ---------- */
  var cfg = null, acties = {};
  RK.actie = function (naam, fn) { acties[naam] = fn; };
  RK.huidig = function () {
    var id = location.hash.replace(/^#/, '');
    return cfg && cfg.renderers[id] ? id : (cfg ? cfg.standaard : 'aanmelden');
  };
  RK.ga = function (id) {
    if (location.hash === '#' + id) herteken(); else location.hash = id;
  };
  function herteken() {
    if (!cfg) return;
    var id = RK.huidig();
    var route = RK.route(id) || { id: id, titel: id };
    if (id === 'home-rit' && !RK.rit.actief && !RK.schoon) { RK.rit.actief = true; RK.rit.startMs = Date.now() - (VAST_MIN * 60 + VAST_SEC) * 1000; }
    if ((id === 'home-na' || id === 'soort') && !RK.rit.nieuw) RK.zorgNieuweRit();
    RK.offline = id === 'offline' || id === 'fout' ? true : RK.offline && id !== 'herstel';
    var html = cfg.renderers[id]({ route: route, vorm: RK.vorm(), breed: RK.isBreed() });
    cfg.root.innerHTML = html;
    document.title = route.titel + ' · RitKompas ' + (cfg.naam || '');
    document.documentElement.setAttribute('data-scherm', id);
    document.documentElement.setAttribute('data-vorm', RK.vorm());
    if (cfg.naRender) cfg.naRender(id);
    werkLiveBij();
    if (!herteken.stil) {
      window.scrollTo(0, 0);
      var h = cfg.root.querySelector('h1');
      if (h && document.activeElement && document.activeElement !== document.body) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    if (paneel) tekenPaneel();
  }
  RK.herteken = function () { herteken.stil = true; herteken(); herteken.stil = false; };

  function werkLiveBij() {
    var l = RK.ritLive();
    document.querySelectorAll('[data-live="duur"]').forEach(function (e) { e.textContent = l.duur; });
    document.querySelectorAll('[data-live="km"]').forEach(function (e) { e.textContent = l.kmTekst; });
    document.querySelectorAll('[data-live="minuten"]').forEach(function (e) { e.textContent = l.minuten; });
  }
  setInterval(function () { if (RK.rit.actief && !RK.schoon) werkLiveBij(); }, 1000);

  /*
   * RK.start({ root, renderers: { id: function(ctx) { return '<html>' } }, standaard, naam, naRender })
   * Klikken: data-ga="ritten" (naar scherm), data-rit="r12" (kies rit, gaat naar data-ga of 'rit'),
   *          data-actie="start-rit|stop-rit|kies-soort|vorm|offline|online|..." met data-soort / data-waarde.
   */
  RK.start = function (c) {
    cfg = c;
    cfg.root = cfg.root || document.getElementById('app');
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-ga]:not(form),[data-rit],[data-actie]');
      if (!el || el.closest('.rk-review')) return;
      if (el.tagName === 'A' && el.getAttribute('href') && el.getAttribute('href').charAt(0) !== '#') return;
      var actie = el.getAttribute('data-actie');
      if (actie) {
        e.preventDefault();
        if (acties[actie]) { acties[actie](el, e); return; }
        if (actie === 'start-rit') return RK.startRit();
        if (actie === 'stop-rit') return RK.stopRit();
        if (actie === 'kies-soort') { RK.kiesSoort(el.getAttribute('data-soort'), el.getAttribute('data-rit') || 'nieuw'); return RK.ga(el.getAttribute('data-ga') || 'home-na'); }
        if (actie === 'vorm') return RK.setVorm(el.getAttribute('data-waarde'));
      }
      var rit = el.getAttribute('data-rit');
      if (rit) { e.preventDefault(); RK.selecteer(rit); return RK.ga(el.getAttribute('data-ga') || 'rit'); }
      var ga = el.getAttribute('data-ga');
      if (ga) { e.preventDefault(); RK.ga(ga); }
    });
    document.addEventListener('submit', function (e) { e.preventDefault(); var f = e.target; var ga = f.getAttribute('data-ga'); if (ga) RK.ga(ga); });
    window.addEventListener('hashchange', herteken);
    window.matchMedia('(min-width: 1024px)').addEventListener('change', function () { RK.herteken(); });
    if (!RK.schoon) bouwBeoordeling();
    herteken();
  };

  /* ---------- Beoordelingsbalk (hoort NIET bij de app) ---------- */
  var paneel = null;
  function bouwBeoordeling() {
    var st = document.createElement('style');
    st.textContent =
      '.rk-review-knop{position:fixed;left:0;top:50%;transform:translateY(-50%);z-index:9999;writing-mode:vertical-rl;rotate:180deg;' +
      'font:600 12px/1 -apple-system,system-ui,sans-serif;letter-spacing:.06em;background:#111;color:#fff;border:0;border-radius:0 8px 8px 0;' +
      'padding:12px 7px;min-height:44px;cursor:pointer;opacity:.82;margin-left:env(safe-area-inset-left,0px)}' +
      '.rk-review-knop:focus-visible{outline:3px solid #ffbf47;outline-offset:2px;opacity:1}' +
      '.rk-review{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:flex;justify-content:flex-start}' +
      '.rk-review[hidden]{display:none}' +
      '.rk-review-in{background:#fff;color:#111;width:min(340px,88vw);height:100%;overflow:auto;padding:16px 16px calc(24px + env(safe-area-inset-bottom,0px));' +
      'padding-top:calc(16px + env(safe-area-inset-top,0px));font:15px/1.4 -apple-system,system-ui,sans-serif;box-shadow:4px 0 24px rgba(0,0,0,.3)}' +
      '.rk-review-in h2{font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:#555;margin:18px 0 6px}' +
      '.rk-review-in p{margin:0 0 8px;color:#444;font-size:13px}' +
      '.rk-review-in a,.rk-review-in button{display:block;width:100%;text-align:left;font:inherit;color:#111;background:none;border:0;border-radius:8px;padding:10px 10px;min-height:44px;text-decoration:none;cursor:pointer}' +
      '.rk-review-in a:hover,.rk-review-in button:hover{background:#f0f0f0}' +
      '.rk-review-in a[aria-current="page"]{background:#111;color:#fff}' +
      '.rk-review-in .rk-r-vorm{display:flex;gap:6px}.rk-review-in .rk-r-vorm button{text-align:center;border:1px solid #bbb}' +
      '.rk-review-in .rk-r-vorm button[aria-pressed="true"]{background:#111;color:#fff;border-color:#111}' +
      '.rk-review-in .rk-r-sluit{position:sticky;top:0;background:#fff;border:1px solid #bbb;text-align:center;font-weight:600}';
    document.head.appendChild(st);
    var knop = document.createElement('button');
    knop.className = 'rk-review-knop'; knop.type = 'button'; knop.textContent = 'Schermen';
    knop.setAttribute('aria-label', 'Beoordeling: alle schermen tonen. Hoort niet bij de app.');
    document.body.appendChild(knop);
    paneel = document.createElement('div');
    paneel.className = 'rk-review'; paneel.hidden = true; paneel.setAttribute('role', 'dialog'); paneel.setAttribute('aria-label', 'Beoordeling: schermen kiezen');
    document.body.appendChild(paneel);
    knop.addEventListener('click', function () { tekenPaneel(); paneel.hidden = false; var b = paneel.querySelector('button'); if (b) b.focus(); });
    paneel.addEventListener('click', function (e) {
      if (e.target === paneel || e.target.closest('.rk-r-sluit')) { paneel.hidden = true; knop.focus(); return; }
      var v = e.target.closest('[data-r-vorm]'); if (v) { RK.setVorm(v.getAttribute('data-r-vorm')); tekenPaneel(); return; }
      var a = e.target.closest('a[href^="#"]'); if (a) { paneel.hidden = true; }
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !paneel.hidden) { paneel.hidden = true; knop.focus(); } });
  }
  function tekenPaneel() {
    var huidig = RK.huidig(), groepen = {}, volgorde = [];
    RK.ROUTES.forEach(function (r) { if (!groepen[r.groep]) { groepen[r.groep] = []; volgorde.push(r.groep); } groepen[r.groep].push(r); });
    var h = '<div class="rk-review-in"><button class="rk-r-sluit" type="button">Sluiten</button>' +
      '<p style="margin-top:12px"><strong>Beoordeling</strong>. Dit menu hoort niet bij de app. Alles is voorbeeld.</p>' +
      '<a href="../index.html">← Terug naar het overzicht</a>' +
      '<h2>Weergave</h2><div class="rk-r-vorm"><button type="button" data-r-vorm="app" aria-pressed="' + (vorm === 'app') + '">iPhone-app</button>' +
      '<button type="button" data-r-vorm="web" aria-pressed="' + (vorm === 'web') + '">Mobiele site</button></div>' +
      (RK.isBreed() ? '<p>Breed scherm: dit is de desktopwebsite.</p>' : '');
    volgorde.forEach(function (g) {
      h += '<h2>' + g + '</h2>';
      groepen[g].forEach(function (r) { h += '<a href="#' + r.id + '"' + (r.id === huidig ? ' aria-current="page"' : '') + '>' + r.titel + '</a>'; });
    });
    paneel.innerHTML = h + '</div>';
  }

  window.RK = RK;
})();
