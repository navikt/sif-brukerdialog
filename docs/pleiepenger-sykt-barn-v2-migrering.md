# Plan for migrering av pleiepengesøknaden for sykt barn til v2

## Mål

Bygg `apps/pleiepenger-sykt-barn` på nytt med `@sif/soknad-app` og dagens v2-rammeverk. Strukturen, riggen og de tekniske mønstrene skal komme fra `apps/omsorgspengesoknad-v2`. Den eksisterende PSB-appen er kilde for tekst, spørsmål og brukerflyt. Genererte API-typer er fasit for dataene som sendes inn, også når de avviker fra v1.

Migreringen skal skje stegvis. Hvert funksjonelle steg blir ferdigstilt og verifisert før arbeidet går videre til neste steg. Feil og unødvendig kompleksitet i v1 skal ikke videreføres for å oppnå identisk implementasjon eller payload. Endringer i spørsmål, regler og brukerflyt avklares og dokumenteres.

## Kartlagt nåsituasjon

PSB-v1 er betydelig større enn de eksisterende v2-søknadene:

- 373 TypeScript- og TSX-filer i v1 sin `src`
- 142 TypeScript- og TSX-filer under `src/app/søknad`
- 33 tester i v1 sin `src`
- 287 linjer bokmålstekst og 292 linjer nynorsktekst
- 8 skjemaområder før oppsummering
- Store og tildels sammenkoblede domener for arbeidssituasjon, arbeidstid, omsorgstilbud, nattevåk og beredskap
- Egen mapping fra felles `FormValues` til `Søknadsdata`, og videre til en lokal API-type
- Et generert PSB-API finnes allerede i `packages/api/k9-brukerdialog-prosessering-api`

Stegrekkefølgen i v1 er:

1. Opplysninger om barnet
2. Tidsrom
3. Arbeidssituasjon
4. Arbeidstid, når søker har relevante arbeidsforhold i perioden
5. Omsorgstilbud
6. Nattevåk og beredskap, når omsorgstilbud er satt til ja i fortid eller fremtid
7. Medlemskap
8. Legeerklæring
9. Oppsummering

Den genererte DTO-en `PleiepengerSyktBarnSøknad` skal erstatte v1 sin lokale `SøknadApiData`. Generated client, types og Zod-kontrakt finnes i `packages/api/k9-brukerdialog-prosessering-api/src/generated/pleiepenger-sykt-barn-soknad/`.

## Vurdering av omfang

Dette er en full gjenoppbygging, ikke en lokal Formik-til-RHF-portering.

- Det tekniske appskallet har liten verdi å portere fra v1. Det bygges etter v2-referanse.
- Opplysninger om barnet, tidsrom, medlemskap og legeerklæring har klare v2-mønstre og begrenset domenekompleksitet.
- Arbeidssituasjon, arbeidstid og oppsummering er de største områdene. De har mange varianter, domeneavhengigheter og payload-regler.
- Omsorgstilbud og nattevåk/beredskap er middels store, men krever nøyaktig gjenbruk eller portering av dato- og tidslogikk.
- Tekstflaten er håndterbar hvis tekstene flyttes ordrett per steg og sammenlignes kontinuerlig.
- Testmassen i v1 er utilstrekkelig som fasit alene. Nye tester må prioritere mapping, betingelser, validering, cleanup og hele innsendingen.
- V1-mellomlagring skal ikke gjenopptas. Ny mellomlagringsversjon skal sikre at v1-data startes på nytt.

## Prinsipper

- V1 er fasit for nb/nn-tekst, med unntak av samtykket på velkomstsiden, som kommer fra v2-rammeverket.
- V1 er utgangspunkt for spørsmål, betinget visning, validering, stegregler og cleanup. Vurder reglene, ikke kopier implementasjonen ukritisk.
- Genererte API-typer trumfer v1 sin payload og lokale API-typer. Tester skal bekrefte riktige data, ikke låse feil i v1.
- V2-referanseappen er fasit for appskall, routing, oppstart, miljøvariabler, API-klient, MSW, Docker, i18n-oppsett og sending.
- Ikke kopier v1-struktur eller legacy-avhengigheter inn i v2-appen.
- Vurder v2-komponenter i `@sif/soknad-forms` før det bygges noe nytt for lister, dialoger, vedlegg og gjentatte skjemadeler.
- Nye felles komponenter legges bare i `packages/core` dersom minst to v2-apper har samme behov og endringen gjelder alle brukere.
- Forenkle ren mapping, duplisert validering og tilbakeskrevet state, men bevar observerbar oppførsel.
- Ingen Playwright kjøres i denne planen. E2E-scenarier skal oppdateres underveis, mens brukeren kjører dem selv.

