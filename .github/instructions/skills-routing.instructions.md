---
applyTo: '**'
---

# Skill Routing

## Arbeidsflyt

Før verktøykall eller kodebase-søk: skann brukerens melding mot signalordene under. Hvis ett eller flere matcher, les tilhørende `SKILL.md` som første skritt. Følg skillens arbeidsmodus og prioriteringsregler.

## Signalord til skill

- `sif-codegen`:
    - Codegen generelt: `codegen`, `codegen:dev`, `codegen:prod`, `openapi-ts`, `hey-api`, `@hey-api/openapi-ts`, `genererte klienter`, `client.gen.ts`, `types.gen.ts`, `sdk.gen.ts`.
    - Post-prosessering: `@sif/codegen`, `codegenUtils`, `fix-generated`, `fixAndFormatGeneratedCode`, `PATTERNS`, `replaceClientBaseUrl`, `removeNullUnion`.
    - Spec-nedlasting: `download-spec`, `openapi-spec.json`, `CODEGEN_ENV`.
    - Skjemanavn: `schemaName`, `createSchemaNameResolver`, `schemaNameOverrides`, `FQN`, `fullt kvalifisert`, `navnekollisjon`, `duplikate typenavn`, `strippe klassenavn`.
- `sif-gh-pages`:
    - Deploy til demo: `gh-pages`, `demo-deploy`, `legg til i gh-pages`, `gh-pages:rebuild`, `vite.demo.config`, `dist-demo`.
    - MSW på gh-pages: `msw klager`, `service worker feil`, `mockServiceWorker gh-pages`.
- `sif-cdn`:
    - CDN og assets: `cdn`, `cdn.nav.no`, `cdn-upload`, `bruk cdn`, `last opp til cdn`, `CDN-assets`, `NoSuchKey`.
    - Vite og sourcemaps: `sourcemap`, `sourceMappingURL`, `deobfuskering`, `minifisert stack trace`, `Vite base`, `import.meta.env.BASE_URL`.
    - Deploy og feil: `dist/dist`, `assets 404`, `JS 404`, `sourcemap 404`, `CDN URL`.
- `sif-intl`:
    - Implementering: `i18n`, `intl`, `nb.ts`, `nn.ts`, `oversettelse`, `tekster`, `nynorsk`, `bokmål`, `legg til tekst`, `ny tekst`.
    - Hooks og komponenter: `AppText`, `useAppIntl`, `AppIntlShape`, `useSifSoknadUiIntl`, `SifSoknadUiText`, `typedIntlHelper`, `applicationIntlMessages`.
    - Sjekk: `parametersjekk`, `meningssjekk`, `{param}`, `plural`, `ICU`.
- `sif-api`:
    - API-henting i app: `hente fra api`, `api-kall`, `fetch`, `react query`, `tanstack query`, `preutfyll fra api`, `last inn data`.
    - Hooks og query: `@sif/api`, `useQuery`, `queryKey`, `queryFn`, `useKontonummer`, `useSøker`, `useRegistrerteBarn`, `ApiErrorAlert`.
    - Oppsett: `env.schema.ts`, `initApiClients`, API-klient-init, `*_API_URL`, `*_API_SCOPE`, `*_FRONTEND_PATH`.
- `sif-soknad-app`:
    - Rammeverket selv: `@sif/soknad-app`, `sif-soknad-app`, `packages/core/sif-soknad-app`, `utvide rammeverket`, `endre rammeverket`.
    - Komponenter: `SøknadProvider`, `SøknadStep`, `SøknadStepGuard`, `StepRouteGuard`, `SøknadAppContext`, `SøknadFormValuesProvider`.
    - Feilsøking og intern mekanikk: `useStepData`, `useMellomlagring`, `useSaveSøknadFormValues`, `useCheckConsistency`, `checkConsistencyForSteps`, `createSøknadAppStore`, `commitState`, `resumeStepId`, `draftFormValues`.
- `sif-soknad-setup`:
    - Appkontrakter: `formValuesToSøknadsdata`, mapping mellom `FormValues` og `Søknadsdata`, `konsistenssjekk`, `mellomlagringGrunnlag`, `SøknadProvider` i app.
    - Oppsett av `src/app/setup`, `soknadContext`, `soknadStepConfig`, `AppContext`, `useInitialData`.
    - Routing shell og pages: `Soknad.tsx`, `VelkommenPage`, `KvitteringPage`, `steps/index.ts`, `pages/index.ts`, `routing-skall`, `sett opp sider`, `legg til routing`.
