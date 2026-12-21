# Gjennomgang av medlemskapssteget (v1 mot v2)

## Oppfølging

Medlemskapssteget bruker nå pakketekstene, med «Ok» som eneste lokale knappetekst. Søknadsdata lagrer `BostedUtland[]` direkte, som i pleiepengesøknaden for sykt barn. DTO-en sjekker ikke lenger datoene i oppholdene, fordi typen allerede sikrer ISO-datoer. Oppsummeringen har samme tekster og datoformat som før, og API-feltene er uendret. «Må avklares» står fortsatt åpent.

Mellomlagringsversjonen er ikke endret. Playwright-flyten lagrer et utkast med ett tidligere opphold i Bahamas og gjenopptar det. Deretter legger testen til et framtidig opphold og sjekker begge oppholdene i oppsummeringen og ved innsending.

## Opprinnelig gjennomgang

Rapporten sammenligner medlemskapssteget i `opplaringspenger-soknad-v2` med v1 (`opplaringspenger-soknad`). V1 bruker `MedlemskapForm` fra `@navikt/sif-common-forms-ds`, og v2 bruker `MedlemskapForm` fra `@sif/soknad-forms`. Referanse for v2-mønsteret er `pleiepenger-sykt-barn-v2/src/app/steps/medlemskap` (PSB-v2).

Steget følger v2-mønsteret. Komponenten er identisk med PSB-v2, og spørsmål, betingelser, validering og tekster i skjema og oppsummering er like v1. Avvikene ligger i appens egen tekstoverstyring og i søknadsdatamodellen. Appen kopierer 36 tekstnøkler fra pakken, men bare fem av dem avviker. To av de fem gjeninnfører en feil fra v1, og én brukes ikke. Søknadsdata beholder v1-modellen med `type` og egne datotyper. Det gir to mappingfunksjoner og flere casts som PSB-v2 klarer seg uten. Ingen tester eller mockdata dekker utenlandsopphold i v2.

## Må utbedres

Punktene er sortert etter prioritet.

1. **Overstyringen gjeninnfører en feil fra v1** (`steps/medlemskap/i18n/nb.ts:44, 48`, `nn.ts:46, 50`). `fom.dateIsBeforeMin` og `bosted.fromDateIsAfterToDate` gjelder startdatoen, men teksten ber brukeren velge «sluttdato». Pakken har rettet dette til «startdato». Fjern de to overstyringene, så brukes pakketeksten.
2. **Tekstoverstyringen dupliserer pakken.** Av 36 nøkler i `medlemskapStegMessages_nb/nn` er 31 ordrett like `@sif/soknad-forms`. De må vedlikeholdes på to steder, og endringer i pakken når ikke appen. PSB-v2 overstyrer bare nøklene som avviker. Behold bare nøklene som avviker:
   - `bostedUtland.dialog.leggTilKnapp` og `oppdaterKnapp` («Ok»). V1 hardkodet `submitButtonLabel="Ok"` i `BostedUtlandForm.tsx:105`, så «Ok» er riktig v1-tekst.
   - Se punkt 3 om `dialog.tittel`.
3. **`bostedUtland.dialog.tittel` brukes ikke** (`nb.ts:32`, `nn.ts:34`). `MedlemskapForm` sender `dialogTitle` («Utenlandsopphold siste/neste 12 måneder»), og `BostedUtlandDialog.tsx:46` bruker nøkkelen bare som reserve. Ingen andre steder i appen bruker `BostedUtlandListAndDialog`. Fjern overstyringen.
4. **Søknadsdatamodellen gir unødvendig mapping.** `MedlemskapSøknadsdata` (`types/Soknadsdata.ts:230–256`) har v1-diskriminatoren `type` og `Utenlandsopphold` med `string`-datoer. Det fører til:
   - `toBostedUtland` og `toUtenlandsopphold` med `as ISODate` (`medlemskapStegUtils.ts:6–21`)
   - `'utenlandsoppholdSiste12Mnd' in søknadsdata`-sjekker i både `toMedlemskapFormValues` og DTO-en (`soknadsdataToSoknadDTO.ts:275–281`)
   - `isISODate`-kontroll og cast til `opplaeringspenger.Bosted[]` i DTO-en (`:158–170`, `:405–406`)

   PSB-v2 lagrer `BostedUtland[]` og to boolske verdier direkte, og har ingen av disse. Vurder samme modell. `Utenlandsopphold` brukes også i kurssteget, så endringen må avgrenses til medlemskap eller tas samlet.
5. **Tester og mockdata mangler for utenlandsopphold.**
   - V2-Playwright (`playwright/utils/soknadsflyt.ts:86`) svarer bare nei på begge spørsmålene. V1 hadde et eget stegtest (`5.medlemskap.step.spec.ts`) med utenlandsopphold, og kontroll av oppsummeringen.
   - V1 hadde mellomlagring med `harBodd` og Bahamas (`playwright/mock-data/mellomlagringMock.ts:161`). V2 har ingen tilsvarende scenario.
   - Enhetstestene dekker ikke `harBodd` alene eller gjenopptak av utkast via `cleanupMedlemskapFormValues`.
