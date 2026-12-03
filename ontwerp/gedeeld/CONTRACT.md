# Ontwerpcontract RitKompas — fase 1 (visuele richtingen)

Dit contract geldt voor alle drie de ontwerprichtingen. Inhoud, schermen en regels zijn gelijk;
vormgeving, indeling, typografie en sfeer verschillen per richting. Dit is **alleen ontwerp en een
klikbaar prototype**. Niets werkt echt: geen GPS, geen inlog, geen opslag, geen verzending.

## 1. Harde regels

1. **Eerlijk.** Het prototype mag geen werkende GPS-, account-, indienings- of voertuigkoppeling
   suggereren. Toon in elk scherm (klein, maar leesbaar) `RK.PROTOTYPE_TEKST` of een korte variant
   zoals "Prototype · voorbeeldgegevens". Kaarten tonen altijd `RK.KAART_TEKST` (of "Kaartvoorbeeld").
2. **Voorbeeldgegevens.** Gebruik alleen `RK_DATA` (synthetisch). Verzin geen echte namen, adressen,
   kentekens of tarieven. Het tarief is altijd gelabeld als voorbeeld.
3. **Drie lagen gescheiden:** (1) ritregistratie, (2) declaratie bij De Voetel (werkgever),
   (3) fiscale administratie. Een declaratie is **geen belastingaangifte**. Geen verzonnen
   Belastingdienstformulier, -API of "fiscaal goedgekeurd"-claim. Formuleer neutraal, bijvoorbeeld
   "Overzicht voor je eigen administratie".
4. **Privé eerst.** Een rit zonder keuze heet "Nog kiezen" en telt nooit vanzelf als zakelijk.
   Een adressuggestie is een voorstel ("Klant Noord staat bij je zakelijke adressen"), geen besluit.
5. **Kilometerteller is leidend.** GPS-afstand is een benadering en wordt nooit als tellerstand
   getoond. Een verschil tussen teller en ritten wordt zichtbaar gemaakt, **nooit** vanzelf verdeeld
   of aangevuld. De gebruiker kiest: rit toevoegen, toelichting geven, of laten staan.
6. **Routes.** Opgenomen GPS-route = doorgetrokken lijn. Berekende route (TomTom, later) =
   gestippeld en anders gekleurd, alleen ter vergelijking. Een GPS-gat blijft een open plek met
   label; nooit stilzwijgend opvullen. Gebruik `RK.kaart()` of teken het zelf volgens deze regel.
7. **Merk.** Geen Jeep-logo, geen Jeep-woordmerk, geen zevenspleten-grille als beeldmerk, geen
   suggestie van samenwerking. Eigen RitKompas-logo (kompas-idee mag). Zet ergens (aanmelden of
   instellingen) "RitKompas is een eigen app en niet verbonden aan Jeep of Stellantis."
   Het voertuig heet in de app "Mijn Jeep" (zoals de gebruiker het noemt); modelnaam alleen als tekst
   uit `RK_DATA.voertuig.model`, met de noot dat uitvoering en bouwjaar nog gecontroleerd worden.
   **Geen** uitrusting, motorgegevens of "Anniversary"-details verzinnen.
8. **Beelden.** Alleen eigen werk: de Willys MB-tekening via `RK.willys({stijl:'lijn'|'silhouet'})`
   (eigen tekening, vrij te gebruiken), eigen CSS/SVG/Canvas-illustraties (terrein, zand, rotsen,
   modder, kaarten, patronen). **Geen** foto's of plaatjes van internet, geen AI-gegenereerde beelden,
   geen beelden van de echte Wrangler. Voor de eigen foto van de Jeep: een gemarkeerde lege plek
   "Eigen foto toevoegen (later)".
9. **Lettertypen.** Alleen Google Fonts (open licentie), via `<link>` naar fonts.googleapis.com,
   met een echte terugvalfamilie. Noteer de gekozen families in je eindmelding.
10. **Beweging.** Alleen als het helpt. Overslaanbaar, nooit geluid, geen vertraging bij starten of
    bedienen (inloggen moet direct kunnen), en `prefers-reduced-motion: reduce` = geen animatie.
11. **Geen thema-keuze** in de app. Elke richting heeft één vast thema (geen licht/donker-schakelaar,
    geen `prefers-color-scheme`-wissel).
12. **Geen niet-werkende schakelaars** die iets beloven (geen Bluetooth-schakelaar). Leg eerlijk uit
    wat via iOS-instellingen of Apple Opdrachten loopt.

