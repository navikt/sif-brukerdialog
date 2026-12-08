---
name: sif-soknad-modify-step
type: action
description: Legg til nye spørsmål/felter i et eksisterende steg i en søknadsapp som bruker @sif/soknad-app og @sif/rhf.
---

# sif-soknad-modify-step

## Bruk når

- Bruker ber om å legge til et nytt spørsmål i et **eksisterende** steg.
- Bruker vil legge til en checkbox-liste, radiogruppe, tekstfelt, datepicker eller annet i et steg som allerede finnes.
- Bruker nevner betinget visning ("vis bare hvis …", "følgespørsmål").

## Leveranse

- Oppdatert `types.ts` — nye felter i `FormValues`
- Oppdatert `<Prefix>Steg.tsx` — nye skjemakomponenter med validering
- Oppdatert `<prefix>StegUtils.ts` — mapping for nye felter
- Oppdatert `i18n/nb.ts` og `nn.ts` — labels og valideringsmeldinger
- Oppdatert `Soknadsdata` og `formValuesToSoknadsdata` ved behov

## Avgrensning

- **Kun** endring av eksisterende steg — for å opprette helt nytt steg → bruk `sif-soknad-add-step`.
- For ren tekst/i18n-endring uten nye felter → bruk `sif-intl`.
- For API-henting → bruk `sif-api`.
- For datoer og tidssoner → bruk `sif-date-handling`.
- For filvedlegg → bruk `sif-soknad-vedlegg-step`.

## Arbeidsmodus

**Agenten trenger KUN å lese steget som skal endres.** Les disse filene:

1. `src/app/steps/<steg>/types.ts` — eksisterende felter og typer
2. `src/app/steps/<steg>/<Prefix>Steg.tsx` — eksisterende steg med skjema
3. `src/app/steps/<steg>/<prefix>StegUtils.ts` — eksisterende mapping
4. `src/app/steps/<steg>/i18n/nb.ts` — eksisterende tekster
5. `src/app/types/Soknadsdata.ts` — eksisterende søknadsdatatype
6. `src/app/steps/<steg>/i18n/nn.ts` — hvis steget allerede har separat nynorsk-fil
7. Konverteringen som `SøknadProvider` bruker, hvis endringen påvirker mappingen

Ikke les andre steg eller utforsk mappestruktur utover dette.

Hvis `types.ts` har en `FormFields`-enum, behold den når endringen ellers ikke gjelder feltnavn. Bruk direkte feltnavn i ny kode.

## Struktur med FormLayout

Bruk `FormLayout`-komponentene etter den semantiske rollen deres:

- `FormLayout.Content` gir spacing mellom seksjoner og andre toppnivådeler.
- `FormLayout.Section` gir en navngitt seksjon semantisk `<section>` og overskrift.
- `FormLayout.Questions` gir spacing mellom flere spørsmål eller mellom et spørsmål og relatert innhold.
- Ikke bruk `FormLayout.Sections` i ny v2-kode. `FormLayout.Content` gir samme spacing.

```tsx
<FormLayout.Content>
    <FormLayout.Section title={text('steg.<prefix>.seksjonTittel')}>
        <FormLayout.Questions>
            <EksisterendeSpørsmål />
            {visNyttSpørsmål && <NyttSpørsmål />}
        </FormLayout.Questions>
    </FormLayout.Section>
</FormLayout.Content>
```

En spørsmålsfil skal bare inneholde selve spørsmålet: feltbinding, label, validering og feltets beskrivelse. Den skal ikke inneholde overskrift, `FormLayout.Questions`, `FormLayout.Section`, stegflyt eller meldinger som hører til gruppen. Steget eier dette. Et nytt betinget spørsmål skal ligge i en egen fil, og steget eier `watch`, `clearErrors` og vilkåret for visning.

Er steget delt opp i `seksjoner/` og `spørsmål/` (store steg med flere seksjoner), legger du det nye spørsmålet inline i seksjonen eller gruppen det hører til. Lag ikke en egen fil med mindre spørsmålet gjenbrukes eller har egen logikk. Se «Store steg med flere seksjoner» i `sif-soknad-add-step`.

---

## Paneler fra @sif/soknad-forms

Når en søknad porteres til nytt format, bruk ferdige paneler fra `@sif/soknad-forms` fremfor å implementere tilsvarende logikk manuelt. Panelene er typesikre, RHF-baserte og inneholder korrekt visning og i18n.

