# Overdracht RitKompas

Laatst bijgewerkt: 2026-12-03 05:30 UTC (fase 1 opgeleverd, wacht op keuze)

## Waar Jesse om vroeg (samengevat in zijn woorden)
"Maak eerst drie duidelijk verschillende visuele ontwerprichtingen. De eigenaar kiest daarna één
vast thema. Geen instelbare thema's. Deze fase gaat over visuals en een klikbaar prototype. Nog geen
volledige functionele bouw of productiepublicatie." Inspiratie: klassieke Willys, Jeep Wrangler
Unlimited 80th Anniversary, offroad. Zakelijke km declareren bij De Voetel; vergoeding optioneel.
Eenvoudig genoeg voor de vader van de eigenaar. Volledige opdracht: zie de eerste prompt van de
sessie; de kern staat in `ontwerp/gedeeld/CONTRACT.md`.

## Stand
- Gedeelde basis: `ontwerp/gedeeld/` (voorbeelddata, kern, Willys-tekening, contract).
- Drie richtingen af als ontwerp en samengevoegd in deze branch: `ontwerp/a-veldlogboek/`,
  `ontwerp/b-terrein/`, `ontwerp/c-instrument/`. De lokale aannemersbranches zijn niet meer nodig.
- Keuzeoverzicht `ontwerp/index.html`, onderbouwing `ontwerp/README.md`.
- Keurmeester (2026-12-03): 6 punten "moet gerepareerd" — alle 6 hersteld en opnieuw getest
  (formulieren A/C, bijschrift Willys B/C, kaartlabel B, stempelcontrast A, accountgegevens uit docs).
- Privé-artifact voor Jesse: https://claude.ai/artifact/LxKAGZ2FLQJFzVhX9yh3Kd (bron: scratchpad,
  opnieuw te maken met `ontwerp/index.html` zonder doctype/html/head/body + de map `ontwerp/`).
- Open punt: in twee oude commits van deze branch staat nog het e-mailadres van het Cloudflare-account
  (de huidige bestanden zijn schoon). Opschonen vergt een force-push; dat is geweigerd zonder akkoord
  van Jesse. Alternatief: repo privé maken.

## Mag later (uit de keuring)
- Hulpregels van 15–16 px naar 17 px (A 15×, B 8×, C 13× plus prototyperegel).
- B: "NL" op het kenteken 12 px. B route: legenda noemt GPS-route en -gat die niet getekend zijn.
- A/B rapporten: vinkje "Tellerstanden per controle" staat aan, maar de CSV bevat ze niet.
- B rapporten: CSV neemt de rit op "Nog kiezen" mee zonder keuzevakje (wel goed gelabeld).
- C desktop soort/leeg/fout: inhoud ca. 530 px breed, rechterhelft leeg.

## Besluiten van Jesse
- (nog geen) — wacht op keuze van één richting.

## Eerstvolgende stap
Na keuze van Jesse: functionele implementatie plannen (pas dan beginnen).

## Valkuilen
- In het Cloudflare-account van de eigenaar bestaat al een Worker `ritkompas`
  (alleen "Hello world", aangemaakt 1 dec 2026). Niet dubbel aanmaken; niet overschrijven zonder akkoord.
- De GitHub-repo `jesseboontje/ritkompas` is **openbaar**. Nooit echte ritten, adressen of geheimen committen.
- Wikimedia Commons is vanuit de cloudomgeving niet bereikbaar; beelden zijn eigen werk.

## Werkbon per richting (kort)
- **A · Veldlogboek** (`ontwerp/a-veldlogboek/`): licht, logboekpapier, legergroen, stempels als
  status, geklonken typeplaatjes, Willys als lijntekening; letters Big Shoulders Stencil Display +
  Public Sans + IBM Plex Mono; tabbalk onderin; desktop: archieftabs + grootboektabel + detailpaneel.
- **B · Terrein** (`ontwerp/b-terrein/`): warm donker, kaart eerst, topolijnen, kompas-startknop,
  zand/rots/modder-illustraties, Willys-silhouet; Barlow Condensed + Barlow; korte overslaanbare
  intro; desktop: grote kaart rechts, paneel links.
- **C · Instrument** (`ontwerp/c-instrument/`): licht aluminium, zwarte tellerrollen, meters,
  controlelampjes; Atkinson Hyperlegible Next + Mono; hub-en-spaak (geen tabbalk, grote "← Start");
  desktop: instrumentenbord-grid.
