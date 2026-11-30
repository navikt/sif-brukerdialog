# Skills Index

Bruk denne indeksen for rask routing til riktig skill.

- `sif-api`
    - Når: datahenting via `@sif/api`.
    - Triggerord: `hente fra api`, `api-kall`, `react query`, `tanstack query`, `@sif/api`, `useQuery`, `queryKey`, `useKontonummer`, `env.schema.ts`, `initApiClients`, `*_API_URL`.
    - Fil: `.github/skills/sif-api/SKILL.md`

- `sif-intl`
    - Når: opprette, endre eller verifisere i18n-tekster i app eller pakke.
    - Triggerord: `i18n`, `intl`, `nb.ts`, `nn.ts`, `oversettelse`, `tekster`, `AppText`, `useAppIntl`, `parametersjekk`, `ICU`.
    - Fil: `.github/skills/sif-intl/SKILL.md`

- `sif-soknad-setup`
    - Når: oppsett av `src/app/setup` og routing shell (`Soknad.tsx`, `VelkommenPage`, `KvitteringPage`) i app med `@sif/soknad-app` og `@sif/rhf`.
    - Triggerord: `soknadContext`, `stepConfig`, `useStepSubmit`, `useStepDefaultValues`, `VelkommenPage`, `KvitteringPage`, `Soknad.tsx`, `routing-skall`.
    - Fil: `.github/skills/sif-soknad-setup/SKILL.md`

- `sif-v2-migrering`
    - Når: migrere en hel søknadsapp fra v1 til v2, eller verifisere en migrert app før merge.
    - Triggerord: `migrer til v2`, `v1 til v2`, `porter appen`, `-v2`-app, `verifiser migrering`.
    - Fil: `.github/skills/sif-v2-migrering/SKILL.md`

- `sif-soknad-app`
    - Når: endre eller feilsøke selve søknadsrammeverket, inkludert steg-navigering, mellomlagring og gjenopptak.
    - Triggerord: `@sif/soknad-app`, `SøknadProvider`, `SøknadStep`, `SøknadStepGuard`, `useSøknadStepForm`, `useStepData`, `useSendSøknad`, `useMellomlagring`, `resumeStepId`.
    - Fil: `.github/skills/sif-soknad-app/SKILL.md`

- `aksel-spacing`
    - Når: layout/spacing med Aksel Design System.
    - Triggerord: `Box`, `VStack`, `HStack`, `HGrid`, `space-*`.
    - Fil: `.github/skills/aksel-spacing/SKILL.md`

- `sif-soknad-add-step`
    - Når: legge til et nytt steg i en søknadsapp.
    - Triggerord: `nytt steg`, `legg til steg`, `ny side i søknaden`, `opprett steg`, `FormFields`, `StegUtils`.
    - Fil: `.github/skills/sif-soknad-add-step/SKILL.md`

- `sif-soknad-modify-step`
    - Når: legge til nye felter/spørsmål i et eksisterende steg.
    - Triggerord: `legg til spørsmål`, `nytt felt`, `ny checkbox`, `ny radiogruppe`, `utvid steg`, `følgespørsmål`, `betinget visning`.
    - Fil: `.github/skills/sif-soknad-modify-step/SKILL.md`

- `sif-formik-to-rhf`
    - Når: migrering av ett skjema fra Formik (`@navikt/sif-common-formik-ds`) til RHF (`@sif/rhf`).
    - Triggerord: `formik til rhf`, `konverter skjema`, `bytt ut formik`, `migrer form`, `sif-common-formik-ds`, `FormikWrapper`, `getTypedFormComponents`.
    - Fil: `.github/skills/sif-formik-to-rhf/SKILL.md`

