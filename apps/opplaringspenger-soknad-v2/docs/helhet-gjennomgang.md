# Helhetlig gjennomgang av opplæringspenger v2

Gjennomgangen sammenligner `apps/opplaringspenger-soknad-v2` med v1 (`apps/opplaringspenger-soknad`). Commit `d8e775f59` («Opprydding») var utgangspunktet.

Stiforkortelser:

- **v2:** `apps/opplaringspenger-soknad-v2/src/app/`
- **v1:** `apps/opplaringspenger-soknad/src/app/`
- **F:** `packages/core/sif-soknad-forms/src/`

## Konklusjon

Alle fem funn som krevde retting, er rettet i koden. Typekontroll, ESLint og Vitest passerte etter rettingene. Nettlesertestene gjenstår.

Punktene under «Må avklares» står åpne, blant annet tekstene i medlemskapsoppsummeringen. Gjennomgangen fant ikke tap av opplysninger som inngår i DTO-kontrakten. Rammeverkets konsistenssjekk erstatter `hasInvalidSteps` fra v1.

### Kjøring av kontroller

Kjørt etter rettingene:

| Kommando | `apps/opplaringspenger-soknad-v2` | `packages/core/sif-soknad-forms` |
|---|---|---|
| `pnpm lint:tsc` | Bestått | Bestått |
| `pnpm lint:eslint` | Bestått | Bestått med én eksisterende `no-console`-advarsel i `ArbeidUtlandDialogForm.tsx` |
| `pnpm test` | 66 tester bestått i 9 filer | 55 tester bestått i 10 filer |
| `pnpm pw:build` | Bestått | Ikke aktuelt |

Utviklerens Playwright-kjøring passerte før rettingene. `pnpm pw:build` bygger testversjonen av appen, men kjører ikke nettlesertestene.

## Rettede funn

1. **Feilmelding ved for tidlig frilansstart.** Brukeren fikk en nøkkel-ID i stedet for en feilmelding ved datoer mer enn 50 år tilbake. `FrilansSeksjon.tsx:146-148` sender nå den formaterte minstedatoen til feilmeldingen på begge målformer. Datogrensen er uendret i v2 og fantes ikke i v1.
2. **Markering av reisedager utenfor perioden.** Den hardkodede tooltipen er fjernet. Ikonet vises fortsatt, og lenken får skjermlesertekst på valgt målform (`v2 steps/kurs/spørsmål/ReisedagerSpørsmål.tsx:127-136`).
3. **Samme reisespørsmål i steg og oppsummering.** Oppsummeringen bruker nå samme tekstnøkkel som kurssteget. Begge viser entall eller flertall ut fra antall perioder (`v2 steps/oppsummering/parts/KursOppsummering.tsx:63-64`).
4. **Feriekalenderen sperrer dagene mellom kursperiodene.** Før fikk brukeren først beskjed fra listevalideringen. Nå sender kurssteget `disabledDateRanges` til `FerieuttakListAndDialog`. Den delte dialogen bruker sperrene i begge kalenderfeltene, sammen med sperrene for andre ferieuttak. Apper som ikke sender propen, beholder samme oppførsel.
5. **Samme ID-prioritet for frilansoppdrag som i v1.** `arbeidssituasjonStegUtils.ts:141` prioriterer igjen `offentligIdent`, deretter `organisasjonsnummer` og til slutt `'ukjent'`. ID-en brukes som listenøkkel og sendes ikke i DTO-en.

## Tekstavvik

Tekster fra rammeverket er tatt med når v1 hadde egne app-tekster på samme sted.

