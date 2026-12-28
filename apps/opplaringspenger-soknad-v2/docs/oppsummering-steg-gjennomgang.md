# Gjennomgang av oppsummeringssteget (v1 mot v2)

## Oppfølging

Alle punktene under «Må utbedres» er rettet. Steget bruker nå `useAppIntl` og `AppText`, og nøklene har prefikset `oppsummeringSteg.*`. Oppsummeringen viser frilansoppdrag med v1-teksten «Frilansoppdrag registrert i perioden:». Oppdragene hentes med samme spørring som arbeidssituasjonssteget. Relasjon til barnet viser «Mor», «Far», «Medmor» og «Fosterforelder» som i v1. Feiltilstanden har overskrift, brødtekst og «Start på nytt» med v1-tekstene. Bekreftelsen bruker `validateField`, og varselet om manglende vedlegg ligger i `AriaLiveRegion`. Fødselsdatoen til barnet formateres med valgt språk.

API-feltene er uendret. `pnpm test` (51 av 51), `pnpm lint:tsc` og `pnpm lint:eslint` er grønne. Playwright er ikke kjørt. «Må avklares» står fortsatt åpent.

## Opprinnelig gjennomgang

Rapporten sammenligner oppsummeringssteget i `opplaringspenger-soknad-v2` med v1 (`opplaringspenger-soknad`). Referanse for v2-mønsteret er skillen `sif-soknad-oppsummering` og oppsummeringen i `pleiepenger-sykt-barn-v2` (PSB-v2), `omsorgspengesoknad-v2`, `omsorgsdager-aleneomsorg-dialog-v2` og `ekstra-omsorgsdager-v2`.

Steget bygger på DTO-en og bruker `SøknadStep`, `SøknadStepForm` med `isFinalSubmit`, `useSendSøknad`, `useManglendeVedlegg` og `SøknadSubmitErrorAlert`. Seksjonene kommer i samme rekkefølge som i v1, og de fleste tekstene er ordrett like v1 for nb og nn. Avvikene ligger i tre områder. Steget har sitt eget i18n-oppsett i stedet for `useAppIntl`. Feiltilstanden og bekreftelsen følger ikke mønsteret i de andre v2-appene. Noe innhold fra v1 mangler eller vises annerledes: relasjon til barnet, frilansoppdrag og fraværsdagene.

## Må utbedres

Punktene er sortert etter prioritet. Stier er relative til `src/app/steps/oppsummering/` når ikke annet står.

1. **Frilansoppdrag vises ikke.** V1 viste «Frilansoppdrag registrert i perioden:» med navnet på hvert oppdrag (`arbeidssituasjon-summary/ArbeidssituasjonFrilansSummary.tsx`). V2 henter frilansoppdrag i arbeidssituasjonssteget (`steps/arbeidssituasjon/arbeidssituasjonStegUtils.ts:141`), men lagrer dem ikke i søknadsdata og viser dem ikke i `parts/ArbeidssituasjonOppsummering.tsx:130–170`. Brukeren ser da ikke opplysningene som avgjør om frilansspørsmålene ble stilt. PSB-v2 løser dette med `useFrilansoppdrag` (`useArbeidsgivere` + `syncArbeidsgivere`) i oppsummeringen.
2. **Relasjon til barnet har andre tekster enn v1** (`i18n/nb.ts:13–16`, `nn.ts` tilsvarende, brukt i `parts/BarnOppsummering.tsx:120`). V1 viste svaret som «Mor», «Far», «Medmor» og «Fosterforelder» (`omBarnetForm.relasjonTilBarnet.*`). V2 viser «Du er mor til barnet» og så videre. Tekstene er hentet fra v1-nøklene `steg.oppsummering.barnRelasjon.*`, som v1 definerer, men aldri bruker. Bruk v1-tekstene som faktisk vises.
3. **Eget i18n-oppsett i stedet for `useAppIntl`** (`i18n/index.tsx:13–18`).
   - `useOppsummeringIntl` og `OppsummeringText` dupliserer `useAppIntl` og `AppText`. Tekstene er allerede registrert i `app/i18n/nb.ts` og `nn.ts`, så de vanlige hookene virker.
   - `defaultMessage: messages[id]` skjuler manglende nøkler på nynorsk, fordi bokmålsteksten vises i stedet.
   - `values?: Record<string, any>` gir ingen typesjekk av parametere.
   - `OppsummeringSteg.tsx:40–41` bruker begge hookene, og `parts/DokumentasjonOppsummering.tsx` blander `AppText` og `OppsummeringText`.

   Fjern `i18n/index.tsx` og bruk `useAppIntl`/`AppText`. Vurder samtidig å gi nøklene prefikset `oppsummeringSteg.*`, som skillen og de andre v2-appene bruker.
