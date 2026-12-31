---
name: sif-soknad-setup
type: action
description: Veiledning for oppsett av en ny søknadsapp med @sif/soknad-app — SøknadProvider, SøknadAppProvider, AppContext og routing shell.
---

# sif-soknad-setup

## Bruk når

- Du oppretter en ny søknadsapp som skal bruke `@sif/soknad-app`.
- Du kobler en eksisterende app til rammeverket og trenger setup-laget.
- Du skal opprette routing-skallet (`Soknad.tsx`, `VelkommenPage`, `KvitteringPage`).

Ved migrering av en v1-app: les også `sif-v2-migrering`.

## Referanseapper

Bruk `apps/omsorgspengesoknad-v2` og `apps/omsorgsdager-aleneomsorg-dialog-v2` som referanser for filstruktur. `apps/aktivitetspenger-soknad` deler kontraktene i denne skillen, men har eldre struktur (`content/` og steg uten `Steg`-wrapper) og skal ikke kopieres for mappe- og filnavn. Les den aktuelle appen før du standardiserer detaljer den allerede har løst lokalt.

## Leveranse

- `src/App.tsx` — `SøknadAppProvider` + `useInitialData` + `AppContextProvider`
- `src/useInitialData.ts` — bootstrap-queries
- `src/app/Soknad.tsx` — `SøknadProvider` + `SøknadStepGuard` + `Routes`
- `src/app/context/AppContext.tsx` — app-spesifikk datakontekst
- `src/app/setup/soknadStepConfig.ts` — `StepDefinition`-konfig + steg-rekkefølge
- `src/app/setup/constants.ts` — `APP_YTELSE`, `MELLOMLAGRING_VERSJON`
- `src/app/setup/appEnv.ts` — env-henting
- `src/app/types/SoknadStepId.ts` — steg-enum
- `src/app/types/Soknadsdata.ts` — per-steg domentyper
- Konvertering fra skjemaverdier til søknadsdata, som funksjon eller hook
- `src/app/i18n/index.tsx` + `src/app/i18n/nb.ts` — i18n-aggregering
- `src/app/pages/velkommen/VelkommenPage.tsx` — `SøknadVelkommenPage`
- `src/app/pages/kvittering/KvitteringPage.tsx` — `SøknadKvitteringPage`
- `src/app/pages/index.ts` — barrel-eksport av sidene
- `src/app/steps/index.ts` — barrel-eksport

## Omfang

- **Innenfor:** alt ovenfor
- **Utenfor:** steginnhold → `sif-soknad-add-step`, API-henting → `sif-api`, initial data-logikk → `sif-initial-data-loader`, migrering fra v1 → `sif-v2-migrering`

## Mappestruktur

```
src/
  App.tsx
  main.tsx
  useInitialData.ts
  env.schema.ts
  demo/ScenarioHeader.tsx
  app/
    Soknad.tsx
    api/
      initApiClients.ts
      sendSoknad.ts
    context/AppContext.tsx
    i18n/
      index.tsx
      nb.ts
    lenker.ts
    setup/
      appEnv.ts
      constants.ts
      soknadStepConfig.ts
    types/
      SoknadApiData.ts
      SoknadStepId.ts
      Soknadsdata.ts
    hooks/
      <konvertering>               # når mappingen trenger appdata
    utils/
      <konvertering>               # alternativ for ren mapping
      soknadsdataToSoknadDTO.ts
      __tests__/soknadsdataToSoknadDTO.test.ts
    pages/
      index.ts
      velkommen/
        VelkommenPage.tsx
        i18n/nb.ts, nn.ts
      kvittering/
        KvitteringPage.tsx
        i18n/nb.ts, nn.ts
    steps/
      index.ts
      <steg>/
        <Prefix>Steg.tsx           # SøknadStep + skjemaet
        <prefix>StegUtils.ts
        types.ts
        i18n/nb.ts, nn.ts
        __tests__/<prefix>StegUtils.test.ts
      oppsummering/
        OppsummeringSteg.tsx
```