- `sif-v2-migrering`:
    - Migrering av hel app: `migrer til v2`, `v1 til v2`, `porter appen`, `-v2`-app, `verifiser migrering`, `før merge av migrering`.
- `sif-soknad-add-step`:
    - Legge til steg: `nytt steg`, `legg til steg`, `ny side i søknaden`, `opprett steg`, `førstesteg`, `neste steg`, `eget steg`, `egen side`.
    - Steg-filer: `StegUtils`, `FormFields`, `FormValues`, `SøknadStep`, `useSøknadStepForm`, `stepOrder`, `stepConfig`.
- `sif-soknad-modify-step`:
    - Endre eksisterende steg: `legg til spørsmål`, `nytt felt`, `ny checkbox`, `ny radiogruppe`, `utvid steg`, `følgespørsmål`, `betinget visning`, `vis bare hvis`.
    - Komponenter: `CheckboxGroup`, `RadioGroup`, `TextField`, `Datepicker`, `Select`, `createSifFormComponents`, `getListValidator`.
- `aksel-spacing`:
    - Layout/spacing med Aksel-komponenter (`Box`, `VStack`, `HStack`, `HGrid`) og spacing-tokens.
- `sif-formik-to-rhf`:
    - Migrer skjema: `formik til rhf`, `konverter skjema`, `bytt ut formik`, `migrer form`, `erstatt formik`, `sif-common-formik-ds`.
    - Formik-konsepter: `FormikWrapper`, `getTypedFormComponents`, `getIntlFormErrorHandler`, `renderForm`.
- `sif-initial-data-loader`:
    - Initial data-flyt: `useInitialData`, `SøknadInitialDataLoader`, `getSøknadInitialDataResult`, `InitialData`, loading/error/success, required queries, optional queries, mellomlagringsvalidering.
    - Ny datakilde i initial-data: `legg til hook`, `ny datakilde`, `blokkerer loading`, `fallback-verdi`.
- `sif-server-proxy-api-config`:
    - Feilsøking av API-path/proxy: `reverse proxy`, `proxy`, `returnerer html`, `html tilbake`, `catch-all`, `api path`.
    - Konfigkobling: `initApiClients`, `frontendPath`, `PUBLIC_PATH`, `*_FRONTEND_PATH`, `*_API_SCOPE`, `*_API_URL`.
    - Verifisering av app mot server: `server`, `ingress`, `oppslag/soker`, `oppslag/barn`, `baseURL`.
- `sif-playwright`:
    - E2E-oppsett: `playwright`, `e2e`, `end-to-end`, `playwright.config`, `test:e2e`, `dev:e2e`.
    - Struktur: `vite.e2e.config`, `playwright/tests`, `scenario i playwright`, `browserrouter i test`.
    - Første tester: `smoke test`, `første e2e test`.
    - Accessibility: `a11y`, `uu`, `universell utforming`, `axe`, `@axe-core/playwright`, `testAccessibility`, `a11y i playwright`, `uu-test i e2e`.
- `sif-soknad-oppsummering`:
    - Oppsett av oppsummeringssteg: `oppsummering`, `OppsummeringSteg`, `sett opp oppsummering`, `ny oppsummering`, `oppsummeringsside`.
    - Innhold: `FormSummary`, `OmSøkerOppsummering`, `OmBarnetOppsummering`, `VedleggOppsummering`, bekreftelsescheckbox.
    - Innsendingsfeil: `innsendingsfeil`, `InnsendingFeiletAlert`, `SøknadSubmitErrorAlert`, `useSendSøknad`, `invalidParameters`, `getInvalidParametersFromApiError`, `feil ved innsending`.