| Nøkkel | Språk | v1-tekst | v2-tekst | Status |
|---|---|---|---|---|
| `steg.kurs.veileder.avsnitt.2` | nb | «… kompetansenter.» | «… kompetansesenter.» | Bekreftet. Skrivefeil rettet. |
| `steg.kurs.reiserUtenforKursdager.label` | nn | «Er nokon av dagane i perioden du søkjer for, berre reisedagar?» | Flertallsform med «periodane» | Steg og oppsummering bruker nå samme tekst. |
| `omBarnetSteg.spørsmål.relasjonTilBarnetBeskrivelse` | nn | «… pleier barnet.» | Uten punktum | Bekreftet. Dokumentert som bevisst. |
| `arbeidssituasjonForm.validation.*.yesOrNoIsUnanswered` (8 nøkler) | nb | «Du må svare på på om …» | «Du må svare på om …» | Bekreftet. Dobbeltord rettet. |
| `arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.*` (frilans) | nb, nn | `{jobber}` er alltid «jobber»/«jobbar» | «jobbet»/«jobba» når frilansforholdet er avsluttet | Bekreftet (`seksjoner/FrilansSeksjon.tsx:175-179`) |
| `ingenFraværConfirmation.heading` | nb, nn | Ingen overskrift | «Fravær» / «Fråvær frå jobb» | Bekreftet. Ny tekst (`steps/arbeidstid/ArbeidstidSteg.tsx:126`). |
| `legeerklæringSteg.vedleggSomSkalEttersendes.spm` | nn | «Hvilke vedlegg skal du ettersende?» (hardkodet bokmål) | «Kva vedlegg skal du ettersende?» | Bekreftet. Ny nynorsktekst. |
| `steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver.header` | nn | «Min arbeidsgiver vises ikke» (hardkodet bokmål) | «Arbeidsgivaren min visast ikkje» | Bekreftet. Ny nynorsktekst. |
| Medlemskap i oppsummeringen, siste 12 måneder | nb | «Har du bodd i utlandet i de siste 12 månedene?» | «Har bodd i utlandet i de siste 12 månedene» | Bekreftet. Nytt etter `d8e775f59` (`F forms/medlemskap/MedlemskapSummary.tsx:48`). |
| Medlemskap i oppsummeringen, neste 12 måneder | nb | «Skal du bo i utlandet i de neste 12 månedene?» | «Skal bo i utlandet i de neste 12 månedene» | Bekreftet (`MedlemskapSummary.tsx:66`) |
| Medlemskap i oppsummeringen, siste 12 måneder | nn | «Har du budd i utlandet dei siste 12 månadene?» | «Har budd i utlandet i dei siste 12 månadane» | Bekreftet |
| Medlemskap i oppsummeringen, neste 12 måneder | nn | «Skal du bu i utlandet dei neste 12 månadene?» | «Skal bu i utlandet i dei neste 12 månadane» | Bekreftet |
| Medlemskap i oppsummeringen, listeoverskrifter | nn | «Opphald i utlandet siste/neste 12 månader» | «Utanlandsopphald siste/neste 12 månadar» | Bekreftet. nb er lik. |
| Periode i medlemskapslisten | nb, nn | «1. januar 2021 - 3. februar 2021», land i eget element | «01.01.2021 - 03.02.2021: Sverige» | Bekreftet. Endret format (`MedlemskapSummary.tsx:18-22`). |
| `steg.kurs.reisedager.utenforSøknadsperioden` | nb, nn | Fantes ikke | «Reisedag er utenfor søknadsperioden» / «Reisedag er ikkje innanfor dagane du søkjer.» | Skjermlesertekst på begge målformer. |
| `arbeidssituasjonForm.validation.frilans.startdato.dateIsBeforeMin` | nb, nn | Ingen nedre grense | «Datoen kan ikke være før {dato}.» / «Datoen kan ikkje vera før {dato}.» | Feilmeldingen viser tidligste tillatte dato. |

Arvet ordrett fra v1, uten avvik:

- nb har parametre i `steg.kurs.validation.reisedager.outsideKursperioder` og `ferieuttak.outsideKursperioder`, men nn har dem ikke.
- `oppsummeringSteg.arbeid.opptjeningInfo` har samme tekst. Bare parameternavnene er endret. Den rå enum-verdien `opptjeningType.toLowerCase()` vises som i v1.
- `oppsummeringForm.validation.bekrefterOpplysninger.notChecked` og `legeerklæringSteg.skalEttersendeVedlegg.spm` er like.

### Tekster som mangler i v2

