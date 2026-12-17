---
name: sif-soknad-app
type: reference
description: Arkitekturreferanse og beslutningslogg for @sif/soknad-app — rammeverket for søknadsapper i sif-brukerdialog.
---

# sif-soknad-app

## Bruk når

- Du skal utvide eller endre **selve rammeverk-pakken** `packages/core/sif-soknad-app`.
- Du feilsøker oppførsel i `SøknadProvider`, `SøknadStep`, `SøknadStepGuard`, `useSøknadStepForm`, `useStepData`, `useSendSøknad`, `SøknadInitialDataLoader`, `useMellomlagring` e.l.
- Du trenger å forstå arkitekturvalg og nøkkelbegreper i rammeverket.

## Avgrensning — dette er IKKE

- **`sif-soknad-setup`** — som setter opp en ny _app_ som bruker rammeverket.
- **`sif-soknad-add-step`** — som legger til steg i en _app_.

Disse skillene handler om å _bruke_ rammeverket fra en app. Denne skillen handler om rammeverket _i seg selv_.

---

## Pakke og plassering

```
packages/core/sif-soknad-app/src/
  components/       SøknadAppProvider, SøknadProvider, SøknadStep, SøknadStepForm,
                    SøknadStepContext, SøknadStepGuard, SøknadVelkommenPage, StepRouteGuard,
                    SøknadInitialDataLoader, SøknadSubmitErrorAlert
  consistency/      SøknadStepFormContext, checkConsistencyForSteps, InconsistentFormValuesMessage
  context/          SøknadAppContext
  hooks/            useSøknadStepForm, useStepData, useSøknadsdata, useMellomlagring,
                    useSaveSøknadFormValues, useCheckConsistency, useStartSøknad,
                    useSendSøknad, useSøknadSendt, useAvbryt, useStepNavigation
  initialData/      getSøknadInitialDataResult
  store/            createSøknadAppStore (Zustand)
  types.ts          FormValuesToSøknadsdata, MellomlagringBlob, SøknadProviderProps, StepDefinition, ...
  utils/            stepUtils, routeUtils
```

Referanseimplementasjoner: `apps/aktivitetspenger-soknad` og `apps/omsorgspengesoknad-v2`. Skillen beskriver rammeverkets kontrakter. Appene kan ha ulik domenestruktur rundt dem.

---

## Arkitektur

```
<SøknadAppProvider>                ← ErrorBoundary, QueryClient, Analytics, UxSignals, i18n, appstatus
  <BrowserRouter>                  ← appens ansvar — SøknadProvider krever React Router-kontekst
    <SøknadProvider>                 ← Zustand-store, mellomlagring-init, context-provider
      <SøknadStepFormProvider>     ← in-session skjemaverdier per steg (konsistenssjekk + live getters)
        <SøknadAppContext.Provider>← store + config eksponert til alle hooks
          {children}               ← appen sine <Routes> bor her
```

- `SøknadProvider` er primært en kontekst-provider, men har to `useEffect` med navigering:
    - Ved mount: henter mellomlagring → kaller `init(blob)` → navigerer til `resumeStepId` hvis gyldig blob
    - Etter initialisering: hvis browser-back sender brukeren til velkommensiden (`/`) mens `resumeStepId` finnes, navigeres brukeren tilbake til gjenopptakingspunktet med `replace`
- `SøknadProvider` holder `children` tilbake til mellomlagring er hentet (`isInitialized`). Dersom gyldig mellomlagring finnes, navigeres bruker automatisk til `resumeStepId` uten at velkommensiden vises.
- `MellomlagringErrorBoundary` ligger rundt innholdet i `SøknadProvider`. Feil fra `init(blob)` lagres i state og kastes under render, siden ErrorBoundary ikke fanger feil i async kode. Ved init-feil avgjør bloben om «Start på nytt» vises. Etter vellykket init avgjør storen om en søknad er aktiv, også etter at brukeren har slettet den. «Start på nytt» sletter mellomlagringen, nullstiller storen og draft-verdiene og sender brukeren til `/`. Uten mellomlagring kastes feilen videre til `AppErrorBoundary`.
- `SøknadStepGuard` styrer redirect basert på `resumeStepId` fra Zustand-storen
- `SøknadStep` er wrapper for ett steg — henter tittel via `step.${stepId}.title`, bygger progress-stepper, kjører konsistenssjekk