Tester ligger i `__tests__/` ved siden av koden de tester. `setup/` har ingen undermapper, og app-meldinger ligger direkte i `i18n/nb.ts` og `i18n/nn.ts`.

## Arbeidsrekkefølge

### 1. `src/app/types/SoknadStepId.ts`

```ts
export enum SøknadStepId {
    MITT_STEG = 'mitt-steg',
    OPPSUMMERING = 'oppsummering',
}
```

### 2. `src/app/setup/soknadStepConfig.ts`

```ts
import { StepDefinition } from '@sif/soknad-app';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';

export const søknadStepConfig: Record<SøknadStepId, StepDefinition<Søknadsdata>> = {
    [SøknadStepId.MITT_STEG]: {
        route: 'mitt-steg',
        isCompleted: (s) => s[SøknadStepId.MITT_STEG] !== undefined,
    },
    [SøknadStepId.OPPSUMMERING]: {
        route: 'oppsummering',
    },
};

export const søknadStepOrder: SøknadStepId[] = [SøknadStepId.MITT_STEG, SøknadStepId.OPPSUMMERING];
```

Legg merke til: stegtitler settes **ikke** her. De hentes automatisk fra i18n via `step.<stepId>.title`. `StepDefinition<Søknadsdata>` gir typet søknadsdata i `isCompleted` og `isIncluded`, så de trenger ingen cast.

### 3. `src/app/setup/constants.ts`

```ts
import { MellomlagringYtelse } from '@sif/api/k9-brukerdialog-prosessering';

export const APP_YTELSE = MellomlagringYtelse.AKTIVITETSPENGER; // ← tilpass
export const MELLOMLAGRING_VERSJON = 1;
```

### 4. `src/app/types/Soknadsdata.ts`

```ts
import { SøknadStepId } from './SoknadStepId';

export type MittStegSøknadsdata = {
    // per-steg felter
};

export type Søknadsdata = {
    harForståttRettigheterOgPlikter?: boolean;
    [SøknadStepId.MITT_STEG]?: MittStegSøknadsdata;
    [SøknadStepId.OPPSUMMERING]?: never;
};
```

Ingen `BaseSøknadsdata`-extend — det er en interim-v2-type.

Typer som brukes i søknadsdata (enumer og verdityper), skal ligge i `types/`. Stegets `types.ts` skal bare ha skjematyper (`*FormValues`) og hjelpetyper for UI. Da importerer `steps/` fra `types/`, men aldri omvendt.

### 5. Konvertering fra skjemaverdier til søknadsdata

Bruk `Søknadsdata` til å lagre det søknaden trenger for å gjenoppta, redigere og oppsummere svarene. Bruk delte domenetyper der de finnes. Bygg innsendingens DTO først i oppsummeringssteget. Ikke form søknadsdata etter API-kontrakten på forhånd. Behold for eksempel landkoden i søknadsdata, og legg til landnavnet på valgt språk når du bygger DTO-en. Legg felles mapping av domenetyper i pakken som eier dem, og behold sammensettingen av hele DTO-en i appen.

Gi `SøknadProvider` en deterministisk `formValuesToSøknadsdata`-funksjon. En statisk funksjon er enklest når all nødvendig data kommer fra skjemaverdiene. Hvis mappingen trenger appdata, kan appen lage en stabil funksjon med en hook, som omsorgspengesøknaden gjør for registrerte barn.

```ts
import type { FormValuesToSøknadsdata } from '@sif/soknad-app';

import { SøknadStepId } from '../types/SoknadStepId';
import { toMittStegSøknadsdata } from '../steps/mitt-steg/mittStegUtils';
import { MittStegFormValues } from '../steps/mitt-steg/types';

// Skjemaverdiene er utypet fordi de kommer fra utkast. Castet på input er derfor nødvendig.
export const formValuesToSøknadsdata: FormValuesToSøknadsdata = (stepId, formValues) => {
    switch (stepId) {
        case SøknadStepId.MITT_STEG:
            return toMittStegSøknadsdata(formValues as unknown as MittStegFormValues);
        default:
            return undefined;
    }
};
```