- `initialLoadError.text.1` og `initialLoadError.pageTitle`. v2 bruker feilteksten i `SøknadInitialDataLoader` fra rammeverket. Det er v2-konvensjon.
- `oppsummering.fraværIPeriode.jobberIPerioden.informasjonMangler`. v1 viste teksten når `arbeidIPeriode` manglet. I v2 gir det ingen DTO og feilkortet i oppsummeringen. Mistanke: tilstanden kan ikke nås.
- Disse kunne ikke nås i v1 heller og er riktig utelatt: `frilans.tittel.*`, `ingenFraværConfirmation.enkeltdag.*`, `dagerMedTid.uke`, `arbeidstidPeriode.timer`, `arbeidstidPeriode.iPerioden`, `apiDataValidation.omsorgsavtaleMangler` og ekstranøklene i `omBarnetFormMessages.tsx`.

### Nye tekster i v2

- Valideringer som er nye i v2:
  - `omBarnetForm.validation.barnetsFødselsdato.dateIsBeforeMin`
  - `steg.kurs.validation.opplæringsinstitusjon.stringIsTooLong`
  - `steg.kurs.validation.reisedager.duplicateDate`
- `oppsummeringSteg.fravær.tid` for timer og minutter. v1 brukte `DurationText`.
- Rammeverkets `@sifSoknadForms.enkeltdatoForm.validation.dato.*` i kursdagene. v1 manglet nøkkelen og viste nøkkel-id-en.

### Ubrukte og manglende nøkler

Ingen ubrukte nøkler. 98 nøkler har ikke bokstavelig bruk, men alle har et dynamisk kallsted. nb og nn har samme sett med nøkler.

`omBarnetForm.validation.relasjonTilBarnetBeskrivelse.stringIsTooLong` mangler fortsatt, som i v1. Feltet har `maxLength: 2000` (`steps/om-barnet/OmBarnetSteg.tsx:207-215`). Det er ikke kontrollert om brukeren kan utløse feilkoden.

### Formatering etter språk

Ingen feil i app-koden. Alle kall til `dateFormatter`, `prettifyDateExtended` og `getCountryName` sender med `locale`. v1 manglet `locale` flere steder, så v2 er bedre.

`F forms/medlemskap/MedlemskapSummary.tsx:20-21` kaller `dateFormatter.compact` uten `locale`. Formatet er numerisk og gir ingen synlig forskjell.

## Avvik i DTO

Backend-typen er `OpplæringspengerSøknad` i `packages/api/k9-brukerdialog-prosessering-api/src/generated/opplaeringspenger/types.gen.ts`. Seksjonen beskriver avvikene og foreslår ingen løsninger.