## Fase 1: Opprett et klikkbart v2-appskall

Opprett en ny v2-struktur i eller parallelt med eksisterende workspace etter en eksplisitt beslutning om filplassering ved implementasjonsstart. Bruk v2-referanseappene, ikke v1, for teknisk struktur.

1. Opprett Vite-, TypeScript-, Vitest-, Storybook-, Playwright-, MSW- og Docker-rigg basert på `apps/omsorgspengesoknad-v2`.
2. Sett opp dependencies til `@sif/soknad-app`, `@sif/soknad-forms`, `@sif/soknad-ui`, `@sif/rhf`, `@sif/api`, `@sif/k9-brukerdialog-prosessering-api` og øvrige faktisk brukte pakker.
3. Sett opp `env.schema.ts`, `appEnv.ts`, `App.tsx`, `main.tsx` og API-klientinit. Koble appstatus, analytics, språk, APM, login og Skyra.
4. Sett opp `useInitialData` med søker, barn, 401/403-håndtering og `SøknadInitialDataLoader`.
5. Opprett `AppContext`, `Søknadsdata`, `SøknadStepId`, `soknadStepConfig`, `formValuesToSøknadsdata` og mellomlagringsversjon.
6. Opprett velkomstside, kvitteringsside og ruter for alle ni steg.
7. Gi hvert steg et tomt, klikkbart placeholder-innhold med `SøknadStep`/RHF-skjall. Alle steg kan nås i demo, uten å late som at validering eller mapping er ferdig.
8. Inkluder `isIncluded` for arbeidstid og nattevåk/beredskap, med foreløpig eksplisitte testverdier eller enkle funksjoner som erstattes når de avhengige stegene bygges.
9. Opprett eksplisitte MSW-handlere for oppstartsdata, arbeidsgivere, vedlegg, mellomlagring og innsending. Ingen catch-all.
10. Kopier ikke miljøvariabler blindt. Dokumenter alle v1-variabler som enten brukes, erstattes eller utelates.
11. Verifiser typesjekk, ESLint, Vitest og build før videre arbeid.

Godkjent resultat: appen starter lokalt, bruker v2-rammeverket, kan gå gjennom hele navigasjonen med tomme steg, og har ingen import fra `@navikt/sif-common-*`.

### Status etter kodegjennomgang 3. desember 2026

Fase 1 er implementert og kodegjennomgått uten konkrete feil innenfor faseavgrensningen. Nettleserflyten er verifisert med Playwright.

Følgende kontroller er kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando               | Resultat          |
| ---------------------- | ----------------- |
| `pnpm check:types`     | Bestått           |
| `pnpm lint:eslint`     | Bestått           |
| `pnpm test`            | Bestått, 3 tester |
| `pnpm build`           | Bestått           |
| `pnpm build-storybook` | Bestått           |

Gjenstår å følge opp:

- Brukeren har kjørt `pnpm pw:run` i appmappen og verifisert navigasjon gjennom alle steg og gjenopptak etter reload.
- Vurder å skille ut endringene i transitive avhengigheter i `pnpm-lock.yaml`, blant annet Faro/OpenTelemetry. Disse påvirker eksisterende workspaces og er ikke dekket av kontrollene i PSB-v2.

Det forenklede grunnlaget fra fase 2 er beskrevet nedenfor. Neste funksjonelle fase er opplysninger om barnet. Tester av placeholder-flyten dokumenterer ikke at spørsmål, betingede steg eller innsending er ferdig implementert.

### Valg i fase 1

Appen ligger parallelt med v1 i `apps/pleiepenger-sykt-barn-v2`. Ingen deploy-workflows er endret. Nais-filene beholder v1-identiteten og skal ikke deployes før appen er klar til å erstatte v1.

Arbeidstid og nattevåk/beredskap er foreløpig alltid inkludert. Tomme steg lagrer bare tomme objekter for å støtte navigasjon og gjenopptak. Innsending er deaktivert.