**Viktig:** `undefined` hopper ikke over konsistenssjekken. `checkConsistencyForSteps` sammenligner konverteringsresultatet med committede søknadsdata. Har steget både draft-verdier og committede data, gir `undefined` en feil som sperrer submit. Alle skjema-steg som kan ligge før gjeldende steg må derfor ha full mapping i `formValuesToSøknadsdata`.

Resultatet skal ha samme domeneform som commit-flyten for de samme formverdiene og appdataene. `default` kan returnere `undefined` bare for steg som ikke lagrer sammenlignbare draft-verdier eller committede søknadsdata.

### 6. `src/app/context/AppContext.tsx`

```tsx
import { createContext, useContext } from 'react';
import { Søker } from '@sif/api/k9-brukerdialog-prosessering';

export interface AppContextData {
    søker: Søker;
    // legg til ytelse-spesifikke felt her
}

const AppContext = createContext<AppContextData | null>(null);
export const AppContextProvider = AppContext.Provider;

export const useAppContext = (): AppContextData => {
    const ctx = useContext(AppContext);
    if (!ctx) throw new Error('useAppContext brukt utenfor AppContextProvider');
    return ctx;
};
```

### 7. `src/app/i18n/nb.ts`

```ts
import { oppsummeringStegMessages_nb } from '../steps/oppsummering/i18n/nb';
// importer fra alle steg

export const appMessages_nb = {
    ...oppsummeringStegMessages_nb,
    'application.title': 'Søknad om [ytelse]',
    'kvittering.documentTitle': 'Søknad mottatt',
    'kvittering.title': 'Vi har mottatt søknaden din',
    'step.mitt-steg.title': 'Mitt steg',
    'step.oppsummering.title': 'Oppsummering',
};
```

Stegtitler registreres som `step.<stepId>.title` og hentes automatisk av `SøknadStep` fra i18n. Ingen separat `useStepTitles`-hook.

### 8. `src/app/i18n/index.tsx`

```tsx
import { typedIntlHelper } from '@sif/utils';
import { sifSoknadFormsMessages } from '@sif/soknad-forms';
import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import { FormattedMessage, useIntl } from 'react-intl';
import { IntlMessageObjectFormat } from '@sif/soknad-app';
import { appMessages_nb } from './nb';

const libMessages = {
    nb: { ...sifSoknadUiMessages.nb, ...sifSoknadFormsMessages.nb },
    nn: { ...sifSoknadUiMessages.nn, ...sifSoknadFormsMessages.nn },
};

const nb = { ...libMessages.nb, ...appMessages_nb };
export type AppMessageKeys = keyof typeof nb;
const nn: Record<AppMessageKeys, string> = { ...libMessages.nn, ...appMessages_nb };

export const useAppIntl = () => typedIntlHelper<AppMessageKeys>(useIntl());
export type AppIntlShape = ReturnType<typeof useAppIntl>;

interface AppTextProps {
    id: AppMessageKeys;
    values?: any;
}
export const AppText = (props: AppTextProps) => <FormattedMessage {...props} />;

export const applicationIntlMessages: IntlMessageObjectFormat = { nb, nn };
```

### 9. `src/app/Soknad.tsx`