- `sif-soknad-vedlegg-step`:
    - Legge til filvedlegg i et steg: `vedlegg`, `last opp`, `filvedlegg`, `VedleggPanel`, `PersistedVedlegg`, `lagreVedlegg`, `slettVedlegg`, `FileUpload`.
    - Vedlegg-hjelpere: `toPersistedVedlegg`, `isUploadedVedlegg`, `toUploadedFile`, `getVedleggApiUrl`, `getVedleggFrontendUrl`, `backendUrl`.
    - Sjekk av manglende vedlegg (v1 og v2): `useManglendeVedlegg`, `manglendeVedleggIder`, `finnesVedlegg`, `vedlegg/eksisterer`, `vedlegg mangler`.
- `sif-dialog-migration`:
    - Portering av dialoger: `porter dialog`, `migrer ListAndDialog`, `flytt til sif-soknad-forms`, `ModalFormAndList`, `ListAndDialog til v2`.
    - Spesifikke dialoger: `BostedUtlandListAndDialog`, `UtenlandsoppholdListAndDialog`, `TidsperiodeListAndDialog`, `FerieuttakListAndDialog`, `OpptjeningUtlandListAndDialog`, `EnkeltdatoListAndDialog`, `AnnetBarnListAndDialog`, `UtenlandskNæringListAndDialog`, `FraværListAndDialog`, `FosterbarnListAndDialog`.
    - Storybook i sif-soknad-forms: `withIntl`, `StoryFrame`, `withRHFForm`, `story i sif-soknad-forms`.
- `sif-apm`:
    - Telemetri og Faro: `initApm`, `@sif/apm`, `@nais/apm`, telemetri, Faro, Grafana.
    - Feilsøking: `ingen telemetri`, `no browser telemetry data found`, `app-nøkkel`, `appKey`.
    - Verifisering: `sif-app-register` nøkkel mot NAIS deployment-navn.
- `sif-surveys`:
    - Skyra-oppsett: `skyra`, `skyra-survey`, `SkyraHandler`, `useSkyraReloader`, `SkyraTestPage`, `SkyraSlug`, `slug`.
    - Feilsøking: `survey vises ikke`, `reload fungerer ikke`, `globalThis.skyra`, `skyra test`.
    - UxSignals: `UxSignalsPanel`, `UxSignalsLoaderProvider`, `useUxSignalsLoader`, `uxsignals`, `panelId`.
- `sif-date-handling`:
    - Day.js-bruk: `dayjs`, `dayjs.utc`, `.tz`, `dayjs.tz`, `timezone`, `utc`, `Europe/Oslo`.
    - Dato-typer: `ISODate`, `ISODateTime`, `YYYY-MM-DD`, `Z`, offset, `+02:00`, `new Date`.
    - Dato-operasjoner: `format`, `parse`, `add`, `subtract`, `startOf`, `endOf`.
    - Formatteringshjelpere: `dateFormatter`, `dateRangeFormatter`, `dateTimeFormat`, `formatDate`, `formatDateTime`, `formatDateRange`.
    - Tidssone: `tidssone`, `sommertid`, `vintertid`, `UTC`, `norsk tid`.
    - Kontekst: dato/tid fra backend, API, DTO eller respons, dato fra API-svar.
- `ung-innsyn-oppgaver`:
    - Ny oppgavetype: `ny oppgavetype`, `OppgaveType`, `ParsedOppgavetype`, `parseOppgaver`, `legg til oppgave`.
    - Lovhenvisninger: `oppgaveLovverk`, `getLovLenker`, `OPPGAVE_LOVVERK`, `LENKEKATALOG`, `RegelverkOgInnsynReadMore`, `lovverk for oppgave`.
    - Storybook/preview: `oppgavepanel story`, `.preview.tsx`, `OppgavetypeMappingUPY`, `OppgavetypeMappingAKT`, `panelpreview`, `renderXxxAlleStater`.
    - Panelkomponenter: `OppgavePanel`, `Oppgavebekreftelse`, `oppgavepaneler`, `ung-innsyn oppgave`.
- `code-review`:
    - Forenkling/reduksjon i kode: `forenkle kode`, `reduser kompleksitet`, `rydde kode`, `opprydding`, `fjerne redundans`, `unødvendig abstraksjon`, `kan dette gjøres enklere`, `review for simplification`.
- `detox`:
    - Kutt i kodebase/bloat: `detox`, `code bloat`, `trimme kode`, `kutte kode`, `fjern død kode`, `hva kan fjernes`, `overhåndterte edge cases`, `minimalisere kode`.