- `sif-initial-data-loader`
    - Når: sette opp eller endre initial data-henting (useInitialData + SøknadInitialDataLoader) i en søknadsapp.
    - Triggerord: `useInitialData`, `SøknadInitialDataLoader`, `getSøknadInitialDataResult`, `InitialData`, `loading/error/success`, `required queries`, `optional queries`, `mellomlagringsvalidering`, `legg til hook`, `ny datakilde`, `blokkerer loading`, `fallback-verdi`.
    - Fil: `.github/skills/sif-initial-data-loader/SKILL.md`

- `sif-server-proxy-api-config`
    - Når: verifisere eller feilsøke proxy/path-oppsett mellom app, env og backend.
    - Triggerord: `reverse proxy`, `proxy`, `returnerer html`, `catch-all`, `api path`, `frontendPath`, `PUBLIC_PATH`, `baseURL`.
    - Fil: `.github/skills/sif-server-proxy-api-config/SKILL.md`

- `sif-cdn`
    - Når: sette opp eller feilsøke CDN-hosting av Vite-assets og sourcemaps.
    - Triggerord: `cdn`, `cdn.nav.no`, `cdn-upload`, `sourcemap`, `NoSuchKey`, `Vite base`, `import.meta.env.BASE_URL`.
    - Fil: `.github/skills/sif-cdn/SKILL.md`

- `sif-playwright`
    - Når: sette opp Playwright e2e-testing i en app-workspace, inkludert accessibility-testing med axe.
    - Triggerord: `playwright`, `e2e`, `end-to-end`, `playwright.config`, `test:e2e`, `smoke test`, `første e2e test`, `a11y`, `uu`, `universell utforming`, `axe`, `@axe-core/playwright`, `testAccessibility`.
    - Fil: `.github/skills/sif-playwright/SKILL.md`

- `sif-soknad-oppsummering`
    - Når: sette opp eller fylle inn innhold i oppsummeringssteget.
    - Triggerord: `oppsummering`, `OppsummeringSteg`, `FormSummary`, `OmSøkerOppsummering`, `bekreftelsescheckbox`.
    - Fil: `.github/skills/sif-soknad-oppsummering/SKILL.md`

- `sif-soknad-vedlegg-step`
    - Når: implementere eller endre vedleggssteg med opplasting, sletting, hydration, mellomlagring og sjekk av manglende vedlegg (v1 og v2).
    - Triggerord: `vedlegg`, `last opp`, `filvedlegg`, `VedleggPanel`, `PersistedVedlegg`, `lagreVedlegg`, `slettVedlegg`, `FileUpload`, `useManglendeVedlegg`, `manglendeVedleggIder`.
    - Fil: `.github/skills/sif-soknad-vedlegg-step/SKILL.md`

- `sif-codegen`
    - Når: codegen med `@hey-api/openapi-ts`, genererte API-klienter eller post-prosessering.
    - Triggerord: `codegen`, `@hey-api/openapi-ts`, `openapi-ts`, `genererte klienter`, `client.gen.ts`, `types.gen.ts`, `sdk.gen.ts`, `download-spec`, `codegenUtils`, `@sif/codegen`, `fix-generated`.
    - Fil: `.github/skills/sif-codegen/SKILL.md`

- `sif-dialog-migration`
    - Når: porte en dialog fra `sif-common-forms-ds` (v1/Formik) til `sif-soknad-forms` (v2/RHF).
    - Triggerord: `porter dialog`, `migrer ListAndDialog`, `flytt til sif-soknad-forms`, `ModalFormAndList`, `ListAndDialog`, `BostedUtlandListAndDialog`, `UtenlandsoppholdListAndDialog`.
    - Fil: `.github/skills/sif-dialog-migration/SKILL.md`

- `sif-gh-pages`
    - Når: legge til en v2-app i gh-pages demo-deploy.
    - Triggerord: `gh-pages`, `demo-deploy`, `legg til i gh-pages`, `vite.demo.config`, `demo:build`, `gh-pages:rebuild`, `dist-demo`.
    - Fil: `.github/skills/sif-gh-pages/SKILL.md`

