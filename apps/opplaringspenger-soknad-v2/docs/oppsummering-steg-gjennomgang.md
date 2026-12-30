# Gjennomgang av oppsummeringssteget (v1 mot v2)

## Status etter oppfølging

### Utbedret

- Frilansoppdrag vises med v1-teksten og samme spørring som arbeidssituasjonssteget.
- Relasjon til barnet viser «Mor», «Far», «Medmor» og «Fosterforelder».
- `useAppIntl`, `AppText` og nøkkelprefikset `oppsummeringSteg.*` brukes.
- Feiltilstanden har overskrift, brødtekst og «Start på nytt» med v1-tekstene.
- Bekreftelsen bruker `validateField`.
- Fødselsdatoen til barnet formateres med valgt språk.

### Gjenstår

- Varslene om manglende vedlegg ligger direkte i `FormLayout.Questions`, uten `AriaLiveRegion`. Statusmeldingen skal pakkes inn slik at skjermleseren oppdager den når vedleggskontrollen er ferdig.

### Åpne avklaringer

Punktene under «Åpne avklaringer» er fortsatt produkt- og designspørsmål.

API-feltene er uendret. `pnpm test` (51 av 51), `pnpm lint:tsc` og `pnpm lint:eslint` er grønne. Alle Playwright-testene er kjørt og passer.

## Opprinnelig gjennomgang

Rapporten sammenligner oppsummeringssteget i `opplaringspenger-soknad-v2` med v1 (`opplaringspenger-soknad`). Referanse for v2-mønsteret er skillen `sif-soknad-oppsummering` og oppsummeringen i `pleiepenger-sykt-barn-v2` (PSB-v2), `omsorgspengesoknad-v2`, `omsorgsdager-aleneomsorg-dialog-v2` og `ekstra-omsorgsdager-v2`.

Steget bygger på DTO-en og bruker `SøknadStep`, `SøknadStepForm` med `isFinalSubmit`, `useSendSøknad`, `useManglendeVedlegg` og `SøknadSubmitErrorAlert`. Seksjonene kommer i samme rekkefølge som i v1, og de fleste tekstene er ordrett like v1 for nb og nn. Avvikene ligger i tre områder. Steget har sitt eget i18n-oppsett i stedet for `useAppIntl`. Feiltilstanden og bekreftelsen følger ikke mønsteret i de andre v2-appene. Noe innhold fra v1 mangler eller vises annerledes: relasjon til barnet, frilansoppdrag og fraværsdagene.

## Opprinnelige utbedringspunkter og status

Punktene er sortert etter prioritet. Stier er relative til `src/app/steps/oppsummering/` når ikke annet står.

1. **Utbedret: frilansoppdrag vises ikke.** Oppdragene hentes og vises nå med v1-teksten.
2. **Utbedret: relasjon til barnet hadde andre tekster enn v1.** Oppsummeringen viser nå «Mor», «Far», «Medmor» og «Fosterforelder».
3. **Utbedret: eget i18n-oppsett i stedet for `useAppIntl`.**
   `useOppsummeringIntl` og `OppsummeringText` er fjernet. Steget og delkomponentene bruker nå `useAppIntl` og `AppText`, og nøklene har prefikset `oppsummeringSteg.*`.
4. **Utbedret: feiltilstanden manglet struktur og vei videre.** Feilvisningen har nå overskrift, brødtekst og «Start på nytt».
5. **Utbedret: bekreftelsen fulgte ikke v2-mønsteret.** Valideringen bruker nå `validateField`.
6. **Gjenstår: varsel om manglende vedlegg ligger utenfor en aria-live-region** (`OppsummeringSteg.tsx:143–165`). Varselet dukker opp når `useManglendeVedlegg` er ferdig, og skjermleseren får ikke beskjed. V1 pakket det inn i `<div aria-live="polite">`, og PSB-v2 bruker `AriaLiveRegion`.
7. **Utbedret: fødselsdato til barnet ble formatert uten språk.** Formatteringen sender nå med `locale`.

## Åpne avklaringer

