# Plan for migrering av pleiepengesøknaden for sykt barn til v2

## Mål

Bygg `apps/pleiepenger-sykt-barn` på nytt med `@sif/soknad-app` og dagens v2-rammeverk. Strukturen, riggen og de tekniske mønstrene skal komme fra `apps/omsorgspengesoknad-v2`. Den eksisterende PSB-appen er fasit for tekst, stegflyt, spørsmål, betinget visning, validering, datautledning og innsending.

Migreringen skal skje stegvis. Hvert funksjonelle steg blir ferdigstilt og verifisert før arbeidet går videre til neste steg. Bevisste forbedringer og forenklinger kan gjøres underveis, men de skal ikke endre funksjonell oppførsel eller payload uten en eksplisitt beslutning.

## Kartlagt nåsituasjon

PSB-v1 er betydelig større enn de eksisterende v2-søknadene:

- 373 TypeScript- og TSX-filer i v1 sin `src`
- 142 TypeScript- og TSX-filer under `src/app/søknad`
- 33 tester i v1 sin `src`
- 287 linjer bokmålstekst og 292 linjer nynorsktekst
- 8 skjemaområder før oppsummering
- Store og tildels sammenkoblede domener for arbeidssituasjon, arbeidstid, omsorgstilbud, nattevåk og beredskap
- Egen mapping fra felles `FormValues` til `Søknadsdata`, og videre til en lokal API-type
- Et generert PSB-API finnes allerede i `packages/api/k9-brukerdialog-prosessering-api`

Stegrekkefølgen i v1 er:

1. Opplysninger om barnet
2. Tidsrom
3. Arbeidssituasjon
4. Arbeidstid, når søker har relevante arbeidsforhold i perioden
5. Omsorgstilbud
6. Nattevåk og beredskap, når omsorgstilbud er satt til ja i fortid eller fremtid
7. Medlemskap
8. Legeerklæring
9. Oppsummering

Den genererte DTO-en `PleiepengerSyktBarnSøknad` skal erstatte v1 sin lokale `SøknadApiData`. Generated client, types og Zod-kontrakt finnes i `packages/api/k9-brukerdialog-prosessering-api/src/generated/pleiepenger-sykt-barn-soknad/`.

## Vurdering av omfang

Dette er en full gjenoppbygging, ikke en lokal Formik-til-RHF-portering.

- Det tekniske appskallet har liten verdi å portere fra v1. Det bygges etter v2-referanse.
- Opplysninger om barnet, tidsrom, medlemskap og legeerklæring har klare v2-mønstre og begrenset domenekompleksitet.
- Arbeidssituasjon, arbeidstid og oppsummering er de største områdene. De har mange varianter, domeneavhengigheter og payload-regler.
- Omsorgstilbud og nattevåk/beredskap er middels store, men krever nøyaktig gjenbruk eller portering av dato- og tidslogikk.
- Tekstflaten er håndterbar hvis tekstene flyttes ordrett per steg og sammenlignes kontinuerlig.
- Testmassen i v1 er utilstrekkelig som fasit alene. Nye tester må prioritere mapping, betingelser, validering, cleanup og hele innsendingen.
- V1-mellomlagring skal ikke gjenopptas. Ny mellomlagringsversjon skal sikre at v1-data startes på nytt.

## Prinsipper

- V1 er fasit for nb/nn-tekst, med unntak av samtykket på velkomstsiden, som kommer fra v2-rammeverket.
- V1 er fasit for spørsmål, betinget visning, validering, stegregler og cleanup.
- Generert DTO er fasit for payload.
- V2-referanseappen er fasit for appskall, routing, oppstart, miljøvariabler, API-klient, MSW, Docker, i18n-oppsett og sending.
- Ikke kopier v1-struktur eller legacy-avhengigheter inn i v2-appen.
- Vurder v2-komponenter i `@sif/soknad-forms` før det bygges noe nytt for lister, dialoger, vedlegg og gjentatte skjemadeler.
- Nye felles komponenter legges bare i `packages/core` dersom minst to v2-apper har samme behov og endringen gjelder alle brukere.
- Forenkle ren mapping, duplisert validering og tilbakeskrevet state, men bevar observerbar oppførsel.
- Ingen Playwright kjøres i denne planen. E2E-scenarier skal oppdateres underveis, mens brukeren kjører dem selv.

## Fase 1: Opprett et klikkbart v2-appskall

Opprett en ny v2-struktur i eller parallelt med eksisterende workspace etter en eksplisitt beslutning om filplassering ved implementasjonsstart. Bruk v2-referanseappene, ikke v1, for teknisk struktur.