6. **Oppsummeringen gjentar lista** (`steps/oppsummering/parts/MedlemskapOppsummering.tsx:34–48` og `:66–80`). Trekk ut én liste, som `UtenlandsoppholdListe` i `MedlemskapSummary` i pakken.

## Må avklares

- **Lokal oppsummering eller `MedlemskapSummary` fra pakken.** PSB-v2 bruker pakkekomponenten. Opplæringspenger har en lokal kopi fordi v1-tekstene er spørsmål («Har du bodd i utlandet i de siste 12 månedene?»), mens pakken har påstander («Har bodd i utlandet …»). Pakken formaterer også datoer kompakt, mens v1 og den lokale kopien bruker fullt format. Alternativet er pakkekomponenten med overstyrte `summary`-nøkler.
- **`shouldUnregister: true` har ingen effekt her** (`MedlemskapSteg.tsx:16`). Begge listene registreres med `useController` øverst i `MedlemskapForm`, så de avregistreres aldri. Ryddingen skjer i `useEffect` i pakken (`MedlemskapForm.tsx:50–64`) og i `cleanupMedlemskapFormValues` (både `fromDraft` og `toMedlemskapSøknadsdata`). PSB-v2 har samme oppsett, så valget gjelder begge appene.
- **Start og slutt på samme dato.** V1 satte `allowRangesToStartAndStopOnSameDate={false}`. V2-dialogen avviser bare start etter slutt, så ett døgns opphold er nå lov. Dette ligger i pakken.
- **Landnavn ved språkbytte.** V1 slo opp landnavn med språket ved innsending (`getMedlemskapApiDataFromSøknadsdata.ts:9`). V2 lagrer landnavnet når oppholdet legges til (`BostedUtlandDialogForm.tsx:43`). Bytter brukeren språk etterpå, sendes landnavnet på det første språket.
- **Stegtitler.** V1 hadde egen `stepIndicatorLabel` («Om medlemskap i folketrygden»). V2 har én tittel per steg. Gjelder alle steg og er trolig tilsiktet.

## Bekreftet og mistanker

Bekreftet ved kodelesing og tekstsammenligning (skript mot nb og nn):

- steget bruker `useSøknadStepForm`, `SøknadStep`, `SøknadStepForm` og felles `MedlemskapForm`, og er identisk med PSB-v2
- ingen legacy-importer, og alle `@sif/*`-pakker steget bruker er direkte avhengigheter
- spørsmål, hjelpetekster, listetitler, knappetekst og alle feilmeldinger i skjemaet er ordrett like v1 for nb og nn, med unntak av punkt 1
- tidsrommene er de samme som i v1: siste 12 måneder er fra ett år siden til i går, neste 12 måneder er fra i dag til om ett år
- validatorene er de samme som i v1: påkrevd ja/nei, minst ett opphold, ingen overlapp og opphold innenfor tidsrommet
- `toMedlemskapSøknadsdata` returnerer `undefined` når et spørsmål er ubesvart, og skjemavalideringen viser feil før det skjer
- et nei fjerner tilhørende opphold fra skjema, søknadsdata og DTO
- DTO-en har samme felt og verdier som v1 for alle fire kombinasjonene
- oppsummeringstekstene er ordrett like v1 for nb og nn
- steget er ikke avhengig av andre steg, og andre steg leser ikke medlemskap, så det trengs ingen invalidering
- `@sifSoknadForms.bostedUtlandForm.validation.tom.toDateIsBeforeFromDate` kan ikke utløses i v2-dialogen, fordi sluttdatoen valideres uten startdato. Gjelder pakken.

Mistanker som ikke er verifisert:

- Et utkast som gjenopptas en annen dag, kan inneholde opphold utenfor det nye tidsrommet. Valideringen kjører bare når brukeren sender inn steget, så slike opphold kan følge med i DTO-en. V1 har samme svakhet.
- Ved ugyldig dato i et lagret opphold blir hele DTO-en `undefined` (`soknadsdataToSoknadDTO.ts:279–281`), og innsendingen stopper uten melding om hvilket steg som er feil.

## Testresultat

- `cd apps/opplaringspenger-soknad-v2 && npx vitest run src/app/steps/medlemskap src/app/utils/__tests__/soknadsdataToSoknadDTO.test.ts`: 2 testfiler, 5 av 5 tester består. Testene dekker mapping og DTO, ikke UI.
- `cd packages/core/sif-soknad-forms && npx vitest run src/forms/medlemskap`: 2 testfiler, 5 av 5 tester består.
- Playwright er ikke kjørt.

## Scenarioer å teste manuelt eller i Playwright

- Ja på begge spørsmålene, med ett opphold i hver liste, og kontroll av oppsummering og request-body.
- Ja uten opphold, overlappende opphold og opphold utenfor tidsrommet: sjekk feilmeldingene.
- Startdato før tillatt dato: sjekk at feilmeldingen sier «startdato».
- Endre ja til nei etter at opphold er lagt til, gå videre og tilbake, og sjekk oppsummeringen.
- Gjenopptak fra mellomlagring med `harBodd`.
- Nynorsk: legg til opphold, bytt språk og sjekk landnavn i oppsummering og request-body.
- Opphold med samme start- og sluttdato.