- **Fraværsdagene grupperes per måned.** V1 grupperte dagene per uke, mens v2 grupperer dem per måned med en egen overskrift. Avklar om ukegrupperingen skal tilbake, eller dokumenter månedsgrupperingen som tilsiktet v2-avvik.
- **«Informasjon om fravær i perioden mangler».** V1 viste denne teksten når arbeidstid manglet for et arbeidsforhold. V2 får alltid `arbeidIPeriode` fra DTO-en, fordi `toArbeidsforhold` lager `HELT_FRAVÆR` med 0 timer når arbeidstid mangler (`utils/soknadsdataToSoknadDTO.ts:107–116`). V1 gjorde det samme i DTO-en, så teksten kunne trolig aldri vises i v1 heller. Avklar om den skal ut.
- **Frilanser og privat arbeidsgiver i fraværsseksjonen.** V1 hadde tittelen «Frilanser» og viste bare navnet for private arbeidsgivere. V2 bruker alltid «{navn} (organisasjonsnummer {organisasjonsnummer})». V2 tar bare med organisasjoner som ansettelsesforhold (`arbeidssituasjonStegUtils.ts:118`), så tittelen får ikke `undefined` i dag. Avklar om private arbeidsgivere bevisst er utelatt i v2. Det hører i så fall til arbeidssituasjonssteget.
- **Intro i `FormLayout.Guide`.** V1 har nøkkelen `steg.oppsummering.info` («Les gjennom oppsummeringen og sjekk at alt er riktig før du sender inn søknaden. …»), men bruker den ikke. PSB-v2 viser tilsvarende tekst i `FormLayout.Guide`. Avklar om v2 skal gjøre det samme.

## Avklart

- Ferie og utenlandsopphold vises ved ja og har samme utfallet som v1 fordi skjemaet krever minst ett element.
- Mapping og visning av selvstendig næringsdrivende følger søknadsdatamodellen og pakkemønsteret i v2.
- Utenlandsk næring og opptjening i utlandet bruker pakkens oppsummeringskomponenter. Dette er et tilsiktet v2-mønster.
- Medlemskap bruker `MedlemskapSummary` fra pakken. Den gjentatte lokale lista er fjernet.

## Bekreftet og mistanker

Bekreftet ved kodelesing og tekstsammenligning:

- seksjonene kommer i samme rekkefølge som i v1: søker, barn, kurs, arbeidssituasjon, fravær, medlemskap og dokumentasjon
- tekstene for kurs, arbeidssituasjon, fravær, medlemskap og dokumentasjon er ordrett like v1 for nb og nn, også de som har feil i v1 (dobbelt mellomrom i «Har  jobbet» i `nb.ts:52` og mellomrom til slutt i «Utenlandsopphold »)
- reisespørsmålet vises bare for perioder, som i v1, fordi `reise` bare settes ved `PERIODE` i begge DTO-ene
- innsendingsknappen er sperret når DTO-en mangler, mens vedleggssjekken pågår og når vedlegg mangler (`OppsummeringSteg.tsx:61`)
- rammeverket sperrer innsending når et tidligere steg er inkonsistent (`SøknadStepForm.tsx:57` i `@sif/soknad-app`), så v1-sjekken `hasInvalidSteps` er dekket
- ekstrasjekken `barnData && kursData && arbeidData && dokumentasjonData` (`OppsummeringSteg.tsx:89`) er alltid sann når `dto` finnes, fordi DTO-en returnerer `undefined` hvis en av dem mangler. Den trengs bare for typene.
- `SummaryEditFooter` er samme mønster som `omsorgspengesoknad-v2` bruker direkte i stegene

Mistanker som ikke er verifisert:

- Når DTO-en blir `undefined` av en ugyldig dato i ett steg, får brukeren ingen informasjon om hvilket steg som er feil. Punkt 4 gir en vei videre, men ikke årsaken.
- `dateFormatter.compact` for frilansdatoer og `dateShortMonthYear` for opptjening i utlandet gir trolig et annet format enn v1 (`prettifyApiDate` og `prettifyDateExtended`). Ikke sjekket i nettleser.

## Testresultat

- `cd apps/opplaringspenger-soknad-v2 && pnpm test`: 8 testfiler, 51 av 51 tester består. Ingen av dem tester oppsummeringskomponentene.
- `cd apps/opplaringspenger-soknad-v2 && pnpm lint:tsc`: ingen feil.
- Alle Playwright-testene er kjørt og passer. V2 har ingen egen test for oppsummeringsinnholdet. `soknadsflyt-og-innsending.spec.ts` og `dokumentasjon.spec.ts` går gjennom steget og sjekker request-body. V1 har `enkeltsteg/7.oppsummering.step.spec.ts`, som kontrollerer innholdet i oppsummeringen.

## Scenarioer å teste manuelt eller i Playwright

- Komplett søknad med alle seksjoner: sjekk tekstene mot v1 på bokmål og nynorsk.
- Søker med frilansoppdrag: sjekk at oppdragene vises i oppsummeringen.
- Annet barn med hver relasjon, også «Annet» med fritekst.
- Redusert fravær over flere måneder: sjekk lesbarheten i fraværslista.
- Manglende vedlegg: sjekk varselet, sperret knapp og at skjermleseren leser opp varselet.
- Ødelagt søknadsdata (for eksempel ugyldig dato i mellomlagring): sjekk feiltilstanden og veien videre.
- Send inn uten å bekrefte: sjekk feilmeldingen og fokus.
- Nynorsk: sjekk fødselsdato til barnet.
