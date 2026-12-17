---
name: sif-initial-data-loader
type: referanse
description: Mønster for å kombinere flere API-hooks til én asynkron laster (useInitialData + SøknadInitialDataLoader) i sif-soknad-apper.
---

# sif-initial-data-loader

## Bruk når

- Du oppretter en ny søknadsapp og trenger å bootstrappe initial data (søker, barn, kontonummer).
- Du legger til en ny datakilde i initial-dataflyten (ny hook i `useInitialData`).
- Du feilsøker hvorfor appen er stuck i loading eller viser feilside.

## Leveranse

- `src/useInitialData.ts`, som samler bootstrap-queries med `getSøknadInitialDataResult`
- Kobling til `App.tsx` via `SøknadDataWrapper` og `SøknadInitialDataLoader`

## Kildereferanser

- `packages/core/sif-soknad-app/src/initialData/getSøknadInitialDataResult.ts`
- `packages/core/sif-soknad-app/src/components/SøknadInitialDataLoader.tsx`
- `apps/aktivitetspenger-soknad/src/useInitialData.ts` (med valgfri query)
- `apps/omsorgspengesoknad-v2/src/useInitialData.ts`

## Anbefalt plassering

`useInitialData.ts` legges i `src/` (rot for appen), ikke i `src/app/`. Den kjøres før `AppContext` og `Soknad` initialiseres.

> **Merk:** Mellomlagring håndteres av `SøknadProvider` fra `@sif/soknad-app`. Ikke hent den i `useInitialData`. Skal mellomlagringen forkastes når oppstartsdata endres, send ikke-sensitive verdier fra initial data inn som `mellomlagringGrunnlag` (se `sif-soknad-setup` → «Mellomlagring»).

---

## Arkitektur

```
src/
    App.tsx                    ← SøknadAppProvider + SøknadDataWrapper
    useInitialData.ts          ← bootstrap-queries → getSøknadInitialDataResult
    app/
        context/AppContext.tsx ← app-spesifikk datakontekst
        Soknad.tsx             ← SøknadProvider (håndterer mellomlagring selv)
```

Rammeverket eier statuslogikken, sidene og loggingen. Appen eier bare hvilke queries som trengs og hvordan dataene formes.

| Status      | Kilde                                          | Rendres av `SøknadInitialDataLoader` |
| ----------- | ---------------------------------------------- | ------------------------------------ |
| `loading`   | En påkrevd eller valgfri query har `isLoading` | `LoadingPage`                        |
| `forbidden` | En påkrevd query feilet med 403 eller 451      | `IngenTilgangPage`                   |
| `error`     | En påkrevd query feilet, eller data mangler    | `InitialDataErrorPage` + logging     |
| `success`   | Alle påkrevde queries har data                 | `children(data)`                     |

`Søknad` mottar ikke props. Data leveres via `AppContext`.

---

## Del 1: `useInitialData`

```typescript
import { useRegistrerteBarn, useSøker } from '@sif/api/k9-brukerdialog-prosessering';
import { kontonummerFallback, useKontonummer } from '@sif/api/ung-deltakelse-opplyser-deltaker';
import { getSøknadInitialDataResult } from '@sif/soknad-app';

export const useInitialData = () => {
    const søker = useSøker();
    const registrerteBarn = useRegistrerteBarn();
    const kontonummer = useKontonummer(); // valgfri

    return getSøknadInitialDataResult(
        [søker, registrerteBarn] as const,
        ([søkerData, barn]) => ({
            søker: søkerData,
            barn,
            kontonummer: kontonummer.data ?? kontonummerFallback,
        }),
        [kontonummer],
    );
};
```

- **Påkrevde queries** (første argument): blokkerer loading, feil gir `forbidden` eller `error`, og `toData` får verdiene uten `undefined`. Bruk `as const` slik at tuppelen beholder typen per posisjon.
- **Valgfrie queries** (tredje argument): blokkerer loading, men feil ignoreres. Les `query.data` direkte i `toData` og bruk en fallback-verdi.
- Returtypen (`SøknadInitialDataResult<TData>`) utledes fra `toData`. Ikke definer egne `InitialData`- eller `InitialDataResult`-typer.

`getSøknadInitialDataResult` bruker `isLoading`, ikke `isPending`, slik at en query med `enabled: false` ikke gir evig lasting.

---

## Del 2: `SøknadDataWrapper` i `App.tsx`

```tsx
import { SøknadInitialDataLoader } from '@sif/soknad-app';

const SøknadDataWrapper = () => {
    const result = useInitialData();
    const { text } = useAppIntl();

    return (
        <SøknadInitialDataLoader applicationTitle={text('application.title')} result={result}>
            {(data) => (
                <AppContextProvider value={{ søker: data.søker, barn: data.barn }}>
                    <Søknad />
                </AppContextProvider>
            )}
        </SøknadInitialDataLoader>
    );
};
```

Sett `veiledningForSøkereUnder18År` i loaderen når søknaden skal vise veiledning for brukere under 18 år ved manglende tilgang. Valget er opt-in og skal være synlig i appens `App.tsx`:

```tsx
<SøknadInitialDataLoader
    applicationTitle={text('application.title')}
    result={result}
    veiledningForSøkereUnder18År={{ variant: 'kontaktOss' }}>
```

Bruk `{ variant: 'papirsøknad', papirsøknadUrl: '<URL>' }` når appen har et papirsøknadsskjema. Uten prop viser tilgangssiden den generelle meldingen, som før. Siden må ikke utlede alder fra tilgangsfeilen.

Appspesifikke sider som avhenger av data (for eksempel «ikke åpen ennå» eller «kan ikke søke»), avgjøres inne i render-funksjonen. Se `apps/aktivitetspenger-soknad/src/App.tsx`.

Ved `error` logger `SøknadInitialDataLoader` hver feil én gang via `appLogger`: Zod-feil, Axios-feil og øvrige feil skilles. Appen skal ikke logge initialdatafeil selv, og heller ikke skrive dem til `console`.

---

## Sjekkliste: legg til ny datakilde

1. Finn riktig hook i `@sif/api`. Se [sif-api](../sif-api/SKILL.md) for hook-tabell og klient-init.
2. Kall hooken i `useInitialData`.
3. Avgjør om datakilden er påkrevd eller valgfri:
    - Påkrevd: legg den til i tuppelen og destrukturer verdien i `toData`.
    - Valgfri: legg den til i tredje argument og bruk `query.data ?? fallback` i `toData`.
4. Eksponer feltet gjennom `AppContext`.

---

## Vanlige feil

| Feil                                | Diagnose                                                                                                    |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Appen er stuck i loading            | En query blir aldri ferdig. Sjekk at API-klienten er initialisert og at env-variabler er satt.              |
| Feilside vises selv om API svarer   | En påkrevd query har `isError: true` eller `data: undefined`. Se `fetchInitialData`-loggen fra `appLogger`. |
| `toData` får feil type per posisjon | Tuppelen mangler `as const`.                                                                                |
| Valgfri datakilde gir feilside      | Queryen ligger i påkrevd-tuppelen. Flytt den til tredje argument.                                           |