| Felt | v1-verdi | v2-verdi | Varianter som rammes | Går informasjon tapt? |
|---|---|---|---|---|
| `id` | Søknadens id | Utelatt | Alle | Usikker. Feltet finnes ikke i backend-typen. |
| `arbeidsgivere[].type`, `offentligIdent`, `ansattFom`, `ansattTom` | Sendes | Utelatt | Arbeidstaker | Usikker. Feltene finnes ikke i `ArbeidsgiverOlpWritable`. |
| `barn._type`, `barn._harFødselsnummer` | Sendes | Utelatt | Alle | Nei. Interne felt. |
| `arbeidIPeriode.enkeltdager` | Utelatt når det ikke er fravær med dager | Alltid med, `[]` når det ikke er dager | Arbeidstaker, frilans, selvstendig | Nei. Feltet er påkrevd i den genererte typen. |
| `selvstendigNæringsdrivende.virksomhet.tilOgMed` | `null` for pågående virksomhet | Utelatt | Selvstendig, pågående | Nei |
| `virksomhet.registrertIUtlandet.landnavn` | Alltid bokmål | Brukerens språk | Selvstendig registrert i utlandet, nynorsk | Nei |
| `landnavn` (utenlandsopphold under kurs) | Slås opp ved innsending | Slås opp ved hver endring i listen | Bruker som bytter språk underveis | Nei, men språket kan blandes |
| `landnavn` (opptjening i utlandet, utenlandsk næring) | Slås opp ved innsending | Slås opp når steget lagres | Som over | Nei, men språket kan blandes |
| `landnavn` (medlemskap) | Slås opp ved innsending | Slås opp når dialogen lagres | Som over | Nei, men språket kan blandes |
| `selvstendigNæringsdrivende.virksomhet.erNyoppstartet` | Beregnes ved innsending | Beregnes når steget lagres | Selvstendig nær grensen på fire år | Nei. Se feil i v1 under. |
| `kurs.kursholder.uuid` | Slås opp ved innsending | Slås opp når steget lagres | Alle | Nei. Mellomlagringen forkastes hvis institusjonen forsvinner. |
| `barn.aktørId`, `navn`, `fødselsdato` (registrert barn) | Slås opp ved innsending | Lagres når steget lagres | Registrert barn | Nei |
| `språk` | Alltid satt | DTO-en blir `undefined` for andre språk enn nb og nn, og innsending blokkeres | Ingen i praksis | Nei |
| `ettersendingAvVedlegg.skalEttersendeVedlegg` | Ubesvart blir `false` | Ubesvart gir ingen verdi | Ingen i praksis, spørsmålet er påkrevd | Nei |
| `utenlandsoppholdIPerioden.opphold[].isValid` | Utelatt | `true` | Utenlandsopphold under kurs | Nei |
| `ettersendingAvVedlegg.isValid` | Utelatt | `true` | Ettersending | Nei |
| `ettersendingAvVedlegg.beskrivelse` ved «nei» | Valgte kategorier sendes | Kategorier sendes ikke | Legeerklæring uten ettersending | Nei. Skjulte svar sendes ikke. |
| `ferieuttakIPerioden` ved «ja» og tom liste | v1 kaster feil og sender ikke | Tom liste | Ferie | Nei. Skjemaet hindrer tilstanden. |

Disse er like og ikke avvik:

- `barn.relasjonTilBarnetBeskrivelse` sendes bare for `ANNET` i begge versjoner.
- `fiskerErPåBladB: false` ved ubesvart, `reise: false` og `HELT_FRAVÆR` med `PT0H0M` settes i begge versjoner.
- `ferieuttakIPerioden` og `utenlandsoppholdIPerioden` med enkeltdager: begge versjoner mapper det som ligger i søknadsdata. v2 setter dem aldri i modus for enkeltdager.

Feil i v1 som v2 ikke har, til informasjon:

- Landnavn for selvstendig næringsdrivende er hardkodet til bokmål.
- `sort().reverse()` endrer søknadsdata.
- `erNyoppstartet` beregnes på nytt ved innsending. Ved grensen på fire år kan næringsinntekten falle bort.

## Må avklares

- **`inkluderAlleAnsettelsesperioder: true` sendes ved henting av arbeidsgivere.** v2 sender parameteren (`steps/arbeidssituasjon/ArbeidssituasjonSteg.tsx:37`). v1 sendte bare periode og `frilansoppdrag` (`packages/legacy/sif-common-api/src/api/services/arbeidsgivereService.ts:18`). pleiepenger-sykt-barn-v2 og endringsmelding-pleiepenger sender også `true`. Brukeren kan se flere arbeidsgivere eller ansettelser enn i v1.
- **Konsistenssjekken i v2 omfatter arbeidstid.** v1 holdt arbeidstid utenfor `invalidSteps`. v2 er strengere og sender brukeren til arbeidstidssteget når kursdatoene endres.
- **Medlemskap i oppsummeringen bruker rammeverkets tekster og datoformat.** Se tabellen under «Tekstavvik». Avklar om dette godtas som v2-konvensjon.

### Åpne punkter fra stegrapportene

- **Legeerklæring:** ny nynorsktekst «Kva vedlegg skal du ettersende?».
- **Arbeidstid:** ukekomponenten (`ArbeidIPeriodeUke`) skal portes til `packages/core`.

## Avklarte punkter

