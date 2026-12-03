# Overdracht RitKompas

Laatst bijgewerkt: 2026-12-03 05:10 UTC (fase 1, keuring en oplevering)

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
- Keuzeoverzicht `ontwerp/index.html` en onderbouwing `ontwerp/README.md` geschreven.
- Schermafdrukken: `node ontwerp/tools/schermafdrukken.js <losse-map>` → `ontwerp/beelden/`.
- Nog te doen in fase 1: keurmeester-rapport verwerken, beelden opnieuw maken, privé-artifact
  publiceren (link voor Jesse), draft-PR openen, Jesse laten kiezen.

## Besluiten van Jesse
- (nog geen) — wacht op keuze van één richting.

## Eerstvolgende stap
Na keuze van Jesse: functionele implementatie plannen (pas dan beginnen).

## Valkuilen
- In Cloudflare-account "Jesseboontje@hotmail.com" (id 1aaa91af…) bestaat al een Worker `ritkompas`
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
