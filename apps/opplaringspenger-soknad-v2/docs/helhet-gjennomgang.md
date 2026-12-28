# Helhetlig gjennomgang av opplæringspenger v2

Gjennomgangen sammenligner `apps/opplaringspenger-soknad-v2` med v1 (`apps/opplaringspenger-soknad`). Stegrapportene i `docs/*-steg-gjennomgang.md` er brukt som kontrollpunkter. Punkter som allerede er avklart der, gjentas ikke.

## Konklusjon

Flyt, stegbetingelser, opprydding av skjulte svar og mapping til innsendt søknad følger v1 for variantene som er kontrollert. Vi fant ingen feil som hindrer innsending eller sender feil data i vanlig, lineær flyt.

Gjennomgangen fant tre forhold som måtte utbedres, og alle er rettet. Flere avvik er avklart underveis. De er enten rettet etter v1, som er fasit der den har svaret, eller beholdt bevisst. Se «Status». Noen få punkter står igjen, se «Gjenstår».

Statusen er satt slik:

- **Bekreftet:** kodeveien er lest.
- **Mistanke:** sannsynlig ut fra koden, men ikke kjørt eller testet.
- **Ikke kontrollert:** står i egen seksjon nederst.

### Kjøring av kontroller

| Kommando | Resultat |
|---|---|
| `pnpm lint:tsc` | OK |
| `pnpm lint:eslint` | OK |
| `pnpm test` | OK (9 filer, 66 tester etter utbedringene) |
| Playwright | Kjørt av utvikler. Alle tester passerer etter utbedringene, også etter at oppsummeringen ble lagt om til DTO og dialogene fikk titlene fra v1. |

## Status

### Utbedret

- Kvitteringen viser Skyra og UX Signals som i v1. UX Signals vises ikke i Playwright.
- Varselet om manglende vedlegg ligger ikke lenger i `AriaLiveRegion`.
- Vernepliktinformasjonen vises som `SifInfoCard variant="warning"`.
- Helgevarselet for kursperioder er `SifAlert`.
- Informasjonen i ansatt- og selvstendigseksjonen ligger i `QuestionRelatedMessage`.
- Feilteksten for bekreftelse i oppsummeringen er den aktive teksten fra v1.
- Feilen når DTO ikke kan lages, vises som `variant="error"`.
- `antallInstitusjoner` er fjernet fra mellomlagringsgrunnlaget. Søknadsdata for kurs lagrer nå institusjonens uuid når brukeren velger fra listen. Mellomlagringen forkastes hvis institusjonen ikke finnes lenger, og DTO-en bruker den lagrede uuid-en.
- Oppsummeringen bygger på DTO. Søknadsdata brukes bare der DTO-en mangler det som skal vises: vedlegg (fødselsattester og legeerklæring), fordi DTO-en bare har URL-ene, og frilansoppdrag. Gjelder kurs, barn og virksomhet under selvstendig næringsdrivende.
- Dialogene for reisedager og ferie viser hjelpeteksten fra v1 i en `SifInfoCard`. `EnkeltdatoFormDialog` og `FerieuttakFormDialog` i `@sif/soknad-forms` har fått en valgfri `description`, og `FerieuttakListAndDialog` har fått `dialogDescription`.
- Vernepliktspørsmålet vises etter samme regel som v1 (`visVernepliktSpørsmål`). Bare et «ja» på frilans kan skjule det. Frilansoppdrag med «nei» på frilans og ufullstendige frilanssvar viser nå spørsmålet, som i v1.
- `fiskerErPåBladB` sendes som `false` for fiske når svaret ikke er «ja», som i v1.
- Dialogene har titlene fra v1: «Reisedager», «Legg til ferie», «Utenlandsopphold», «Jobb i EØS-land» og «Virksomhet». Dialogene i `@sif/soknad-forms` har fått en valgfri `title`, og liste- og infokomponentene har fått `dialogTitle`. Uten overstyring brukes standardtittelen.
- Fraværsdagene i oppsummeringen er gruppert per måned med overskrift, og hver dag vises som «Mandag 01.01.2024: 3 timer 30 minutter», som i v1.
- Legeerklæringssteget husker valgte vedleggskategorier når svaret endres fra «ja» til «nei» og tilbake, som i v1. Kategoriene sendes fortsatt bare ved «ja».
- Frilansoppdragene lagres i søknadsdata når arbeidssituasjonssteget lagres, som i v1. Oppsummeringen henter dem ikke lenger fra API og viser derfor de samme oppdragene som steget. Listen vises bare når brukeren er frilanser i perioden, som i v1.
- Fravær for selvstendig næringsdrivende gjelder bare dagene virksomheten er aktiv. v1 spurte også om dager etter at virksomheten var avsluttet, mens frilans ble begrenset til sluttdatoen. Dette avviker bevisst fra v1, og v1 er ikke endret.
- Medlemskap i oppsummeringen bruker felles `MedlemskapSummary` fra `@sif/soknad-forms`, som pleiepenger-sykt-barn-v2. Den lokale komponenten og tekstene er fjernet. Overskriftene er utsagn («Har bodd i utlandet …») i stedet for spørsmål, og datoene vises i kort format. Det følger v2-konvensjonen.
- Navngivningen i legeerklæringssteget følger nå de andre v2-appene. Mappa heter `legeerklæring`, steg-ID-en er `legeerklaering`, og veiledertekstene heter `veileder`, også i kurssteget. Ruten er fortsatt `legeerklaring`, som i v1. Mellomlagring med den gamle steg-ID-en gjenopptas ikke på legeerklæringssteget.
- MSW svarer at vedlegg finnes, også etter omlasting, som i de andre v2-appene. Scenarioet «Vedlegg mangler» viser feilvisningen.