---

## Nøkkelbegreper og navnekonvensjoner

### `resumeStepId` (ikke `currentStepId`)

`resumeStepId` i Zustand-storen er **gjenopptakingspunktet** — steget brukeren skal landes på ved reload. Det er IKKE nødvendigvis steget brukeren ser på nå.

- Settes til `stepOrder[0]` ved `startSøknad()`
- Avanseres til neste steg etter hver `commitState()`
- Er `undefined` hvis siste steg er committet (ingen neste steg)
- Settes til forrige steg ved «Forrige steg»
- `StepRouteGuard` slipper ikke brukeren forbi `resumeStepId`. Etter at et tidligere steg er sendt inn på nytt, må brukeren gjennom alle stegene etter det, også når hen bruker browser forward.
- React Router styrer ellers navigasjonen uavhengig av denne verdien

Lokale parametere som betyr "steget som vises nå" heter fortsatt `currentStepId` (f.eks. i `useCheckConsistency`, `checkConsistencyForSteps`, `stepUtils.getPreviousNextStep`).

### `søknadsdata` vs `draftFormValues` vs `persistedFormValues`

| Felt                  | Type                                      | Innhold                     | Oppdateres                              |
| --------------------- | ----------------------------------------- | --------------------------- | --------------------------------------- |
| `søknadsdata`         | `Record<stepId, TCommitted>`              | Committet domendata         | Kun ved `commitState()`                 |
| `persistedFormValues` | `Record<stepId, Record<string, unknown>>` | Rå RHF-skjemaverdier (blob) | Lagres til/leses fra mellomlagring-blob |
| `draftFormValues`     | `Record<stepId, Record<string, unknown>>` | In-session skjemaverdier    | Lagres ved steg-unmount denne sesjonen  |

`useStepData` returnerer `draftFormValues` (context, høyest prioritet) ?? `persistedFormValues` (blob, fallback ved reload).

### `SøknadStepFormContext` — to subsystemer

**Konsistenssjekk (browser back/forward):**

- `draftFormValues` — in-memory unmount-lagrede verdier per steg
- `setFormValuesForStep` / `clearFormValuesForStep`
- `markSkipNextUnmountSaveForStep` / `shouldSaveOnUnmountForStep`
- `clearAllFormValues` — tømmer draft-verdier og hindrer aktive stegs unmount-handler i å skrive gamle verdier tilbake; brukes ved avbryt og ved ny start

**Live getters (manuell mellomlagring):**

- `liveGettersRef` — `Map<stepId, () => StepFormValuesRecord>` i en ref (unngår re-renders)
- `registerGetValuesForStep` / `unregisterGetValuesForStep`
- `getAllLiveFormValues()` — henter verdier fra ALLE registrerte getters (typisk kun ett steg montert)

---

## Hook-API

### `useSøknadStepForm<TCommitted, TFormValues>(options)` — standard for steg

```tsx
const { methods, onSubmit, defaultValues } = useSøknadStepForm<MySøknadsdata, MyFormValues>({
    stepId,
    toFormValues: toMyFormValues,
    toSøknadsdata: toMySøknadsdata,
    formOptions: { shouldUnregister: true }, // valgfri, alt i useForm unntatt defaultValues
});
```

Samler `useStepData`, `useForm` og `useSaveSøknadFormValues`:

- `defaultValues` er utkastet hvis det finnes, ellers `toFormValues(lagretData)`. Bruk den til `initialFiles` og lignende som trenger startverdiene.
- `onSubmit` kaller `toSøknadsdata` og deretter `commit`. Returnerer `toSøknadsdata` `undefined`, kaster hooken en feil. Steget trenger derfor ingen egen «mangler data etter validering»-sjekk.
- Trenger mappingen appdata (for eksempel registrerte barn), send en lambda: `toSøknadsdata: (values) => toMySøknadsdata(values, registrerteBarn)`.
- `fromDraft` (valgfri) tilpasser utkastet før det blir startverdier. Bruk den når utkastet kan være utdatert etter endringer i et tidligere steg. `TidspunktForAleneomsorgSteg` i `omsorgsdager-aleneomsorg-dialog-v2` filtrerer bort barn som ikke lenger er valgt:

```tsx
fromDraft: (draft) => toTidspunktForAleneomsorgFormValues(undefined, barnMedAleneomsorg, draft),
```

Bruk `useStepData` og `useForm` direkte bare hvis steget ikke passer inn i dette mønsteret. Skriv da en kort kommentar i steget om hvorfor.

### `useStepData<TCommitted, TDraft>(stepId)`

Byggekloss under `useSøknadStepForm`.

```tsx
const { lagretData, draftFormValues, commit } = useStepData<MySøknadsdata, MyFormValues>(stepId);
const methods = useForm({ defaultValues: draftFormValues ?? toMyFormValues(lagretData) });
useSaveSøknadFormValues(stepId, methods.getValues);
```

- `lagretData` — committet domendata (`søknadsdata[stepId]`), `undefined` første gang
- `draftFormValues` — beste tilgjengelige skjemaverdier: in-session (back/forward) hvis satt, ellers `persistedFormValues` fra mellomlagring-blob. Bruk som `defaultValues` foran `lagretData`.
- `commit(data)` — commitState + rydder draft + lagrer mellomlagring + navigerer til neste steg

### `useSøknadsdata<T>()`

Henter all committet søknadsdata castet til appens domene-type. Bruk i oppsummering.

```tsx
const søknadsdata = useSøknadsdata<Søknadsdata>();
```

### `useSaveSøknadFormValues(stepId, getValues)`

Lagrer skjemaverdier til `SøknadStepFormContext` ved unmount. Brukes i hvert steg-form for å fange opp endringer via browser back/forward. Registrerer også live getter for `useMellomlagring`.

```tsx
useSaveSøknadFormValues(stepId, methods.getValues);
```

Hopper over lagring hvis `markSkipNextUnmountSaveForStep` er satt (settes automatisk av `commit()`).

### `useMellomlagring()`

For manuell lagring midt i et steg (f.eks. etter at bruker legger til et listeelement):

```tsx
const { lagre } = useMellomlagring();
// kall lagre() etter endring, ikke bare ved submit
await lagre();
```

`lagre()` henter live verdier fra `getAllLiveFormValues()` — uavhengig av `resumeStepId`. Dette er viktig fordi `resumeStepId` kan peke på et annet steg enn det brukeren ser på. Den beholder også eksisterende `persistedFormValues` fra mellomlagring og lar nyere draft- og live-verdier overskrive per steg.

### `useCheckConsistency(currentStepId)`

Sjekker om foregående stegs umonterte skjemaverdier avviker fra committet `søknadsdata`. Returnerer første inkonsistente `stepId`, eller `undefined`. Krever at `formValuesToSøknadsdata` er satt på `SøknadProvider`.

Kjøres **én gang**, i `SøknadStep`. Resultatet deles ned til `SøknadStepForm` via `SøknadStepContext`, som bruker det til å deaktivere submit. `SøknadStepForm` kaller ikke hooken selv — den leser `inconsistentStepId` fra konteksten. Derfor må `SøknadStepForm` brukes innenfor en `SøknadStep`.

### `useSøknadSendt()`

Fullfører innsendingen etter vellykket POST: sletter mellomlagring, logger `skjemaFullført` og setter `søknadSendt` i storen. Navigerer ikke selv — `SøknadProvider` synker URL mot `søknadSendt`.

Brukes ikke direkte i apper. `useSendSøknad` kaller den.

### `useSendSøknad(mutationFn, { logPrefix? })`