## 2. Eenvoud (de vader van de eigenaar moet het zonder uitleg snappen)

- Korte Nederlandse labels. Geen vakjargon. Geen technische testpanelen op Home.
- Eén duidelijke hoofdactie per toestand (Start rit / Stop rit / Kies privé of zakelijk / Verzenden).
- Ritbediening direct bereikbaar vanaf Home.
- Korte status in plaats van lange uitleg. Uitleg hooguit één zin, eventueel uitklapbaar.

## 3. Toegankelijkheid (wordt gekeurd)

- Contrast WCAG AA: tekst ≥ 4,5:1, grote tekst (≥ 24px of ≥ 19px vet) en iconen/randen ≥ 3:1.
- Basistekst minstens 17px op mobiel; niets kleiner dan 13px. Gebruik `rem`, zodat 200% tekst werkt.
- Klikdoelen minstens 48 × 48 px met ruimte ertussen; hoofdknoppen minstens 64px hoog.
- Status nooit alleen met kleur: altijd tekst en/of icoon erbij.
- Zichtbare focus, echte `<button>`/`<a>`/`<label>`, `lang="nl"`, één `<h1>` per scherm.
- Geen zijwaarts scrollen op 390px breed. Respecteer `env(safe-area-inset-*)`.

## 4. Vormen

- **iPhone-app** (390 × 844): statusbalk-ruimte bovenin, tabbalk of eigen navigatie onderin,
  Home-indicator-ruimte. In de app kun je ritten opnemen.
- **Mobiele website** (`RK.vorm() === 'web'` op smal scherm): zelfde huisstijl, maar ritten
  **opnemen kan alleen in de iPhone-app** (een website kan niet op de achtergrond GPS bijhouden).
  Home toont dan: overzicht, "Rit handmatig toevoegen", en een korte verwijzing naar de app.
- **Desktopwebsite** (≥ 1024px, screenshot op 1440 × 900): benut de breedte zinvol (bijvoorbeeld
  navigatie + lijst + detail naast elkaar, tabel met kolommen, grote kaart). **Geen uitgerekte
  telefoon** en geen smalle kolom in het midden. Ook desktop = website (geen opname).

## 5. Schermen (route-id's zijn vast; elke richting maakt ze allemaal)