- `sif-apm`
    - Når: sette opp eller feilsøke browser-telemetri.
    - Triggerord: `initApm`, `@sif/apm`, `Faro`, `telemetri`, `Grafana`.
    - Fil: `.github/skills/sif-apm/SKILL.md`

- `sif-date-handling`
    - Når: håndtere datoer, tid, parsing eller tidssoner.
    - Triggerord: `dayjs`, `ISODate`, `ISODateTime`, `tidssone`, `UTC`, `Europe/Oslo`.
    - Fil: `.github/skills/sif-date-handling/SKILL.md`

- `sif-surveys`
    - Når: sette opp eller feilsøke Skyra-undersøkelser og UxSignals.
    - Triggerord: `skyra`, `skyra-survey`, `SkyraHandler`, `uxsignals`.
    - Fil: `.github/skills/sif-surveys/SKILL.md`

- `nav-architecture-review`
    - Når: arkitekturvurdering og generering av ADR (Architecture Decision Records).
    - Triggerord: `ADR`, `architecture review`, `arkitekturbeslutning`, `beslutningsdokument`, `vurder arkitektur`.
    - Fil: `.github/skills/nav-architecture-review/SKILL.md`

- `nav-deep-interview`
    - Når: avklaring av prosjektkrav og -scope gjennom strukturert intervju.
    - Triggerord: `deep interview`, `avklar krav`, `prosjektintervju`, `scope`, `prosjektklargjøring`, `arketype`.
    - Fil: `.github/skills/nav-deep-interview/SKILL.md`

- `nav-plan`
    - Når: generering av arkitekturplan og leveransedokumenter for et Nav-prosjekt.
    - Triggerord: `arkitekturplan`, `lage plan`, `generer plan`, `beslutningstrær`, `leveranseplan`.
    - Fil: `.github/skills/nav-plan/SKILL.md`

- `nav-troubleshoot`
    - Når: feilsøking av plattform-/driftsproblemer i Nav (pods, auth, Kafka, ingress).
    - Triggerord: `feilsøk`, `troubleshoot`, `pod krasjer`, `CrashLoopBackOff`, `auth-feil`, `ingress-feil`, `Kafka-feil`.
    - Fil: `.github/skills/nav-troubleshoot/SKILL.md`

- `playwright-testing`
    - Når: sette opp Playwright E2E-testing generelt med page objects, auth fixtures og tilgjengelighetstesting.
    - Triggerord: `playwright`, `e2e`, `page object`, `auth fixture`, `axe`, `accessibility testing`, `MockOAuth2Server`.
    - Fil: `.github/skills/playwright-testing/SKILL.md`

- `web-design-reviewer`
    - Når: gjennomgang og feilretting av visuelt design på nettsider.
    - Triggerord: `designgjennomgang`, `design review`, `visuell inspeksjon`, `layout-feil`, `CSS-feil`.
    - Fil: `.github/skills/web-design-reviewer/SKILL.md`

- `ung-innsyn-oppgaver`
    - Når: legge til eller endre oppgavetyper, lovhenvisninger, panelkomponenter, `.preview.tsx`-filer eller Storybook-oversikter i `ung-innsyn`.
    - Triggerord: `OppgaveType`, `ParsedOppgavetype`, `parseOppgaver`, `oppgaveLovverk`, `getLovLenker`, `OppgavePanel`, `preview.tsx`, `OppgavetypeMappingUPY`, `OppgavetypeMappingAKT`, `RegelverkOgInnsynReadMore`.
    - Fil: `.github/skills/ung-innsyn-oppgaver/SKILL.md`

- `explain-diff`
    - Når: grundig, interaktiv HTML-forklaring av en diff, branch eller PR (bakgrunn, intuisjon, kode, quiz).
    - Triggerord: `explain-diff`, `rik forklaring`, `HTML-forklaring`, `interaktiv forklaring`, `forklar PR med quiz`.
    - Fil: `.github/skills/explain-diff/SKILL.md`
