---
name: sif-soknad-add-step
type: action
description: Legg til et nytt steg i en søknadsapp som bruker @sif/soknad-app og @sif/rhf — oppretter alle filer og oppdaterer config/routing/i18n.
---

# sif-soknad-add-step

## Bruk når

- Bruker ber om å legge til et nytt steg/side i søknaden.
- Bruker ber eksplisitt om et nytt spørsmål eller skjema som skal ligge på en egen side / i et eget steg.

## Leveranse

- `src/app/steps/<steg>/types.ts` — `FormValues` (uten `FormFields`-enum, se `sif-soknad-setup` → «Feltnavn uten `FormFields`-enum»)
- `src/app/steps/<steg>/<Prefix>Steg.tsx` — steget med `SøknadStep` og skjemaet
- `src/app/steps/<steg>/<prefix>StegUtils.ts` — mapping mellom FormValues og søknadsdata
- `src/app/steps/<steg>/__tests__/<prefix>StegUtils.test.ts` — tester av mappingen når den har logikk
- `src/app/steps/<steg>/i18n/nb.ts` og `nn.ts` — tekster og valideringsmeldinger
- Oppdatert `SoknadStepId`, `soknadStepConfig`, `Soknadsdata`, appens konvertering av skjemaverdier, `steps/index.ts` og i18n-aggregering

### Tester

En v2-app har to testlag:

- Vitest tester rene funksjoner som mapping, cleanup og validering. Testene ligger i `__tests__/*.test.ts`.
- Playwright tester oppførsel i nettleseren, for eksempel betinget visning, feilmeldinger og svar som beholdes. Trengs andre testdata, lag et nytt MSW-scenario.

Ikke skriv komponenttester (`*.test.tsx`) for steg eller komponenter i appen. Slike tester må mocke `@sif/soknad-app` og API-et og setter verdier med `setValue` i stedet for å klikke. De tester derfor ikke det brukeren møter, og de er tunge å lese. Komponenttester med Testing Library hører hjemme i `packages/core`, der det ikke finnes en app å kjøre Playwright mot.

## Avgrensning

- **Kun** scaffold og kobling — ikke domenelogikk, API-kall eller avansert UI.
- Stegets innhold utvides etter at grunnstrukturen er på plass.
- For oppsett av selve setup-laget (context, store, hooks) → bruk `sif-soknad-setup`.
- For oppsett av `Soknad.tsx`, `VelkommenPage`, `KvitteringPage` og `steps/index.ts` → bruk `sif-soknad-setup` (seksjonen "Routing shell og pages").
- For i18n-konvensjoner utover det som dekkes her → bruk `sif-intl`.
- For datoer og tidssoner → bruk `sif-date-handling`.
- For filvedlegg → bruk `sif-soknad-vedlegg-step`.

## Arbeidsmodus

**Agenten skal ikke utforske kodebasen bredt.** Les kun filene som er nødvendige for å plassere steget riktig i den aktuelle appen:

1. `src/app/types/SoknadStepId.ts` — eksisterende steg-IDer
2. `src/app/setup/soknadStepConfig.ts` — stepConfig og stepOrder
3. `src/app/i18n/nb.ts` — eksisterende i18n-nøkler og aggregering
4. `src/app/types/Soknadsdata.ts` — eksisterende søknadsdatatype
5. Filen som leverer `formValuesToSøknadsdata` til `SøknadProvider` — kan ligge i `utils/` eller være en hook
6. `src/app/steps/index.ts` og `src/app/Soknad.tsx` — eksporterer steg og ruter dem her

Ikke les andre steg-mapper eller gjør generell utforsking utover dette med mindre appen faktisk avviker fra standardoppsettet.

### Struktur med FormLayout

Bruk `FormLayout`-komponentene etter den semantiske rollen deres:

- `FormLayout.Content` gir spacing mellom seksjoner og andre toppnivådeler.
- `FormLayout.Section` gir en navngitt seksjon semantisk `<section>` og overskrift.
- `FormLayout.Questions` gir spacing mellom flere spørsmål eller mellom et spørsmål og relatert innhold.
- Ikke bruk `FormLayout.Sections` i ny v2-kode. `FormLayout.Content` gir samme spacing.