### Bevisst ikke rettet

- Punktum i nn-teksten for relasjonsbeskrivelse. I v1 hadde bare nn punktum, og v2 er nå lik i begge språk.
- Feilvisningen når DTO mangler, følger v2 (`SifInfoCard` i steget). v1 hadde egen feilside.
- Grensen for antall vedlegg følger rammeverket (20). v1 tillot 100.
- Arbeidstidssteget for selvstendig næringsdrivende uten spørsmål. Regelen for når steget vises, er lik v1, og `erSN` settes bare når virksomheten overlapper kursperioden. Steget kan derfor bare bli tomt hvis kursdatoene endres etter at arbeidssituasjonen er lagret. Brukeren sendes da innom arbeidssituasjonssteget først.
- Landnavn lagres på språket brukeren hadde da elementet ble lagt til. Bytter brukeren språk underveis, kan søknaden få landnavn på begge språk.
- Arbeidstid etter endrede kursdatoer. v1 slettet lagret arbeidstid for datoer som ikke lenger er kursdager (`syncArbeidstidMedKursperioder`). v2 lar dem ligge i søknadsdata, men DTO-en mapper bare gjeldende datoer. Innsendte data blir derfor like. Forskjellen er at gamle timer kommer tilbake hvis brukeren legger til samme dato på nytt.

### Gjenstår

1. **Avklaringer.** v1 er fasit der den har svaret. Punktene under «Må avklares» er behandlet. Disse står igjen fordi v1 ikke gir svaret, eller fordi de gjelder felles v2-mønstre:
   - ny nynorsktekst i legeerklæring («Kva vedlegg skal du ettersende?»). Teksten finnes ikke i andre apper eller pakker.
   - ukekomponenten i arbeidstid skal portes til `packages/core`

## Må utbedres (alle utbedret)

1. **Kvitteringen mangler Skyra og UX Signals** (bekreftet)
   - v1 viser `<Skyra slug={SkyraSlug.opplaringspenger} />` og `UXArbeidstidTilFravær` (v1 `pages/kvittering/KvitteringPage.tsx:47-48`). v2 viser ingen av dem (`pages/kvittering/KvitteringPage.tsx`).
   - v2 har likevel `useSkyraReloader()` (`steps/oppsummering/OppsummeringSteg.tsx:39`) og `UxSignalsLoaderProvider` (`src/App.tsx:6`). Andre v2-apper viser Skyra på kvitteringen (omsorgspengesoknad-v2 `KvitteringPage.tsx:50`).
   - Konsekvens: Teamet får ikke svar fra brukerne i undersøkelsene.

2. **Varselet om manglende vedlegg leses opp to ganger** (bekreftet)
   - `OppsummeringSteg.tsx:134-143` legger `SifAlert` (`role="alert"`) inne i `AriaLiveRegion`.
   - Konsekvens: Skjermlesere leser meldingen to ganger. Mønsteret avviker fra retningslinjene for varsler i repoet.