| id | Wat moet erin |
|---|---|
| `aanmelden` | E-mail, wachtwoord (met tonen/verbergen), "Ingelogd blijven" (standaard aan), Inloggen, "Wachtwoord vergeten?". Merk + sfeerbeeld. Disclaimer merk. |
| `wachtwoord` | E-mailveld, "Stuur herstelmail", terug naar aanmelden. |
| `wachtwoord-verstuurd` | Privacyveilige tekst: "Als dit adres bij ons bekend is, krijg je binnen enkele minuten een mail." Terug. |
| `home` | Vóór de rit. Grote **Start rit**. Klaar-status. Teller-/controlemelding (bijv. "1 rit nog kiezen", "15 km verschil met teller"). Laatste rit kort. Automatisch starten: status "via Apple Opdrachten, nog niet ingesteld" (link naar instellingen). In `web`-vorm: geen Start rit, wel "Rit handmatig toevoegen" + verwijzing naar de app. |
| `home-rit` | Tijdens de rit. Grote **Stop rit**. Duur en GPS-km live via `data-live="duur"` en `data-live="km"`. Status "Rit wordt opgenomen", "Gaat door met scherm op slot". Korte stops: "Stopt vanzelf na 5 min stilstand" (stoplicht/tanken tellen niet). Optioneel een vergrendelscherm-voorbeeld (Live Activity) als illustratie, duidelijk als voorbeeld. |
| `home-na` | Na de rit. Samenvatting nieuwe rit (`RK.zorgNieuweRit()`), statusladder (Lokaal bewaard → Wacht op verzending → Centraal ontvangen), en de keuze Privé/Zakelijk (of knop naar `soort`). Na keuze werkt de status vanzelf bij (kern). |
| `soort` | Twee grote knoppen **Privé** en **Zakelijk** (`data-actie="kies-soort" data-soort="…"`). Voorstel met reden (`nieuw.suggestie`). Bij zakelijk: optioneel "Doel van de rit" met recente keuzes. Siri-tip: "Zeg: 'Zakelijk in RitKompas'". "Later kiezen" (blijft 'Nog kiezen'). |
| `ritten` | Lijst november 2026. Filters: periode (maand), soort (Alle/Zakelijk/Privé/Nog kiezen), eventueel "Controle nodig". Totalen bovenaan (zakelijk, privé, nog kiezen, totaal) via `RK.totalen`. Per rit: datum, tijd, van → naar, km, soort, status. Rit tikken → `rit`. |
| `rit` | Detail van `RK.geselecteerd()` (standaard r12 met GPS-gat). Kaart met legenda (doorgetrokken = GPS, gestippeld = berekend, GPS-gat). Knop "Berekende route tonen ter vergelijking (TomTom, later)". Gegevens, soort wijzigen, **Corrigeren**, **wijzigingsgeschiedenis** (`RK_DATA.geschiedenis[id]`; toon oud → nieuw, wie, wanneer). "Oorspronkelijke gegevens blijven bewaard." |
| `rit-corrigeren` | Formulier: soort, doel, van/naar, tijden, afstand (met noot: "GPS-afstand blijft bewaard; jouw correctie komt erbij"), **reden van wijziging** (verplicht). Opslaan / Annuleren. |
| `route` | Route vooraf plannen + navigatie (kaartmock, `RK.kaart(null,{alleenBerekend:true,van:'Thuis',naar:'Klant Zuid'})`) en aanwijzingen (`RK.routeAanwijzingen`). Duidelijk label: "Kaartvoorbeeld — TomTom-koppeling volgt later, nog niet actief". Start-navigatieknop uitgeschakeld met uitleg. |
| `declaratie` | Declaratie november 2026 aan De Voetel (`RK.declaratie('2026-11')`): zakelijke km, aantal ritten, waarschuwingen vóór verzending (klikbaar naar de rit/Mijn Jeep), **Kilometervergoeding** als optioneel vinkje met tarief + geldigheidsperiode + "voorbeeld", bedrag alleen als het vinkje aan staat. Eerdere declaraties met status (`RK_DATA.declaraties`): verzonden vs. ontvangst bevestigd (met bewijs), en versies (v1 → v2 correctie). Knoppen: Controleren en verzenden, Rapporten. |
| `declaratie-verzenden` | Laatste controle: ontvanger, periode, regels, totaal, versie/nummer (`RK-2026-11-v1`), wat er wel/niet meegaat (geen privéritten). Verzendknop **uitgeschakeld in het prototype** met uitleg. Laat de statusladder zien: Voorbereid → Verzonden → Ontvangst bevestigd (alleen met bewijs). Bescherming tegen dubbel verzenden benoemen. |
| `rapporten` | Downloads: PDF-rapport (voorbeeldweergave van een pagina) en CSV/Excel (`RK.csv`, `RK.probeerDownload`; lukt downloaden niet, toon dan de CSV-tekst als voorbeeld). Kies periode en wat erin komt. Noemt welke registratiegegevens erin staan (datum, tijden, adressen, km, soort, doel, kenteken, tellerstanden per controle). Neutrale noot: "Vereiste gegevens voor de Belastingdienst controleren we later met officiële bronnen." |
| `aanlevering` | Toekomstige automatische aanlevering (alles **uit / nog niet actief**): ontvanger, kanaal (e-mail / Microsoft Copilot via MCP — "eerst onderzoeken: licentie en koppeling"), periode en planning, **expliciete toestemming** (vinkje, uitgeschakeld), welke gegevens wel/niet meegaan, verzendstatus/fouten/ontvangstbevestiging, bescherming tegen dubbele verzending (uniek nummer per versie). |
| `jeep` | Mijn Jeep: naam, model (tekst + noot), kenteken, eigen-fotoplek. **Kilometerstand**: laatste afgelezen tellerstand + datum + bron, aansluiting (`RK.aansluiting()`): teller-km vs. GPS-km, verschil 15 km, acties (Rit toevoegen / Toelichting geven / Laten staan). Controle-historie (`tellerControles`). Herinnering. "Sinds laatste controle ca. 62,5 km gereden (GPS, geen tellerstand)". OBD2: "later onderzoeken; of de tellerstand uit te lezen is moet eerst bewezen worden". |
| `tellerstand` | Tellerstand invoeren: groot getalveld, datum, (later) foto van teller, controle tegen vorige stand ("hoger dan vorige? klopt"), Opslaan. |
| `instellingen` | Alleen: Account (naam, e-mail, ingelogd blijven, **wisselen van account**, uitloggen), Voertuig en tellercontrole, Adressen (→ `adressen`), Locatie- en meldingstoestemming (status + "wijzig in iOS-instellingen"), Automatische registratie (Apple Opdrachten-automatisering bij verbinding met de Jeep, Siri-zinnen, stop na stilstand; CarPlay = later, lage prioriteit, en uitleg dat CarPlay-scherm, Siri en Opdrachten verschillende dingen zijn), Kilometervergoeding (optioneel, tarief met periode), Declaratieontvanger en toekomstige aanlevering (→ `aanlevering`), Over (versie prototype, merkdisclaimer). Geen thema-keuze, geen Bluetooth-schakelaar. |
| `adressen` | Zakelijke en privé-adressen (`RK_DATA.adressen`), toevoegen, aanpassen, soort per adres; uitleg: "Een adres geeft een voorstel, jij beslist." |
| `leeg` | Lege toestand: nog geen ritten. Vriendelijk, één actie (Start je eerste rit / in web: Rit handmatig toevoegen). |
| `offline` | Geen internet: ritten worden op de iPhone bewaard en later verstuurd, teller "1 rit wacht". Geen paniek-taal. |
| `laden` | Laadtoestand (skelet of rustige indicator), zonder spinners die eindeloos ogen. |
| `fout` | Verzenden mislukt (declaratie of rit): wat er mis is in gewone taal, "niets is dubbel verstuurd", knop "Opnieuw proberen". |
| `herstel` | Herstel: "Je rit van vanochtend is hersteld na het afsluiten van de app" of "Verbinding terug: 1 rit verstuurd". Bevestigend, rustig. |

