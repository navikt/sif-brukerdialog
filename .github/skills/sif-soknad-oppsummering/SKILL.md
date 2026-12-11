---
name: sif-soknad-oppsummering
type: action
description: Sett opp OppsummeringSteg i en v2-app — DTO-basert oppsummering med FormSummary, bekreftelsescheckbox og i18n-nøkler.
---

# sif-soknad-oppsummering

## Bruk når

Signalord: `oppsummering`, `OppsummeringSteg`, `sett opp oppsummering`, `ny oppsummering`, `oppsummeringsside`

## Leveranse

- Utfylt `OppsummeringSteg.tsx` med alle domeneseksjoner via `FormLayout.Summary`
- Tekster som samsvarer med v1-versjonen av samme søknad
- Fungerende bekreftelsescheckbox og innsending
- i18n-nøkler i `nb.ts` som dekker alle labels
- `soknadsdataToSøknadDTO.ts` hvis den ikke finnes fra før

## Avgrensning

- Primært `OppsummeringSteg.tsx` og tilhørende `i18n/nb.ts`
- Oppretter også `soknadsdataToSøknadDTO.ts` hvis den ikke finnes fra før
- Ikke lag en app-lokal `useSendSøknad`. Hooken ligger i `@sif/soknad-app`
- Ikke endre andre steg eller søknadsdata-typer
- For vedlegg: bruk komponenter fra `@sif/soknad-ui`, ikke fra gamle pakker (`@navikt/sif-common-core-ds` o.l.)
- For i18n-konvensjoner → bruk `sif-intl`.
- For lagring, opplasting og mapping av vedlegg → bruk `sif-soknad-vedlegg-step`.

---

## Arbeidsmodus

### Steg 1 — Les disse filene (kun disse)

1. `src/app/steps/oppsummering/OppsummeringSteg.tsx` — eksisterende skall
2. `src/app/steps/oppsummering/i18n/nb.ts` — eksisterende i18n-nøkler
3. `src/app/utils/soknadsdataToSoknadDTO.ts` — forstå DTO-strukturen (opprett om den ikke finnes)
4. `src/app/types/SoknadApiData.ts` — DTO-typen
5. `src/app/api/sendSoknad.ts` — API-kallet som sendes inn til `useSendSøknad`
6. Tilsvarende oppsummeringsfiler i v1-appen — for tekster og rekkefølge på seksjoner

**Les ikke** andre steg, setup-filer eller packages utover dette.

---

## Støttefiler som må finnes

Denne filen er en forutsetning for `OppsummeringSteg`. Opprett den om den ikke finnes fra før.

Innsendingen trenger ingen egen hook i appen. `useSendSøknad` fra `@sif/soknad-app` tar API-funksjonen som argument og eier mutasjonen, `onSøknadSendt`, analytics og feillogging. Se `sif-soknad-app` for hvorfor hooken er bygd slik.

**Ikke** kall `slettMellomlagring()` eller `setSøknadSendt()` manuelt i oppsummeringssteget. `onSøknadSendt` gjør begge deler, og `SøknadProvider` navigerer selv til `/kvittering`.

### `src/app/utils/soknadsdataToSoknadDTO.ts`

Mapper `Søknadsdata` + `Søker` + `språk` til `SøknadApiData` (minus `harBekreftetOpplysninger` som legges til ved innsending).

```ts
import { Søker } from '@sif/api/k9-brukerdialog-prosessering';

import { SøknadStepId } from '../types/SoknadStepId';
import { SøknadApiData } from '../types/SoknadApiData';
import { Søknadsdata } from '../types/Soknadsdata';

interface Params {
    søker: Søker;
    søknadsdata: Søknadsdata;
    språk: string;
}

export const søknadsdataToSøknadDTO = ({
    søker,
    søknadsdata,
    språk,
}: Params): Omit<SøknadApiData, 'harBekreftetOpplysninger'> | undefined => {
    const mittSteg = søknadsdata[SøknadStepId.MITT_STEG];
    if (!mittSteg) return undefined; // returner undefined om obligatoriske steg mangler

    // Vedlegg sendes som backend-URL-array (full API-URL, ikke bare ID):
    const vedlegg = søknadsdata[SøknadStepId.VEDLEGG]?.vedlegg.map((v) => v.backendUrl) ?? [];

    return {
        språk,
        søkerNorskIdent: søker.fødselsnummer,
        // ... map domenefeltene til API-kontrakten
        vedlegg,
    };
};
```

Viktige detaljer:

- Returner `undefined` om obligatoriske steg mangler i søknadsdata
- Vedlegg mappes til backend-URL-array: `.map(v => v.backendUrl)` — DTO-kontrakten forventer `string[]` med fulle API-URLer
- `backendUrl` er allerede satt på `PersistedVedlegg` av `toPersistedVedlegg` i steg-utils
- `harBekreftetOpplysninger` legges til separat i `OppsummeringSteg` ved innsending (ikke her)
- Optional steg (f.eks. DELT_BOSTED): bruk `?? undefined` eller `?? []` avhengig av API-feltet

