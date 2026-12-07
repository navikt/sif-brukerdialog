# Plan for migrering av pleiepengesøknaden for sykt barn til v2

## Status

Fase 1 til 11 er ferdig og verifisert, inkludert Playwright. Fase 12 er i gang.

| Fase | Område                         | Status         |
| ---- | ------------------------------ | -------------- |
| 1    | V2-appskall                    | Ferdig         |
| 2    | Kartlegging av data og payload | Ferdig         |
| 3    | Opplysninger om barnet         | Ferdig         |
| 4    | Tidsrom                        | Ferdig         |
| 5    | Arbeidssituasjon               | Ferdig         |
| 6    | Arbeidstid                     | Ferdig         |
| 7    | Omsorgstilbud                  | Ferdig         |
| 8    | Nattevåk og beredskap          | Ferdig         |
| 9    | Medlemskap                     | Ferdig         |
| 10   | Legeerklæring og vedlegg       | Ferdig         |
| 11   | Oppsummering og innsending     | Ferdig         |
| 12   | Sluttverifisering              | Pågår          |

Historikk, valideringsresultater og beslutninger fra ferdige faser ligger i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md).

## Mål

Bygg `apps/pleiepenger-sykt-barn-v2` ferdig med `@sif/soknad-app`. V1-appen er kilde for tekst, spørsmål og brukerflyt. Genererte API-typer i `packages/api/k9-brukerdialog-prosessering-api` er fasit for payload.

Migreringen skjer ett funksjonelt steg om gangen. Hvert steg skal være testet før arbeidet går videre.

## Arbeidsprinsipper

- Kopier nb- og nn-tekst ordrett fra v1. Unntaket er samtykket på velkomstsiden, som bruker v2-rammeverkets tekst.
- Bruk v2-referanseappene og `@sif/soknad-forms` før du bygger appspesifikke komponenter.
- Ikke importer legacy-pakker eller behold v1 sin lokale API-type.
- Generert DTO trumfer v1-feltnavn og eksisterende v1-payload.
- Vurder validering og cleanup fra v1. Kopier ikke feil ukritisk.
- V1-mellomlagring skal ikke gjenopptas. Ny versjon skal starte v1-data på nytt. Mellomlagringen skal ha versjon 2 for alle disse fasene.
- Brukeren kjører Playwright. Oppdater scenariene i samme endring som funksjonen.
- Bruker kjører selv kodeformatering etter at endringene er gjort, så en trenger ikke fokusere på dette. Hvis det må gjøres kan dette gjøres med lint:fix.

## Fase 4: Tidsrom

Implementasjon, review-funn og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-4-tidsrom).

Verifisert med Playwright 4. desember 2026. Endres søknadsperioden, må brukeren gå gjennom stegene etter tidsrom på nytt. `StepRouteGuard` i rammeverket slipper ikke brukeren forbi `resumeStepId`, heller ikke med browser forward. Der ryddes data som ligger utenfor den nye perioden.

## Fase 5: Arbeidssituasjon

Implementasjon og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-5-arbeidssituasjon).

Verifisert med Playwright 4. desember 2026.

## Fase 6: Arbeidstid

Implementasjon og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-6-arbeidstid).

Verifisert med Playwright 4. desember 2026.

## Fase 7: Omsorgstilbud

Implementasjon og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-7-omsorgstilbud).

Test:

- totalgrensen på 37,5 timer
- enkeltdager innenfor riktig periode
- forskjellen mellom fast plan og enkeltdager
- `isIncluded` for nattevåk og beredskap
- mapping til `omsorgstilbud`

Verifisert med Playwright 4. desember 2026.

## Fase 8: Nattevåk og beredskap

Implementasjon og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-8-nattevåk-og-beredskap).

Steget inngår bare når omsorgstilbud er satt til ja i fortid eller fremtid. Ja/nei-svar, beskrivelser, lengdevalidering, mapping og cleanup er implementert.

Verifisert med Playwright 4. desember 2026.

## Fase 9: Medlemskap

Implementasjon og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-9-medlemskap).

Skjemaet ligger i `@sif/soknad-forms`. Appen eier steg-wrapper, søknadsdata og mapping til generert `Medlemskap`.