```tsx
import { søknadStepConfig, søknadStepOrder } from '@app/setup/soknadStepConfig';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '@app/setup/constants';
import { formValuesToSøknadsdata } from '@app/utils/formValuesToSøknadsdata';
import { SøknadProvider, SøknadStepGuard } from '@sif/soknad-app';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAppIntl } from './i18n';
import { KvitteringPage, VelkommenPage } from './pages';
import { OppsummeringSteg } from './steps';

export const Søknad = () => {
    const { text } = useAppIntl();
    return (
        <SøknadProvider
            config={søknadStepConfig}
            stepOrder={søknadStepOrder}
            ytelse={APP_YTELSE}
            versjon={MELLOMLAGRING_VERSJON}
            applicationTitle={text('application.title')}
            formValuesToSøknadsdata={formValuesToSøknadsdata}
            kvitteringElement={<KvitteringPage />}>
            <Routes>
                <Route path="/" element={<VelkommenPage />} />
                <Route path="/soknad" element={<SøknadStepGuard basePath="/soknad" />}>
                    <Route path={søknadStepConfig[SøknadStepId.OPPSUMMERING].route} element={<OppsummeringSteg />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </SøknadProvider>
    );
};
```

### 10. `src/app/pages/velkommen/VelkommenPage.tsx`

```tsx
import { useAppContext } from '@app/context/AppContext';
import { useAppIntl } from '@app/i18n';
import { SøknadVelkommenPage } from '@sif/soknad-app';

export const VelkommenPage = () => {
    const { text } = useAppIntl();
    const { søker } = useAppContext();

    return (
        <SøknadVelkommenPage
            title={text('application.title')}
            guide={{ navn: søker.fornavn || '', content: <p>...</p> }}>
            {/* valgfritt ekstra innhold */}
        </SøknadVelkommenPage>
    );
};
```

`SøknadVelkommenPage` håndterer `startSøknad` internt via `useStartSøknad`. Ingen manuell `handleStart`.

### 11. `src/app/pages/kvittering/KvitteringPage.tsx`

```tsx
import { useAppIntl } from '@app/i18n';
import { getAppEnv } from '@app/setup/appEnv';
import { SøknadKvitteringPage } from '@sif/soknad-ui';

export const KvitteringPage = () => {
    const { text } = useAppIntl();
    return (
        <SøknadKvitteringPage
            documentTitle={text('kvittering.documentTitle')}
            applicationTitle={text('application.title')}
            infoTittel={text('kvittering.title')}
            infoMelding={text('kvittering.message')}
            appRootUrl={getAppEnv().PUBLIC_PATH}
        />
    );
};
```

### 12. `src/App.tsx`

```tsx
import '@navikt/ds-css';
import { SomAppKey } from '@sif/app-register';
import { SøknadAppProvider, SøknadInitialDataLoader } from '@sif/soknad-app';
import { BrowserRouter } from 'react-router-dom';

import { initApiClients } from './app/api/initApiClients';
import { AppContextProvider } from './app/context/AppContext';
import { applicationIntlMessages, useAppIntl } from './app/i18n';
import { getAppEnv } from './app/setup/appEnv';
import { Søknad } from './app/Soknad';
import { ScenarioHeader } from './demo/ScenarioHeader';
import { useInitialData } from './useInitialData';

const SøknadDataWrapper = () => {
    const result = useInitialData();
    const { text } = useAppIntl();

    return (
        <SøknadInitialDataLoader applicationTitle={text('application.title')} result={result}>
            {(data) => (
                <AppContextProvider value={{ søker: data.søker }}>
                    <Søknad />
                </AppContextProvider>
            )}
        </SøknadInitialDataLoader>
    );
};

initApiClients();

export const App = () => {
    const env = getAppEnv();
    if (globalThis.location.pathname === '/') {
        globalThis.location.pathname = env.PUBLIC_PATH;
        return null;
    }

    return (
        <SøknadAppProvider
            applicationKey={SomAppKey.key}
            useAnalytics={env.SIF_PUBLIC_USE_ANALYTICS === 'true'}
            appStatusConfig={{
                sanityConfig: {
                    projectId: env.SIF_PUBLIC_APPSTATUS_PROJECT_ID,
                    dataset: env.SIF_PUBLIC_APPSTATUS_DATASET,
                },
            }}
            intlConfig={{
                intlMessages: applicationIntlMessages,
                useLanguageSelector: env.SIF_PUBLIC_FEATURE_NYNORSK === 'on',
            }}>
            <BrowserRouter basename={env.PUBLIC_PATH}>
                {__IS_DEMO__ ? <ScenarioHeader /> : null}
                <SøknadDataWrapper />
            </BrowserRouter>
        </SøknadAppProvider>
    );
};
```