| Miljøvariabler fra v1                                                                                                       | Håndtering i v2                                                |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `SIF_PUBLIC_APPSTATUS_PROJECT_ID`, `SIF_PUBLIC_APPSTATUS_DATASET`, `SIF_PUBLIC_USE_ANALYTICS`, `SIF_PUBLIC_FEATURE_NYNORSK` | Koblet til `SøknadAppProvider`.                                |
| `SIF_PUBLIC_LOGIN_URL`, `K9_BRUKERDIALOG_PROSESSERING_*`                                                                    | Beholdt for klient-init og eksisterende serverproxy.           |
| `SIF_PUBLIC_DEKORATOR_URL`, `SIF_PUBLIC_MINSIDE_URL`                                                                        | Beholdt i felles miljøoppsett for appskallet.                  |
| `SIF_PUBLIC_INNSYN_URL`                                                                                                     | Beholdt i miljøschemaet for senere kvitteringsinnhold.         |
| `SIF_PUBLIC_FEATURE_VIS_SPM_SLUTTET_I_PERIODE`, `SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER`                          | Beholdt i miljøschemaet. Kobles til spørsmålene i fase 5 og 6. |
| `MOCK_DATE`, `USE_MOCK_DATE`                                                                                                | Beholdt i mock-oppsettet, men brukes ikke av de tomme stegene. |

## Fase 2: Kartlegg data og forventet payload

Før stegimplementasjonen kartlegger vi spørsmålene og hvilke data de skal gi. Målet er korrekt innsending fra den nye appen, ikke en testkopi av v1.

1. Lag en kort stegmatrise med v1-kilder, spørsmål, betingelser, validering/cleanup og relevante DTO-felt.
2. Lag ett representativt eksempel på hele forventede request body, typesjekket mot generert DTO.
3. Dokumenter kjente kontraktsproblemer og beslutninger i avviksloggen.
4. Legg mappingtester til når stegene implementeres. Test relevante data og betingelser i v2, uten å importere eller gjenskape hele v1 i testoppsettet.
5. Når komplett v2-mapping finnes, sammenlign hele request body med forventede DTO-er for noen få representative scenarioer.

Godkjent resultat: stegmatrise, et typesjekket payload-eksempel og oversikt over uavklarte kontrakter. Produksjonsmapping og tester av betingede steg følger implementasjonen, ikke denne forberedelsesfasen.

### Avklart testnivå 3. desember 2026

V1 brukes som kilde for scenarioer og spørsmål, ikke som payload-fasit. Det er ikke et krav å kjøre v1-mapping i v2-testene eller sammenligne payloadene felt for felt. Kjente feil i v1 skal ikke låses med snapshots.

`apps/pleiepenger-sykt-barn-v2/src/app/utils/__tests__/fixtures/enkelSoknadDTO.ts` inneholder forventet payload for registrert barn og én ansatt med fullt fravær. Perioden, arbeidsgiveren og 30-timersuken kommer fra v1 sine testdata. Eksempelet bruker genererte feltnavn og stønadstyper, og `satisfies PleiepengerSyktBarnSøknad` kontrollerer typen. Det er referansedata for kommende mappingtester, ikke dokumentasjon på fungerende innsending.

Ingen produksjonsmapping, API/codegen eller skjemasteg er endret i fase 2. Eksisterende navigasjonstester beholdes. Tester av den genererte Zod-feilen legges ikke inn som krav om å bevare feilen.

Verifisert i v2-appen: `pnpm check:types`, `pnpm lint:eslint`, `pnpm test` (3 tester) og `pnpm build` bestått. DTO-eksempelet består Prettier-sjekken. Playwright er ikke kjørt.

### Stegmatrise

Alle v1-stier i matrisene er relative til `apps/pleiepenger-sykt-barn/src/app/`. Hver stegmappe har ordrett copygrunnlag i `i18n/nb.ts` og `i18n/nn.ts`. Appens felles tekster ligger i `i18n/`.