```tsx
<FormLayout.Content>
    <FormLayout.Section title={text('steg.<prefix>.seksjonTittel')}>
        <FormLayout.Questions>
            <HarSvarSpørsmål />
            {harSvar && <BetingetSpørsmål />}
        </FormLayout.Questions>
    </FormLayout.Section>
</FormLayout.Content>
```

Når spørsmål skilles ut i egne filer, skal filen bare inneholde selve spørsmålet:

- feltbinding, label, validering og feltets beskrivelse
- ingen `FormLayout.Questions`, `FormLayout.Section` eller overskrift
- ingen stegflyt, synlighetsregel eller melding som gjelder flere spørsmål

Steget eier rekkefølge, grupper, overskrifter, synlighet og meldinger utenfor feltet.

Betingete spørsmål skal også ligge i egne filer, én fil per skjemaelement. Steget (eller en gruppekomponent) eier `watch`, `clearErrors` og vilkåret for visning.

### Store steg med flere seksjoner

Regelen om én fil per skjemaelement gjelder små steg. Når et steg har flere seksjoner og mange avhengige spørsmål, gir den mange små filer med gjentatt `watch` og props, og flyten blir vanskelig å følge. Del da opp etter det brukeren ser:

```
<prefix>/
  <Prefix>Steg.tsx      ← veileder og seksjonene i rekkefølge
  seksjoner/            ← én fil per FormLayout.Section, eier overskrift, intro og spørsmålene sine
  spørsmål/             ← spørsmålsgrupper som gjenbrukes eller har egen logikk
  info/                 ← lange statiske tekster eller tekster som brukes flere steder
```

- En seksjonsfil eier overskriften, introteksten og spørsmålene sine. Korte intro- og veiledertekster som bare brukes ett sted, skal ligge inline og ikke i egne filer.
- Skill ut i `spørsmål/` bare når gruppen brukes flere steder eller har egen logikk som ellers skjuler flyten i seksjonen. En slik gruppe kan inneholde `FormLayout.Questions` og `FormLayout.Panel`.
- Bruk ett navnemønster: `*Seksjon` for seksjoner og `*Spørsmål` for grupper. Ikke bruk `Part` eller `parts/`.

Referanse: `apps/pleiepenger-sykt-barn-v2/src/app/steps/arbeidssituasjon`.

Bruker steget noe fra `@sif/soknad-forms` eller `@sif/validation`, skal pakken stå direkte i appens `package.json`.

### Steg 1 — Bestem navnekonvensjoner

Utled navnene fra brukerens beskrivelse. Alle navn er konsekvente:

- `<Prefix>` = PascalCase (f.eks. `Periode`)
- `<prefix>` = lowerCamelCase (f.eks. `periode`)

| Konsept                 | Eksempel (for «Periode») |
| ----------------------- | ------------------------ |
| `StepId` enum-verdi     | `PERIODE`                |
| `StepId` string-verdi   | `'periode'`              |
| Mappename               | `periode`                |
| Route                   | `'periode'`              |
| Komponentprefix         | `Periode`                |
| Utils-filnavn           | `periodeStegUtils.ts`    |
| i18n-prefix             | `'periodeSteg'`          |
| i18n steg-tittel nøkkel | `'step.periode.title'`   |

I malene under brukes `<felt>` som plassholder for det **konkrete feltnavnet** du velger (f.eks. `harPeriode`, `harArbeid`). Det er lowerCamelCase og velges basert på hva spørsmålet handler om. Erstatt alle forekomster av `<felt>` med dette navnet, akkurat som `<Prefix>`/`<prefix>` erstattes med stegnavnet.

**Posisjon i stepOrder:** Plasser steget der brukeren ber om det. Hvis brukeren sier «førstesteg», legg det først. Hvis ingen posisjon er angitt, legg det sist før `OPPSUMMERING`.

### Steg 1a — Sjekk om paneler fra @sif/soknad-forms kan brukes