Eier innsendingsflyten: mutasjon, `onSøknadSendt`, `logSkjemaFeilet` og feillogging via `appLogger`. Returnerer domenenavn, ikke mutasjonsobjektet. Appen sender inn API-funksjonen og lager ingen egen hook.

```tsx
import { useSendSøknad } from '@sif/soknad-app';

import { sendSøknad } from '../../api/sendSoknad';

const { sendSøknad: send, sendSøknadError } = useSendSøknad(sendSøknad);

const onSubmit = (values: FormValues) => {
    if (dto) {
        send({ ...dto, harBekreftetOpplysninger: values.bekrefterOpplysninger });
    }
};
```

- `TError` er `ApiError` som standard, slik at `sendSøknadError` kan sendes rett til `getInvalidParametersFromApiError`.
- `logPrefix` (standard `sendSøknad`) prefikser loggmeldingene. Zod-feil logger feltstiene, Axios-feil går via `logApiError`, og feil som ikke er `ApiError`, logges som uventet feil.

**Hvorfor `onSuccess` i mutasjonsoppsettet:** React Query awaiter `options.onSuccess` og kjører den _før_ status settes til `success`. `isPending` står derfor til `søknadSendt` er satt, og submit-knappen er deaktivert hele veien. Legges `onSøknadSendt` i stedet som per-kall-callback i `mutate(data, { onSuccess })`, kjører den etter at status er `success` og awaites ikke — det gir et vindu på ett nettverks-round-trip der knappen er aktiv og en dobbel innsending går gjennom.

**Hvorfor `mutate` og ikke `mutateAsync`:** innsendingsfeil skal bli liggende i mutasjonens `error`-state og rendres av `SøknadSubmitErrorAlert` eller appens `InnsendingFeiletAlert`. `mutateAsync` uten `try/catch` re-kastes av RHF `handleSubmit`, og `SifForm` fanger ikke — altså unhandled rejection ved hver feilede innsending. `await mutateAsync()` lukker heller ikke double-submit-vinduet, siden `success` dispatches før promisen resolver og `FormLayout.FormButtons` kun leser `submitPending`/`submitDisabled`, ikke `formState.isSubmitting`.

Begge fellene forsvinner fra kallstedet når hooken kun returnerer `sendSøknad` — verken `mutateAsync` eller per-kall-callbacken er tilgjengelig.

**Sperre under innsending:** mutasjonen har `mutationKey: SØKNAD_INNSENDING_MUTATION_KEY`. `useSøknadInnsendingPågår()` leser status fra `QueryClient` med `useIsMutating`, så sperren overlever at oppsummeringen unmountes. Rammeverket bruker den til å deaktivere «Send inn», «Forrige», «Fortsett senere» og «Slett søknad», og til å ignorere navigasjon via progress-stepperen og `navigateToStep` («Endre»-lenker). `sendSøknad` starter ikke en ny mutasjon når en med samme nøkkel pågår. Appen trenger ikke sende noe til `SøknadStepForm`. Handlere guardes i stedet for å fjernes: en `undefined` handler skjuler elementet og gir layoutskift.

**Invariant:** `onSøknadSendt()` rejecter aldri — opprydding og analytics er pakket i `try/catch` i hooken. Det er en forutsetning for mønsteret: en rejection fra `options.onSuccess` ville sendt mutasjonen til error-state og vist innsendingsfeil selv om søknaden faktisk ble sendt. Bevar den egenskapen om hooken utvides.

### `SøknadSubmitErrorAlert`

```tsx
{sendSøknadError && <SøknadSubmitErrorAlert error={sendSøknadError} />}
```

Rendrer `SifAlert variant="error"` og fokuserer varselet hver gang `error` endres. Uten `children` vises `error.message`. Apper med domenespesifikke feilmeldinger lager en `InnsendingFeiletAlert` som sender innholdet som `children` (se `sif-soknad-oppsummering`).

---

## Initial data

### `getSøknadInitialDataResult(requiredQueries, toData, optionalQueries?)`