| Steg | V1-fil under `søknad/` | Spørsmål og betingelser |
| ---- | --------------------- | ---------------------- |
| Opplysninger om barnet | `opplysninger-om-barnet-step/OpplysningerOmBarnetStep.tsx`, `AnnetBarnPart.tsx`, `RegistrertBarnPart.tsx`, `FødselsattestPart.tsx` i samme mappe | Velg registrert eller annet barn. Uten registrerte barn vises annet barn direkte. Annet barn har navn, fødselsnummer eller årsak til manglende nummer og fødselsdato, samt relasjon. Annen relasjon krever beskrivelse. Fødselsattest vises bare uten fødselsnummer når barnet bor i utlandet. Tvetydige registrerte barn filtreres av `utils/registrerteBarnUtils.ts`. |
| Tidsrom | `tidsrom-step/TidsromStep.tsx` | Fra-/tildato, utenlandsopphold og ferie. Ja-svar åpner lister. Utvidet utenlandsopphold skiller EØS og land utenfor EØS, samvær med barnet, innleggelse og årsak. Bare helgedager skjuler videreknappen og de øvrige spørsmålene. |
| Arbeidssituasjon | `arbeidssituasjon-step/ArbeidssituasjonStep.tsx`, `components/` | Ansettelse og normalarbeidstid per arbeidsgiver, frilans/honorar, omsorgsstønad, fosterhjemsgodtgjørelse, selvstendig virksomhet, opptjening og næring i utlandet. Verneplikt styres av `utils/visVernepliktSpørsmål.ts` i stegmappen. Oppslag gjøres for valgt periode. Feilet oppslag synkroniserer en tom arbeidsgiverliste og viser egen informasjon. Spørsmål om slutt i perioden og normalarbeidstid for ikke-frilanser har hver sin feature toggle. |
| Arbeidstid | `arbeidstid-step/ArbeidstidStep.tsx`, `components/` | Inkluderes via `utils/stepUtils.ts` når søker er ansatt, frilanser eller selvstendig i perioden. Ansatt inkluderer også nei til fortsatt ansatt kombinert med nei til slutt før perioden. Kun honorar uten tap inkluderer ikke steget alene. Spørsmål om fullt fravær, vanlig eller redusert arbeid, lik tid per uke eller ulike uker. Frilansdelen krever inntektstap og normalarbeidstid. |
| Omsorgstilbud | `omsorgstilbud-step/OmsorgstilbudStep.tsx`, `OmsorgstilbudSpørsmål.tsx` i samme mappe | Egne svar for fortid og fremtid. Fremtid tillater usikker. Fast ukeplan tilbys når differansen mellom slutt- og startdato er minst seks dager. Ellers registreres enkeltdager. Fortid/fremtid og svarene avgrenser perioden for registrert tid. |
| Nattevåk og beredskap | `nattevåk-og-beredskap-step/NattevåkOgBeredskapStep.tsx` | Inkluderes bare ved ja til omsorgstilbud i fortid eller fremtid. Usikker fremtid alene er ikke nok. Hvert ja-svar åpner en egen beskrivelse. |
| Medlemskap | `medlemskap-step/MedlemskapStep.tsx` | Bosted i utlandet siste og neste 12 måneder. Hvert ja-svar åpner en liste med land og perioder. |
| Legeerklæring | `legeerklæring-step/LegeerklæringStep.tsx` | Last opp, slett eller ettersend legeerklæring. Opplasting sees sammen med fødselsattester for filgrenser. Eksisterende vedlegg sjekkes når steget åpnes. Steget tillater videregang uten legeerklæring. |
| Oppsummering | `oppsummering-step/OppsummeringStep.tsx`, undermappene med `*-summary` | Viser søker, barn, tidsrom, alle arbeidsvarianter, omsorgstilbud, nattevåk/beredskap, medlemskap og vedlegg. Krever bekreftelse før sending. Manglende vedlegg og API-valideringsfeil sperrer sending. Innsendingsfeil og tilgangsfeil håndteres separat. |