| Panel                        | Beskrivelse                                                          | Viktige props                                                                   |
| ---------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `VelgRegistrertBarnPanel<T>` | Radiogruppe for valg av registrert barn med fødselsdato og kildeinfo | `name`, `registrerteBarn`, `inkluderAnnetBarn?`, `annetBarnLabel?`, `validate?` |

Eksporterte konstanter:

- `ANNET_BARN = 'annetBarn'` — verdien som settes i skjemaet når bruker velger "annet barn"

Bruksmønster:

```tsx
import { ANNET_BARN, VelgRegistrertBarnPanel } from '@sif/soknad-forms';

<VelgRegistrertBarnPanel<MyFormValues>
    name="barnetSøknadenGjelder"
    registrerteBarn={registrerteBarn}
    inkluderAnnetBarn={true}
    validate={validateField('barnetSøknadenGjelder', getRequiredFieldValidator())}
/>;
```

Ved migrering fra gammel `VelgBarnFormPart` (fra `@navikt/sif-common-forms-ds`): erstatt den alltid med `VelgRegistrertBarnPanel`. Legg til `@sif/soknad-forms` i `dependencies` hvis det mangler i app-ens `package.json`.

---

## Komponentkatalog

`createSifFormComponents<T>()` fra `@sif/rhf` gir disse komponentene:

| Komponent         | Bruksområde                 | Verditype i FormValues | Validator                                                  |
| ----------------- | --------------------------- | ---------------------- | ---------------------------------------------------------- |
| `YesOrNoQuestion` | Ja/nei-spørsmål             | `YesOrNo`              | `getYesOrNoValidator()`                                    |
| `CheckboxGroup`   | Flervalg med checkboxer     | `string[]` / `enum[]`  | `getListValidator({ required: true })`                     |
| `RadioGroup`      | Enkeltvalg med radioknapper | `string` / `enum`      | `getRequiredFieldValidator()`                              |
| `TextField`       | Fritekstfelt                | `string`               | `getStringValidator({ required: true })`                   |
| `Textarea`        | Lengre fritekst             | `string`               | `getStringValidator({ required: true, maxLength })`        |
| `NumberInput`     | Tallfelt                    | `string`               | `getNumberValidator({ required: true })`                   |
| `Datepicker`      | Datovelger                  | `string`               | `getDateValidator()`                                       |
| `DateRangePicker` | Fra/til-datoperiode         | `string` (per felt)    | `getDateValidator()` per felt + `validate`-prop på gruppen |
| `Select`          | Nedtrekksliste              | `string`               | `getRequiredFieldValidator()`                              |
| `Checkbox`        | Enkelt avkrysningsboks      | `boolean`              | `getCheckedValidator()`                                    |

Alle validatorer importeres fra `@sif/validation`.

## Validering

`useSifValidate(scope)` tar inn et **scope** (f.eks. `'barnForm'`) og returnerer `validateField(fieldName, validator)`. Denne genererer i18n-nøkkel for feilmelding:

```
<scope>.validation.<fieldName>.<errorCode>
```

**Scope-konvensjon:** Bruk `<prefix>Form` der `<prefix>` er lowerCamelCase av stegets domenenavn (f.eks. `barnForm`, `bostedForm`, `andreYtelserForm`).

Eksempler på error-koder fra `@sif/validation`:

| Validator                   | Feilkode(r)                                                                                                        |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `getYesOrNoValidator`       | `yesOrNoIsUnanswered`                                                                                              |
| `getListValidator`          | `listIsEmpty`, `listHasTooFewItems`, `listHasTooManyItems`                                                         |
| `getRequiredFieldValidator` | `noValue`                                                                                                          |
| `getStringValidator`        | `stringHasNoValue`, `stringIsTooShort`, `stringIsTooLong`                                                          |
| `getCheckedValidator`       | `notChecked`                                                                                                       |
| `getDateValidator`          | `dateHasNoValue`, `dateHasInvalidFormat`, `dateIsBeforeMin`, `dateIsAfterMax`                                      |
| `getFødselsnummerValidator` | `fødselsnummerHasNoValue`, `fødselsnummerIsNot11Chars`, `fødselsnummerIsInvalid`, `fødselsnummerAsHnrIsNotAllowed` |