Verifisert med Playwright 4. desember 2026.

## Fase 10: Legeerklæring og vedlegg

Implementasjon og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-10-legeerklæring-og-vedlegg).

Steget bruker `VedleggPanel` og `PersistedVedlegg` med opplasting, optimistisk sletting, hydration og kontroll av eksisterende vedlegg. Brukeren kan gå videre uten legeerklæring. Legeerklæring og fødselsattest deler grensen på 24 MB og 100 filer.

Mappingen fra skjema til søknadsdata og videre til backend-URL-er i `vedlegg` er implementert.

Verifisert med Playwright 4. desember 2026.

## Fase 11: Oppsummering og innsending

Implementasjon og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-11-oppsummering-og-innsending).

Oppsummeringen bruker `FormSummary`, viser alle søknadsdata og sender generert `PleiepengerSyktBarnSøknadWritable` gjennom `useSendSøknad`. Playwright-scenariet fanger og validerer hele request-bodyen. Avvikene mot v1 og kodegjennomgangen er dokumentert i [arbeidslista for oppsummeringen](pleiepenger-sykt-barn-v2-oppsummering-avvik.md).

Verifisert med Playwright 7. desember 2026.

## Fase 12: Sluttverifisering

1. Sammenlign flyt, betingede steg, nb/nn-tekst og feature toggles med v1.
2. Verifiser representative payload-varianter mot genererte typer.
3. Kontroller appstatus, APM, analytics, Skyra, lenker, kvittering og tilgangssider.
4. Søk etter legacy-importer i `src`, `package.json` og CSS.
5. Sammenlign Docker-oppsettet med v2-referanseappen.
6. Vurder og fjern unødvendige appspesifikke komponenter og v1-hjelpere.
7. Kjør `pnpm check:types`, `pnpm lint:eslint`, `pnpm test` og `pnpm build`.
8. Brukeren kjører Playwright.

### Status 7. desember 2026

Ferdig:

- Togglen `SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER` er koblet inn som i v1, på i dev og av i prod. Tidligere sendte steget alltid `false`. Steg-testen dekker begge verdiene.
- Kvitteringen har nå innholdet fra v1, med nb- og nn-tekst ordrett: arbeidsgiverinfo, «Dine pleiepenger» med lenke og Skyra. Arbeidsgiverinfoen vises på samme vilkår som i v1: minst én arbeidsgiver har arbeidsforhold og sluttet ikke før søknadsperioden. Knappen «Tilbake til forsiden» fra `SøknadKvitteringPage` finnes ikke i v1 og er fjernet. Siden følger mønsteret i `omsorgspengesoknad-v2`.
- Stegrekkefølgen og betingede steg er like v1.
- Avvikene mellom nb/nn-tekst i v1 og v2 er gått gjennom. Se loggen for detaljer.
  - Velkomstsiden har fått «Om søknaden», endringsinformasjon og personopplysninger fra v1.
  - Veiledningen i medlemskap bruker v1-ordlyden også på nynorsk.
  - Oppdiktede og døde valideringstekster i arbeidssituasjon er fjernet.
  - Alle tekster som bare finnes i v2, har en sporbar kilde.
  - De gjenværende v1-tekstene som mangler, er ubrukte i v1, kan ikke vises i v2 eller eies av rammeverket.