- `explain-diff`:
    - Grundig forklaring av endring: `explain-diff`, `rik forklaring`, `HTML-forklaring`, `interaktiv forklaring`, `forklar PR med quiz`.
    - Ikke for en kort tekstoppsummering av en diff.

## Prioritering ved overlapp

- Hvis oppgaven handler om i18n, tekster, nb/nn eller oversettelse, prioriter `sif-intl`.
- Hvis oppgaven handler om datahenting + env/API-klient-oppsett, prioriter `sif-api`.
- Hvis oppgaven handler om CDN-hosting av Vite-assets eller sourcemaps, prioriter `sif-cdn`.
- Rene domeneord alene (f.eks. `barn`, `søker`) skal ikke trigge `sif-api` uten tydelig API-hentekontekst.
- Hvis oppgaven handler om setup-arkitektur i app, prioriter `sif-soknad-setup`.
- Når `SøknadProvider`, `SøknadStep` eller framework-hooks brukes eller konfigureres i en app, prioriter appens oppgave-skill. Bruk `sif-soknad-app` når oppgaven handler om rammeverkets implementasjon, intern mekanikk eller feilsøking i `packages/core/sif-soknad-app`.
- Hvis oppgaven handler om appens mapping fra `FormValues` til `Søknadsdata` eller bruker `formValuesToSøknadsdata` i en app, prioriter `sif-soknad-setup`; bruk `sif-soknad-app` i tillegg bare når selve framework-mekanikken må endres eller feilsøkes.
- Bruk flere skills ved behov, men hold endringer scoped til aktuell workspace.
- Hvis oppgaven handler om å legge til nye felter/spørsmål i et eksisterende steg, prioriter `sif-soknad-modify-step`. Hvis det er et helt nytt steg, prioriter `sif-soknad-add-step`.
- Når `add-step`, `modify-step` eller `vedlegg-step` påvirker mappingen til søknadsdata, bruk også `sif-soknad-setup` for kontrakten. Action-skillen eier arbeidsflyten, setup-skillen eier mappingregelen.
- Hvis oppgaven handler om å bytte formik med rhf i et eksisterende skjema (uten nye felter), prioriter `sif-formik-to-rhf`.
- Hvis oppgaven handler om initial data-henting (kombinere hooks, loading/error-state før søknaden starter), prioriter `sif-initial-data-loader` over `sif-api`.
- Hvis oppgaven handler om Playwright/e2e-oppsett eller accessibility/axe i Playwright-tester, prioriter `sif-playwright`.
- Hvis oppgaven handler om å sette opp `Soknad.tsx`, `VelkommenPage`, `KvitteringPage` eller `steps/index.ts`, prioriter `sif-soknad-setup`.
- Hvis oppgaven handler om å sette opp eller fylle inn innhold i `OppsummeringSteg`, prioriter `sif-soknad-oppsummering`.
- Hvis oppgaven handler om filvedlegg i et steg (`VedleggPanel`, `PersistedVedlegg`, opplasting), prioriter `sif-soknad-vedlegg-step`.
- Hvis oppgaven handler om å porte en `*ListAndDialog`-dialog fra `sif-common-forms-ds` til `sif-soknad-forms`, prioriter `sif-dialog-migration` over `sif-formik-to-rhf`.
- Hvis oppgaven handler om Skyra (`skyra-survey`, slug/reload/testside), prioriter `sif-surveys`.
- Hvis oppgaven handler om å endre eller utvide selve rammeverk-pakken (`packages/core/sif-soknad-app`), prioriter `sif-soknad-app` over `sif-soknad-setup`/`sif-soknad-add-step`.
- Hvis oppgaven handler om dato/tid, parsing, formattering, tidssone eller Day.js, prioriter `sif-date-handling`.
- Hvis oppgaven handler om oppgavetyper i ung-innsyn (ny oppgavetype, lovhenvisninger, panelkomponent, preview eller Storybook-oversikt for oppgaver), prioriter `ung-innsyn-oppgaver`.
- Hvis oppgaven eksplisitt ber om forenkling/reduksjon av kode, prioriter `code-review`.
- Hvis oppgaven ber om aggressiv trimming/kutt av kode med lav nytteverdi, prioriter `detox` over `code-review`.
