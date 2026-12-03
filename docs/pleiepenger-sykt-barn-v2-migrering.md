# Plan for migrering av pleiepengesøknaden for sykt barn til v2

## Status

Fase 1 til 4 er implementert. Fase 4 er kodegjennomgått og teknisk verifisert. Brukeren må fortsatt kjøre Playwright for fase 4. Neste implementeringsoppgave er fase 5: arbeidssituasjon.

| Fase | Område                         | Status         |
| ---- | ------------------------------ | -------------- |
| 1    | V2-appskall                    | Ferdig         |
| 2    | Kartlegging av data og payload | Ferdig         |
| 3    | Opplysninger om barnet         | Ferdig         |
| 4    | Tidsrom                        | Ferdig teknisk |
| 5    | Arbeidssituasjon               | Neste          |
| 6    | Arbeidstid                     | Ikke startet   |
| 7    | Omsorgstilbud                  | Ikke startet   |
| 8    | Nattevåk og beredskap          | Ikke startet   |
| 9    | Medlemskap                     | Ikke startet   |
| 10   | Legeerklæring og vedlegg       | Ikke startet   |
| 11   | Oppsummering og innsending     | Ikke startet   |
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

## Fase 4: Tidsrom

Implementasjon, review-funn og verifisering er dokumentert i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md#fase-4-tidsrom).

Gjenstår: brukeren kjører `pnpm --dir apps/pleiepenger-sykt-barn-v2 pw:run`. Konsistens ved endring av søknadsperioden må også verifiseres etter hvert som etterfølgende steg implementeres.

## Neste oppgave: fase 5, arbeidssituasjon

Dette er den største leveransen etter tidsrom. Her kan det være rom for å refakturere for å forbedre struktur, lesbarhet og testing. Spesielt rundt frilanser.

Porter:

- arbeidsgiveroppslag for valgt periode og synlig feilhåndtering
- ansatt, frilans, honorar, selvstendig næringsdrivende og utenlandsk næring
- omsorgsstønad, fosterhjemsgodtgjørelse og opptjening i utlandet
- verneplikt
- normalarbeidstid
- feature toggles for slutt i perioden og normalarbeidstid
- mapping til arbeidssituasjonsfeltene i generert DTO

Vær særlig oppmerksom på synkronisering av arbeidsgivere, overgang mellom varianter og cleanup av skjulte verdier. Bevar ulike domeneformer i stedet for å presse alle arbeidsformer inn i én komponent.

## Fase 6: Arbeidstid

Bruk data fra arbeidssituasjon som inngang. Implementer arbeidstid for ansatt, frilans og selvstendig, inkludert:

- fullt fravær, vanlig arbeid og redusert arbeid
- lik arbeidstid hver uke og varierende uker
- normalarbeidstid
- fortids- og fremtidsregler
- bekreftelse når søker jobber uten oppgitt fravær
- cleanup når tidligere steg endres
- mapping av normalarbeidstid og `arbeidIPeriode` til ISO-varigheter

Implementer samtidig den riktige `isIncluded`-regelen for steget. Honorar uten tap skal ikke alene føre til at arbeidstid inngår.

## Fase 7: Omsorgstilbud

Porter fortid og fremtid, sikker og usikker besvarelse, fast ukeplan og enkeltdager. Gjenbruk v2-komponenter for perioder og ukeplaner der de passer.

Test:

- totalgrensen på 37,5 timer
- enkeltdager innenfor riktig periode
- forskjellen mellom fast plan og enkeltdager
- `isIncluded` for nattevåk og beredskap
- mapping til `omsorgstilbud`

## Fase 8: Nattevåk og beredskap

Porter ja/nei-svar, beskrivelser og lengdevalidering. Steget inngår bare når omsorgstilbud er satt til ja i fortid eller fremtid. Usikker fremtid alene holder ikke.

Test at beskrivelser og svar ryddes når steget faller ut, og at `nattevåk` og `beredskap` mappes riktig.

## Fase 9: Medlemskap

Porter spørsmål og perioder for bosted siste og neste 12 måneder. Test betinget visning, overlapp og datogrenser. Map til generert `Medlemskap`.

## Fase 10: Legeerklæring og vedlegg

Bruk `VedleggPanel` og `PersistedVedlegg`. Portering skal dekke:

- opplasting, sletting og gjenopplasting
- kontroll av manglende vedlegg ved innsending
- eventuell videregang uten legeerklæring
- felles filgrenser med fødselsattest
- mapping av backend-URL-er til `vedlegg`

## Fase 11: Oppsummering og innsending

Bygg oppsummering med `FormSummary`, hele søknadsdataen og bekreftelse før sending.

Bruk `useSendSøknad` og send generert `PleiepengerSyktBarnSøknad`. Løs API-validering i et så tidlig steg som mulig uten å endre synlig feilflyt.

Test hele request body for flere representative scenarioer. Oppdater minst ett Playwright-scenario som fanger og validerer innsending.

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
| API-02 | Uavklart            | TypeScript-typene og Zod-schemaene krever ulike verdier for enkelte diskriminatorer.    | Avklar API/codegen før hele payloaden valideres med generert Zod-schema. Ikke endre genererte filer manuelt. |
| AV-02  | Under arbeid        | Arbeidstid og nattevåk/beredskap inngår foreløpig alltid.                               | Implementer `isIncluded` i fase 6 og 8.                                                                      |
| OBS-01 | Beslutning gjenstår | V1 kan ta med pågående arbeidsforhold i data for forhold avsluttet før søknadsperioden. | Avklar riktig utledning før dataen implementeres.                                                            |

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