### Steg 2 — Kartlegg DTO-felter

Les DTO-typen fra `SoknadApiData.ts` og `soknadsdataToSoknadDTO.ts`. Identifiser:

- Hvilke felter som alltid vises
- Hvilke felter som er optional (`?`) og skal vises betinget
- Hvilke felter som er boolean og skal vises som Ja/Nei
- Hvilke felter som er enum/union-type og trenger tekst-mapping

### Steg 3 — Hent tekstene fra v1

Finn oppsummeringstekstene i v1-appen (typisk `oppsummeringMessages.ts` eller tilsvarende). Bruk de **samme norske tekstene**, men med nye nøkkelprefikser i v2 (f.eks. `oppsummeringSteg.*` i stedet for `steg.oppsummering.*`).

---

## Struktur

Behold strukturen i den aktuelle appen. En liten oppsummering kan ligge samlet i én fil. Del opp i `parts/` når domeneseksjonene blir mange eller har uavhengig kompleksitet. Hoved-eksporten eier form og innsending.

```
OppsummeringSteg          ← hoved-eksport, form + submit-logikk
Om<Seksjon>Oppsummering   ← intern komponent per domeneseksjon
<Enum>Tekst               ← intern komponent for enum → tekst (se under)
```

---

## Prinsipper

### Enum → tekst: bruk komponent, ikke `text()`-funksjon

En funksjon som returnerer en `AppMessageKeys`-streng vil gi TypeScript-feil fordi switch-en ikke er exhaustiv for kompilatoren. Bruk i stedet en lokal komponent med `<AppText>`:

```tsx
const RelasjonTilBarnetTekst = ({ relasjon }: { relasjon: SøkersRelasjonTilBarnet }) => {
    switch (relasjon) {
        case SøkersRelasjonTilBarnet.MOR:
            return <AppText id="omBarnetSteg.relasjon.mor" />;
        case SøkersRelasjonTilBarnet.FAR:
            return <AppText id="omBarnetSteg.relasjon.far" />;
        // ... osv.
    }
};
```

### Vedlegg

Vis vedlegg som lenkeliste, ikke bare antall. Bruk `VedleggSummaryList` fra `@sif/soknad-ui/components` og les vedleggene fra `søknadsdata`, ikke fra DTO. Importer `PersistedVedlegg` fra `@sif/soknad-forms` for type-annotering.

Når gammel løsning brukte `Alert inline`, bruk `InlineMessage` fra Aksel.

```tsx
import { VedleggSummaryList } from '@sif/soknad-ui/components';

const legeerklæring = søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg ?? [];

{
    legeerklæring.length === 0 ? (
        <InlineMessage status="warning">
            <AppText id="oppsummeringSteg.vedlegg.ingenLastetOpp" />
        </InlineMessage>
    ) : (
        <VedleggSummaryList vedlegg={legeerklæring} />
    );
}
```

DTO-feltene inneholder backend-URLer (strenger). Lenkelista trenger `name`, `url` og gjerne `size`, og må derfor bruke `PersistedVedlegg[]` fra søknadsdata. `PersistedVedlegg` importeres fra `@sif/soknad-forms`.

Sjekk at vedleggene finnes i backend med `useManglendeVedlegg`, send `manglendeVedleggIder` til `VedleggSummaryList` og sperr submit mens sjekken pågår eller noe mangler. Se `sif-soknad-vedlegg-step`, punkt 8.

### Fritekstsvar fra bruker

Vis fritekstsvar fra textarea-elementer med `FritekstSvar` fra `@sif/soknad-ui/components`. Komponenten viser teksten som et sitat med innrykk og beholder linjeskift med `white-space: pre-wrap`. Den erstatter v1-mønsteret med `Sitat` rundt `TextareaSvar`.

```tsx
import { FritekstSvar } from '@sif/soknad-ui/components';

<FormSummary.Answer>
    <FormSummary.Label>Hva har endret seg?</FormSummary.Label>
    <FormSummary.Value>
        <FritekstSvar>{forklaring}</FritekstSvar>
    </FormSummary.Value>
</FormSummary.Answer>;
```

### Feil-tilstand

Hvis DTO ikke kan bygges (`dto === undefined`), vis `SifInfoCard`, sperr innsending og sett `isFinalSubmit`. Velg `warning` eller `error` etter appens faglige alvor, men behold statisk presentasjon uten live region.

```tsx
<SøknadStepForm
    stepId={stepId}
    methods={methods}
    onSubmit={onSubmit}
    isFinalSubmit={true}
    submitDisabled={!dto}>
```

