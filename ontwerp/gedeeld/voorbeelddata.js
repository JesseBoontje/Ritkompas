/*
 * RitKompas — SYNTHETISCHE VOORBEELDGEGEVENS voor het ontwerpprototype.
 * Alles hieronder is verzonnen. Geen echte ritten, adressen, namen, kentekens of tarieven.
 * Datum "vandaag" in het prototype: woensdag 2 december 2026.
 */
(function () {
  var D = {
    label: 'Voorbeeldgegevens',
    vandaag: '2026-12-02',

    gebruiker: { id: 'u1', naam: 'Jan Voorbeeld', voornaam: 'Jan', email: 'jan@voorbeeld.nl' },
    accounts: [
      { id: 'u1', naam: 'Jan Voorbeeld', email: 'jan@voorbeeld.nl', actief: true },
      { id: 'u2', naam: 'Els Voorbeeld', email: 'els@voorbeeld.nl', actief: false }
    ],

    voertuig: {
      naam: 'Mijn Jeep',
      model: 'Jeep Wrangler Unlimited 80th Anniversary',
      modelNoot: 'Uitvoering en bouwjaar nog controleren met het kentekenbewijs.',
      kenteken: 'XX-123-X',
      eigendom: 'Privé-auto',
      foto: null // eigen foto later toevoegen; geen merkfoto's gebruiken
    },

    // Tellerstanden: alleen wat de gebruiker zelf heeft afgelezen. GPS is nooit een tellerstand.
    tellerControles: [
      { id: 't3', datum: '2026-11-30', stand: 48346, bron: 'Foto van de teller', door: 'Jan' },
      { id: 't2', datum: '2026-10-31', stand: 47802, bron: 'Foto van de teller', door: 'Jan' },
      { id: 't1', datum: '2026-09-30', stand: 47264, bron: 'Handmatig ingevoerd', door: 'Els' }
    ],
    tellerHerinnering: 'Elke maand op de laatste dag',

    adressen: [
      { id: 'a1', naam: 'Thuis', soort: 'prive', adres: 'Voorbeeldlaan 1, Dorp' },
      { id: 'a2', naam: 'Familie', soort: 'prive', adres: 'Lindestraat 8, Buurdorp' },
      { id: 'a3', naam: 'Sportclub', soort: 'prive', adres: 'Sportpark 2, Dorp' },
      { id: 'a4', naam: 'Bouwmarkt', soort: 'prive', adres: 'Handelsweg 5, Stad' },
      { id: 'a5', naam: 'Klant Noord', soort: 'zakelijk', adres: 'Noorderhaven 12, Noordstad' },
      { id: 'a6', naam: 'Klant Zuid', soort: 'zakelijk', adres: 'Zuiderkade 40, Zuidstad' },
      { id: 'a7', naam: 'Leverancier', soort: 'zakelijk', adres: 'Industrieweg 3, Stad' }
    ],

    /*
     * Ritten november 2026 (+ 1 december).
     * km = GPS-afstand (benadering, geen tellerstand).
     * soort: 'zakelijk' | 'prive' | 'open' (nog kiezen; telt nooit vanzelf als zakelijk)
     * status: 'lokaal' | 'wacht' | 'ontvangen' | 'controle'
     * gps: 'volledig' | 'gat' (stuk zonder GPS-ontvangst, niet aangevuld)
     */
    ritten: [
      { id: 'r01', datum: '2026-11-01', van: 'Thuis', naar: 'Familie', start: '13:05', eind: '13:38', km: 28.4, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r02', datum: '2026-11-01', van: 'Familie', naar: 'Thuis', start: '17:20', eind: '17:52', km: 28.9, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r03', datum: '2026-11-03', van: 'Thuis', naar: 'Klant Noord', start: '08:02', eind: '08:39', km: 31.2, soort: 'zakelijk', doel: 'Opname nieuwe klus', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r04', datum: '2026-11-03', van: 'Klant Noord', naar: 'Leverancier', start: '11:15', eind: '11:36', km: 12.7, soort: 'zakelijk', doel: 'Materiaal ophalen', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r05', datum: '2026-11-03', van: 'Leverancier', naar: 'Thuis', start: '12:10', eind: '12:48', km: 34.6, soort: 'zakelijk', doel: 'Terug van klantbezoek', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r06', datum: '2026-11-07', van: 'Thuis', naar: 'Bouwmarkt', start: '10:12', eind: '10:26', km: 9.8, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Els' },
      { id: 'r07', datum: '2026-11-07', van: 'Bouwmarkt', naar: 'Thuis', start: '11:02', eind: '11:17', km: 10.1, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Els' },
      { id: 'r08', datum: '2026-11-11', van: 'Thuis', naar: 'Klant Zuid', start: '07:45', eind: '08:31', km: 46.3, soort: 'zakelijk', doel: 'Oplevering werk', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r09', datum: '2026-11-11', van: 'Klant Zuid', naar: 'Thuis', start: '15:20', eind: '16:09', km: 47.0, soort: 'zakelijk', doel: 'Terug van oplevering', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r10', datum: '2026-11-13', van: 'Thuis', naar: 'Sportclub', start: '19:05', eind: '19:15', km: 6.2, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r11', datum: '2026-11-13', van: 'Sportclub', naar: 'Thuis', start: '21:40', eind: '21:50', km: 6.4, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r12', datum: '2026-11-17', van: 'Thuis', naar: 'Klant Noord', start: '07:58', eind: '08:36', km: 31.0, soort: 'zakelijk', doel: 'Overleg planning', status: 'controle', gps: 'gat',
        gatKm: 2.1, gatMinuten: 4, gatNoot: 'Geen GPS-ontvangst bij de tunnel. Ontbrekend stuk is niet ingevuld.', bestuurder: 'Jan' },
      { id: 'r13', datum: '2026-11-17', van: 'Klant Noord', naar: 'Thuis', start: '12:30', eind: '13:07', km: 30.8, soort: 'zakelijk', doel: 'Terug van overleg', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r14', datum: '2026-11-21', van: 'Thuis', naar: 'Familie', start: '14:00', eind: '14:33', km: 28.6, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Els' },
      { id: 'r15', datum: '2026-11-21', van: 'Familie', naar: 'Thuis', start: '18:10', eind: '18:44', km: 29.1, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Els' },
      { id: 'r16', datum: '2026-11-23', van: 'Thuis', naar: 'Klant Zuid', start: '08:05', eind: '08:52', km: 46.1, soort: 'zakelijk', doel: 'Reparatie hekwerk', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r17', datum: '2026-11-23', van: 'Klant Zuid', naar: 'Thuis', start: '14:40', eind: '15:29', km: 46.6, soort: 'zakelijk', doel: 'Terug van reparatie', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan',
        gecorrigeerd: true },
      { id: 'r18', datum: '2026-11-26', van: 'Thuis', naar: 'Leverancier', start: '09:10', eind: '09:38', km: 22.4, soort: 'open', status: 'controle', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r19', datum: '2026-11-26', van: 'Leverancier', naar: 'Thuis', start: '10:15', eind: '10:44', km: 22.9, soort: 'prive', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r20', datum: '2026-11-28', van: 'Thuis', naar: 'Bouwmarkt', start: '10:30', eind: '10:44', km: 9.9, soort: 'prive', status: 'wacht', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r21', datum: '2026-12-01', van: 'Thuis', naar: 'Klant Noord', start: '07:50', eind: '08:27', km: 31.1, soort: 'zakelijk', doel: 'Start nieuwe klus', status: 'ontvangen', gps: 'volledig', bestuurder: 'Jan' },
      { id: 'r22', datum: '2026-12-01', van: 'Klant Noord', naar: 'Thuis', start: '16:05', eind: '16:44', km: 31.4, soort: 'zakelijk', doel: 'Terug van klus', status: 'lokaal', gps: 'volledig', bestuurder: 'Jan' }
    ],

    // Wijzigingsgeschiedenis. Oorspronkelijke waarden blijven altijd bewaard.
    geschiedenis: {
      r12: [
        { wanneer: '2026-11-17 08:36', wie: 'RitKompas', wat: 'Rit opgenomen met GPS', oud: null, nieuw: '31,0 km, 07:58–08:36' },
        { wanneer: '2026-11-17 08:36', wie: 'RitKompas', wat: 'GPS-gat gemeld', oud: null, nieuw: 'ca. 2,1 km zonder ontvangst' },
        { wanneer: '2026-11-17 08:40', wie: 'Jan', wat: 'Soort gekozen', oud: 'Nog kiezen', nieuw: 'Zakelijk' },
        { wanneer: '2026-11-17 08:41', wie: 'Jan', wat: 'Doel toegevoegd', oud: '', nieuw: 'Overleg planning' }
      ],
      r17: [
        { wanneer: '2026-11-23 15:29', wie: 'RitKompas', wat: 'Rit opgenomen met GPS', oud: null, nieuw: '46,6 km, 14:40–15:29' },
        { wanneer: '2026-11-23 15:31', wie: 'Jan', wat: 'Soort gekozen', oud: 'Nog kiezen', nieuw: 'Privé' },
        { wanneer: '2026-11-24 07:55', wie: 'Jan', wat: 'Soort gecorrigeerd', oud: 'Privé', nieuw: 'Zakelijk', reden: 'Terugrit hoort bij de reparatie bij Klant Zuid' },
        { wanneer: '2026-11-24 07:56', wie: 'Jan', wat: 'Doel toegevoegd', oud: '', nieuw: 'Terug van reparatie' }
      ]
    },

    // Vergoeding is optioneel. Tarief is een VOORBEELD: het echte tarief komt van De Voetel.
    vergoeding: {
      aan: false,
      tarieven: [
        { bedrag: 0.21, van: '2026-01-01', tot: '2026-12-31', bron: 'Voorbeeld — echte afspraak met De Voetel nog invullen' }
      ]
    },

    declaraties: [
      { id: 'd-2026-11', periode: 'November 2026', van: '2026-11-01', tot: '2026-11-30', versie: 1, status: 'concept',
        ontvanger: 'De Voetel — administratie (adres nog invullen)' },
      { id: 'd-2026-10', periode: 'Oktober 2026', versie: 2, status: 'verzonden', verzonden: '2026-11-09 09:12', km: 418.6,
        nummer: 'RK-2026-10-v2', noot: 'Correctie op versie 1: één rit van privé naar zakelijk (+31,2 km).', bevestiging: null,
        versies: [
          { versie: 1, nummer: 'RK-2026-10-v1', verzonden: '2026-11-03 08:40', km: 387.4, status: 'vervangen door versie 2' },
          { versie: 2, nummer: 'RK-2026-10-v2', verzonden: '2026-11-09 09:12', km: 418.6, status: 'verzonden, ontvangst niet bevestigd' }
        ] },
      { id: 'd-2026-09', periode: 'September 2026', versie: 1, status: 'bevestigd', verzonden: '2026-10-02 10:05', km: 402.0,
        nummer: 'RK-2026-09-v1', bevestiging: { datum: '2026-10-06', bewijs: 'Antwoordmail administratie, kenmerk VB-0926 (voorbeeld)' } }
    ],

    // Toekomstige automatische aanlevering: alleen ontwerp, niets is actief.
    aanlevering: {
      actief: false,
      kanalen: [
        { id: 'mail', naam: 'E-mail', stand: 'Nog niet ingesteld' },
        { id: 'copilot', naam: 'Microsoft Copilot (via MCP)', stand: 'Eerst onderzoeken: licentie en koppeling van De Voetel' }
      ],
      ontvanger: 'Nog invullen',
      planning: 'Maandelijks, op de 3e werkdag na afloop van de maand',
      gegevens: ['Datum', 'Van en naar (plaats)', 'Zakelijke kilometers', 'Doel van de rit', 'Kenteken', 'Tarief en bedrag (alleen als vergoeding aan staat)'],
      nietMee: ['Privéritten', 'GPS-sporen en exacte adressen', 'Tellerfoto\'s']
    },

    // Automatische registratie: eerlijk over wat iOS en Apple Opdrachten doen.
    registratie: {
      locatie: 'Altijd',               // iOS-toestemming
      meldingen: 'Aan',
      opdrachtAutoStart: 'Nog niet ingesteld',
      stopNaStilstand: 5,              // minuten; korte stops (stoplicht, tanken) tellen niet als einde
      siri: ['Start rit in RitKompas', 'Stop rit in RitKompas', 'Zakelijk in RitKompas', 'Privé in RitKompas']
    }
  };

  window.RK_DATA = D;
})();