1. Opprett Vite-, TypeScript-, Vitest-, Storybook-, Playwright-, MSW- og Docker-rigg basert på `apps/omsorgspengesoknad-v2`.
2. Sett opp dependencies til `@sif/soknad-app`, `@sif/soknad-forms`, `@sif/soknad-ui`, `@sif/rhf`, `@sif/api`, `@sif/k9-brukerdialog-prosessering-api` og øvrige faktisk brukte pakker.
3. Sett opp `env.schema.ts`, `appEnv.ts`, `App.tsx`, `main.tsx` og API-klientinit. Koble appstatus, analytics, språk, APM, login og Skyra.
4. Sett opp `useInitialData` med søker, barn, 401/403-håndtering og `SøknadInitialDataLoader`.
5. Opprett `AppContext`, `Søknadsdata`, `SøknadStepId`, `soknadStepConfig`, `formValuesToSøknadsdata` og mellomlagringsversjon.
6. Opprett velkomstside, kvitteringsside og ruter for alle ni steg.
7. Gi hvert steg et tomt, klikkbart placeholder-innhold med `SøknadStep`/RHF-skjall. Alle steg kan nås i demo, uten å late som at validering eller mapping er ferdig.
8. Inkluder `isIncluded` for arbeidstid og nattevåk/beredskap, med foreløpig eksplisitte testverdier eller enkle funksjoner som erstattes når de avhengige stegene bygges.
9. Opprett eksplisitte MSW-handlere for oppstartsdata, arbeidsgivere, vedlegg, mellomlagring og innsending. Ingen catch-all.
10. Kopier ikke miljøvariabler blindt. Dokumenter alle v1-variabler som enten brukes, erstattes eller utelates.
11. Verifiser typesjekk, ESLint, Vitest og build før videre arbeid.

Godkjent resultat: appen starter lokalt, bruker v2-rammeverket, kan gå gjennom hele navigasjonen med tomme steg, og har ingen import fra `@navikt/sif-common-*`.

### Status etter kodegjennomgang 3. desember 2026

Fase 1 er implementert og kodegjennomgått uten konkrete feil innenfor faseavgrensningen. Nettleserflyten er ikke verifisert med Playwright.

Følgende kontroller er kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando | Resultat |
| --- | --- |
| `pnpm check:types` | Bestått |
| `pnpm lint:eslint` | Bestått |
| `pnpm test` | Bestått, 3 tester |
| `pnpm build` | Bestått |
| `pnpm build-storybook` | Bestått |

Gjenstår å følge opp:

- Brukeren kjører `pnpm pw:run` i appmappen for å verifisere navigasjon gjennom alle steg og gjenopptak etter reload.
- Vurder å skille ut endringene i transitive avhengigheter i `pnpm-lock.yaml`, blant annet Faro/OpenTelemetry. Disse påvirker eksisterende workspaces og er ikke dekket av kontrollene i PSB-v2.

Neste implementasjonsfase er fase 2, paritetsgrunnlaget. Tester av placeholder-flyten dokumenterer ikke paritet med v1 sine betingede steg eller payload.

### Valg i fase 1

Appen ligger parallelt med v1 i `apps/pleiepenger-sykt-barn-v2`. Ingen deploy-workflows er endret. Nais-filene beholder v1-identiteten og skal ikke deployes før appen er klar til å erstatte v1.

Arbeidstid og nattevåk/beredskap er foreløpig alltid inkludert. Tomme steg lagrer bare tomme objekter for å støtte navigasjon og gjenopptak. Innsending er deaktivert.

| Miljøvariabler fra v1 | Håndtering i v2 |
| --- | --- |
| `SIF_PUBLIC_APPSTATUS_PROJECT_ID`, `SIF_PUBLIC_APPSTATUS_DATASET`, `SIF_PUBLIC_USE_ANALYTICS`, `SIF_PUBLIC_FEATURE_NYNORSK` | Koblet til `SøknadAppProvider`. |
| `SIF_PUBLIC_LOGIN_URL`, `K9_BRUKERDIALOG_PROSESSERING_*` | Beholdt for klient-init og eksisterende serverproxy. |
| `SIF_PUBLIC_DEKORATOR_URL`, `SIF_PUBLIC_MINSIDE_URL` | Beholdt i felles miljøoppsett for appskallet. |
| `SIF_PUBLIC_INNSYN_URL` | Beholdt i miljøschemaet for senere kvitteringsinnhold. |
| `SIF_PUBLIC_FEATURE_VIS_SPM_SLUTTET_I_PERIODE`, `SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER` | Beholdt i miljøschemaet. Kobles til spørsmålene i fase 5 og 6. |
| `MOCK_DATE`, `USE_MOCK_DATE` | Beholdt i mock-oppsettet, men brukes ikke av de tomme stegene. |