| Steg | Valideringskilder og regler | Cleanup og avhengigheter |
| ---- | -------------------------- | ------------------------ |
| Opplysninger om barnet | `AnnetBarnPart.tsx` i stegmappen og `validation/fieldValidations.ts`: fødselsnummer ulikt søkers, navn på maks 50 tegn, dato ikke etter i dag, påkrevd årsak/relasjon og annen relasjon på maks 2000 tegn. `FødselsattestPart.tsx` bruker felles vedleggsvalidator. | Checkboxen for manglende fødselsnummer nullstiller nummer eller årsak/fødselsdato. `utils/formValuesToSøknadsdata/extractBarnSøknadsdata.ts` velger barnetype, utelater irrelevant relasjonsbeskrivelse og tar bare med relevant fødselsattest. Ingen egen cleanup-gren for barn i `utils/cleanupAndSetFormikValues.ts`. |
| Tidsrom | `validation/fieldValidations.ts`: start tidligst tre år tilbake eller barnets fødselsdato, slutt senest ett år etter start og høyst ett år frem. Listene må være utfylt ved ja, uten overlapp og innenfor perioden. Utenlandsopphold har også egen kontroll av felles start-/sluttdager. | `tidsrom-step/cleanupTidsromStep.ts` fjerner irrelevant fortids- eller fremtidssvar om omsorgstilbud. Uttrekket velger bort utenlandsopphold/ferie ved nei. Cleanup-funksjonen beskjærer ikke disse listene. Endret periode påvirker arbeidsgivere, arbeidstid og omsorgstilbud. |
| Arbeidssituasjon | `arbeidssituasjon-step/validation/`, validatorer i `components/` og felles virksomhets-/utenlandsskjemaer. Kontroller normalarbeidstid, start/slutt og virksomhetens periode. | `arbeidssituasjon-step/utils/cleanupArbeidssituasjonStep.ts`, `cleanupOmsorgsstønad.ts`, `cleanupFosterhjemsgodtgjørelse.ts`: rydder avsluttede forhold, irrelevante frilans-/virksomhetsfelt, stønadssvar, utlandslister ved nei og skjult verneplikt. `arbeidsgivereUtils.ts` synkroniserer oppslaget. |
| Arbeidstid | `arbeidstid-step/validationArbeidIPeriodeSpørsmål.ts` og komponentvalidatorene: timer begrenses av normalarbeidstid og tilgjengelige dager. `confirmation-dialogs/ingenFraværConfirmation.tsx` er kilde for bekreftelsen ved arbeid uten fravær. | `arbeidstid-step/utils/cleanupArbeidstidStep.ts` bruker utledet arbeidssituasjon, fjerner irrelevant arbeidstid og uker utenfor arbeidsperioden. For redusert arbeid beholdes enten gjennomsnitt eller ukeverdier. |
| Omsorgstilbud | `validation/validateOmsorgstilbudFields.ts`, `validation/fieldValidations.ts` og lokale validatorer under `local-sif-common-pleiepenger/`: fast uke må ha mer enn null og høyst 37,5 timer; enkeltdager må ha registrert tid i riktig periode. | `omsorgstilbud-step/omsorgstilbudStepUtils.ts`: velger fast plan/enkeltdager, fjerner irrelevant tid, avgrenser enkeltdager og nullstiller nattevåk/beredskap når steget faller ut. |
| Nattevåk og beredskap | Validatorene i stegfilen krever ja/nei og beskrivelse ved ja, maks 1000 tegn, uten ugyldige backend-tegn. | `cleanupNattevåkOgBeredskapStep` i stegfilen fjerner beskrivelser ved nei. Omsorgstilbudets cleanup fjerner også selve svarene når steget ikke lenger inngår. |
| Medlemskap | `medlemskap-step/medlemskapFieldValidations.ts`: ved ja kreves minst ett opphold, uten overlapp og innenfor siste/neste 12 måneder. `utils/medlemsskapUtils.ts` gir datogrensene til UI. | `utils/formValuesToSøknadsdata/extractMedlemskapSøknadsdata.ts` velger én av fire ja/nei-kombinasjoner og utelater irrelevante lister. Ingen egen cleanup-gren for medlemskap. |
| Legeerklæring | Felles vedleggsvalidator, ventende opplasting og `useManglendeVedlegg`. `skipValidation` er satt på dette steget, så en tom liste må ikke gjøres påkrevd ved migrering uten beslutning. | `legeerklæring-step/cleanupLegeerklæringStep.ts` beholder opplastede, gyldige filer. Oppsummeringen sjekker at vedleggene fortsatt finnes før innsending. |
| Oppsummering | `validation/apiValuesValidation.ts`: sammenligner vedleggs-URL-er, stopper bare helgedager, validerer omsorgstid, beskrivelseslengder og næringsinntekt. Bekreftelsesfeltet bruker `getCheckedValidator`. | Leser `extractSøknadsdataFromFormValues`, `getDataBruktTilUtledning` og `getApiDataFromSøknadsdata`. `api/api.ts` sender resultatet direkte som JSON i v1. V2 skal bruke generert DTO og rammeverkets innsendingsflyt. |

Domeneuttrekkene ligger i `utils/formValuesToSøknadsdata/`, og payload-mappingen ligger i `utils/søknadsdataToApiData/`.