3. **Vernepliktinformasjonen etter «Nei» er info og ikke advarsel** (bekreftet)
   - v2 bruker `SifAlert` uten `variant`, som gir info-stil (`steps/arbeidssituasjon/seksjoner/VernepliktSeksjon.tsx:37-63`).
   - v1 viste `Alert variant="warning"` (v1 `form-parts/info/KravTilJobbInfo.tsx:9`, brukt i `ArbeidssituasjonStep.tsx:211-215`).
   - Informasjonen vises rett etter et valg. Etter retningslinjene skal den da være `SifInfoCard`, slik ansatt- og selvstendigseksjonen bruker.
   - Konsekvens: Advarselen er svakere enn i v1, og steget blander to mønstre.

## Mindre avvik i komponentmønstre (utbedret)

- **Helgevarselet for kursperioder blir ikke annonsert** (bekreftet). `steps/kurs/seksjoner/KursperioderSeksjon.tsx:31-35` bruker `SifInfoCard variant="warning"`. Varselet kommer etter at brukeren har lagt inn en periode. Etter retningslinjene skal det være `SifAlert` (v1 `KursperioderFormPart.tsx:86-90`).
- **Informasjon om avsluttet arbeidsforhold ligger utenfor `QuestionRelatedMessage`** (bekreftet). Gjelder `AnsattSeksjon.tsx:67-71` og `SelvstendigSeksjon.tsx:64-68`. v1 brukte tilsvarende wrapper (`ArbeidssituasjonAnsatt.tsx:72-78`). Avstand og plassering blir annerledes enn ellers i steget.

## Tekstavvik

Rammeverkets standardtekster er holdt utenfor. Nøklene finnes i både nb og nn, og parametrene er like.

| Nøkkel (v2) | Språk | v1-tekst | v2-tekst | Merknad |
|---|---|---|---|---|
| `arbeidssituasjonForm.validation.*.yesOrNoIsUnanswered` (8 felt) | nb | «Du må svare på på om …» | «Du må svare på om …» | Dobbel «på» er rettet. Omtalt i stegrapporten. |
| `steg.kurs.veileder.avsnitt.2` | nb | «… kompetansenter.» | «… kompetansesenter.» | Skrivefeil rettet. Stegrapporten hadde dette som åpent spørsmål. |
| `steg.kurs.reiserUtenforKursdager.label` | nn | «Er nokon av dagane i perioden du søkjer for, berre reisedagar?» | «… i {antallPerioder, plural, one {perioden} other {periodane}} du søkjer for …» | v1 hadde flertallsform bare i nb. |
| `omBarnetSteg.spørsmål.relasjonTilBarnetBeskrivelse` | nn | «… og pleier barnet.» | «… og pleier barnet» | Punktum mangler. Bevisst ikke rettet, se «Status». |
| `oppsummeringForm.validation.bekrefterOpplysninger.notChecked` | nb | «Du må bekrefte at opplysningene du har gitt er riktige.» | «Du må bekrefte opplysningene» | Utbedret. v2 bruker nå den aktive v1-teksten. |
| `oppsummeringForm.validation.bekrefterOpplysninger.notChecked` | nn | «Du må stadfeste at opplysningane du har gitt, er riktige.» | «Du må stadfeste opplysningane» | Utbedret, som over. |
| `legeerklæringSteg.vedleggSomSkalEttersendes.spm` | nn | «Hvilke vedlegg skal du ettersende?» (hardkodet bokmål) | «Kva vedlegg skal du ettersende?» | Omtalt i stegrapporten for legeerklæring. |
| `steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver.header` | nn | «Min arbeidsgiver vises ikke» (hardkodet bokmål, `ArbeidssituasjonArbeidsgivere.tsx:32`) | «Arbeidsgivaren min visast ikkje» | Ny nynorsktekst fra en ubrukt v1-nøkkel. |
| `ingenFraværConfirmation.heading` | nb/nn | Ingen overskrift | «Fravær» | Ny synlig overskrift (`ArbeidstidSteg.tsx:126`). |
| `omBarnetForm.validation.barnetsFødselsdato.dateIsBeforeMin` | nb/nn | Finnes ikke | «Fødselsdato kan ikke være før {minDato} …» | Ny validering. |
| `steg.kurs.validation.opplæringsinstitusjon.stringIsTooLong` | nb/nn | Finnes ikke | «Navnet på institusjonen kan ikke inneholde flere enn {maks} tegn.» | Ny validering. |
| `steg.kurs.validation.reisedager.duplicateDate` | nb/nn | Finnes ikke | «Du kan ikke legge inn samme reisedag flere ganger.» | Ny validering. |

