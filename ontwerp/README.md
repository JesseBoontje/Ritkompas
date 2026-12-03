# RitKompas — fase 1: drie ontwerprichtingen

Drie volledig uitgewerkte, klikbare ontwerpen met **dezelfde 24 schermen** en **dezelfde
voorbeeldgegevens**. De eigenaar kiest er één; dat wordt het vaste thema (geen themakeuze in de app).

Open `ontwerp/index.html` voor het keuzeoverzicht met schermafdrukken en links naar de prototypes.

| | Richting | Idee | Letters |
|---|---|---|---|
| A | **Veldlogboek** | Licht logboekpapier, legergroen, stempels voor privé/zakelijk, geklonken typeplaatjes voor de tellerstand. Tabbalk met 4 onderdelen. | Big Shoulders Stencil Display, Public Sans, IBM Plex Mono |
| B | **Terrein** | Donkere hoogtekaart, kaart eerst, kompas als startknop, Willys-silhouet op de horizon, korte intro (overslaanbaar). | Barlow Condensed, Barlow |
| C | **Instrument** | Licht aluminium paneel, zwarte meters en tellerrollen, geen tabbalk maar één startscherm met grote tegels en overal "← Start". | Atkinson Hyperlegible Next, Atkinson Hyperlegible Mono |

## Advies

**Richting A · Veldlogboek.** Een rittenregistratie moet kloppen en controleerbaar zijn; het
logboekbeeld maakt dat zichtbaar (elke rit een regel, elke keuze een stempel, de tellerstand op een
vast plaatje). Licht thema, goed leesbaar in de auto. Meeste Willys-karakter zonder kitsch.

- Weegt eenvoud voor de vader het zwaarst: kies **C** (grootste knoppen, beste letter, niemand verdwaalt).
- **B** is het sterkst in sfeer, maar donker (minder in fel zonlicht) en drukker. Niet aangeraden als dagelijkse app.

## Schermen (in alle drie gelijk)

Aanmelden, wachtwoord vergeten (+ verstuurd), home vóór/tijdens/na de rit, privé of zakelijk,
rittenlijst met filters en totalen, ritdetail met kaart en geschiedenis, rit corrigeren, route
(GPS-route en berekende route apart), declaratie De Voetel, declaratie verzenden, rapporten, aanlevering
(mail/Copilot, alleen ontwerp), Mijn Jeep, tellerstand invoeren, instellingen, vaste adressen, en de
toestanden leeg, offline, laden, fout en herstel.

Elke richting werkt in drie vormen: **iPhone-app**, **mobiele website** (`?vorm=web`) en
**computer** (vanaf 1024 px breed: meerdere kolommen, geen opgerekte telefoon).

## Wat echt is en wat ontwerp is

| Werkt in het prototype | Alleen ontwerp (werkt niet) |
|---|---|
| Klikken door alle schermen | Inloggen, wachtwoordmail, accounts |
| Rit starten/stoppen en soort kiezen (nagebootst, met statussen) | GPS-opname, automatisch starten/stoppen, Siri, Apple Opdrachten, CarPlay |
| Rekenwerk op voorbeeldritten: totalen, tellerverschil, vergoeding | Opslaan, offline bewaren, verzenden naar de server |
| Voorbeeld-CSV (puntkomma, voor Excel) | Declaratie versturen, PDF-rapport, mail, Copilot/MCP |
| | TomTom-kaarten en navigatie, OBD2, koppeling met de auto |

Controle van het rekenwerk (voorbeeldgegevens november 2026):
- Tellerstand 31 okt 47.802 → 30 nov 48.346 = **544 km**. GPS-ritten samen **529,0 km**. Verschil **15,0 km**,
  getoond als waarschuwing en **nooit vanzelf verdeeld**. De teller is leidend.
- Zakelijk **326,3 km** (9 ritten) × voorbeeldtarief € 0,21 = **€ 68,52**. Het tarief is gemarkeerd als
  voorbeeld; de echte afspraak met De Voetel moet nog worden ingevuld.
- Declaratie november blijft "concept" zolang er een open rit (privé/zakelijk nog niet gekozen),
  een GPS-gat en een niet-verzonden rit zijn.