- Ingen legacy-importer i `src`, `package.json` eller CSS (punkt 4).
- Dockerfile er lik referanseappen bortsett fra app og scope (punkt 5).
- `pnpm check:types`, `pnpm lint:eslint`, `pnpm test` og `pnpm build` er grønne (punkt 7).
- Representative payload-varianter er verifisert mot innsendingsskjemaet til den genererte klienten (punkt 2). To nye varianter dekker til sammen alle grener i mappingen: annet barn med og uten fødselsnummer, utenlandsopphold i og utenfor EØS, ferie, arbeidsgiver, frilans og selvstendig med redusert arbeid, avsluttet arbeidsforhold, opptjening og næring i utlandet, faste dager og enkeltdager i omsorgstilbud, nattevåk og beredskap, medlemskap med opphold, vedlegg og nynorsk. Testene validerte tidligere mot lese-skjemaet `zPleiepengerSyktBarnSøknad`. Det avviser regnskapsfører og yrkesaktiv-dato, mens klienten validerer mot `Writable`-skjemaet. Testene bruker nå det samme skjemaet som klienten.
- Appstatus, APM, analytics, Skyra, lenker og tilgangssider er kontrollert (punkt 3). Appstatus, APM og API-klientene er satt opp som i referanseappen. APM-nøkkelen er lik appnavnet i Nais, og Nais-configen er identisk med v1. Nynorsk styres av samme toggle som i v1. Analytics er på i begge miljøene, så v1 sin fallback til `isProd()` trengs ikke. Skyra finnes på kvitteringen, i testsiden og i reloaderen på oppsummeringen, som i v1. Lenkene peker til de samme URL-ene som i v1. Skatteetaten-lenken for selvstendig næringsdrivende bruker nå de delte lenkene i stedet for en hardkodet kopi. Rammeverket viser tilgangssiden ved 403 og 451 og sender brukeren til innlogging ved 401, som i de andre v2-appene. V1 viste lenke til papirskjema på tilgangssiden. Den finnes ikke i v2-rammeverket. Punktet gjelder flere v2-apper og følges opp i [oppfølgingspunkter for v2-apper](v2-oppfolgingspunkter.md#tilgangssiden-mangler-veiledning-for-søkere-under-18-år). Demoen viser nå `DemoInfoAlert` som referanseappen.
- Appspesifikke komponenter og hjelpere er gått gjennom (punkt 6). Appen har ingen v1-importer, og avhengighetene er de samme som i referanseappen. Oppsummeringen bruker nå den delte `JaNeiSvar` i stedet for en egen ja/nei-komponent. Datoberegningen i tidsrom brukte håndskrevet skuddårs- og månedslogikk og bruker nå dayjs. De ubrukte miljøvariablene `MOCK_DATE` og `USE_MOCK_DATE` er fjernet. Byggeklossene i oppsummeringen, timeformateringen og mapperne er beholdt, fordi de delte pakkene ikke har tilsvarende.

Gjenstår:

- Avklare om `Dockerfile.dockerignore` skal beholdes. Referanseappen har den ikke, men `omsorgsdager-aleneomsorg-dialog-v2` har den.
- Brukeren kjører Playwright for velkomstsiden og for kvitteringen med og uten arbeidsgiver.

## Sperrer og hovedrisiko

| ID     | Status              | Problem                                                                                 | Neste handling                                                                                               |
| ------ | ------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| API-02 | Løst                | TypeScript-typene og Zod-schemaene krever ulike verdier for enkelte diskriminatorer.    | Rettet i codegen-postprosesseringen for PSB-søknaden, se punkt 22 i [arbeidslista](pleiepenger-sykt-barn-v2-oppsummering-avvik.md). |
| AV-02  | Løst                | Nattevåk og beredskap inngikk foreløpig alltid.                                         | `isIncluded` følger ja-svar i fortid eller fremtid for omsorgstilbud.                                        |
| OBS-01 | Løst                | V1 kan ta med pågående arbeidsforhold i data for forhold avsluttet før søknadsperioden. | V2 viderefører v1-utledningen med vilje. Enhetstesten låser oppførselen.                                     |

Andre hovedrisikoer:

- Arbeidssituasjon og arbeidstid er tett koblet til v1 sin flate Formik-tilstand.
- Endringer i mellomliggende datatyper kan gi avvik som først vises i payload.
- V1 har begrenset testdekning for kritiske grener.
- Mellomlagring, vedlegg og feature toggles kan feile selv om skjermene ser riktige ut.

## Ferdigkrav per steg

- Tekst, validering, betinget visning og cleanup er verifisert.
- Mapping er testet inn til `Søknadsdata` og ut til generert DTO.
- Etterfølgende steg får riktige verdier og består konsistenssjekken.
- Eksisterende v2-komponent er vurdert eller bevisst forkastet.
- Typesjekk, ESLint, relevante Vitest-tester og build passerer.
- Ingen legacy-import er introdusert.
