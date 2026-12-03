/*
 * Maakt schermafdrukken van de drie ontwerprichtingen en stelt overzichtsborden samen.
 * Gebruik:  node ontwerp/tools/schermafdrukken.js [losse-map]
 *   - losse PNG's per scherm gaan naar [losse-map] (standaard: ./_schermafdrukken, niet committen)
 *   - borden en desktopbeelden (JPEG) gaan naar ontwerp/beelden/
 * Vereist: Playwright met Chromium (require('playwright')).
 */
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const ONTWERP = path.resolve(__dirname, '..');
const BEELDEN = path.join(ONTWERP, 'beelden');
const LOS = path.resolve(process.argv[2] || path.join(process.cwd(), '_schermafdrukken'));

const RICHTINGEN = [
  { map: 'a-veldlogboek', naam: 'A · Veldlogboek' },
  { map: 'b-terrein', naam: 'B · Terrein' },
  { map: 'c-instrument', naam: 'C · Instrument' }
];
const BORD_1 = ['aanmelden', 'wachtwoord', 'home', 'home-rit', 'home-na', 'soort', 'ritten', 'rit', 'rit-corrigeren', 'route', 'declaratie', 'declaratie-verzenden'];
const BORD_2 = ['rapporten', 'aanlevering', 'jeep', 'tellerstand', 'instellingen', 'adressen', 'leeg', 'offline', 'laden', 'fout', 'herstel', 'wachtwoord-verstuurd'];
const WEB = ['home', 'ritten'];
const DESKTOP = ['aanmelden', 'home', 'ritten', 'rit', 'declaratie', 'jeep', 'instellingen'];
const OVERZICHT = ['aanmelden', 'home', 'home-rit', 'soort', 'ritten', 'rit', 'declaratie', 'jeep'];

function url(map, id, extra) {
  return 'file://' + path.join(ONTWERP, map, 'index.html') + '?schoon=1' + (extra || '') + '#' + id;
}

async function klaar(page) {
  await page.evaluate(() => document.fonts && document.fonts.ready);
  await page.waitForTimeout(450);
}