4. **Feiltilstanden mangler struktur og vei videre** (`OppsummeringSteg.tsx:83–87`). Når `dto` er `undefined`, viser steget bare «Noe av informasjonen mangler» i et `SifInfoCard`. V1 viste en feilside med «Det oppstod en feil ved visningen av siden.» og «Hvis feilen vedvarer, kan du prøve å starte på nytt med et tom skjema.», og en knapp for å starte på nytt. `omsorgsdager-aleneomsorg-dialog-v2` og `ekstra-omsorgsdager-v2` har overskrift, brødtekst og restart-knapp. Bruk samme mønster og v1-tekstene (nn: «Det oppstod ein feil ved visninga av sida.» og «Dersom feilen held fram, kan du prøve å starte på nytt med eit tomt skjema.»).
5. **Bekreftelsen følger ikke v2-mønsteret** (`OppsummeringSteg.tsx:106–113`). Valideringen er en lambda med `getCheckedValidator` og en egen tekst. De andre v2-appene bruker `useSifValidate('oppsummeringForm').validateField(...)` med nøkkelen `oppsummeringForm.validation.bekrefterOpplysninger.notChecked`. Teksten «Du må bekrefte opplysningene» kan beholdes.
6. **Varsel om manglende vedlegg ligger utenfor en aria-live-region** (`OppsummeringSteg.tsx:114–123`). Varselet dukker opp når `useManglendeVedlegg` er ferdig, og skjermleseren får ikke beskjed. V1 pakket det inn i `<div aria-live="polite">`, og PSB-v2 bruker `AriaLiveRegion`.
7. **Fødselsdato til barnet formateres uten språk** (`parts/BarnOppsummering.tsx:48, 59`). `dateFormatter.full` uten `locale` gir bokmålsmåneder også på nynorsk. De andre delene sender `locale`.

## Må avklares

- **Fraværsdagene i en flat liste.** V1 grupperte dagene per måned med overskrift «MMMM YYYY» og viste hver dag som «mandag 01.01.2024: 3 timer 30 minutter» med `DurationText`. V2 viser én flat liste med `dayDateShortMonth` og egen ICU-tekst `oppsummering.fravær.tid` (`parts/ArbeidstidOppsummering.tsx:57–75`). Lange perioder blir tunge å lese. Avklar om månedsgrupperingen skal tilbake.
- **«Informasjon om fravær i perioden mangler».** V1 viste denne teksten når arbeidstid manglet for et arbeidsforhold. V2 får alltid `arbeidIPeriode` fra DTO-en, fordi `toArbeidsforhold` lager `HELT_FRAVÆR` med 0 timer når arbeidstid mangler (`utils/soknadsdataToSoknadDTO.ts:107–116`). V1 gjorde det samme i DTO-en, så teksten kunne trolig aldri vises i v1 heller. Avklar om den skal ut.
- **Frilanser og privat arbeidsgiver i fraværsseksjonen.** V1 hadde tittelen «Frilanser» og viste bare navnet for private arbeidsgivere. V2 bruker alltid «{navn} (organisasjonsnummer {organisasjonsnummer})». V2 tar bare med organisasjoner som ansettelsesforhold (`arbeidssituasjonStegUtils.ts:118`), så tittelen får ikke `undefined` i dag. Avklar om private arbeidsgivere bevisst er utelatt i v2. Det hører i så fall til arbeidssituasjonssteget.
- **Ferie og utenlandsopphold i perioden.** V1 viste lista når den hadde innhold. V2 viser den når brukeren har svart ja (`parts/KursOppsummering.tsx:104, 139`). Utfallet er likt så lenge skjemaet krever minst ett element ved ja.
- **Selvstendig næringsdrivende.** V2 mapper `SelvstendigVirksomhet` til pakkens `Virksomhet` med flere casts (`parts/ArbeidssituasjonOppsummering.tsx:16–30`) og viser den med `variant="expansion-card"` (`:217`). PSB-v2 lagrer `Virksomhet` direkte og bruker `variant="summary"`. Mappingen følger av søknadsdatamodellen, som er omtalt i rapporten for arbeidssituasjonssteget.
- **Utenlandsk næring og opptjening i utlandet.** V2 bruker `UtenlandskNæringFormSummaryAnswers` fra pakken, mens v1 hadde egen visning med «Navn: X» som tittel. Opptjening i utlandet er en nestet liste med `<strong>` i stedet for egne svarblokker. Trolig tilsiktet v2-endring, men sjekk tekstene mot v1.
- **Intro i `FormLayout.Guide`.** V1 har nøkkelen `steg.oppsummering.info` («Les gjennom oppsummeringen og sjekk at alt er riktig før du sender inn søknaden. …»), men bruker den ikke. PSB-v2 viser tilsvarende tekst i `FormLayout.Guide`. Avklar om v2 skal gjøre det samme.
- **Medlemskap.** Den lokale kopien gjentar lista over opphold. Dette er dekket i `medlemskap-steg-gjennomgang.md`, punkt 6 og «Må avklares».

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
- Playwright er ikke kjørt. V2 har ingen egen test for oppsummeringen. `soknadsflyt-og-innsending.spec.ts` og `dokumentasjon.spec.ts` går gjennom steget og sjekker request-body. V1 har `enkeltsteg/7.oppsummering.step.spec.ts`, som kontrollerer innholdet i oppsummeringen.

## Scenarioer å teste manuelt eller i Playwright

- Komplett søknad med alle seksjoner: sjekk tekstene mot v1 på bokmål og nynorsk.
- Søker med frilansoppdrag: sjekk at oppdragene vises i oppsummeringen.
- Annet barn med hver relasjon, også «Annet» med fritekst.
- Redusert fravær over flere måneder: sjekk lesbarheten i fraværslista.
- Manglende vedlegg: sjekk varselet, sperret knapp og at skjermleseren leser opp varselet.
- Ødelagt søknadsdata (for eksempel ugyldig dato i mellomlagring): sjekk feiltilstanden og veien videre.
- Send inn uten å bekrefte: sjekk feilmeldingen og fokus.
- Nynorsk: sjekk fødselsdato til barnet.