Ved oppsettet må du avgjøre om tilgangssiden skal gi veiledning til søkere under 18 år. Det er opt-in og settes eksplisitt på `SøknadInitialDataLoader`:

- `veiledningForSøkereUnder18År={{ variant: 'papirsøknad', papirsøknadUrl: '<URL>' }}` når det finnes papirsøknad
- `veiledningForSøkereUnder18År={{ variant: 'kontaktOss' }}` når brukeren skal til kontaktsiden

Uten `veiledningForSøkereUnder18År` beholder tilgangssiden standardteksten. Ikke bruk 403- eller 451-svaret til å anta at brukeren er under 18 år.

### 13. `src/main.tsx`

APM initialiseres her — utenfor React-treet — slik at telemetri er aktiv fra første render.

APM-navnet skal samsvare med miljøets NAIS deployment-navn. Se `sif-apm` for verifisering og håndtering av en planlagt v1/v2-overgang.

```tsx
import { initApm } from '@sif/apm';
import { PleiepengerSyktBarnApp } from '@sif/app-register';
import { getMaybeEnv } from '@sif/env';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { enableMocking } from '../mock/enableMocking';
import { App } from './App';

void initApm({ app: PleiepengerSyktBarnApp.key, namespace: 'dusseldorf', version: getMaybeEnv('APP_VERSION') });

enableMocking().then(() => {
    createRoot(document.getElementById('root')!).render(
        <StrictMode>
            <App />
        </StrictMode>,
    );
});
```

### 14. `src/useInitialData.ts`

Se `sif-initial-data-loader` for fullt mønster. Mellomlagring håndteres av `SøknadProvider` — ikke i `useInitialData`.

### Storybook viser alle helsidesvisninger

Appens Storybook skal ha stories for alle helsider som brukeren kan møte. Det gjelder også sider som kommer fra `@sif/soknad-app` eller `@sif/soknad-ui`, for eksempel loading, ingen tilgang, feil ved henting av initialdata, mellomlagringsfeil, utilgjengelig tjeneste og uventet feil.

Den appspesifikke Storybook-en skal bruke samme tittel, tekster, lenker og valg som den kjørende appen. Fellespakkens egne stories erstatter ikke denne koblingen. Én representativ tilstand per helside er nok når siden ikke har flere appspesifikke varianter.

## Tilpasningspunkter per app

| Fil                                | Hva som tilpasses                                                         |
| ---------------------------------- | ------------------------------------------------------------------------- |
| `types/SoknadStepId.ts`            | Enum-verdier og steg-IDer                                                 |
| `setup/soknadStepConfig.ts`        | routes, isCompleted, stepOrder                                            |
| `setup/constants.ts`               | `APP_YTELSE`, `MELLOMLAGRING_VERSJON`                                     |
| `setup/appEnv.ts`                  | Ytelse-spesifikke env-variabler                                           |
| `types/Soknadsdata.ts`             | Per-steg søknadsdatatyper                                                 |
| `context/AppContext.tsx`           | App-spesifikke dataprop (søker, barn, kontonummer osv.)                   |
| Konverteringen                     | Statisk funksjon eller hook/callback, med mapping per steg               |
| `i18n/nb.ts`                       | Aggreger steg-meldinger + `application.title`, `step.<id>.title` per steg |
| Velkomstside                       | `guide.content` — app-spesifikt innhold                                  |
| `App.tsx`                          | `applicationKey`, `AppContextProvider` props                              |