Ren funksjon som slår sammen React Query-resultater til `SøknadInitialDataResult<TData>` (`loading` | `forbidden` | `error` | `success`).

- `loading` hvis en påkrevd eller valgfri query har `isLoading`. Funksjonen bruker `isLoading`, ikke `isPending`, slik at en query med `enabled: false` ikke gir evig lasting.
- `forbidden` hvis en påkrevd query feilet med `isForbiddenApiError`, ellers `error` med alle feilene.
- `error` med «Nødvendig data mangler» hvis en påkrevd query mangler data.
- Feil i valgfrie queries ignoreres.

### `SøknadInitialDataLoader`

```tsx
<SøknadInitialDataLoader applicationTitle={text('application.title')} result={result}>
    {(data) => <AppContextProvider value={data}>{/* ... */}</AppContextProvider>}
</SøknadInitialDataLoader>
```

Rendrer `LoadingPage`, `IngenTilgangPage` eller `InitialDataErrorPage` fra `@sif/soknad-ui`, og ellers `children(data)`. Ved `error` logges hver feil én gang via `appLogger` med prefikset `fetchInitialData`. Bruksmønsteret i appen står i `sif-initial-data-loader`.

`IngenTilgangPage` viser standardteksten uten tillegg. Søknader som skal veilede søkere under 18 år må gjøre dette eksplisitt med `veiledningForSøkereUnder18År`:

```tsx
<SøknadInitialDataLoader
    applicationTitle={text('application.title')}
    result={result}
    veiledningForSøkereUnder18År={{ variant: 'papirsøknad', papirsøknadUrl }}
>
    {children}
</SøknadInitialDataLoader>
```

Bruk `{ variant: 'papirsøknad', papirsøknadUrl }` når brukeren kan laste ned søknaden. Bruk `{ variant: 'kontaktOss' }` når brukeren skal til kontaktsiden. Konfigurasjonen sier ikke at 403- eller 451-svaret gjelder alder. Veiledningen er betinget av teksten «Hvis du er under 18 år …».

---

## `SøknadAppProvider`

Ytterste wrapper-komponent — brukes av apper som ikke setter opp providers selv.

```tsx
// main.tsx — APM initialiseres før rendering
import { PleiepengerSyktBarnApp } from '@sif/app-register';
// Normalregel: app-verdien matcher miljøets "app"-felt i NAIS. Se sif-apm for overgang fra v1 til v2.
void initApm({ app: PleiepengerSyktBarnApp.key, namespace: 'dusseldorf', version: getMaybeEnv('APP_VERSION') });

// App.tsx
<SøknadAppProvider
    applicationKey={PleiepengerSyktBarnApp.key}
    useAnalytics={env.SIF_PUBLIC_USE_ANALYTICS === 'true'}
    intlConfig={{
        intlMessages: applicationIntlMessages,
        useLanguageSelector: env.SIF_PUBLIC_FEATURE_NYNORSK === 'on',
    }}
    appStatusConfig={{
        sanityConfig: {
            projectId: env.SIF_PUBLIC_APPSTATUS_PROJECT_ID,
            dataset: env.SIF_PUBLIC_APPSTATUS_DATASET,
        },
    }}>
    <App />
</SøknadAppProvider>;
```

Setter opp (i denne rekkefølgen, ytterst først):

- `AppErrorBoundary` — global error boundary, fanger React render-feil og logger via `appLogger.logException`
- `SifQueryClientProvider` — React Query-klient med feillogging via `@sif/apm`
- `AnalyticsProvider` — analytics-instans (aktiv når `useAnalytics` er true)
- `UxSignalsLoaderProvider` — laster UxSignals
- `AppIntlProvider` — `IntlProvider` med språkvelger mot dekoratøren. Rendres kun når `intlConfig` er satt
- `AppStatusWrapper` — Sanity-basert av/på-styring. Rendres kun når `appStatusConfig` er satt; ellers rendres children direkte.
  Sett `appStatusConfig.unavailableContent` for å vise appens egen melding i det felles varselkortet,
  for eksempel med lenke til papirsøknaden. Siden bruker da appens `application.title`.