Før du bygger UI fra bunnen: sjekk om steget handler om noe `@sif/soknad-forms` allerede dekker.

| Steg handler om                                                   | Bruk panel                |
| ----------------------------------------------------------------- | ------------------------- |
| Valg av registrert barn (radiogruppe med fødselsdato + kildeinfo) | `VelgRegistrertBarnPanel` |

Hvis et panel passer: importer det og bruk `ANNET_BARN`-konstanten fra samme pakke i stedet for å definere den lokalt.

```tsx
import { ANNET_BARN, VelgRegistrertBarnPanel } from '@sif/soknad-forms';
```

Eksporter `ANNET_BARN` fra `types.ts` via re-eksport hvis andre filer i steget trenger den:

```ts
import { ANNET_BARN } from '@sif/soknad-forms';
export { ANNET_BARN };
```

---

### Steg 1b — Kartlegg betingelseslogikken fra v1 (ved migrering)

Hvis steget porteres fra en eksisterende app: **les v1-skjemakomponenten FØR du skriver kode.** Finn filen som heter `<Prefix>Form.tsx` eller tilsvarende i kildeappen.

Kartlegg eksplisitt:

```
felt A → alltid synlig
felt B → synlig når felt A === YES
felt C → synlig når felt B === NO
melding X → synlig når felt A === NO
```

Sjekk spesielt inversjonsfeil — det er den vanligste feilen ved portering:

| v1-kode             | Feil v2-kode       | Riktig v2-kode      |
| ------------------- | ------------------ | ------------------- |
| `kronisk === YES`   | `kronisk === NO`   | `kronisk === YES`   |
| `harBarn === false` | `harBarn === true` | `harBarn === false` |

Skriv ned kartleggingen som kommentarer øverst i `<Prefix>Steg.tsx` eller som lokale variabler med selvforklarende navn, og verifiser mot v1 før du leverer.

### Steg 1c — API-typer fra k9-brukerdialog-prosessering-api

Pakken `@sif/k9-brukerdialog-prosessering-api` re-eksporterer typer fra mange ytelser. Bruk **alltid** ytelse-spesifikk subpath — ikke flat import fra rot.

```ts
// ✅ Riktig — omsorgspenger-spesifikk Barn og søknadstype
import { omsorgspenger } from '@sif/k9-brukerdialog-prosessering-api';
export type SøknadApiData = omsorgspenger.OmsorgspengerKroniskSyktBarnSøknad;

// ❌ Feil — henter fra legacy client/types.gen.ts som har andre (feil) typer
import { OmsorgspengerKroniskSyktBarnSøknad } from '@sif/k9-brukerdialog-prosessering-api';
```

Tilgjengelige subpaths: `omsorgspenger`, `aktivitetspenger`, `ungdomsytelse`, `ettersendelse`, `omsorgspenger-aleneomsorg`, o.l. — se `src/index.ts` i pakken.

Samme prinsipp gjelder controllers i `sendSoknad.ts`:

```ts
// ✅
await omsorgspenger.OmsorgspengerUtvidetRettController.innsendingOmsorgspengerKroniskSyktBarnSøknad(...)
```

### Steg 2 — Opprett nye filer

Opprett 5 filer under `src/app/steps/<mappename>/`:

#### `types.ts`

```ts
import { YesOrNo } from '@sif/rhf';

export interface <Prefix>FormValues {
    <felt>?: YesOrNo;
}
```

> For andre felttyper enn YesOrNo, bruk `string`, `boolean`, osv. etter behov. Ikke lag `FormFields`-enum — RHF typesjekker `name` mot `FormValues`.

#### `<prefix>StegUtils.ts`

```ts
import { <Prefix>Søknadsdata } from '@app/types/Soknadsdata';
import { YesOrNo } from '@sif/rhf';

import { <Prefix>FormValues } from './types';

export const to<Prefix>FormValues = (
    søknadsdata: <Prefix>Søknadsdata | undefined,
): Partial<<Prefix>FormValues> => {
    if (søknadsdata?.<felt> === undefined) return {};
    return {
        <felt>: søknadsdata.<felt> ? YesOrNo.YES : YesOrNo.NO,
    };
};

export const to<Prefix>Søknadsdata = (data: <Prefix>FormValues): <Prefix>Søknadsdata => ({
    <felt>: data.<felt> === YesOrNo.YES,
});
```