**Viktig:** Bruk alltid de eksakte feilkodene fra validatorens enum — ikke dikk opp egne. Feil kode → valideringsmelding vises aldri. Du finner alle koder i `packages/core/sif-validation/src/get*Validator.ts` via `enum Validate*Error`.

### DateRangePicker-validering

For `DateRangePicker` brukes `getDateValidator` per felt — **ikke** `getDateRangeValidator`. `SifDateRangePicker` håndterer cross-field min/max automatisk. Cross-field validering (fom > tom) legges i `validate`-prop på gruppen:

```tsx
<DateRangePicker
    name="periode"
    legend={text('...')}
    validate={validateField('periode', ({ fromDate, toDate }) => {
        if (fromDate && toDate && fromDate > toDate) return 'fromDateIsAfterToDate';
    })}
    fromInputProps={{
        name: 'fom',
        validate: validateField(
            'fom',
            getDateValidator({ required: true, min: minDate, max: maxDate }),
            (errorCode) => {
                if (errorCode === 'dateIsBeforeMin' && minDate) return { dato: sifIntl.date(minDate, 'compact') };
                if (errorCode === 'dateIsAfterMax' && maxDate) return { dato: sifIntl.date(maxDate, 'compact') };
            },
        ),
    }}
    toInputProps={{
        name: 'tom',
        validate: validateField(
            'tom',
            getDateValidator({ required: true, min: minDate, max: maxDate }),
            (errorCode) => {
                if (errorCode === 'dateIsBeforeMin' && minDate) return { dato: sifIntl.date(minDate, 'compact') };
                if (errorCode === 'dateIsAfterMax' && maxDate) return { dato: sifIntl.date(maxDate, 'compact') };
            },
        ),
    }}
/>
```

Valideringsnøkler i `i18n/nb.ts` **må** matche dette mønsteret:

```ts
// scope = 'andreYtelserForm', felt = 'andreYtelser', feilkode = 'listIsEmpty':
'andreYtelserForm.validation.andreYtelser.listIsEmpty': 'Du må velge minst én ytelse',
```

---

## Steg-for-steg

### 1. Bestem feltdetaljer

Fra brukerens beskrivelse, bestem:

- **Feltnavn** (`lowerCamelCase`) — f.eks. `andreYtelser`
- **Felttype** — velg fra komponentkatalogen over
- **Verdier** (for CheckboxGroup/RadioGroup) — lag en enum
- **Betinget visning?** — vises feltet alltid, eller kun basert på et annet felt?
- **Valideringsregel** — hvilken validator + ev. options

### 2. Oppdater `types.ts`

#### Legg til verdienum (for CheckboxGroup/RadioGroup)

```ts
export enum <EnumNavn> {
    VERDI_1 = 'VERDI_1',
    VERDI_2 = 'VERDI_2',
    // ...
}
```

#### Valgfri opprydding av `FormFields`-enum

Hvis oppgaven uttrykkelig inkluderer å forenkle feltnavn, og `types.ts` har `export enum <Prefix>FormFields`:

1. Bytt `[<Prefix>FormFields.felt]?: …` til `felt?: …` i `FormValues`.
2. Bytt alle `<Prefix>FormFields.felt` i steget til `'felt'` (`name="felt"` i JSX).
3. Slett enumen og importene av den. Søk etter `<Prefix>FormFields` i hele appen, også stories, tester og `mock/`.
4. Strengverdiene skal være uendret — i18n-nøkler og mellomlagrede verdier avhenger av dem.

Ikke gjør oppryddingen som automatisk sideoppgave når brukerens mål er å endre funksjonalitet. En eksisterende enum er ikke en feil i appens ryggmarg.

#### Utvid FormValues-interface

```ts
export interface <Prefix>FormValues extends StepFormValues {
    eksisterendeFelt?: YesOrNo;
    nyttFelt?: <EnumNavn>[]; // ← legg til
}
```

### 3. Oppdater `i18n/nb.ts`

Legg til tekster for spørsmålet, hvert alternativ og valideringsfeil:

```ts
export const <prefix>StegMessages_nb = {
    // eksisterende nøkler...
    '<prefix>Steg.spørsmål.<felt>': '<spørsmålstekst>',
    '<prefix>Steg.<felt>.<ENUM_VERDI_1>': '<visningstekst>',
    '<prefix>Steg.<felt>.<ENUM_VERDI_2>': '<visningstekst>',
    '<prefix>Form.validation.<felt>.<feilkode>': '<valideringstekst>',
};
```