- `DevBranchInfo` — vises kun i dev/PR-bygg

`SøknadAppProvider` inneholder ingen router. Appen må selv legge `<BrowserRouter>` mellom provideren og `SøknadProvider`.

APM (`@nais/apm`) initialiseres **ikke** av `SøknadAppProvider`. Kall `initApm` fra `@sif/apm` i `main.tsx` før `createRoot`, slik at feil som oppstår under oppstart også fanges. Props `appVersion`, `faroConfig`, `telemetryCollectorURL` og `sentryConfig` finnes ikke lenger.

---

## i18n i rammeverket

Pakken slår kun opp **én** nøkkel: `step.${stepId}.title` (i `SøknadStep` — progress-stepper, dokumenttittel og konsistensvarsel). Alle knappe- og dialogtekster kommer fra `@sif/soknad-ui` under `@sifSoknadUi.*`-nøkler, som appen sprer inn via `sifSoknadUiMessages`.

Typen `SøknadFrameworkIntlKeys` (`soknad.steg.*`, `soknad.avbryt.*`, `soknad.fortsettSenere.*`) ble fjernet i denne omgangen — den beskrev nøkler ingen komponent slo opp. Ikke gjeninnfør den; legg heller nye rammeverkstekster i `@sif/soknad-ui` under `@sifSoknadUi.*`.

---

## `SøknadStepForm` — standard RHF steg-skjema

Standard wrapper for RHF-baserte steg-skjema. Eksporteres fra `@sif/soknad-app`.

```tsx
<SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
    {/* skjemafelter */}
</SøknadStepForm>
```

Håndterer automatisk:

- Forrige-knapp via `useStepNavigation`, deaktivert mens innsendingen pågår (`useSøknadInnsendingPågår`)
- Deaktivering av submit-knapp ved konsistenssjekk-treff (`useCheckConsistency`)
- Valgfri `submitDisabled`, `isFinalSubmit`, `submitLabel`

Erstatter app-spesifikk `AppForm`-boilerplate. Alle apper som bruker `@sif/soknad-app` + RHF skal bruke denne.

---

## `SøknadVelkommenPage`

Ferdig velkomstside — wrapper rundt `StartPage` fra `@sif/soknad-ui`.

```tsx
<SøknadVelkommenPage title="Søknad om aktivitetspenger" guide={{ navn: 'Kari Veileder', content: <p>...</p> }}>
    {/* valgfritt ekstra innhold */}
</SøknadVelkommenPage>
```

Bruker `useStartSøknad` internt — kaller `startSøknad({ harForståttRettigheterOgPlikter })` ved klikk.

---

## `useStartSøknad()`

```tsx
const { startSøknad } = useStartSøknad();
await startSøknad({ harForståttRettigheterOgPlikter: true });
// eller med startdata:
await startSøknad({ harForståttRettigheterOgPlikter: true, annenData: '...' });
```

Aksepterer `initialSøknadsdata: Record<string, unknown>` (default `{}`). Initialiserer storen med `resumeStepId = stepOrder[0]`, lagrer mellomlagring (fire-and-forget) og navigerer til første steg.

---

## `MellomlagringBlob` — format

```ts
interface MellomlagringBlob {
    versjon: number;
    resumeStepId: string; // gjenopptakingspunkt
    søknadsdata: Record<string, unknown>;
    persistedFormValues?: Record<string, Record<string, unknown>>; // persisterte skjemaverdier
    grunnlagHash?: string; // hash av mellomlagringGrunnlag, settes automatisk av SøknadProvider
}
```

`isMellomlagringBlob` i `SøknadProvider` validerer at `resumeStepId` er en string. Gammel mellomlagring med feltet `currentStepId` vil feile validering og forkastes (brukere starter forfra — OK siden mellomlagring er transient).