## Viktige regler

### Dockerfile følger v2-standarden

Kopier `Dockerfile`-strukturen fra `apps/omsorgspengesoknad-v2` uten å lage et nytt oppsett. Bruk samme base images, stages, kommandoer og rekkefølge. Bare `APP` og `SCOPE` skal peke på den nye appen.

Ikke introduser andre build images eller egen `USER`-håndtering. Slike avvik endrer rettighetene til bygget og kan gi nye feilsituasjoner i deploy. Avvik skal verifiseres mot referanseappen før de tas inn.

### Sjekk build og runtime-navn separat

`APP` og `SCOPE` i `Dockerfile` skal bruke workspace- og pakkenavnet. `app`, ingress, URL og APM-navn i Nais-miljøet kan fortsatt bruke v1-navnet når v2-appen skal erstatte v1-appen.

### Stegtitler kommer fra i18n

`SøknadStep` henter stegtittel via `step.${stepId}.title` fra IntlProvider. Dette er den **eneste** nøkkelen `@sif/soknad-app` slår opp — ingen `useStepTitles`-hook. Legg bare til `'step.<id>.title': 'Min tittel'` i `nb.ts`.

Knappetekster, avbryt- og fortsett-senere-dialogene eies av `@sif/soknad-ui` under `@sifSoknadUi.*` og kommer inn via `sifSoknadUiMessages`-spreadet i `i18n/index.tsx`. Ikke definer `soknad.steg.*`-nøkler i appen — rammeverket slår dem ikke opp.

### Ingen boilerplate-hooks i app

`useSoknadStore`, `useSoknadRhfForm`, `useStepSubmit`, `useStepDefaultValues`, `AppForm`, `SoknadStep` (app-lokal) — alt dette tilhørte interim v2 og skal ikke opprettes i nye apper. Bruk `useSøknadStepForm`, `SøknadStepForm` og `SøknadStep` fra `@sif/soknad-app` direkte.

Appen skal heller ikke ha egen innsendingshook, egen `InitialDataResult`-type eller egen `switch` på lastestatus. Bruk `useSendSøknad`, `getSøknadInitialDataResult` og `SøknadInitialDataLoader` fra `@sif/soknad-app`.

### `FormValues` i `types.ts`

Definer `FormValues` i `steps/<steg>/types.ts` når typen brukes av mapping, tester eller flere filer. Et skjema med lokal, isolert type kan definere typen i komponenten. For oppsummering er det vanlig at formverdien bare brukes lokalt.

### Feltnavn uten `FormFields`-enum

Bruk direkte, typede feltnavn i ny v2-kode. Det er et Formik-mønster å bruke `enum <Prefix>FormFields` for feltnavn. I RHF er `name` typet som `Path<FormValues>`, så kompilatoren sjekker feltet direkte.

```ts
// ❌ Gammelt mønster
export enum BostedFormFields {
    erBosattITrondheim = 'erBosattITrondheim',
}
export interface BostedFormValues {
    [BostedFormFields.erBosattITrondheim]?: YesOrNo;
}
<YesOrNoQuestion name={BostedFormFields.erBosattITrondheim} … />

// ✅ v2
export interface BostedFormValues {
    erBosattITrondheim?: YesOrNo;
}
<YesOrNoQuestion name="erBosattITrondheim" validate={validateField('erBosattITrondheim', …)} />
methods.watch('erBosattITrondheim');
useController<BostedFormValues, 'erBosattITrondheim'>({ name: 'erBosattITrondheim' });
```

Hvorfor: feltnavnet skrives én gang i stedet for tre, `enum` er ikke «erasable syntax» (se `erasableSyntaxOnly` i TypeScript 5.8), og strenger kan brukes direkte i tester og mock-data.