(async () => {
  fs.mkdirSync(BEELDEN, { recursive: true });
  const browser = await chromium.launch({ args: ['--lang=nl-NL'], env: { ...process.env, LANG: 'nl_NL.UTF-8', LANGUAGE: 'nl' } });
  const titels = {};
  const fouten = [];

  for (const r of RICHTINGEN) {
    const uit = path.join(LOS, r.map);
    fs.mkdirSync(uit, { recursive: true });

    // iPhone-app en mobiele website
    const tel = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'nl-NL' });
    const p = await tel.newPage();
    p.on('pageerror', e => fouten.push(r.map + ': ' + e.message));
    p.on('console', m => { if (m.type() === 'error') fouten.push(r.map + ': ' + m.text()); });
    for (const id of [...BORD_1, ...BORD_2]) {
      await p.goto(url(r.map, id));
      await klaar(p);
      if (!titels[id]) titels[id] = await p.evaluate(i => (window.RK && RK.route(i) || { titel: i }).titel, id);
      await p.screenshot({ path: path.join(uit, 'iphone-' + id + '.png') });
    }
    for (const id of WEB) {
      await p.goto(url(r.map, id, '&vorm=web'));
      await klaar(p);
      await p.screenshot({ path: path.join(uit, 'web-' + id + '.png') });
    }
    // overzichtsbeelden voor de overzichtspagina (JPEG, iPhone-formaat)
    for (const id of OVERZICHT) {
      await p.goto(url(r.map, id));
      await klaar(p);
      await p.screenshot({ path: path.join(BEELDEN, r.map + '-iphone-' + id + '.jpg'), type: 'jpeg', quality: 82 });
    }
    await tel.close();

    // Desktopwebsite
    const bureau = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'nl-NL' });
    const d = await bureau.newPage();
    d.on('pageerror', e => fouten.push(r.map + ' desktop: ' + e.message));
    for (const id of DESKTOP) {
      await d.goto(url(r.map, id));
      await klaar(d);
      await d.screenshot({ path: path.join(uit, 'desktop-' + id + '.png') });
      await d.screenshot({ path: path.join(BEELDEN, r.map + '-desktop-' + id + '.jpg'), type: 'jpeg', quality: 80 });
    }
    await bureau.close();
  }

  // Borden samenstellen
  const bord = await browser.newContext({ viewport: { width: 1320, height: 900 }, deviceScaleFactor: 2 });
  const b = await bord.newPage();
  for (const r of RICHTINGEN) {
    const lijsten = [['schermen-1', BORD_1], ['schermen-2', BORD_2], ['website', WEB.map(i => 'web-' + i)]];
    for (const [naam, ids] of lijsten) {
      const kaarten = ids.map(id => {
        const bestand = id.startsWith('web-') ? id : 'iphone-' + id;
        const titel = id.startsWith('web-') ? 'Mobiele website: ' + (titels[id.slice(4)] || id) : (titels[id] || id);
        return '<figure><img src="file://' + path.join(LOS, r.map, bestand + '.png') + '"><figcaption>' + titel + '</figcaption></figure>';
      }).join('');
      const html = '<!doctype html><meta charset="utf-8"><style>' +
        'body{margin:0;padding:36px 40px 44px;background:#2a2c2b;color:#f2f1ec;font:16px/1.35 -apple-system,system-ui,sans-serif}' +
        'h1{margin:0 0 6px;font-size:30px}p{margin:0 0 26px;color:#c9c8c2}' +
        '.g{display:grid;grid-template-columns:repeat(4,290px);gap:30px 26px}' +
        'figure{margin:0}img{width:290px;height:627px;display:block;border-radius:34px;border:6px solid #0d0e0e;box-shadow:0 10px 30px rgba(0,0,0,.45);background:#fff}' +
        'figcaption{margin-top:10px;font-weight:600;font-size:15px}</style>' +
        '<h1>RitKompas — richting ' + r.naam + '</h1><p>iPhone-formaat 390 × 844 · prototype met voorbeeldgegevens · ' +
        (naam === 'website' ? 'mobiele website (opnemen kan alleen in de app)' : 'iPhone-app') + '</p><div class="g">' + kaarten + '</div>';
      fs.writeFileSync(path.join(LOS, '_bord.html'), html);
      await b.goto('file://' + path.join(LOS, '_bord.html'));
      await b.waitForTimeout(300);
      await b.screenshot({ path: path.join(BEELDEN, r.map + '-bord-' + naam + '.jpg'), type: 'jpeg', quality: 80, fullPage: true });
    }
  }
  // Vergelijking: dezelfde schermen naast elkaar
  for (const id of ['aanmelden', 'home', 'home-rit', 'ritten', 'declaratie', 'jeep']) {
    const kaarten = RICHTINGEN.map(r => '<figure><img src="file://' + path.join(LOS, r.map, 'iphone-' + id + '.png') + '"><figcaption>' + r.naam + '</figcaption></figure>').join('');
    const html = '<!doctype html><meta charset="utf-8"><style>' +
      'body{margin:0;padding:30px 34px 38px;background:#2a2c2b;color:#f2f1ec;font:16px/1.35 -apple-system,system-ui,sans-serif;width:max-content}' +
      'h1{margin:0 0 20px;font-size:26px}.g{display:grid;grid-template-columns:repeat(3,330px);gap:26px}' +
      'figure{margin:0}img{width:330px;height:714px;display:block;border-radius:38px;border:6px solid #0d0e0e;background:#fff}' +
      'figcaption{margin-top:10px;font-weight:700;font-size:17px}</style>' +
      '<h1>Vergelijking: ' + (titels[id] || id) + '</h1><div class="g">' + kaarten + '</div>';
    fs.writeFileSync(path.join(LOS, '_bord.html'), html);
    await b.goto('file://' + path.join(LOS, '_bord.html'));
    await b.waitForTimeout(300);
    await b.screenshot({ path: path.join(BEELDEN, 'vergelijking-' + id + '.jpg'), type: 'jpeg', quality: 80, fullPage: true });
  }
  await bord.close();
  await browser.close();
  console.log(fouten.length ? 'FOUTEN:\n' + fouten.join('\n') : 'Geen consolefouten.');
  console.log('Losse schermen: ' + LOS);
  console.log('Borden en desktop: ' + BEELDEN);
})();
