# @sif/soknad-app

Rammeverk for søknadsapper i sif-brukerdialog. Pakken eier den delen av en søknad som er lik på tvers av ytelser — stegflyt, navigasjon, mellomlagring, gjenopptaking og kvittering — slik at appen kun trenger å inneholde skjema, tekster og innsendingslogikk.

Referanseapp: [`apps/aktivitetspenger-soknad`](../../apps/aktivitetspenger-soknad)

## Innhold

- [Hva rammeverket gjør](#hva-rammeverket-gjør)
- [Hva appen selv eier](#hva-appen-selv-eier)
- [Kom i gang](#kom-i-gang)
- [API](#api)
- [Konsepter](#konsepter)
- [Oppskrifter](#oppskrifter)
- [Utvikling](#utvikling)

## Hva rammeverket gjør

| Ansvar          | Beskrivelse                                                                       |
| --------------- | --------------------------------------------------------------------------------- |
| Stegflyt        | Rekkefølge, hvilke steg som er inkludert, hvilke som er ferdige                   |
| Navigasjon      | Neste/forrige steg, hopp til steg, redirect ved ugyldig URL                       |
| Mellomlagring   | Lagrer automatisk etter hvert steg, henter og validerer ved oppstart              |
| Gjenopptaking   | Sender bruker tilbake til riktig steg etter reload eller ny sesjon                |
| Skjemaverdier   | Tar vare på ulagrede verdier ved browser back/forward og reload                   |
| Konsistenssjekk | Varsler når et tidligere steg er endret uten å være lagret                        |
| Kvittering      | Eier `/kvittering`-ruten og rydder opp etter innsending                           |
| App-oppsett     | `SøknadAppProvider` med react-query, i18n, analytics, appstatus og error boundary |

## Hva appen selv eier

Skjemafelter og validering, domenetyper og konvertering mellom skjemaverdier og søknadsdata, tekster (i18n), layout inne i hvert steg, datahenting før søknaden starter, og selve innsendingskallet til API.

## Kom i gang

### 1. App-rot

`SøknadAppProvider` setter opp fellesinfrastrukturen. En React Router-router må ligge mellom provideren og `SøknadProvider` — `SøknadProvider` bruker `useNavigate`/`useLocation`.

```tsx
// App.tsx
export const App = () => (
    <SøknadAppProvider
        applicationKey={MinSoknadApp.key}
        useAnalytics={env.SIF_PUBLIC_USE_ANALYTICS === 'true'}
        intlConfig={{ intlMessages: applicationIntlMessages, useLanguageSelector: true }}>
        <BrowserRouter basename={env.PUBLIC_PATH}>
            <Søknad />
        </BrowserRouter>
    </SøknadAppProvider>
);
```

Rammeverket viser én felles `LoadingPage` gjennom hele oppstarten: mens appstatus, initialdata og mellomlagring hentes. Appen trenger ikke konfigurere noe, men tekstene må ha nøkkelen `application.title`, som brukes i headeren mens appstatus lastes.

### 2. Steg-konfigurasjon

```ts
// setup/soknadStepConfig.ts
export const søknadStepConfig: Record<SøknadStepId, StepDefinition> = {
    [SøknadStepId.BOSTED]: {
        route: 'bosted',
        isCompleted: (s) => s[SøknadStepId.BOSTED] !== undefined,
    },
    [SøknadStepId.BARN]: {
        route: 'barn',
        isCompleted: (s) => s[SøknadStepId.BARN] !== undefined,
        isIncluded: (s) => harBarn(s),
    },
    [SøknadStepId.OPPSUMMERING]: { route: 'oppsummering' },
};

export const søknadStepOrder: SøknadStepId[] = [SøknadStepId.BOSTED, SøknadStepId.BARN, SøknadStepId.OPPSUMMERING];
```

### 3. Router og ruter

`SøknadStepGuard` plasseres som element på layout-ruten som wrapper steg-rutene. Den venter på at storen er initialisert og redirecter bort fra steg brukeren ikke skal være på.

```tsx
// Soknad.tsx
export const Søknad = () => (
    <SøknadProvider
        config={søknadStepConfig}
        stepOrder={søknadStepOrder}
        ytelse={APP_YTELSE}
        versjon={MELLOMLAGRING_VERSJON}
        mellomlagringGrunnlag={{ antallBarn: barn.length }}
        applicationTitle={text('application.title')}
        formValuesToSøknadsdata={formValuesToSøknadsdata}
        kvitteringElement={<Kvittering />}>
        <Routes>
            <Route path="/" element={<Velkommen />} />
            <Route path="/soknad" element={<SøknadStepGuard basePath="/soknad" />}>
                <Route path={søknadStepConfig[SøknadStepId.BOSTED].route} element={<BostedForm />} />
                <Route path={søknadStepConfig[SøknadStepId.BARN].route} element={<BarnForm />} />
                <Route path={søknadStepConfig[SøknadStepId.OPPSUMMERING].route} element={<OppsummeringSteg />} />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </SøknadProvider>
);
```

Merk: `/kvittering` registreres **ikke** av appen. Ruten eies av `SøknadProvider` og kan ikke åpnes via direkte URL.

### 4. Påkrevde i18n-nøkler

Rammeverket henter tekster fra appens `IntlProvider` og krever **én nøkkel per steg**, etter konvensjonen `step.${stepId}.title`:

```ts
export const appMessages_nb = {
    'application.title': 'Søknad om ...',
    'step.bosted.title': 'Bosted',
    'step.barn.title': 'Barn',
    'step.oppsummering.title': 'Oppsummering',
};
```

Tittelen brukes i progress-stepperen, som dokumenttittel og i konsistensvarselet. Mangler nøkkelen, kaster `react-intl` i runtime.

Knappetekster («Neste steg», «Forrige steg»), avbryt- og fortsett-senere-dialogene eies av `@sif/soknad-ui` under `@sifSoknadUi.*`-nøkler. Appen får dem ved å spre `sifSoknadUiMessages` inn i sine egne meldinger — ikke ved å definere dem selv.

## API

### Komponenter

| Komponent                       | Formål                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------- |
| `SøknadAppProvider`             | App-rot: error boundary, react-query, analytics, UxSignals, i18n og appstatus (Sanity)   |
| `SøknadProvider`                | Hoved-inngang: store, mellomlagring, gjenopptaking, kvitteringsrute                      |
| `SøknadStepGuard`               | Routing-guard på layout-ruten for steg                                                   |
| `SøknadStep`                    | Wrapper for ett steg: tittel, progress-stepper, avbryt, fortsett senere, konsistenssjekk |
| `SøknadStepForm`                | RHF-skjema for ett steg: submit-/forrige-knapp, deaktivering ved inkonsistens            |
| `SøknadVelkommenPage`           | Startside med guide og «start søknad»-knapp (bruker `useStartSøknad` internt)            |
| `AppIntlProvider`               | i18n med språkvelger mot dekoratøren. Settes normalt opp via `SøknadAppProvider`         |
| `SifQueryClientProvider`        | react-query med feillogging via `@sif/apm`                                               |
| `AppErrorBoundary`              | Feilgrense rundt appen                                                                   |
| `AnalyticsProvider`             | Innblikk-logging                                                                         |
| `InconsistentFormValuesMessage` | Varsel ved ulagrede endringer i tidligere steg (rendres av `SøknadStep`)                 |
| `SøknadStepFormProvider`        | In-session skjemaverdier. Rendres av `SøknadProvider` — eksportert for tester/Storybook  |

### `SøknadProvider`-props

| Prop                      | Påkrevd | Beskrivelse                                                                                                    |
| ------------------------- | ------- | -------------------------------------------------------------------------------------------------------------- |
| `config`                  | ✅      | `Record<stepId, StepDefinition>`                                                                               |
| `stepOrder`               | ✅      | Rekkefølgen av steg-ID-er                                                                                      |
| `ytelse`                  | ✅      | Ytelse-identifikator for mellomlagrings-API-et                                                                 |
| `versjon`                 | ✅      | Mellomlagringsversjon. **Bump ved brytende endringer i søknadsdata** — lagret data med annen versjon forkastes |
| `applicationTitle`        | ✅      | Vises i hvert steg                                                                                             |
| `kvitteringElement`       | ✅      | Vises på `/kvittering` etter innsending                                                                        |
| `basePath`                |         | Basepath for steg. Default `/soknad`. Må matche `<Route path>` og `SøknadStepGuard`                            |
| `validateMellomlagring`   |         | Egen validering av lagret blob. Returner `null` for å forkaste                                                 |
| `mellomlagringGrunnlag`   |         | Ikke-sensitive grunnlagsverdier. Kun hash lagres; avvik ved oppstart forkaster og sletter mellomlagringen      |
| `resumeLaterUrl`          |         | URL ved «fortsett senere». Default Nav Min side                                                                |
| `formValuesToSøknadsdata` |         | Aktiverer konsistenssjekk. Uten denne er sjekken stille deaktivert                                             |

### Hooks

| Hook                                           | Returnerer                                                                         |
| ---------------------------------------------- | ---------------------------------------------------------------------------------- |
| `useStepData<TCommitted, TDraft>(stepId)`      | `{ lagretData, draftFormValues, commit }` — hoved-hooken i et steg                 |
| `useSaveSøknadFormValues(stepId, getValues)`   | Lagrer ulagrede verdier ved unmount (browser back/forward)                         |
| `useSøknadsdata<T>()`                          | All committet søknadsdata — brukes i oppsummering                                  |
| `useStartSøknad()`                             | `{ startSøknad }` — initierer søknad og går til første steg                        |
| `useStepNavigation()`                          | `{ canGoPrevious, navigateToPreviousStep, navigateToStep }`                        |
| `useMellomlagring()`                           | `{ lagre }` — manuell lagring midt i et steg                                       |
| `useSendSøknad(apiFunksjon)`                   | `{ sendSøknad, sendSøknadError }` — standardoppsett for innsending                |
| `useSøknadSendt()`                             | Brukes internt av `useSendSøknad`                                                 |
| `useSøknadInnsendingPågår()`                   | `true` mens innsendingen pågår, også etter at oppsummeringen er unmountet          |
| `useAvbryt()`                                  | `{ avbryt }` — sletter mellomlagring og går til forsiden                           |
| `useCheckConsistency(stepId)`                  | `stepId` for første inkonsistente steg, ellers `undefined`. Kjøres av `SøknadStep` |
| `useAnalyticsInstance()`                       | Innblikk-logging                                                                   |

### Typer og konstanter

`StepDefinition`, `IncludedStep`, `StepFormValues`, `MellomlagringBlob`, `SøknadProviderProps`, `SøknadStepProps`, `AppIntlConfig`, `IntlMessageObjectFormat`, `SanityConfig`, `ApplikasjonHendelse`, `CustomAnalyticsEvents`, `KVITTERING_PATH`.

`SøknadAppContext`, `useSøknadAppContext` og `createSøknadAppStore` er eksportert for avansert bruk — typisk Storybook-dekoratører og tester som trenger kontekst uten en full `SøknadProvider`.

## Konsepter

### Komponenttre

```
<SøknadAppProvider>            ErrorBoundary, react-query, analytics, UxSignals, i18n, appstatus
  <BrowserRouter>              Appens ansvar — kreves av SøknadProvider
    <SøknadProvider>             Zustand-store, mellomlagring-init, eier /kvittering
      <SøknadStepFormProvider> In-session skjemaverdier per steg (konsistenssjekk + live getters)
        <SøknadAppContext>     Store + config eksponert til alle hooks
          {children}           Appens <Routes> — velkomst og steg
```

`SøknadProvider` venter på mellomlagring-hentingen før den viser `children`, slik at velkomstsiden ikke blinker før en eventuell resume-navigering.

### Mellomlagring ved oppstart

`SøknadProvider` henter mellomlagringen én gang ved mount og forkaster den hvis:

1. `versjon` er ulik
2. `resumeStepId` ikke finnes i `stepOrder`
3. `grunnlagHash` er ulik hashen av `mellomlagringGrunnlag` — da slettes den også i backend
4. `validateMellomlagring` returnerer `null`

`mellomlagringGrunnlag` er valgfri. Uten den lagres ingen hash. Hvis mellomlagringen inneholder en hash fra før, forkastes og slettes den når prop-en fjernes. Tilsvarende forkastes og slettes mellomlagring uten hash når prop-en legges til. Mellomlagring uten hash kan gjenopptas når prop-en også mangler.

Grunnlaget må være lastet før `SøknadProvider` mountes, og hashen beregnes med `createGrunnlagHash` fra `@sif/utils`. Playwright-fixturer importerer den fra `@sif/utils/grunnlagHash` for å unngå JSON-importer i Node.

### `resumeStepId`

Gjenopptakingspunktet i storen — steget brukeren skal landes på ved reload. Det er **ikke** nødvendigvis steget brukeren ser på akkurat nå, siden React Router styrer navigasjon uavhengig.

- Settes til `stepOrder[0]` ved `startSøknad()`
- Avanseres til neste steg etter hver `commit()`
- `undefined` etter siste commit (ingen flere steg)
- Settes til steget brukeren er på ved manuell mellomlagring, slik at omlasting åpner samme steg.

### Draft-verdier — tre lag

Midlertidige skjemaverdier (ikke submittet) finnes på tre steder med ulik levetid:

| Lag | Hvor                                              | Levetid              | Formål                                    |
| --- | ------------------------------------------------- | -------------------- | ----------------------------------------- |
| 1   | `SøknadStepFormContext` (`draftFormValues` state) | Innenfor sesjonen    | Back/forward-navigasjon + konsistenssjekk |
| 2   | Zustand `persistedFormValues`                     | Mellom sesjoner      | Reload-gjenoppretting (leses fra blob)    |
| 3   | `liveGettersRef` (ref)                            | Mens steg er montert | Manuell lagring via `useMellomlagring`    |

`useStepData` returnerer lag 1 hvis satt, ellers lag 2 — begge eksponert som `draftFormValues`. Committet domenedata (`lagretData`) er fallback for `defaultValues`.

`useSaveSøknadFormValues` tar en dyp kopi både ved avmontering og når rammeverket henter verdier fra et aktivt skjema for mellomlagring. Da endres ikke kopien når React Hook Form avregistrerer feltene.

### Navigasjonsansvar

| Beslutning                         | Eier                                            |
| ---------------------------------- | ----------------------------------------------- |
| Resume fra mellomlagring ved mount | `SøknadProvider`                                |
| Start søknad → første steg         | `useStartSøknad`                                |
| Neste steg etter submit            | `useStepData.commit`                            |
| Forrige steg / hopp til steg       | `useStepNavigation`                             |
| Klikk i progress-stepper           | `SøknadStep`                                    |
| Avbryt → forsiden                  | `SøknadStep` / `useAvbryt`                      |
| Fortsett senere                    | `SøknadStep`                                    |
| Kvittering etter innsending        | `SøknadProvider` (synker URL mot `søknadSendt`) |
| URL-guard / redirect               | `SøknadStepGuard`                               |

### Konsistenssjekk (browser back/forward)

Dersom bruker endrer et tidligere steg via back-knappen uten å submitte, vises `InconsistentFormValuesMessage` øverst i neste steg og submit deaktiveres.

Sjekken er opt-in og aktiveres ved å sette `formValuesToSøknadsdata` på `SøknadProvider`:

```tsx
// Lag en hook siden konverteringen typisk trenger app-kontekst
const formValuesToSøknadsdata = useFormValuesToSøknadsdata();

<SøknadProvider formValuesToSøknadsdata={formValuesToSøknadsdata} ...>
```

## Oppskrifter

### Et typisk steg

```tsx
const stepId = SøknadStepId.MY_STEP;

export const MyStep = () => {
    const { lagretData, draftFormValues, commit } = useStepData<MySøknadsdata, MyFormValues>(stepId);

    const methods = useForm<MyFormValues>({
        // draftFormValues prioriteres (back/forward + reload), lagretData som fallback
        defaultValues: draftFormValues ?? toMyFormValues(lagretData),
    });

    // Lagrer verdier ved unmount (browser back/forward)
    useSaveSøknadFormValues(stepId, methods.getValues);

    const onSubmit = (data: MyFormValues) => commit(toMySøknadsdata(data));

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <FormLayout.Questions>{/* skjemafelter her */}</FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
```

`SøknadStep` setter opp progress-stepper, avbryt/fortsett-senere og konsistenssjekk. `SøknadStepForm` håndterer forrige-knapp og deaktiverer submit ved inkonsistens. Layout (`FormLayout.Content/Questions`) er appens ansvar — wrap children etter behov.

### Oppsummeringssteg

Hent all committet data med `useSøknadsdata`, og marker skjemaet som siste steg:

```tsx
const søknadsdata = useSøknadsdata<Søknadsdata>();

<SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} isFinalSubmit>
    <FormLayout.Summary>{/* oppsummering + bekreftelsescheckbox */}</FormLayout.Summary>
</SøknadStepForm>;
```

`submitLabel` og `submitDisabled` kan settes ved behov.

### Manuell mellomlagring

Rammeverket lagrer automatisk etter hvert `commit()`. For lagring midt i et steg — for eksempel når bruker legger til et listeelement:

```tsx
const { lagre } = useMellomlagring();
await lagre();
```

Send `stepId` til `useMellomlagring(stepId)` hvis hooken kalles utenfor `SøknadStep`-konteksten, for eksempel i komponenten som selv returnerer `<SøknadStep>`. Da gjenopptas søknaden på steget brukeren lagret fra.

Hvis sletting feiler når brukeren velger «Start på nytt» fra feilsiden, beholdes søknaden og brukeren kan prøve igjen.

### Innsending

```tsx
import { SøknadSubmitErrorAlert, useSendSøknad } from '@sif/soknad-app';

import { sendSøknad } from '../../api/sendSoknad';

const { sendSøknad: send, sendSøknadError } = useSendSøknad(sendSøknad);

const onSubmit = (values: FormValues) => {
    if (søknadsdata) {
        send({ ...søknadsdata, harBekreftetOpplysninger: values.bekrefterOpplysninger });
    }
};

{sendSøknadError && <SøknadSubmitErrorAlert error={sendSøknadError} />}
```

`useSendSøknad(apiFunksjon)` er standardoppsettet for innsending. Hooken starter mutasjonen, logger feil og kaller `onSøknadSendt` automatisk etter vellykket POST. Appen skal ikke kalle API-funksjonen eller `onSøknadSendt` direkte.

`onSøknadSendt` sletter mellomlagringen, logger analytics og setter `søknadSendt = true`. `SøknadProvider` synker deretter URL til `/kvittering` og viser `kvitteringElement`. Innsendingssperren bruker rammeverkets mutasjonsnøkkel, så submit og navigasjon forblir deaktivert gjennom hele flyten, også hvis oppsummeringen unmountes.

## Utvikling

```bash
pnpm --filter @sif/soknad-app test
pnpm --filter @sif/soknad-app lint:tsc
pnpm --filter @sif/soknad-app lint:eslint
```

Se også skillen `sif-soknad-app` for arkitekturbakgrunn og beslutningslogg, og `sif-soknad-add-step` / `sif-soknad-modify-step` for steg-arbeid i app.