Eksisterende v2-steg kan fortsatt bruke `FormFields`-enum. Bevar den når en endring ellers ikke trenger å berøre stegets feltnavn. Ved en målrettet opprydding skal strengverdiene være uendret, ellers brytes i18n-nøkler (`<scope>.validation.<felt>.<feilkode>`), DOM-id-er og mellomlagrede `draftFormValues`.

Gjelder kun enum for **feltnavn**. Enum for **verdier** (f.eks. `YesOrNo`, svaralternativer som lagres) er en egen beslutning og endres ikke som del av dette.

### `AppContext` vs `SøknadProvider`

- Data som hentes ved oppstart (søker, barn, kontonummer): legges i `AppContext`
- Mellomlagring og søknadsdata: håndteres av `SøknadProvider` / Zustand-store

### Mellomlagring

`SøknadProvider` henter og håndterer mellomlagring automatisk. Ingen `Mellomlagring.ts`-type trengs i appen. Ikke bruk egne mellomlagringshooks eller `hentYtelseMellomlagring` i appen.

**Grunnlagssjekk (valgfri):** Hvis mellomlagringen skal forkastes når oppstartsdata endres (f.eks. at barn er registrert siden sist), send inn `mellomlagringGrunnlag`. Bare en SHA-256-hash lagres. Avvik ved oppstart → mellomlagringen slettes og søknaden starter på nytt.

```tsx
const { registrerteBarn, kontoInfo } = useAppContext();

<SøknadProvider
    …
    mellomlagringGrunnlag={{
        antallBarn: registrerteBarn.length,
        harKontonummer: kontoInfo.harKontonummer,
    }}>
```

- Bruk kun ikke-sensitive, grove verdier (antall, ja/nei). Hash av f.eks. fødselsnummer kan reverseres med brute force.
- Verdiene må være lastet før `SøknadProvider` mountes (hentes i `useInitialData`).
- Utelatt prop = ingen grunnlagssjekk. Å legge til eller endre grunnlaget i en lansert app forkaster alle eksisterende mellomlagringer én gang.

### `SøknadVelkommenPage`

Kaller `useStartSøknad` internt. Ingen manuell navigering eller `lagreSøknad()` i appen.

## Sjekkliste

- [ ] `types/SoknadStepId.ts` med steg-enum
- [ ] `setup/soknadStepConfig.ts` med routes og isCompleted
- [ ] `setup/constants.ts` med riktig `APP_YTELSE`
- [ ] `types/Soknadsdata.ts` med per-steg typer (ikke BaseSøknadsdata)
- [ ] `formValuesToSøknadsdata` med full mapping for hvert foregående skjema-steg
- [ ] `context/AppContext.tsx` med app-spesifikke felt
- [ ] `i18n/nb.ts` med `application.title` og `step.<id>.title` per steg
- [ ] `i18n/index.tsx` med `applicationIntlMessages`
- [ ] `pages/velkommen/VelkommenPage.tsx` med `SøknadVelkommenPage`
- [ ] `pages/kvittering/KvitteringPage.tsx` med `SøknadKvitteringPage`
- [ ] `pages/index.ts` og `steps/index.ts` som barrel-eksport
- [ ] `app/Soknad.tsx` med `SøknadProvider` og `SøknadStepGuard`
- [ ] `App.tsx` med `SøknadAppProvider` og `SøknadDataWrapper`
- [ ] `veiledningForSøkereUnder18År` er vurdert og eksplisitt satt på `SøknadInitialDataLoader` når søknaden skal støtte søkere under 18 år
- [ ] Appens Storybook viser alle helsider brukeren kan møte, også loading, tilgang, tjenestestatus og feilsider fra fellespakkene
- [ ] `appStatusConfig` og `useLanguageSelector` er koblet til env, ikke hardkodet
- [ ] `Dockerfile` har samme images og struktur som `apps/omsorgspengesoknad-v2`; bare `APP` og `SCOPE` er appspesifikke
- [ ] `pnpm check:types` passerer
