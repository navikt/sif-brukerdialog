# Migreringslogg for pleiepengesøknaden for sykt barn til v2

Denne loggen beskriver ferdig arbeid. Den aktive arbeidsplanen ligger i [migreringsplanen](pleiepenger-sykt-barn-v2-migrering.md).

## Fase 1: V2-appskall

Status: ferdig og verifisert 3. desember 2026.

Resultat:

- Appen ligger parallelt med v1 i `apps/pleiepenger-sykt-barn-v2`.
- Vite, TypeScript, Vitest, Storybook, Playwright, MSW og Docker følger v2-mønsteret.
- Appstatus, analytics, språk, APM, login, Skyra og API-klienter er koblet.
- Initial data håndterer søker, barn og 401/403.
- Alle ni steg kan nås med placeholder-innhold og mellomlagring.
- Innsending er deaktivert.
- Ingen deploy-workflow eller Nais-identitet er endret.

Beslutninger:

- Miljøvariabler fra v1 er beholdt når de brukes eller planlegges brukt i senere faser.
- Nais-filene beholder v1-identiteten frem til v2-appen kan erstatte v1.
- Arbeidstid og nattevåk/beredskap var alltid inkludert i grunnskallet.
- Ingen catch-all er brukt i MSW-oppsettet.
- `pnpm-lock.yaml` fikk endringer i transitive Faro/OpenTelemetry-avhengigheter som må vurderes separat før merge.

Verifisert i `apps/pleiepenger-sykt-barn-v2`:

| Kontroll | Resultat |
| -------- | -------- |
| `pnpm check:types` | Bestått |
| `pnpm lint:eslint` | Bestått |
| `pnpm test` | 3 tester bestått |
| `pnpm build` | Bestått |
| `pnpm build-storybook` | Bestått |
| `pnpm pw:run` | Brukeren har verifisert navigasjon og gjenopptak |

## Fase 2: Data og forventet payload

Status: ferdig 3. desember 2026.

Kartleggingen viste at v2 skal bruke generert `PleiepengerSyktBarnSøknad`. V1 brukes som kilde for scenarioer og spørsmål, ikke som payload-fasit. Kjente feil i v1 skal ikke låses med snapshots.

Referansepayloaden ligger i:

`apps/pleiepenger-sykt-barn-v2/src/app/utils/__tests__/fixtures/enkelSoknadDTO.ts`

Den beskriver registrert barn og én ansatt med fullt fravær. Den bruker genererte feltnavn og stønadstyper og er typesjekket med `satisfies PleiepengerSyktBarnSøknad`. Den er referansedata, ikke bevis på fungerende innsending.

### Viktige kontraktbeslutninger

- **API-01, besluttet:** Bruk genererte feltnavn og discriminator-verdier. Eksempler er `fosterhjemgodtgjørelse` og `dataBruktTilUtledningAnnetData`.
- **API-02, midlertidig sperre:** Zod-schemaene krever andre enum-verdier enn TypeScript-typene for enkelte basistyper. Sperren gjelder validering av hele payloaden med generert Zod-schema.
- **OBS-01, ikke portert:** V1 kan ta med pågående arbeidsforhold i `arbeidsforholdAvsluttetFørSøknadsperiode`. Logikken skal vurderes på nytt.
- V1-mapping og lokale API-typer blir beholdt bare så lenge v1-appen trenger dem.

Verifisert:

- `pnpm check:types`
- `pnpm lint:eslint`
- `pnpm test` med 3 tester
- `pnpm build`
- Prettier på DTO-eksempelet

Playwright ble ikke kjørt i denne fasen.

## Fase 3: Opplysninger om barnet

Status: ferdig og verifisert.

Resultat:

- Registrert barn og annet barn er implementert.
- Skjemaet støtter barn uten fødselsnummer, relasjon og beskrivelse av annen relasjon.
- Fødselsattest vises bare når den er relevant.
- Tvetydige registrerte barn filtreres.
- Eksisterende v2-paneler for registrerte barn og vedlegg er gjenbrukt.
- Mapping til `barn`, `barnRelasjon`, `barnRelasjonBeskrivelse` og `fødselsattestVedleggUrls` er implementert.
- Samlede vedleggsgrenser på tvers av fødselsattest og legeerklæring utsettes til vedleggsfasen.
- Mellomlagringsversjonen ble økt til 2.

Verifisert:

- typesjekk
- ESLint
- 21 Vitest-tester
- produksjonsbygg
- 7 Playwright-tester kjørt av utvikleren
- 47 tekster per språk sammenlignet med kildene
- like ICU-parametere i nb og nn

## Kartlagte v1-kilder

Stier nedenfor er relative til `apps/pleiepenger-sykt-barn/src/app/søknad/`.

| Steg | V1-kilder |
| ---- | --------- |
| Opplysninger om barnet | `opplysninger-om-barnet-step/OpplysningerOmBarnetStep.tsx`, `AnnetBarnPart.tsx`, `RegistrertBarnPart.tsx`, `FødselsattestPart.tsx`, `utils/registrerteBarnUtils.ts` |
| Tidsrom | `tidsrom-step/TidsromStep.tsx`, `validation/fieldValidations.ts`, `tidsrom-step/cleanupTidsromStep.ts` |
| Arbeidssituasjon | `arbeidssituasjon-step/ArbeidssituasjonStep.tsx`, `components/`, `validation/`, cleanup-filer og `arbeidsgivereUtils.ts` |
| Arbeidstid | `arbeidstid-step/ArbeidstidStep.tsx`, `components/`, `validationArbeidIPeriodeSpørsmål.ts`, cleanup og bekreftelsesdialog |
| Omsorgstilbud | `omsorgstilbud-step/OmsorgstilbudStep.tsx`, `OmsorgstilbudSpørsmål.tsx`, validering og `omsorgstilbudStepUtils.ts` |
| Nattevåk og beredskap | `nattevåk-og-beredskap-step/NattevåkOgBeredskapStep.tsx` |
| Medlemskap | `medlemskap-step/MedlemskapStep.tsx`, `medlemskapFieldValidations.ts`, `utils/medlemsskapUtils.ts` |
| Legeerklæring | `legeerklæring-step/LegeerklæringStep.tsx`, `cleanupLegeerklæringStep.ts`, felles vedleggshjelpere |
| Oppsummering | `oppsummering-step/OppsummeringStep.tsx`, summary-komponenter, `validation/apiValuesValidation.ts` |

Domeneuttrekkene ligger i v1 under `utils/formValuesToSøknadsdata/`. Payload-mappingen ligger under `utils/søknadsdataToApiData/`.