- Steg-ID-en for legeerklæring er `legeerklaering`. Mellomlagringsversjonen forblir `2`. V2-utkast som bruker den gamle ID-en, kan bli forkastet eller kreve ny opplasting av vedlegg. Dette er akseptert.
- Mellomlagringsgrunnlaget forblir antall registrerte barn, som i pleiepenger for sykt barn v2. Endringer i søkeropplysningene alene utløser ikke forkasting. Appen forkaster fortsatt utkast hvis den lagrede institusjonen ikke lenger finnes.
- Når brukeren fjerner avkryssingen for at barnet ikke har fødselsnummer eller D-nummer, setter appen fødselsdatoen og årsaken tilbake til de opprinnelige skjemaverdiene, som i v1.
- Feltet for kursholder beholder grensen på 100 tegn og egen feilmelding. V1 begrenset feltet til 90 tegn, mens validatoren tillot 100.
- Lenken til papirskjemaet går til bokmålsadressen på begge målformer, som i v1.

### Andre dokumenterte avvik

- Utkast fra v1 forkastes uten melding. Versjonen i v1 er tekst (`'1.0.0'`), i v2 tall. Gjenopptak fra v1 er ikke et krav.
- Fravær for selvstendig næringsdrivende stopper ved virksomhetens sluttdato (`steps/arbeidstid/arbeidstidStegUtils.ts:84-87`). Gir færre dager enn v1.

## Testdekning

DTO-testen (`utils/__tests__/soknadsdataToSoknadDTO.test.ts`) dekker frilans, selvstendig næringsdrivende, utenlandsk næring, opptjening i utlandet, ferie, utenlandsopphold, reise, medlemskap, ettersending, verneplikt, annet barn uten fødselsnummer og fravær for flyttede kursdager. Stegtestene dekker opprydding og mapping begge veier.

To tester låser tilstander som ikke kan oppstå:

- «sender enkeltdager med ferie og utenlandsopphold, uten kursperioder og reise» (`soknadsdataToSoknadDTO.test.ts` rundt linje 609). I modus for enkeltdager setter v2 aldri ferie eller utenlandsopphold.
- Testen rundt linje 556 har fødselsattest med årsaken `NYFØDT`. Fødselsattest lagres bare for `BARNET_BOR_I_UTLANDET`.

Mangler i DTO-testen:

- Registrert barn med `aktørId` og mellomnavn, og annet barn uten fødselsnummer med `BARNET_BOR_I_UTLANDET`.
- Flere arbeidsgivere, både pågående og avsluttede.
- Frilans som har sluttet og har arbeidstid, slik at sluttdato sendes. Frilans med `HELT_FRAVÆR` og `REDUSERT`.
- Selvstendig næringsdrivende med avsluttet virksomhet, registrert i utlandet, nyoppstartet, regnskapsfører, flere aktive virksomheter og fiske med «ja».
- Normaltid med desimal, for eksempel 37,5 timer i uka som gir `PT7H30M`.
- Medlemskap med bare «bodd» eller bare «skal bo».
- Utenlandsk næring med organisasjonsnummer.
- Kurs i periodemodus med «nei» på ferie og «nei» på utenlandsopphold.
- Sortering av ettersending med usortert testdata.
- Ugyldig dato og ugyldig språk.
- Landnavn på nynorsk i DTO-en.
- `harBekreftetOpplysninger`.

### Playwright-scenarioer du bør kjøre

Etter rettingene gjenstår `pnpm pw:run arbeidssituasjon.spec.ts kurssteg.spec.ts` fra appmappen. Den første testen sjekker at feilmeldingen viser tidligste frilansstart. Den andre sjekker at feriekalenderen sperrer en dag mellom to kursperioder og lar brukeren velge en dag innenfor perioden.

Kjør også `pnpm pw:run soknadsflyt-og-innsending.spec.ts` for å sjekke at fødselsdatoen nullstilles når brukeren fjerner avkryssingen for manglende fødselsnummer.

Ved full regresjonstest:

- `soknadsflyt-og-innsending.spec.ts`
- `kurssteg.spec.ts`
- `arbeidssituasjon.spec.ts`
- `medlemskap.spec.ts`
- `dokumentasjon.spec.ts`
- `gjenopptak.spec.ts`
- `velkomst-og-v1-utkast.spec.ts`
- `uu.spec.ts`

Disse variantene mangler e2e-dekning av payload:

- selvstendig næringsdrivende med virksomhet, også fiske og registrert i utlandet
- utenlandsk næring og opptjening i utlandet
- verneplikt
- frilans med sluttdato
- kombinasjoner av arbeidstaker, frilans og selvstendig
- ferie og utenlandsopphold i innsendt søknad
- innsending med enkeltdager
- annet barn med og uten fødselsnummer
- søknad på nynorsk
- manglende vedlegg som blokkerer innsending

## Verifisert uten avvik

- Ingen importer fra `packages/legacy`, `@navikt/sif-common-*` eller Formik, og ingen direkte `useIntl`.
- `SøknadAppProvider` har `appStatusConfig`, analytics og språkvelger. `SøknadInitialDataLoader` viser papirsøknad for brukere under 18 år.
- Varsler følger v2-mønstrene: `SifAlert` for helgevarsel og manglende vedlegg, `SifInfoCard` for verneplikt, DTO-feil og spørsmålsrelaterte meldinger. `SummaryEditFooter.tsx` er en liten lokal hjelper rundt `FormSummary.EditLink`, ikke en kopi av rammeverket.
- Rammeverkets konsistenssjekk erstatter `hasInvalidSteps` i v1. `SøknadStep` kaller `useCheckConsistency` (`packages/core/sif-soknad-app/src/components/SøknadStep.tsx:54`), `SøknadStepForm` sperrer innsending når steget er inkonsistent (`SøknadStepForm.tsx:57`), og `StepRouteGuard` sender brukeren til første ufullstendige steg.
- Gamle timer i arbeidstid etter endrede kursdatoer: `toArbeidstidFormValues` rydder mot gjeldende datoer (`steps/arbeidstid/arbeidstidStegUtils.ts:238-259`), og brukeren må lagre steget på nytt. Det tilsvarer `syncArbeidstidMedKursperioder` i v1. Forrige rapport var unøyaktig her.
- Spørsmålsrekkefølge og validering i om barnet og kurs. v2 retter to feil fra v1: reisedager blir ikke liggende når brukeren velger enkeltdager, og reise settes ikke til «nei» uten svar.
- Regler og opprydding i arbeidssituasjon, også regelen for verneplikt.
- Aktiviteter, validering og bekreftelsesdialog i arbeidstid. Regelen for når arbeidstidssteget vises, og stegrekkefølgen.
- Krav i medlemskap.
- Legeerklæring har samme spørsmål og validator som v1.
- Sperre og innhold i oppsummeringen.
- Kvitteringen har samme tekster som v1, Skyra og `UXArbeidstidTilFravær`. Lenker har `rel="noopener noreferrer"`. Adressen til Min side kommer fra env.
- Skjulte og slettede svar havner ikke i payloaden, og mappingen finner ikke på svar ut over det v1 gjør.

## Mistanker

- Overlappende ferie godtas (`error === 'overlap'` gir `true`). v1 gjør det samme.
- Konsistenssjekken bruker konteksten som er lagret i utkastet, og `checkConsistencyForSteps` svelger feil.
- Id-en for virksomhet bygges på nytt som `orgnr || navn`. To virksomheter uten organisasjonsnummer og med samme navn får samme id.
- `harHattInntektSomFrilanser` blir «ja» ved gjenopptak når spørsmålet var skjult på grunn av frilansoppdrag. v1 gjør det samme.

## Ikke kontrollert

- Payload fra en faktisk innsending i v1 og v2 for samme variant. Sammenligningen bygger på lesing av mapping og typer.
- Om backend bruker `id`, `type`, `ansattFom` og `ansattTom` fra v1-payloaden.
- Hvilken effekt `inkluderAlleAnsettelsesperioder` har på listen over arbeidsgivere.
- Om v2 har ekte brukere med mellomlagrede utkast.
- Om rammeverket forkaster utkastet når søkeren endres.
- Om Aksel Textarea med `maxLength` lar brukeren skrive mer enn 2000 tegn.
- Rammeverkets egne tekster i medlemskapsskjemaet og i feilsiden for innlasting.
- Visuell sjekk i nettleser.
