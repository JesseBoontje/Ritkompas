/*
 * Willys MB (1941-1945), linker zijaanzicht. Eigen tekening voor RitKompas.
 * Maten op schaal uit de bekende hoofdmaten: lengte ca. 3,36 m, wielbasis 80 inch (2,03 m),
 * hoogte met opgezette voorruit ca. 1,77 m, banden 6.00-16 (diameter ca. 72 cm).
 * Bewust weggelaten: merklogo's, legermarkeringen, gereedschap en jerrycan
 * (geen details tekenen die we niet per voertuig kunnen controleren).
 *
 * Gebruik: RKWillys({ stijl: 'lijn' | 'silhouet', titel: 'tekst voor schermlezer', klasse: '' })
 * Kleuren: currentColor voor lijnen/vlakken. Optionele CSS-variabelen:
 *   --willys-vul     vulkleur carrosserie in lijnstijl (standaard: none)
 *   --willys-detail  kleur van velgen/details in silhouetstijl (standaard: achtergrond, transparant)
 */
(function () {
  var S = 4; // 1 inch = 4 eenheden
  var TOP = 74; // bovenkant tekening in inch
  function X(x) { return +(x * S).toFixed(1); }
  function Y(h) { return +((TOP - h) * S).toFixed(1); }
  function P(x, h) { return X(x) + ',' + Y(h); }

  function wiel(cx, r, stijl) {
    var c = P(cx, r).split(',');
    var out = '';
    var R = r * S;
    var tread = '';
    for (var i = 0; i < 28; i++) {
      var a = (i / 28) * Math.PI * 2;
      var x1 = +c[0] + Math.cos(a) * (R - 5.5), y1 = +c[1] + Math.sin(a) * (R - 5.5);
      var x2 = +c[0] + Math.cos(a) * R, y2 = +c[1] + Math.sin(a) * R;
      tread += 'M' + x1.toFixed(1) + ',' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ',' + y2.toFixed(1);
    }
    var lugs = '';
    for (var j = 0; j < 5; j++) {
      var b = (j / 5) * Math.PI * 2 - Math.PI / 2;
      lugs += '<circle cx="' + (+c[0] + Math.cos(b) * 20).toFixed(1) + '" cy="' + (+c[1] + Math.sin(b) * 20).toFixed(1) + '" r="2.4"/>';
    }
    if (stijl === 'silhouet') {
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + R + '" fill="currentColor"/>';
      out += '<g fill="var(--willys-detail, transparent)" stroke="none">';
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (8 * S) + '"/>';
      out += '</g>';
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (6.6 * S) + '" fill="currentColor"/>';
      out += '<g fill="var(--willys-detail, transparent)">' + lugs + '</g>';
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (3.2 * S) + '" fill="var(--willys-detail, transparent)"/>';
    } else {
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + R + '" fill="var(--willys-vul, none)"/>';
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (R - 5.5) + '" fill="none"/>';
      out += '<path d="' + tread + '" stroke-width="1.6"/>';
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (8 * S) + '" fill="none"/>';
      out += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + (3.2 * S) + '" fill="none"/>';
      out += '<g fill="currentColor" stroke="none">' + lugs + '</g>';
    }
    return out;
  }

  function RKWillys(opts) {
    opts = opts || {};
    var stijl = opts.stijl === 'silhouet' ? 'silhouet' : 'lijn';
    var titel = opts.titel || 'Tekening van een Willys MB uit 1941-1945, zijaanzicht';
    var klasse = opts.klasse ? ' class="' + opts.klasse + '"' : '';
    var vul = stijl === 'silhouet' ? 'currentColor' : 'var(--willys-vul, none)';

    // Carrosseriebak met instapuitsparing en rechte wielkast achter
    var bak = 'M' + P(42, 19.5) + ' L' + P(42, 40.6) + ' L' + P(46, 40.6) +
      ' C' + P(50, 40.4) + ' ' + P(52, 28.6) + ' ' + P(62, 27.6) +
      ' C' + P(72, 26.8) + ' ' + P(75, 37.6) + ' ' + P(82, 37.6) +
      ' L' + P(124, 37.6) + ' L' + P(124, 19.5) + ' L' + P(116.5, 19.5) + ' L' + P(116.5, 28) +
      ' C' + P(116.5, 31.4) + ' ' + P(114.6, 32) + ' ' + P(111.6, 32) +
      ' L' + P(90.4, 32) + ' C' + P(87.4, 32) + ' ' + P(85.5, 31.4) + ' ' + P(85.5, 28) +
      ' L' + P(85.5, 19.5) + ' Z';
    // Platte motorkap met grille-front
    var kap = 'M' + P(8, 22) + ' L' + P(8, 39.6) + ' Q' + P(8, 40.5) + ' ' + P(9.2, 40.5) +
      ' L' + P(42, 41.2) + ' L' + P(42, 30) + ' L' + P(9, 30) + ' L' + P(9, 22) + ' Z';
    // Plat voorspatbord met schuin aflopend achterstuk
    var spatbord = 'M' + P(6.6, 29.6) + ' L' + P(6.6, 31.4) + ' Q' + P(6.6, 32.6) + ' ' + P(8, 32.6) + ' L' + P(38, 32.6) +
      ' C' + P(41.6, 32.6) + ' ' + P(44, 27) + ' ' + P(45, 19.5) +
      ' L' + P(37.8, 19.5) + ' Q' + P(37.6, 26) + ' ' + P(35.6, 30) + ' Z';
    // Voorruitframe (rechtop)
    var ruit = 'M' + P(45, 40.6) + ' L' + P(47.4, 69.6) + ' L' + P(49.4, 69.6) + ' L' + P(47.2, 40.6) + ' Z';
    var ruitSteun = 'M' + P(47.6, 44) + ' L' + P(52, 41);
    // Stuurkolom en stuur (bijna op de kant gezien)
    var kolom = 'M' + P(44, 36.5) + ' L' + P(55.4, 46.2);
    // Stoelruggen
    var stoel = 'M' + P(63, 33) + ' L' + P(63.8, 45.6) + ' Q' + P(64, 46.6) + ' ' + P(65.2, 46.6) +
      ' L' + P(67.6, 46.6) + ' Q' + P(68.6, 46.6) + ' ' + P(68.4, 45.4) + ' L' + P(67.4, 33);
    var achterbank = 'M' + P(104, 37.6) + ' L' + P(104.6, 42.6) + ' Q' + P(104.8, 43.4) + ' ' + P(105.8, 43.4) +
      ' L' + P(108.4, 43.4) + ' Q' + P(109.4, 43.4) + ' ' + P(109.2, 42.4) + ' L' + P(108.6, 37.6);
    // Reservewiel op het achterpaneel (op de kant gezien)
    var reserve = 'M' + P(124.4, 25) + ' Q' + P(124.4, 22) + ' ' + P(127.4, 22) + ' Q' + P(130.6, 22) + ' ' + P(130.6, 25) +
      ' L' + P(130.6, 47.5) + ' Q' + P(130.6, 50.5) + ' ' + P(127.4, 50.5) + ' Q' + P(124.4, 50.5) + ' ' + P(124.4, 47.5) + ' Z';
    var reserveProfiel = '';
    for (var h = 25; h <= 47; h += 2.2) {
      reserveProfiel += 'M' + P(125.6, h) + ' L' + P(129.4, h);
    }

    var svg = '<svg' + klasse + ' viewBox="-8 0 556 300" role="img" aria-label="' + titel + '" xmlns="http://www.w3.org/2000/svg">' +
      '<title>' + titel + '</title>' +
      '<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">' +
      // chassisbalk tussen de wielen
      '<path d="M' + P(36, 17) + ' L' + P(86, 17) + '" stroke-width="3"/>' +
      // voorbumper en chassishoorn
      '<rect x="' + X(0) + '" y="' + Y(20.6) + '" width="' + (3.6 * S) + '" height="' + (5.6 * S) + '" rx="2" fill="' + vul + '"/>' +
      '<path d="M' + P(3.6, 18.6) + ' L' + P(8, 18.6) + ' M' + P(3.6, 16.6) + ' L' + P(8, 16.6) + '"/>' +
      // achterbumpertje en trekhaak
      '<rect x="' + X(122.6) + '" y="' + Y(19.8) + '" width="' + (4.6 * S) + '" height="' + (3 * S) + '" rx="2" fill="' + vul + '"/>' +
      '<path d="M' + P(124, 16.8) + ' L' + P(126.2, 16.8) + ' Q' + P(127.6, 16.8) + ' ' + P(127.6, 15.2) + '"/>' +
      '<path d="' + kap + '" fill="' + vul + '"/>' +
      // grilleranden (alleen de zijkant is zichtbaar)
      '<path d="M' + P(8.6, 31) + ' L' + P(8.6, 39) + '" stroke-width="1.4"/>' +
      '<path d="' + bak + '" fill="' + vul + '"/>' +
      '<path d="' + spatbord + '" fill="' + vul + '"/>' +
      // verduisteringslampje op het spatbord
      '<rect x="' + X(9) + '" y="' + Y(34.6) + '" width="' + (3 * S) + '" height="' + (2 * S) + '" rx="2" fill="' + vul + '"/>' +
      '<path d="' + ruit + '" fill="' + (stijl === 'silhouet' ? 'currentColor' : 'var(--willys-vul, none)') + '"/>' +
      '<path d="' + ruitSteun + '" stroke-width="1.8"/>' +
      '<path d="' + kolom + '" stroke-width="2.2"/>' +
      '<ellipse cx="' + X(56.4) + '" cy="' + Y(47.2) + '" rx="' + (1.3 * S) + '" ry="' + (7.6 * S) + '" transform="rotate(-38 ' + X(56.4) + ' ' + Y(47.2) + ')" fill="none" stroke-width="2.4"/>' +
      '<path d="' + stoel + '"/>' +
      '<path d="' + achterbank + '"/>' +
      // handgreep achter
      '<rect x="' + X(117.4) + '" y="' + Y(36.2) + '" width="' + (3.6 * S) + '" height="' + (2.4 * S) + '" rx="3" fill="none" stroke-width="1.8"/>' +
      // reservewiel
      '<rect x="' + X(123.6) + '" y="' + Y(38.4) + '" width="' + (1.2 * S) + '" height="' + (4.2 * S) + '" fill="' + vul + '"/>' +
      '<path d="' + reserve + '" fill="' + vul + '"/>' +
      (stijl === 'silhouet' ? '' : '<path d="' + reserveProfiel + '" stroke-width="1.4"/>') +
      wiel(21, 14.25, stijl) +
      wiel(101, 14.25, stijl) +
      '</g></svg>';
    return svg;
  }

  window.RKWillys = RKWillys;
})();