> For nøkkelstruktur-konvensjoner, ICU-parametre (`{param}`, `plural`) og bruk av `<AppText>` vs. `text()`-hook → se `sif-intl`.

### 4. Oppdater eller opprett `i18n/nn.ts`

Start med å spre `nb` og la nynorsk-oversettelse gjøres manuelt av utvikler i etterkant:

```ts
import { <prefix>StegMessages_nb } from './nb';

export const <prefix>StegMessages_nn: Record<keyof typeof <prefix>StegMessages_nb, string> = {
    ...<prefix>StegMessages_nb,
};
```

> Ikke oversett tekstene automatisk. TypeScript sikrer full nøkkeldekning via `Record<keyof typeof ..._nb, string>`.

### 5. Oppdater `Soknadsdata.ts`

Utvid søknadsdatatypen med det nye feltet:

```ts
export type <Prefix>Søknadsdata = {
    eksisterendeFelt: boolean;
    nyttFelt?: <EnumNavn>[];  // ← legg til (optional hvis betinget)
};
```

### 6. Oppdater `<prefix>StegUtils.ts`

#### `toFormValues` — map søknadsdata → skjemaverdier

Legg til mapping av det nye feltet. For array-felt:

```ts
return {
    eksisterendeFelt: søknadsdata.eksisterendeFelt ? YesOrNo.YES : YesOrNo.NO,
    nyttFelt: søknadsdata.nyttFelt, // ← legg til
};
```

#### `toSøknadsdata` — map skjemaverdier → søknadsdata

Håndter betinget logikk (nullstill felt hvis forutsetning ikke er oppfylt):

```ts
return {
    eksisterendeFelt: data.eksisterendeFelt === YesOrNo.YES,
    nyttFelt: data.eksisterendeFelt === YesOrNo.YES
        ? data.nyttFelt as <EnumNavn>[] | undefined
        : undefined,  // ← rydd opp når betingelse ikke er oppfylt
};
```

### 7. Oppdater `<Prefix>Steg.tsx`

#### a) Utvid destructuring fra `createSifFormComponents`

```ts
const { YesOrNoQuestion, CheckboxGroup } = createSifFormComponents<<Prefix>FormValues>();
```

#### b) Legg til import av ny validator

```ts
import { getListValidator, getYesOrNoValidator } from '@sif/validation';
```

#### c) Oppgi scope til `useSifValidate`

```ts
const { validateField } = useSifValidate('<prefix>Form');
```

Scope-en bestemmer prefixen i valideringsnøkkelen: `<prefix>Form.validation.<felt>.<feilkode>`.

#### d) Legg til watch for betinget visning (hvis relevant)

Skjemaet settes opp med `useSøknadStepForm` — det finnes ingen `useSøknadRhfForm`-hook:

```ts
const { methods, onSubmit } = useSøknadStepForm<<Prefix>Søknadsdata, <Prefix>FormValues>({
    stepId,
    toFormValues: to<Prefix>FormValues,
    toSøknadsdata: to<Prefix>Søknadsdata,
});
const triggerFelt = methods.watch('eksisterendeFelt');
```

Skal skjulte felt fjernes fra verdiene, send `formOptions: { shouldUnregister: true }` (se `MedlemskapSteg` i `aktivitetspenger-soknad`).

#### d) Legg til komponent i JSX

For betinget visning, wrap i en betingelse:

```tsx
<FormLayout.Questions>
    <YesOrNoQuestion ... />
    {triggerFelt === YesOrNo.YES && (
        <CheckboxGroup
            name="nyttFelt"
            legend={text('<prefix>Steg.spørsmål.<felt>')}
            validate={validateField(
                'nyttFelt',
                getListValidator({ required: true }),
            )}
            checkboxes={[
                { value: <EnumNavn>.VERDI_1, label: text('<prefix>Steg.<felt>.VERDI_1') },
                { value: <EnumNavn>.VERDI_2, label: text('<prefix>Steg.<felt>.VERDI_2') },
            ]}
        />
    )}
</FormLayout.Questions>
```

### 8. Verifiser

Kjør `pnpm --filter <app> lint:tsc` (eller `check:types` der det finnes) i app-workspacet.

---

## Betinget visning — mønster