## 6. Kern (`gedeeld/kern.js`) — kort

Laadvolgorde in elke `index.html`:
```html
<script src="../gedeeld/voorbeelddata.js"></script>
<script src="../gedeeld/willys.js"></script>
<script src="../gedeeld/kern.js"></script>
<script src="app.js"></script>
```
- `RK.start({ root, renderers: { '<id>': ctx => '<html>' }, standaard: 'aanmelden', naam: '<richting>', naRender(id) })`
  `ctx = { route, vorm: 'app'|'web', breed: bool }`. Elk route-id uit `RK.ROUTES` heeft een renderer.
- Klikken zonder eigen JS: `data-ga="ritten"`, `data-rit="r12"` (+ optioneel `data-ga`),
  `data-actie="start-rit" | "stop-rit" | "kies-soort"` (+ `data-soort`, `data-rit`, `data-ga`).
  Eigen acties: `RK.actie('naam', (el, e) => { … })`. Formulieren met `data-ga` gaan na verzenden daarheen.
  Na het wijzigen van eigen toestand: `RK.herteken()`.
- Gegevens: `RK.data`, `RK.ritten({maand, soort, status})`, `RK.totalen(lijst)`, `RK.ritById(id)`,
  `RK.geselecteerd()`, `RK.selecteer(id)`, `RK.filter`, `RK.maandTotalen()`, `RK.aansluiting()`,
  `RK.declaratie('2026-11')`, `RK.tarief(datum)`, `RK.adres(naam)`.
- Opmaak: `RK.fmt.km`, `getal1`, `getal`, `teller`, `euro`, `datum`, `datumLang`, `datumKort`, `maand`, `duur`, `minuten`.
- Begrippen: `RK.SOORT`, `RK.STATUS`, `RK.STAPPEN_RIT`, `RK.DECL_STATUS`, `RK.STAPPEN_DECL`, `RK.PROTOTYPE_TEKST`, `RK.KAART_TEKST`.
- Rit: `RK.rit.actief`, `RK.ritLive()`, `RK.zorgNieuweRit()`, `RK.kiesSoort(soort, ritId)`.
- Beelden: `RK.willys({stijl, klasse, titel})`, `RK.kaart(rit, {berekend, alleenBerekend, topo, labels, klasse})`
  — kleuren via CSS-variabelen `--kaart-*` (zie kern.js).
- Weergave: `RK.vorm()`, `RK.isBreed()`, `RK.schoon` (schermafdrukmodus: `?schoon=1`, vaste waarden,
  geen beoordelingsknop). `?vorm=web` toont de mobiele website.
- De zwarte knop "Schermen" links is de **beoordelingsbalk** van de kern; die hoort niet bij de app.
  Laat links ca. 32px vrij van belangrijke bediening, of accepteer dat de knop eroverheen ligt.