### Tekster som mangler i v2

- **Hjelpetekst i dialogene for reisedager og ferie** (utbedret, se «Status»).
- **Gruppering av fraværsdager i oppsummeringen** (utbedret, se «Status»).
- **Grener som ikke kan nås** (mistanke). `frilans.tittel.*` og `oppsummering.fraværIPeriode.jobberIPerioden.informasjonMangler` ser ikke ut til å kunne vises i v1 heller.

### Ubrukte nøkler

Ingen. Nøkler uten bokstavelig bruk brukes dynamisk, for eksempel via valideringsprefiks og `` `vedleggType.${…}` ``.

### Formatering etter språk

Alle kall til dato- og periodeformatering i v2 sender med `locale`. Det er bedre enn i v1. Tall sendes som ICU-parametre.

Landnavn lagres når steget eller dialogen lagres, og ikke ved innsending. Se «Avvik i DTO». Tooltipen «Reisedag er utenfor søknadsperioden» er hardkodet på bokmål, slik den var i v1 (`ReisedagerSpørsmål.tsx:128-129`).

## Avvik i DTO

Interne felt og felt som stegrapporten for arbeidssituasjon har avklart, står med for fullstendighetens skyld. Backend-typen er `OpplæringspengerSøknad` i `packages/api/k9-brukerdialog-prosessering-api/src/generated/opplaeringspenger/types.gen.ts`.

| Felt | v1-verdi | v2-verdi | Varianter som rammes | Går informasjon tapt? |
|---|---|---|---|---|
| `id` | Søknadens id | Utelatt | Alle | Usikker. Feltet finnes ikke i backend-typen. |
| `arbeidsgivere[].type`, `offentligIdent`, `ansattFom`, `ansattTom` | Sendes | Utelatt | Arbeidstaker | Usikker. Ikke med i `ArbeidsgiverOlpWritable`. Avklart i stegrapporten. |
| `arbeidsgivere[].arbeidsforhold.arbeidIPeriode.enkeltdager` ved fravær uten dager | Utelatt | `[]` | Arbeidstaker, frilans, selvstendig | Nei |
| `barn._type`, `barn._harFødselsnummer` | Sendes | Utelatt | Alle | Nei (interne felt) |
| `barn.relasjonTilBarnetBeskrivelse` | Sendes hvis satt | Bare når relasjonen er `ANNET` | Annet barn | Nei |
| `selvstendigNæringsdrivende.virksomhet.tilOgMed` | `null` for pågående virksomhet | Utelatt | Selvstendig, pågående | Nei |
| `virksomhet.fiskerErPåBladB` | `false` når ubesvart (fiske) | Som v1 (utbedret) | Selvstendig, fiske | Nei |
| `virksomhet.organisasjonsnummer` | Bare når virksomheten er registrert i Norge | Når satt, skjemaet rydder | Selvstendig | Nei |
| `virksomhet.registrertIUtlandet.landnavn` | Alltid bokmål | Brukerens språk | Selvstendig registrert i utlandet, nynorsk | Nei |
| `landnavn` (medlemskap, opptjening i utlandet, utenlandsk næring, utenlandsopphold) | Slås opp ved innsending | Lagres når elementet legges til | Bruker som bytter språk underveis | Nei, men språket kan blandes |
| `harVærtEllerErVernepliktig` | Sendes når besvart | Sendes når spørsmålet vises, med samme regel som v1 (utbedret) | Alle uten lønnsarbeid | Nei |
| `utenlandsoppholdIPerioden.opphold[].isValid` | Utelatt | `true` | Utenlandsopphold under kurs | Nei |
| `ettersendingAvVedlegg.isValid` | Utelatt | `true` | Ettersending | Nei |
| `ferieuttakIPerioden` ved «ja» og tom liste | v1 kaster feil og sender ikke | Tom liste | Ferie | Nei. Validering i skjemaet hindrer trolig tilstanden. |
| `kurs.reise` i modus for enkeltdager | `undefined` (`getKursApiDataFromSøknadsdata.ts:28`) | `undefined` | Enkeltdager | Nei, ingen avvik |