| Steg | Tekstgrunnlag og sentrale domeneverdier i v1 | Data som må mappes til generert DTO |
| ---- | ----------------------------------------- | ------------------------------ |
| Opplysninger om barnet | Stegmappens nb/nn, `steg.omBarnet.*` og felles `barnRelasjon.*`. `registrerteBarn`, `annetBarn`, `annetBarnUtenFnr`. | `barn`, `barnRelasjon`, `barnRelasjonBeskrivelse`, `fødselsattestVedleggUrls`. V1 har også UI-hjelpefeltet `_barnetHarIkkeFnr`. |
| Tidsrom | Stegmappens nb/nn, `steg.tidsrom.*`, `step.tidsrom.*`, samt felles dialogtekster. `skalOppholdeSegIUtlandet`/`skalIkkeOppholdeSegIUtlandet`, ferievariantene. | `fraOgMed`, `tilOgMed`, `utenlandsoppholdIPerioden`, `ferieuttakIPerioden`. |
| Arbeidssituasjon | Stegmappens nb/nn, `steg.arbeidssituasjon.*`, samt felles virksomhets-/dialogtekster. `pågående`, `sluttetISøknadsperiode`, `sluttetFørSøknadsperiode`, `ikkeAnsattUkjentSluttdato`; frilans/honorar, stønad og virksomhet har egne varianter. | `arbeidsgivere`, `frilans`, `selvstendigNæringsdrivende`, `omsorgsstønad`, v1-feltet `fosterhjemsgodtgjørelse`, `opptjeningIUtlandet`, `utenlandskNæring`, `harVærtEllerErVernepliktig`, utledningsdata. |
| Arbeidstid | Stegmappens nb/nn, `arbeidIPeriode.*` og lokale felleskomponenter. `ARBEIDER_IKKE`, `ARBEIDER_VANLIG`, `ARBEIDER_REDUSERT`, `IKKE_BESVART`; redusert arbeid har gjennomsnitts- eller ukevariant. | `arbeidsforhold.normalarbeidstid` og `arbeidsforhold.arbeidIPeriode` under hver arbeidsform. Tall blir ISO-varigheter. |
| Omsorgstilbud | Stegmappens nb/nn og lokale omsorgskomponenter. `erIOmsorgstilbudFasteDager`, `erIOmsorgstilbudEnkeltDager`, `erIOmsorgstilbudFremtidUsikker`, eller fravær av domeneverdi ved nei. | `omsorgstilbud` med `svarFortid`, `svarFremtid`, `erLiktHverUke`, `ukedager` eller `enkeltdager`. Ved nei i grunnscenarioet utelater v1 hele feltet. |
| Nattevåk og beredskap | Stegmappens nb/nn, `steg.nattevåkOgBeredskap.*`. Egne har/har-ikke-varianter for hvert spørsmål. | `nattevåk`, `beredskap`, med eventuell `tilleggsinformasjon`. |
| Medlemskap | Stegmappens nb/nn, `steg.medlemsskap.*`, `step.medlemskap.*`, samt bostedsdialogen. `harIkkeBoddSkalIkkeBo`, `harBodd`, `skalBo`, `harBoddSkalBo`. | `medlemskap`, inkludert begge boolske svar, landnavn og oppholdslister. |
| Legeerklæring | Stegmappens nb/nn, `steg.legeerklaering.*`, `steg.lege.*`, samt felles filopplastingstekster. Opplastede vedlegg med id. | `vedlegg` med backend-URL-er. Fødselsattester sendes separat fra dette feltet. |
| Oppsummering | Stegmappens nb/nn, summary-komponentene og felles oppsummeringstekster. | Hele request body, også `språk`, `apiDataVersjon`, `søkerNorskIdent`, begge bekreftelsene og utledningsdata. |

### Avvikslogg og sperrer

Nye beslutninger og feil som ikke skal videreføres, føres her med begrunnelse og oppfølging. Tekst- og UI-avvik skal også nevnes i PR-beskrivelsen.

| ID | Status | Avvik eller sperre | Kontroll og videre arbeid |
| -- | ------ | ----------------- | ------------------------- |
| AV-01 | Besluttet | Samtykket på velkomstsiden bruker v2-rammeverkets tekst, ikke v1-teksten. | Behold eksisterende unntak i migreringsprinsippene. Andre nb/nn-tekster kopieres ordrett per steg. |
| AV-02 | Midlertidig | V2 inkluderer alltid arbeidstid og nattevåk/beredskap, også uten domenegrunnlag. | Implementer og test betingelsene i fase 6 og 8 når de avhengige dataene finnes. |
| API-01 | Besluttet | V1 bruker andre feltnavn og stønadstyper enn generert DTO. | Bruk genererte felter, blant annet `fosterhjemgodtgjørelse` og `dataBruktTilUtledningAnnetData`, og genererte discriminator-verdier. V1 sine navn skal ikke styre v2-mappingen. |
| API-02 | Uavklart | Genererte TypeScript-typer krever klassenavn som `FosterhjemsgodtgjørelseMottarIkke` og `OmsorgsstønadMottarIkke`. Zod-schemaene krever samtidig en annen enum-verdi på samme `type`-felt gjennom basistypen. | Dette sperrer bruk av det genererte Zod-schemaet for hele payloaden, ikke videre arbeid med skjemastegene. Avklar API/codegen separat før schemaet brukes. Ikke endre genererte filer manuelt eller utelat stønadssvar for å omgå feilen. |
| OBS-01 | Ikke portert | V1 sitt `getDataBruktTilUtledning` tar med pågående arbeidsforhold i `arbeidsforholdAvsluttetFørSøknadsperiode`, fordi filteret bruker `!== 'sluttetFørSøknadsperiode'`. | Ikke kopier denne utledningen ukritisk. Vurder behovet og riktig innhold når utledningsdata implementeres. |