#### `i18n/nb.ts`

```ts
export const <prefix>StegMessages_nb = {
    '<prefix>Steg.spørsmål.<felt>': '<spørsmålstekst>',
    '<prefix>Form.validation.<felt>.yesOrNoIsUnanswered': '<valideringstekst>',
};
```

> **Valideringsnøkkel-format:** `{scope}.validation.{felt}.{errorCode}` — der `scope` er strengen sendt til `useSifValidate('<prefix>Form')` og `errorCode` er enum-verdien fra validatoren (f.eks. `notChecked`, `yesOrNoIsUnanswered`). Nøkkelen må finnes i i18n-filene, ellers vises raw key i UI.

#### `i18n/nn.ts`

Start med å spre `nb`. Nynorsk-oversettelse gjøres manuelt av utvikler i etterkant:

```ts
import { <prefix>StegMessages_nb } from './nb';

export const <prefix>StegMessages_nn: Record<keyof typeof <prefix>StegMessages_nb, string> = {
    ...<prefix>StegMessages_nb,
};
```

> For nøkkelstruktur-konvensjoner, ICU-parametre og `<AppText>` vs. `text()`-hook → se `sif-intl`.

#### `<Prefix>Steg.tsx`

```tsx
import { useAppIntl } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { <Prefix>Søknadsdata } from '@app/types/Soknadsdata';
import { getYesOrNoValidator } from '@sif/validation';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';

import { to<Prefix>FormValues, to<Prefix>Søknadsdata } from './<prefix>StegUtils';
import { <Prefix>FormValues } from './types';

const { YesOrNoQuestion } = createSifFormComponents<<Prefix>FormValues>();

const stepId = SøknadStepId.<STEP_ID>;

export const <Prefix>Steg = () => {
    const { validateField } = useSifValidate('<prefix>Form');
    const { text } = useAppIntl();

    const { methods, onSubmit } = useSøknadStepForm<<Prefix>Søknadsdata, <Prefix>FormValues>({
        stepId,
        toFormValues: to<Prefix>FormValues,
        toSøknadsdata: to<Prefix>Søknadsdata,
    });

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <YesOrNoQuestion
                    name="<felt>"
                    legend={text('<prefix>Steg.spørsmål.<felt>')}
                    validate={validateField('<felt>', getYesOrNoValidator())}
                />
            </SøknadStepForm>
        </SøknadStep>
    );
};
```

Steget og skjemaet ligger i samme fil. Ikke lag en egen `<Prefix>Form.tsx` med en tynn `Steg`-wrapper rundt: `SøknadStepForm` krever stegkonteksten fra `SøknadStep`, og skjemaet trenger i tillegg appkontekst, store, utkastkontekst, router og i18n. Et utskilt skjema kan derfor ikke vises i Storybook eller testes uten at hele rammeverket er satt opp. Tidlige returer, for eksempel en laster, skal også pakkes inn i `SøknadStep`.

`useSøknadStepForm` setter opp `useForm`, startverdier fra utkast eller lagret data, lagring ved unmount og `onSubmit` med `commit`. Kan `to<Prefix>Søknadsdata` returnere `undefined`, kaster hooken ved submit. Steget skal ikke ha egen `throw`. Trenger mappingen appdata, send en lambda: `toSøknadsdata: (values) => to<Prefix>Søknadsdata(values, registrerteBarn)`. Bruk `useStepData` og `useForm` direkte bare når startverdiene ikke kan lages med `toFormValues(lagretData)` (se `sif-soknad-app`).

### Steg 3 — Oppdater eksisterende filer

Disse endringene er mekaniske og følger samme mønster for hvert steg:

#### 1. `src/app/types/SoknadStepId.ts`

Legg til ny enum-verdi. Plasser den i riktig rekkefølge (f.eks. først = førstesteg).