## Må avklares

### Nye funn

1. **Regelen for vernepliktspørsmålet avviker fra v1** (utbedret, se «Status»). `skalViseVerneplikt` (`arbeidssituasjonStegUtils.ts:83-112`) skjuler spørsmålet i to tilfeller der v1 viste det (`visVernepliktSpørsmål`, v1 `arbeidssituasjonStepUtils.ts:27-62`):
   - brukeren har frilansoppdrag, men svarer «nei» på frilans
   - brukeren har svart «ja» på frilans, men ikke fylt ut startdato, sluttdato eller «jobber fortsatt»

   v2 kan være mer korrekt, men oppførselen og payloaden er ulik.
2. **Mellomlagringen forkastes når institusjonslisten endres** (utbedret, se «Status»). `Soknad.tsx:34` har `mellomlagringGrunnlag: { antallBarn, antallInstitusjoner }`. v1 forkastet bare ved ny versjon eller ny søker (`mellomlagringService.ts:39-46`). Kursholder lagres som fritekst, så søknaden avhenger ikke av antall institusjoner. Når Nav legger til en institusjon, mister alle brukere utkastet sitt. `antallBarn` følger mønsteret i andre v2-apper.
3. **Feilvisningen når oppsummeringen ikke kan lage DTO** (avklart: v2-visningen beholdes med `variant="error"`). v2 viser `SifInfoCard variant="warning"` i steget (`OppsummeringSteg.tsx:85-109`). omsorgspengesoknad-v2 bruker `variant="error"`. v1 viste en egen feilside med knapp for å starte på nytt (`OppsummeringStep.tsx:84-100`). Avklar variant og innhold.
4. **Oppsummeringen bygger delvis på søknadsdata og ikke på DTO** (utbedret, se «Status»).
5. **Frilansoppdrag i oppsummeringen hentes fra API ved visning** (utbedret, se «Status»).
6. **Arbeidstid etter endrede kursdatoer** (avklart: innsendte data er like v1, se «Bevisst ikke rettet»). `erArbeidstidKomplett` i `setup/soknadStepConfig.ts` sjekker at det finnes arbeidstid, ikke at alle nye datoer er dekket. Nye datoer får `PT0H0M` i DTO-en, som i v1. Brukeren tvinges innom arbeidstidssteget i lineær flyt, og `kurssteg.spec.ts` dekker tilfellet. Holder konsistenssjekken som erstatning for `syncArbeidstidMedKursperioder`? Spørsmålet står også åpent i stegrapporten for kurs.
7. **Arbeidstidssteget kan vises uten spørsmål** (avklart, se «Bevisst ikke rettet»). Gjennomgangen avdekket også at fravær for selvstendig næringsdrivende ikke var begrenset til virksomhetens sluttdato. Det er utbedret, se «Status».
8. **Titler i dialoger** (utbedret, se «Status»). v2 bruker standardtitler fra `@sif/soknad-forms`: «Dato», «Ferie», «Jobbet i et annet EØS-land», «Opplysninger om virksomheten». v1 overstyrte dem med «Reisedager», «Legg til ferie», «Jobb i EØS-land» og «Virksomhet». Stegrapporten for arbeidssituasjon avklarer dette som v2-konvensjon. Kurssteget er ikke omtalt.

### Åpne punkter fra stegrapportene

- **Kurs.** Avklart, ingen endring. v1 stoppet også like kursdager (`likeKursdager`), og v2 har allerede varselikonet for reisedager utenfor perioden.
- **Legeerklæring.**
  - Ny nynorsktekst (åpen).
  - Valg nullstilles ved «nei»: utbedret, valgene huskes som i v1.
  - Grensen for antall vedlegg: v2 bestemmer (20).
  - Navngivningen `legeerklaring`/`legeerklaering` og `counsellorPanel`/`veileder`: utbedret og samkjørt med de andre v2-appene.
  - Mockdata for manglende vedlegg: utbedret med eget scenario, som i omsorgspengesoknad-v2.