## Fase 2: Opprett paritetsgrunnlaget

Før stegimplementasjonen bygger vi et lite, målbart grunnlag for sammenligning.

1. Lag en stegmatrise med v1-fil, spørsmål, betingelser, valideringer, cleanup, tekster, domeneverdier og payloadfelt.
2. Flytt eller kopier eksisterende representative v1-testdata til v2 sitt format.
3. Opprett test for v2-DTO-mapping som sammenligner hele request body for minst ett komplett scenario.
4. Opprett eksplisitte tester for stegrekkefølge og `isIncluded`.
5. Definer en mekanisme for å følge bevisste v2-avvik, særlig der tekst eller UI-komponent endres.
6. Opprett payload-sammenligning mot v1 sine sentrale mappingfunksjoner før lokal type slettes.

Godkjent resultat: et tydelig kontraktslag skiller skjemaverdier, domeneverdier og generert DTO.

## Fase 3: Implementer opplysninger om barnet

1. Les komponentene, valideringene og tekstnøklene i v1 sin `opplysninger-om-barnet-step`.
2. Portér registrert barn, annet barn, barn uten fødselsnummer, relasjon, fødselsattest og betinget vedleggslogikk.
3. Gjenbruk v2-vedleggsmønsteret og vurder eksisterende barneskjema i andre v2-apper.
4. Portér filtrering av tvetydige registrerte barn og initial data-grunnlaget.
5. Lag mapping fra stegverdier til domeneverdier og deretter til generert DTO.
6. Test validering, betinget fødselsattest, registrert barn og annet barn.
7. Sammenlign alle berørte nb/nn-tekster ordrett med v1.

## Fase 4: Implementer tidsrom

1. Portér periode, min/max-datoer og regelen som stopper søknader som bare gjelder helgedager.
2. Portér utenlandsopphold i perioden, inkludert EØS-/utenfor-EØS-varianter og barnets innleggelse.
3. Portér ferieuttak i perioden.
4. Vurder `Utenlandsopphold`- og `Ferieuttak`-formkomponentene i `@sif/soknad-forms`.
5. Portér cleanup av svar som ikke lenger er relevante.
6. Test overlapp, perioder utenfor valgt tidsrom, tomme lister og helgedagsregel.
7. Test mapping til `fraOgMed`, `tilOgMed`, utenlandsopphold og ferieuttak i hele DTO-en.

## Fase 5: Implementer arbeidssituasjon

Dette er en egen hovedleveranse på grunn av bredden i domenet.

1. Hent arbeidsgivere for valgt periode og behold v1 sin håndtering når oppslaget feiler.
2. Portér ansatt, frilans, selvstendig, utenlandsk næring og opptjening i utlandet.
3. Portér omsorgsstønad og fosterhjemsgodtgjørelse.
4. Portér verneplikt og feature toggle for spørsmålet om slutt i perioden.
5. Vurder felles RHF-komponenter steg for steg. Bevar ulike domeneformer fremfor å presse dem inn i én abstraksjon.
6. Forenkle arbeidsgiversynkronisering og cleanup, men behold v1 sin synlige oppførsel.
7. Test hver arbeidsvariant og overgangen mellom variantene.
8. Test hele genererte DTO-feltet for arbeidssituasjon og tilhørende derivater.

## Fase 6: Implementer arbeidstid

1. Bruk data fra arbeidssituasjon som inngang, ikke duplisert utledning fra rå formverdier.
2. Implementer ansatt, frilans og selvstendig arbeidstid.
3. Portér fast, lik og varierende arbeidstid samt enkeltdager.
4. Portér normalarbeidstid og fremtid/fortid-regler.
5. Portér dialogen når søker har arbeid, men oppgir null fravær.
6. Test `isIncluded` for steget og payload for alle relevante arbeidsformer.
7. Test at endringer i tidligere steg rydder bort foreldet arbeidstid.

## Fase 7: Implementer omsorgstilbud

1. Portér forskjellen mellom fortid og fremtid, sikker/usikker besvarelse, like uker og enkeltdager.
2. Vurder gjenbruk av tidsperioder og ukeplaner fra v2-formpakken.
3. Portér totalgrensen og validering av registrert omsorgstid.
4. Test `isIncluded` for nattevåk og beredskap fra omsorgssvarene.
5. Test mapping til `omsorgstilbud` i generert DTO.

## Fase 8: Implementer nattevåk og beredskap