#### 2. `src/app/setup/soknadStepConfig.ts`

Legg til i `søknadStepConfig`:

```ts
[SøknadStepId.<STEP_ID>]: {
    route: '<mappename>',
    isCompleted: (s) => s[SøknadStepId.<STEP_ID>] !== undefined,
},
```

> **Route-strenger må ikke inneholde norske bokstaver (æ, ø, å).** Bruk ASCII-ekvivalenter: `legeerklaring` (ikke `legeerklæring`), `delt-bosted` osv. Norske tegn i URL-path bryter routing i nettlesere.

**Betingede steg** som bare skal vises for noen brukere bruker `isIncluded`:

```ts
[SøknadStepId.DELT_BOSTED]: {
    route: 'delt-bosted',
    isIncluded: (s) => s[SøknadStepId.OM_BARNET]?.sammeAdresse === BarnSammeAdresse.JA_DELT_BOSTED,
    isCompleted: (s) => s[SøknadStepId.DELT_BOSTED] !== undefined,
},
```

`søknadStepOrder` skal alltid inneholde **alle** steg inkl. betingede — `isIncluded` filtrerer dynamisk basert på søknadsdata. Ikke bruk manuell `getSøknadStepOrder`-funksjon.

Legg til i `søknadStepOrder` på riktig posisjon.

#### 3. `src/app/types/Soknadsdata.ts`

Legg til type:

```ts
export type <Prefix>Søknadsdata = {
    <felt>: boolean;
};
```

Legg til i `Søknadsdata`-interface:

```ts
[SøknadStepId.<STEP_ID>]?: <Prefix>Søknadsdata;
```

#### 4. Appens `formValuesToSøknadsdata`-konvertering

Finn konverteringen via propen på `SøknadProvider`. Legg til full mapping for det nye steget etter kontrakten i `sif-soknad-setup` → «Konvertering fra skjemaverdier til søknadsdata». Hvis konverteringen er en hook, behold hook-kontrakten og dependency-listen.

```ts
case SøknadStepId.<STEP_ID>:
    return to<Prefix>Søknadsdata(formValues as unknown as <Prefix>FormValues);
```

#### 5. `src/app/i18n/nb.ts`

- Importer `<prefix>StegMessages_nb` fra stegets `i18n/nb.ts`
- Spread i `appMessages_nb`
- Legg til `'step.<stepId>.title': '<Stegtittel>'` — `<stepId>` er **string-verdien** i enumen (f.eks. `step.mitt-steg.title`), ikke enum-navnet

#### 6. `src/app/steps/index.ts`

Legg til eksport:

```ts
export { <Prefix>Steg } from './<mappename>/<Prefix>Steg';
```

#### 7. `src/app/Soknad.tsx`

- Importer `<Prefix>Steg` fra `'./steps'`
- Legg til Route inne i `/soknad`-gruppen:

```tsx
<Route path={søknadStepConfig[SøknadStepId.<STEP_ID>].route} element={<<Prefix>Steg />} />
```

### Steg 4 — Verifiser

Kjør `pnpm --filter <app> lint:tsc` (eller `check:types` der det finnes). Ingen feil = ferdig.

## Sjekkliste

- [ ] 5 nye filer opprettet (`types.ts`, `*StegUtils.ts`, `i18n/nb.ts`, `i18n/nn.ts`, `*Steg.tsx`)
- [ ] Mapping med logikk har tester i `__tests__/`
- [ ] Ingen komponenttester (`*.test.tsx`) for steget. Oppførsel er dekket i Playwright
- [ ] `SoknadStepId.ts` — ny enum-verdi
- [ ] `soknadStepConfig.ts` — config + stepOrder
- [ ] `Soknadsdata.ts` — type + interface-felt
- [ ] Appens `formValuesToSøknadsdata` — full mapping for steget
- [ ] `nb.ts` — import + spread + steg-tittel
- [ ] `steps/index.ts` — eksport
- [ ] `Soknad.tsx` — import + Route
- [ ] `lint:tsc` passerer