- **Medlemskap.**
  - Lokal oppsummering eller pakkekomponent: utbedret, bruker felles `MedlemskapSummary`.
  - Start og slutt på samme dato: avklart, ingen endring. v1-flagget `allowRangesToStartAndStopOnSameDate={false}` hindret at et opphold starter samme dag som et annet slutter. Ett døgns opphold var lov. v2 sperrer datoene i andre opphold, også endepunktene.
  - Landnavn ved språkbytte: ingen endring, se «Bevisst ikke rettet».
  - Stegtitler (v2-konvensjon).
- **Oppsummering.**
  - Fraværsdagene grupperes per måned: utbedret.
  - Teksten «Informasjon om fravær i perioden mangler»: ingen endring. DTO-en har alltid `arbeidIPeriode`, også i v1.
  - Private arbeidsgivere: ingen endring. v2 tar ikke med private arbeidsgivere.
  - Selvstendig næringsdrivende, utenlandsk næring og opptjening i utlandet: samme tekster og datoformat som v1. Utenlandsk næring bruker pakkens felles visning.
  - Intro i `FormLayout.Guide`: ingen endring. v1 hadde nøkkelen, men viste den ikke.
- **Arbeidstid.** Ukekomponenten skal portes til `packages/core` (åpen).

## Testdekning

DTO-testen (`soknadsdataToSoknadDTO.test.ts`) dekker:

- frilans, også med sluttdato
- selvstendig næringsdrivende med virksomhet, utenlandsk næring og opptjening i utlandet
- ferie, utenlandsopphold og reise
- medlemskap, språk og ettersending
- fjernet arbeidstid og fjernet relasjonsbeskrivelse
- annet barn uten fødselsnummer, med årsak og fødselsattest
- verneplikt, sendt bare når spørsmålet er besvart
- enkeltdager med ferie og utenlandsopphold, uten kursperioder og reise
- fravær for flyttede kursdager: nye datoer får 0 timer, gamle datoer sendes ikke

Stegtestene dekker opprydding og mapping begge veier, vernepliktgrenene og landnavn på nynorsk. `fiskerErPåBladB` er dekket i DTO-testen. `erArbeidstidKomplett` sjekker bare at arbeidstid finnes per aktivitet. Fraværet for nye kursdatoer er derfor låst i DTO-testen.

### Playwright-scenarioer du bør kjøre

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
- frilans med honorar eller sluttdato
- kombinasjoner av arbeidstaker, frilans og selvstendig
- ferie og utenlandsopphold i innsendt søknad
- innsending med enkeltdager
- annet barn med og uten fødselsnummer
- søknad på nynorsk
- manglende vedlegg som blokkerer innsending

## Verifisert uten avvik

- Ingen importer fra `packages/legacy`, `@navikt/sif-common-*` eller Formik, og ingen lokale kopier av rammeverkskomponenter.
- `SøknadAppProvider` har `appStatusConfig`, analytics og språkvelger. Appen bruker `SøknadInitialDataLoader`, `useSendSøknad` og `SøknadSubmitErrorAlert` som andre v2-apper.
- Alle steg bruker `useSøknadStepForm`, `SøknadStepForm`, `useSifValidate` og `useAppIntl`.
- Stegrekkefølgen og regelen for når arbeidstidssteget vises, er lik v1.
- Endring bakover:
  - `resumeStepId` og `StepRouteGuard` sender brukeren innom senere steg på nytt.
  - `commitState` sletter data for steg som faller ut.
  - `fromDraft` rydder mot gjeldende periode.
- Et utkast fra v1 har versjon som tekst og forkastes. Brukeren starter på velkomstsiden.
- Skjulte svar ryddes i medlemskap, legeerklæring, om barnet og kurs. Ubesvarte felt gir `undefined`, og mappingen legger ikke inn svar brukeren ikke har gitt.

## Ikke kontrollert

- Payload fra en faktisk innsending i v1 og v2 for samme variant. Sammenligningen bygger på lesing av mapping og typer.
- Om backend bruker `id`, `type`, `ansattFom` og `ansattTom` fra v1-payloaden.
- Tekstene i `oppsummeringSteg.feil.*` og kvitteringen ord for ord mot v1.
- Om v2 har en sperre i oppsummeringen som tilsvarer `hasInvalidSteps` i v1 (`OppsummeringStep.tsx:121`).
- Visuell sjekk i nettleser.