1. Portér spørsmålene, tilleggsinformasjon og lengdevalidering.
2. Bruk samme `isIncluded`-regel som v1 basert på omsorgstilbud.
3. Test at svar ryddes når steget faller ut av flyten.
4. Test mapping til `nattevåk` og `beredskap` i generert DTO.

## Fase 9: Implementer medlemskap

1. Portér spørsmål og lister for opphold siste og neste 12 måneder.
2. Vurder gjenbruk av medlemskaps- eller utenlandsoppholdskomponenter i v2.
3. Test betinget visning, perioder og overlap.
4. Test mapping til generert `Medlemskap`.

## Fase 10: Implementer legeerklæring og vedlegg

1. Portér legeerklæring med `VedleggPanel` og v2-kontrakten `PersistedVedlegg`.
2. Behold reglene for sletting, gjenopplasting og kontroll av manglende vedlegg.
3. Test at opplasting kan lagre, hente og slette, og at manglende vedlegg stopper innsending.
4. Test mapping av vedleggs-URL-er i hele DTO-en.

## Fase 11: Implementer oppsummering og innsending

1. Bygg oppsummering med v2 `FormSummary` og samme innhold som v1.
2. Gå gjennom v1 sin oppsummering for å fange felt som ikke har en direkte komponent eller egen stegtittel.
3. Portér API-valideringer som fortsatt gir verdi. Flytt validering tidligere i flyten når det gir samme eller bedre brukeropplevelse.
4. Bruk `useSendSøknad`; ikke behold v1 sin egen innsendingshook.
5. Send generert `PleiepengerSyktBarnSøknad`. Ingen lokale API-typer og ingen casts rundt DTO-en.
6. Test hele request body for flere representative scenarioer.
7. Portér feilvisning og 401/403-/generell feilflyt etter v2-rammeverket.
8. Oppdater Playwright-scenariene slik at minst ett fanger og validerer hele innsendingen.

## Fase 12: Verifiser paritet og forenkling

1. Sammenlign flyt og betingede steg mot v1.
2. Sammenlign nb- og nn-tekster ordrett. Unntak skal stå i PR-beskrivelsen.
3. Sammenlign alle formavhengige payload-varianter mot v1 og generert schema.
4. Kontroller at v1 sine feature toggles har v2-motpart eller er bevisst utelatt.
5. Kontroller APM, analytics, appstatus, Skyra, lenker, kvittering og tilgangssider.
6. Kjør søk etter `sif-common` i `src`, `package.json` og CSS.
7. Sammenlign Dockerfile og `.dockerignore` direkte med v2-referanseappen.
8. Fjern v1-hjelpere som ikke lenger har ett kallsted eller en testet funksjon.
9. Vurder kjente duplikater og steder der v2-komponenter nå kan erstatte appspesifikk kode.
10. Kjør `pnpm check:types`, `pnpm lint:eslint`, `pnpm test` og `pnpm build` for arbeidsflaten. Brukeren kjører Playwright.

## Anbefalt rekkefølge

1. Fase 1: v2-skall og alle stegklikk
2. Fase 2: data- og testkontrakter
3. Fase 3: opplysninger om barnet
4. Fase 4: tidsrom
5. Fase 5: arbeidssituasjon
6. Fase 6: arbeidstid
7. Fase 7: omsorgstilbud
8. Fase 8: nattevåk og beredskap
9. Fase 9: medlemskap
10. Fase 10: legeerklæring
11. Fase 11: oppsummering og innsending
12. Fase 12: sluttverifisering

## Hovedrisiko

- Domenelogikken i arbeidssituasjon og arbeidstid er sammenvevd med v1 sin flate Formik-tilstand.
- Endring av datatypeform for mellomliggende data kan introdusere avvik som først vises i payload.
- Legacy-formene har mange lister/dialoger som kan skjule appspesifikke valideringer.
- API-typene finnes generert, men v1 sin payload har lokale feltnavn og hjelpeverdier som må kobles korrekt.
- V1 har begrenset testdekning for noen kriteriske grener. Nye tester må derfor skrives fra implementasjon og observerbare regler, ikke fra antakelser.
- Mellomlagring, vedlegg og feature toggles kan gjøre oppstart og gjenopptak feil selv om skjermene ser riktige ut.

## Definition of done per steg

- Tekst er sammenlignet med v1 på nb og nn.
- Validering, betinget visning og cleanup er verifisert.
- Mappingen er testet både inn i `Søknadsdata` og ut til DTO.
- Etterfølgende steg får riktige verdier og kan kjøre konsistenssjekken.
- Felles v2-komponent er vurdert og valgt eller bevisst forkastet.
- Typesjekk, ESLint, relevante Vitest-tester og build passerer.
- Ingen legacy-import er introdusert.