```tsx
{
    !dto && (
        <SifInfoCard variant="warning">
            <VStack gap="space-8">
                <Heading level="2" size="small">
                    <AppText id="oppsummeringSteg.feil.tittel" />
                </Heading>
                <BodyLong>
                    <AppText id="oppsummeringSteg.feil.innhold" />
                </BodyLong>
            </VStack>
        </SifInfoCard>
    );
}
{
    dto && <FormLayout.Summary>{/* domeneseksjoner */}</FormLayout.Summary>;
}
```

`FormLayout.Summary` importeres fra `@sif/soknad-ui`.

### Hente søknadsdata og kontekst

Søknadsdata hentes med `useSøknadsdata<T>()` — ikke via `useSøknadAppContext`-storen direkte:

```tsx
import { useSøknadsdata } from '@sif/soknad-app';
const søknadsdata = useSøknadsdata<Søknadsdata>();
```

App-spesifikk data (søker, barn, kontoInfo) hentes via `useAppContext()` fra `@app/context/AppContext`. `useSøknadSendt` kalles ikke i steget — den brukes inne i `useSendSøknad`.

### i18n-nøkler

Nøkkelprefikset for oppsummeringssteget er `oppsummeringSteg.*`. Alltid inkluder:

- `oppsummeringSteg.bekrefterOpplysninger.label`
- `oppsummeringSteg.feil.tittel` + `oppsummeringSteg.feil.innhold`
- `oppsummeringForm.validation.bekrefterOpplysninger.notChecked`

### Innsendingsfeil

Feil fra `useSendSøknad` blir liggende i mutasjonens `error`-state (`sendSøknadError`) og rendres av steget. Hooken har allerede logget feilen. Appens `InnsendingFeiletAlert` kan lese ut ugyldige parametre med `getInvalidParametersFromApiError` og velge domenespesifikk eller generell tekst.

```tsx
import { SøknadStepForm, useSendSøknad } from '@sif/soknad-app';
import { useForm } from 'react-hook-form';

import { sendSøknad } from '../../api/sendSoknad';

const methods = useForm<FormValues>();
const { sendSøknad: send, sendSøknadError } = useSendSøknad(sendSøknad);

const onSubmit = (values: FormValues) => {
    if (dto && kanSendeInn) {
        send({ ...dto, harBekreftetOpplysninger: values.bekrefterOpplysninger });
    }
};

// I JSX:
{
    sendSøknadError && <InnsendingFeiletAlert error={sendSøknadError} />;
}
```

Les `harBekreftetOpplysninger` fra verdiene `onSubmit` får, ikke fra `watch`.

Deaktiver bekreftelsesboksen mens innsendingen pågår, slik at den ikke ser aktiv ut. Knappene og navigasjonen sperrer rammeverket selv:

```tsx
const innsendingPågår = useSøknadInnsendingPågår();

<Checkbox name="bekrefterOpplysninger" disabled={innsendingPågår} validate={...}>
```

`InnsendingFeiletAlert` bygger på `SøknadSubmitErrorAlert` fra `@sif/soknad-app`. Den rendrer `SifAlert variant="error"` og flytter fokus til varselet hver gang feilen endres. Uten `children` viser den `error.message`. Med `children` viser den domeneteksten:

```tsx
export const InnsendingFeiletAlert = ({ error }: Props) => {
    const erZodFeil = error.type === ApiErrorType.ZodValidationError;
    const invalidParameters = erZodFeil ? [] : getInvalidParametersFromApiError(error);

    return (
        <SøknadSubmitErrorAlert error={error}>
            <VStack gap="space-16">
                <Heading level="2" size="small">
                    <AppText id="oppsummeringSteg.innsendingFeilet.tittel" />
                </Heading>
                {invalidParameters ? renderFeilmelding(invalidParameters[0]) : error.message}
            </VStack>
        </SøknadSubmitErrorAlert>
    );
};
```

Trenger appen ingen domenetekst, bruk `<SøknadSubmitErrorAlert error={sendSøknadError} />` direkte. Ikke lag egen `ref` og fokuseffekt rundt `SifAlert`, og ikke bruk `LocalAlert` eller en generell `ErrorSummary` for denne tilstanden.

i18n-nøkler for innsendingsfeil (prefiks `oppsummeringSteg.innsendingFeilet.*`):

- `oppsummeringSteg.innsendingFeilet.tittel`
- Domenespesifikke feilmeldinger per `parameterName`
- Generelle fallback-tekster

---

## Verifisering mot v1

Etter at oppsummeringen er satt opp, sjekk at innhold og rekkefølge på seksjoner er identisk med v1:

- [ ] Alle seksjoner fra v1 er representert
- [ ] Betingede felt vises/skjules likt som i v1
- [ ] Tekster (labels, overskrifter) er ordrett like v1
- [ ] Bekreftelses-tekst er identisk med v1
- [ ] Feil-tilstand (`!dto`) vises korrekt