Ved oppstart forkastes blob-en også hvis `versjon` er ulik, `resumeStepId` ikke finnes i `stepOrder`, `grunnlagHash` ikke matcher `mellomlagringGrunnlag` (da slettes den også i backend), eller `validateMellomlagring` returnerer `null`.

---

## `commitState`-algoritmen (Zustand)

1. Oppdater `søknadsdata[stepId] = data`
2. Beregn hvilke steg som nå er inkludert (`isIncluded`)
3. Slett `søknadsdata` og `persistedFormValues` for alle steg som ikke er inkludert
4. Reberegn `includedSteps` med `isCompleted`-flag
5. `resumeStepId = includedSteps[fromIndex + 1]?.stepId` (alltid neste i sekvens)
6. Returner `{ newResumeStepId, newRoute, excludedStepIds }` (ingen side-effekter i storen)

`useStepData.commit()` håndterer side-effektene etter: rydder draft-verdier for det committede steget og for `excludedStepIds`, beholder persisterte verdier for andre inkluderte steg, lagrer mellomlagring og navigerer.

`useCheckConsistency` sjekker bare inkluderte steg (`includedSteps`), ikke hele `stepOrder`.

---

## `SøknadProviderProps` — viktige props

```ts
// Påkrevd. Kvitteringssiden — SøknadProvider eier ruten /kvittering og rendrer
// dette elementet i stedet for children når søknaden er sendt.
kvitteringElement: ReactNode;

// Steg-konfig: Record<string, StepDefinition<TSøknadsdata>>. TSøknadsdata utledes fra config.
config: Record<string, StepDefinition<Søknadsdata>>;

// Aktiverer konsistenssjekk (browser back/forward-advarsel)
formValuesToSøknadsdata?: FormValuesToSøknadsdata; // (stepId, formValues) => object | undefined

// Basepath for steg-ruter (default: '/soknad')
basePath?: string;

// URL for "fortsett senere"-navigering (default: 'https://www.nav.no/minside')
resumeLaterUrl?: string;

// Valgfri tilleggsvalidering av mellomlagret blob — returner null for å forkaste
validateMellomlagring?: (blob: MellomlagringBlob) => MellomlagringBlob | null;

// Ikke-sensitive grunnlagsverdier (f.eks. { antallBarn, harKontonummer }). Kun SHA-256-hash lagres i blob.
// Avvikende hash ved oppstart → mellomlagring forkastes og slettes. Må være lastet før mount.
mellomlagringGrunnlag?: Record<string, unknown>;
```

`formValuesToSøknadsdata` er opt-in: uten funksjonen er konsistenssjekken deaktivert. Når funksjonen er satt, er appens fullstendige mappingkontrakt beskrevet i `sif-soknad-setup` under «Konvertering fra skjemaverdier til søknadsdata».

**Implementasjonsmønster i appen:** Lag en deterministisk `formValuesToSøknadsdata`-konvertering. Bruk en statisk funksjon når all nødvendig data finnes i skjemaverdiene. Bruk en memoized hook når mappingen trenger appdata som allerede ligger i `AppContext`.

```ts
// src/app/utils/formValuesToSøknadsdata.ts
export const formValuesToSøknadsdata: FormValuesToSøknadsdata = (stepId, formValues) => {
    switch (stepId) {
        case SøknadStepId.OM_BARNET:
            return toOmBarnetSøknadsdata(formValues as unknown as OmBarnetFormValues);
        // ...
        default:
            return undefined;
    }
};

// src/app/Soknad.tsx
```

`checkConsistencyForSteps` sammenligner konverteringsresultatet med stegets committede søknadsdata. Derfor er `undefined` ikke en skip-indikator når steget allerede har committede data. App-regler for full mapping hører hjemme i `sif-soknad-setup`.

## `SøknadStepGuard` — props

```tsx
<SøknadStepGuard basePath="/soknad" initialPath="/" />
```

- `basePath` — skal matche `<Route path="...">` i appen (default: `'/soknad'`)
- `initialPath` — redirect-sti ved ugyldig steg-URL (default: `'/'`)