Kontraktskildene er `types.gen.ts` og `zod.gen.ts` under `packages/api/k9-brukerdialog-prosessering-api/src/generated/pleiepenger-sykt-barn-soknad/`. V1 sine lokale API-typer beholdes så lenge v1-appen bruker dem. De skal ikke importeres i v2.

## Fase 3: Implementer opplysninger om barnet

1. Les komponentene, valideringene og tekstnøklene i v1 sin `opplysninger-om-barnet-step`.
2. Portér registrert barn, annet barn, barn uten fødselsnummer, relasjon, fødselsattest og betinget vedleggslogikk.
3. Gjenbruk v2-vedleggsmønsteret og vurder eksisterende barneskjema i andre v2-apper.
4. Portér filtrering av tvetydige registrerte barn og initial data-grunnlaget.
5. Lag mapping fra stegverdier til domeneverdier og deretter til generert DTO.
6. Test validering, betinget fødselsattest, registrert barn og annet barn.
7. Sammenlign alle berørte nb/nn-tekster ordrett med v1.

## Fase 4: Implementer tidsrom

1. Portér periode, min/max-datoer og regelen som stopper søknader som bare gjelder helgedager.
2. Portér utenlandsopphold i perioden, inkludert EØS-/utenfor-EØS-varianter og barnets innleggelse.
3. Portér ferieuttak i perioden.
4. Vurder `Utenlandsopphold`- og `Ferieuttak`-formkomponentene i `@sif/soknad-forms`.
5. Portér cleanup av svar som ikke lenger er relevante.
6. Test overlapp, perioder utenfor valgt tidsrom, tomme lister og helgedagsregel.
7. Test mapping til `fraOgMed`, `tilOgMed`, utenlandsopphold og ferieuttak i hele DTO-en.

## Fase 5: Implementer arbeidssituasjon

Dette er en egen hovedleveranse på grunn av bredden i domenet.

1. Hent arbeidsgivere for valgt periode og behold v1 sin håndtering når oppslaget feiler.
2. Portér ansatt, frilans, selvstendig, utenlandsk næring og opptjening i utlandet.
3. Portér omsorgsstønad og fosterhjemsgodtgjørelse.
4. Portér verneplikt og feature toggle for spørsmålet om slutt i perioden.
5. Vurder felles RHF-komponenter steg for steg. Bevar ulike domeneformer fremfor å presse dem inn i én abstraksjon.
6. Forenkle arbeidsgiversynkronisering og cleanup, men behold v1 sin synlige oppførsel.
7. Test hver arbeidsvariant og overgangen mellom variantene.
8. Test hele genererte DTO-feltet for arbeidssituasjon og tilhørende derivater.

## Fase 6: Implementer arbeidstid

1. Bruk data fra arbeidssituasjon som inngang, ikke duplisert utledning fra rå formverdier.
2. Implementer ansatt, frilans og selvstendig arbeidstid.
3. Portér fast, lik og varierende arbeidstid samt enkeltdager.
4. Portér normalarbeidstid og fremtid/fortid-regler.
5. Portér dialogen når søker har arbeid, men oppgir null fravær.
6. Test `isIncluded` for steget og payload for alle relevante arbeidsformer.
7. Test at endringer i tidligere steg rydder bort foreldet arbeidstid.

## Fase 7: Implementer omsorgstilbud

1. Portér forskjellen mellom fortid og fremtid, sikker/usikker besvarelse, like uker og enkeltdager.
2. Vurder gjenbruk av tidsperioder og ukeplaner fra v2-formpakken.
3. Portér totalgrensen og validering av registrert omsorgstid.
4. Test `isIncluded` for nattevåk og beredskap fra omsorgssvarene.
5. Test mapping til `omsorgstilbud` i generert DTO.

## Fase 8: Implementer nattevåk og beredskap

1. Portér spørsmålene, tilleggsinformasjon og lengdevalidering.
2. Bruk samme `isIncluded`-regel som v1 basert på omsorgstilbud.
3. Test at svar ryddes når steget faller ut av flyten.
4. Test mapping til `nattevåk` og `beredskap` i generert DTO.