Bruk `methods.watch()` for å observere et annet felt, og vis det nye feltet betinget med vanlig `&&`-rendering:

```tsx
const feltVerdi = methods.watch('triggerFelt');

// I JSX — ett felt:
{feltVerdi === YesOrNo.YES && (
    <NyKomponent ... />
)}

// Flere felt som gruppe — bruk fragment, ikke FormLayout.Questions:
{feltVerdi === YesOrNo.YES && (
    <>
        <FeltA ... />
        <FeltB ... />
    </>
)}
```

`FormLayout.Questions` er ikke nødvendig rundt betinget innhold — gapet styres av den ytre `FormLayout.Questions`.

I `toSøknadsdata`, sett avhengige felter til `undefined` når betingelsen ikke er oppfylt:

```ts
nyttFelt: data.triggerFelt === YesOrNo.YES ? data.nyttFelt : undefined,
```

### Feilmeldinger på betingede felter

Når felter skjules (unmountes) beholdes feilmeldinger i RHF sin form state. Rydd opp med `clearErrors` i en `useEffect`:

```tsx
useEffect(() => {
    if (feltVerdi !== YesOrNo.YES) {
        methods.clearErrors(['nyttFelt']);
    }
}, [feltVerdi]);
```

### Meldinger og annonsering for skjermlesere

Velg komponent ut fra hva som utløser meldingen, ikke ut fra fargen:

| Behov | Komponent | Annonsering |
| --- | --- | --- |
| Statisk info, og feil som vises når siden lastes | `SifInfoCard` | Ingen |
| Tilleggsinfo rett etter et valg i skjemaet | `SifInfoCard` med `&&`, rett etter feltet | Ingen |
| Tilleggsinfo et annet sted enn rett etter feltet, som skal annonseres | `AriaLiveRegion politeness="polite"` rundt `SifInfoCard` | `polite` |
| Feil eller advarsel som oppstår etter en handling | `SifAlert` | `role="alert"` |

Tilleggsinfo rett etter feltet trenger ikke annonseres. Brukeren treffer den når hen leser eller tabber videre. Bruk `FormLayout.QuestionRelatedMessage` fra `@sif/soknad-ui` for å trekke meldingen visuelt nærmere spørsmålet:

```tsx
<YesOrNoQuestion name={...} ... />
{feltVerdi === YesOrNo.NO && (
    <FormLayout.QuestionRelatedMessage>
        <SifInfoCard>...</SifInfoCard>
    </FormLayout.QuestionRelatedMessage>
)}
```

Regler:

- `AriaLiveRegion` må alltid rendres og styres med `visible`. En live region som monteres samtidig med innholdet, blir ikke annonsert pålitelig.
- `SifAlert` monteres betinget og skal ikke ligge i en `AriaLiveRegion` (gir dobbel opplesing). Endre `key` hvis samme feil skal annonseres på nytt.
- Bruk ikke `LocalAlert`. `SifAlert` gir samme annonsering med vår layout.

**Komponentvalg ved migrering:** Sjekk hvilken status og presentasjon v1 bruker på tilsvarende melding, og velg etter tabellen over. Bruk `InlineMessage` når den gamle løsningen var inline. Ikke gjett. Finn meldingskomponenten i v1 (gjerne under `alert/`-mappe i steget) og bevar betydningen.

```
# Eksempel fra v1-mappestruktur:
steps/om-barnet/alert/IkkeKroniskEllerFuksjonshemningAlert.tsx → SifInfoCard
steps/om-barnet/alert/TrengerIkkeSøkeForBarnAlert.tsx         → SifInfoCard
steps/oppsummering/alert/UgyldigSøknadAlert.tsx               → SifAlert variant="error"
```

---

## Sjekkliste

- [ ] `types.ts` — evt. verdienum og nytt felt i `FormValues`
- [ ] `i18n/nb.ts` — spørsmålstekst, alternativ-labels, valideringsmelding
- [ ] `i18n/nn.ts` — opprettet eller oppdatert med nynorsk (typed mot `nb`)
- [ ] `Soknadsdata.ts` — nytt felt i søknadsdatatype
- [ ] `*StegUtils.ts` — mapping begge veier, med opprydding av betingede felter
- [ ] `*Steg.tsx` — ny komponent, evt. betinget visning, riktig validator
- [ ] `lint:tsc` passerer
