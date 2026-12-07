# Plan for migrering av pleiepengesøknaden for sykt barn til v2

## Status

Fase 1 til 11 er ferdig og verifisert, inkludert Playwright.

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
| 12   | Sluttverifisering              | Ikke startet   |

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