## Fase 9: Implementer medlemskap

1. Portér spørsmål og lister for opphold siste og neste 12 måneder.
2. Vurder gjenbruk av medlemskaps- eller utenlandsoppholdskomponenter i v2.
3. Test betinget visning, perioder og overlap.
4. Test mapping til generert `Medlemskap`.

## Fase 10: Implementer legeerklæring og vedlegg

1. Portér legeerklæring med `VedleggPanel` og v2-kontrakten `PersistedVedlegg`.
2. Behold reglene for sletting, gjenopplasting og kontroll av manglende vedlegg.
3. Test at opplasting kan lagre, hente og slette, og at manglende vedlegg stopper innsending.
4. Test mapping av vedleggs-URL-er i hele DTO-en.

## Fase 11: Implementer oppsummering og innsending

1. Bygg oppsummering med v2 `FormSummary` og samme innhold som v1.
2. Gå gjennom v1 sin oppsummering for å fange felt som ikke har en direkte komponent eller egen stegtittel.
3. Portér API-valideringer som fortsatt gir verdi. Flytt validering tidligere i flyten når det gir samme eller bedre brukeropplevelse.
4. Bruk `useSendSøknad`; ikke behold v1 sin egen innsendingshook.
5. Send generert `PleiepengerSyktBarnSøknad`. Ingen lokale API-typer og ingen casts rundt DTO-en.
6. Test hele request body for flere representative scenarioer.
7. Portér feilvisning og 401/403-/generell feilflyt etter v2-rammeverket.
8. Oppdater Playwright-scenariene slik at minst ett fanger og validerer hele innsendingen.

## Fase 12: Verifiser payload og brukerflyt

1. Sammenlign flyt og betingede steg mot v1.
2. Sammenlign nb- og nn-tekster ordrett. Unntak skal stå i PR-beskrivelsen.
3. Verifiser representative payload-varianter mot genererte API-typer og forventede data. Bruk generert schema når konflikten i API-02 er løst. Ikke krev identisk payload med v1.
4. Kontroller at v1 sine feature toggles har v2-motpart eller er bevisst utelatt.
5. Kontroller APM, analytics, appstatus, Skyra, lenker, kvittering og tilgangssider.
6. Kjør søk etter `sif-common` i `src`, `package.json` og CSS.
7. Sammenlign Dockerfile og `.dockerignore` direkte med v2-referanseappen.
8. Fjern v1-hjelpere som ikke lenger har ett kallsted eller en testet funksjon.
9. Vurder kjente duplikater og steder der v2-komponenter nå kan erstatte appspesifikk kode.
10. Kjør `pnpm check:types`, `pnpm lint:eslint`, `pnpm test` og `pnpm build` for arbeidsflaten. Brukeren kjører Playwright.

## Anbefalt rekkefølge

1. Fase 1: v2-skall og alle stegklikk
2. Fase 2: kartlegging og forventet payload
3. Fase 3: opplysninger om barnet
4. Fase 4: tidsrom
5. Fase 5: arbeidssituasjon
6. Fase 6: arbeidstid
7. Fase 7: omsorgstilbud
8. Fase 8: nattevåk og beredskap
9. Fase 9: medlemskap
10. Fase 10: legeerklæring
11. Fase 11: oppsummering og innsending
12. Fase 12: sluttverifisering

## Hovedrisiko

- Domenelogikken i arbeidssituasjon og arbeidstid er sammenvevd med v1 sin flate Formik-tilstand.
- Endring av datatypeform for mellomliggende data kan introdusere avvik som først vises i payload.
- Legacy-formene har mange lister/dialoger som kan skjule appspesifikke valideringer.
- API-typene finnes generert, men v1 sin payload har lokale feltnavn og hjelpeverdier som må kobles korrekt.
- V1 har begrenset testdekning for noen kriteriske grener. Nye tester må derfor skrives fra implementasjon og observerbare regler, ikke fra antakelser.
- Mellomlagring, vedlegg og feature toggles kan gjøre oppstart og gjenopptak feil selv om skjermene ser riktige ut.

## Definition of done per steg

- Tekst er sammenlignet med v1 på nb og nn.
- Validering, betinget visning og cleanup er verifisert.
- Mappingen er testet både inn i `Søknadsdata` og ut til DTO.
- Etterfølgende steg får riktige verdier og kan kjøre konsistenssjekken.
- Felles v2-komponent er vurdert og valgt eller bevisst forkastet.
- Typesjekk, ESLint, relevante Vitest-tester og build passerer.
- Ingen legacy-import er introdusert.