## Statussen

Rit: *Opgenomen* → *Lokaal bewaard* → *Wacht op verzending* → *Centraal ontvangen*, plus *Controle nodig*.
Declaratie: *Concept* → *Verzonden* → *Ontvangst bevestigd* — die laatste **alleen met bewijs**
(voorbeeld: antwoordmail met kenmerk). Status is altijd tekst plus icoon, nooit alleen kleur.

## Gescheiden onderwerpen

1. **Ritregistratie** — wat er gereden is (GPS + teller).
2. **Declaratie De Voetel** — wat zakelijk vergoed wordt, per maand, met versies (v1 vervangen door v2 bij correctie).
3. **Fiscale administratie** — alleen als eigen rapport/export. Er is **geen** Belastingdienst-formulier
   of -koppeling nagemaakt.

## Toegankelijkheid (vastgelegd in [`gedeeld/CONTRACT.md`](gedeeld/CONTRACT.md))

- Contrast WCAG AA (tekst 4,5:1, grote tekst en vlakken 3:1).
- Basistekst minstens 17 px; schaalt mee met grotere tekst.
- Klikdoelen minstens 48 px, hoofdknop minstens 64 px hoog.
- Eén hoofdactie per toestand; korte Nederlandse labels.
- `prefers-reduced-motion`: geen animatie. Geen geluid. Intro van B is in één tik over te slaan en vertraagt het opstarten niet.
- Schermlezer: koppen, labels en `aria-live` voor de lopende rit.

## Beelden en rechten

Zie [`ASSETS.md`](ASSETS.md). Kort: de Willys MB is een eigen tekening op schaal, kaarten en
texturen zijn eigen werk, letters zijn Google Fonts (SIL OFL 1.1). Geen foto's, geen AI-beelden,
geen Jeep-logo, geen gesuggereerde samenwerking met Jeep of Stellantis.

## Bevindingen bij de start

- **GitHub:** repository `JesseBoontje/Ritkompas` bestond al (leeg op de README na) en is **openbaar**.
  Daarom staan er alleen verzonnen voorbeeldgegevens in. Wil je hem privé maken: GitHub → Settings → Danger Zone.
- **Cloudflare:** in het account `Jesseboontje@hotmail.com` staat al een Worker met de naam `ritkompas`
  (een standaard "Hello world"). Die is **niet aangeraakt** en er is geen tweede gemaakt. Dat het account
  bij dat e-mailadres hoort, blijkt alleen uit de accountnaam; meer kan ik vanaf hier niet bewijzen.
- **Oude app:** de repository `zsj4j2s4df-pixel/Rittenregistratie` is alleen als naslag gelezen.
  Niets gekopieerd, niets veranderd.
- Er is **niets gepubliceerd** op Cloudflare en er zijn geen kosten gemaakt.

## Nog uitzoeken vóór de bouw

- Fiscale regels rittenregistratie (Belastingdienst): welke velden echt verplicht zijn, en woon-werkverkeer.
- De echte vergoedingsafspraak met De Voetel (tarief, termijn, hoe zij het willen ontvangen).
- TomTom: kosten en voorwaarden van kaarten en routes.
- Copilot/MCP en mail: wat De Voetel kan ontvangen, en wie toestemming geeft.
- Wrangler 80th Anniversary: welk bouwjaar/uitvoering (4xe of benzine) — bepaalt wat zinvol is in "Mijn Jeep".
- OBD2 en CarPlay: alleen als later blijkt dat het iets oplevert.

## Bestanden

```
ontwerp/
  index.html            keuzeoverzicht
  a-veldlogboek/        prototype A (index.html, stijl.css, app.js)
  b-terrein/            prototype B
  c-instrument/         prototype C
  gedeeld/              kern.js (router, rekenwerk, kaart), voorbeelddata.js, willys.js, CONTRACT.md
  beelden/              schermafdrukken (gemaakt met tools/schermafdrukken.js)
  tools/                schermafdrukken.js (Playwright)
```

Handige links in een prototype: `#scherm` (bijv. `#ritten`), `?vorm=web` voor de mobiele website,
`?schoon=1` zonder de beoordelingsknop "Schermen".