---

## Kjente fallgruver

| Problem                                                              | Årsak                                                                                     | Fix                                                                           |
| -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `lagre()` lagrer ikke for steget brukeren er på                      | `resumeStepId` ≠ montert steg                                                             | `getAllLiveFormValues()` brukes nå — løst                                     |
| Konsistenssjekk virker ikke                                          | `formValuesToSøknadsdata` ikke satt på `SøknadProvider`                                     | Lag funksjon med switch per stepId                                            |
| Inkonsistensvarsler sperrer submit                                  | Mappingen avviker fra eller mangler for et committet steg                                 | Følg mappingkontrakten i `sif-soknad-setup`                                    |
| Kvitteringssiden vises ikke                                          | `useSøknadSendt` navigerte selv, før `søknadSendt` var satt i storen                      | `SøknadProvider` synker URL mot `søknadSendt` i en effekt — rekkefølgen er løst |
| Navigerer til feil steg etter back+re-submit                         | `resumeStepId` peker på et steg lenger frem                                               | `commitState` bruker alltid `includedSteps[fromIndex + 1]` — løst             |
| Browser forward når oppsummeringen etter re-submit av tidligere steg | Guarden sjekket bare at tidligere steg var fullført                                       | `StepRouteGuard` redirecter til `resumeStepId` for steg etter den — løst      |
| Velkommensiden blinker ved reload med mellomlagring                  | `children` ble rendret før init + navigate                                                | `SøknadProvider` holder `children` tilbake til `isInitialized = true` — løst    |
| Evig spinner når mellomlagret data får appen til å kaste             | Feil i async `init(blob)` nådde ikke ErrorBoundary, så `isInitialized` ble aldri satt     | Løst: feilen kastes under render og fanges av `MellomlagringErrorBoundary`    |
| Bruker sendes til velkommensiden i stedet for riktig steg ved reload | `init(blob)` uten påfølgende `navigate`                                                   | `SøknadProvider` navigerer automatisk til `resumeStepId` etter init — løst      |
| Browser-back viser velkommensiden selv om søknaden kan gjenopptas    | Routeren reagerer ikke på at URL-en går tilbake til `/`                                   | `SøknadProvider` redirecter fra `/` til `resumeStepId` etter initialisering     |
| Verdier fra andre steg forsvinner ved manuell lagring                | Blob bygges kun fra aktive in-memory-verdier                                              | Merge `store.persistedFormValues` før draft- og live-verdier                  |
| Gamle verdier kommer tilbake etter «slett søknad»                    | Et aktivt steg lagrer verdiene sine i unmount etter reset                                 | Bruk `clearAllFormValues` ved avbryt og før ny start                          |
| Submit aktivt selv om `InconsistentFormValuesMessage` vises          | `submitDisabled`-prop videresendt uten konsistenssjekk                                    | Bruk `SøknadStepForm` — deaktiverer submit automatisk via `SøknadStepContext` |
| Unhandled rejection ved feilet innsending                            | `mutateAsync` uten `try/catch` — RHF `handleSubmit` re-kaster, `SifForm` fanger ikke      | Bruk `mutate`, og render mutasjonens `error`-state                            |
| Bruker rekker å klikke «Send inn» to ganger                          | `onSøknadSendt` lagt i per-kall-`mutate(data, { onSuccess })` — kjører etter `success`    | Legg `onSuccess: onSøknadSendt` i mutasjonsoppsettet; da holder `isPending`   |
| Søknaden sendes to ganger etter «Forrige» under treg innsending      | Ny mutasjonsobserver på oppsummeringen arver ikke `isPending` fra første innsending       | Løst: sperren leser `SØKNAD_INNSENDING_MUTATION_KEY` fra `QueryClient`        |
| Konsistensvarsel for steg som har falt ut av søknaden                | Utkast og persisterte verdier ble liggende etter at stegets søknadsdata var slettet       | Løst: `commitState` og `commit()` rydder alle tre lag; sjekken bruker `includedSteps` |
