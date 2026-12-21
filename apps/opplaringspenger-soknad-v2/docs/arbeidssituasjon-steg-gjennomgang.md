# Gjennomgang av arbeidssituasjonssteget (v1 mot v2)

Rapporten sammenligner arbeidssituasjonssteget i `opplaringspenger-soknad-v2` med v1 (`opplaringspenger-soknad`). Vi har sjekket v2-standarder, intl, tekster, validering, dataflyt, mockdata og tester. Referanse for struktur er `pleiepenger-sykt-barn-v2/src/app/steps/arbeidssituasjon` (PSB-v2) og kurssteget i denne appen.

Steget virker, og tekstene er nesten ordrett like v1. Steget følger likevel ikke v2-mønsteret. Det ligger i én fil på 615 linjer og har en egen intl-hook. Skjulte felt ryddes på tre måter, og utils-fila eksporterer ubrukte aliaser. Tre feil er bekreftet: næringslenken til Skatteetaten mangler nynorsk-variant, frilansdelen mangler overskrift og perioder for oppdrag, og dialogene mangler titler. Testene dekker bare utils, og mockdata mangler scenarioer for frilansoppdrag og for brukere uten arbeidsgiver.

## Må utbedres

Punktene er sortert etter prioritet. Linjenumre gjelder `ArbeidssituasjonSteg.tsx` når ikke annen fil er nevnt.

1. **Næringslenken følger ikke språket** (`:49`). v1 hadde en egen nn-URL (`skatt_SNInntekt`), så nynorskbrukere får nå bokmålssiden. Flytt alle URL-ene (`:45–50` og den hardkodede `https://www.nav.no/opplaringspenger`) til `lenker.ts`, slik v1 gjorde med `getLenker(locale)`.
2. **Frilansdelen mangler innhold fra v1** (`:195–321`).
   - Overskriften `arbeidssituasjonFrilanser.frilanserPart.tittel` («Om deg som frilanser») vises ikke når brukeren har frilansoppdrag.
   - Lista over oppdrag (`:222–224`) viser bare navn. v1 viste også periode med `frilansoppdragListe.oppdrag`, `.kurs.pågående` og `.kurs.avsluttet`.
3. **Dialogene mangler titler.** v1 hadde `selvstendig.infoDialog.tittel`, `opptjeningUtland.modalTitle` og `utenlandskNæring.modalTitle`. Ingen av dem sendes til `VirksomhetFormAndInfo`, `OpptjeningUtlandListAndDialog` eller `UtenlandskNæringListAndDialog`. Sjekk om `@sif/soknad-forms` tar imot en tittel.
4. **Intl følger ikke mønsteret** (`:43`, `:90`). Steget har `useStepIntl` med `typedIntlHelper(useIntl())` og castingen `key as keyof typeof arbeidssituasjonStegMessages_nb`. Bytt til `useAppIntl`/`AppText` fra `@app/i18n`, slik om-barnet, kurs og legeerklæring gjør.
5. **Strukturen.** Del fila i `seksjoner/` (Ansatt, Frilans, Selvstendig, Utland, Verneplikt), `info/` (NormalTimerHjelp, HentArbeidsforholdFeilet) og `arbeidssituasjonValidation.ts`, som i PSB-v2 og kurssteget. Bytt den inline typeimporten `import('@app/types/Soknadsdata')` (`:509`) med en vanlig import.
6. **Tre mekanismer fjerner skjulte felt.**
   - `formOptions: { shouldUnregister: true }` (`:509–527`)
   - `useEffect` som nullstiller verneplikt (`:546–551`)
   - `cleanupArbeidssituasjonFormValues`, som kjøres både i `fromDraft` og i `toArbeidssituasjonSøknadsdata`

   Behold én. Kurssteget og PSB-v2 bruker ikke `shouldUnregister` i dette steget.
7. **Datovalidering.** Steget bruker `getDateValidator` med `ISODateToDate`, en egen `femtiÅrSiden()` (`:53`) og castingen `frilans?.startdato as ISODate`. PSB-v2 bruker `getISODateValidator` med ISO-strenger. Bytt til samme mønster.
8. **Ubrukte eksporter og casts.**
   - `visVernepliktSpørsmål`, `getArbeidssituasjonStepInitialValues`, `getArbeidssituasjonSøknadsdataFromFormValues`, `erFrilanserIKurs`, `OpptjeningUtlandSøknadsdata` og `UtenlandskNæringSøknadsdata` har ingen brukere utenfor steget. `index.ts` eksporterer både originaler og aliaser.
   - Parameteren `søknadsdata` i `syncArbeidsgivere` (`arbeidssituasjonStegUtils.ts:80`) brukes ikke.
   - `toVirksomhetForm` og mappingen av opptjening og utenlandsk næring bruker `as`-casts.
9. **Normaltimer for frilans vises for tidlig** (`:205`). `aktiv` bruker bare `erFrilanserISøknadsperiode`. v1 krevde i tillegg gyldig startdato og besvart «jobber fortsatt».
10. **Tekstavvik.**
    - nn `arbeidsforhold.normalTimer.info.tittel` har «yting» der v1 har «ytelse». Avklar hvilken form som gjelder.
    - `arbeidsforhold.timer.suffix` er ubrukt i både v1 og v2. Fjern den.
    - Arvet fra v1: «Du må svare på på …» i `yesOrNoIsUnanswered`-meldingene og dobbelt mellomrom i «Hvis dette stemmer,  svarer du» (`i18n/nb.ts:169, 171`).
11. **Tester og mockdata.**
    - Legg til mock-scenarioer for arbeidsgiver med frilansoppdrag og for ingen arbeidsgiver. v1 hadde begge (`arbeidsgiverMedFrilansoppdragMock`, `arbeidsgiverIngenArbeid`).
    - Lag en komponenttest for steget, som `ArbeidssituasjonSteg.test.tsx` i PSB-v2.
    - Lag DTO-tester for selvstendig næringsdrivende og for utland.

## Må avklares

Dette er faglige spørsmål eller mulige tilsiktede v2-forskjeller.

- **`context` i skjemaverdiene** (`:526`). Periode og locale registreres i skjemaet og lagres dermed i utkastet. `utils/formValuesToSøknadsdata.ts` trenger feltet i konsistenssjekken. PSB-v2 løser dette uten `context`. Arbeidstidssteget bruker samme mønster, så valget gjelder begge steg.
- **Dedupliserer arbeidsgivere på orgnr.** v1 gjorde ikke det. Reservetekstene `'ukjent'` og `'Frilansoppdrag'` er like v1 og PSB-v2.
- **HentArbeidsforholdFeilet** bruker `SifInfoCard` med variant info. v1 og PSB-v2 bruker warning.
- **KravTilJobbInfo** vises som `SifAlert` under verneplikt. v1 viste et varsel under seksjonene. Trolig tilsiktet.
- **Lagring av `jobberNormaltTimer`.** v2 lagrer med `String(number)` og gir «7.5». v1 brukte `getStringForNumberInputValue` og ga «7,5». Kan gi feil visning ved gjenopptak.
- **DTO-forskjeller fra v1** (`utils/soknadsdataToSoknadDTO.ts`).
  - Manglende arbeidstid gir `undefined` for hele DTO-en (`:221`, `:247`). v1 sendte `HELT_FRAVÆR` med 0 timer.
  - Verneplikt sendes ikke når brukeren har et aktivt arbeidsforhold.
  - `erAnsatt` bygger på `erAnsattISøknadsperiode`. v1 brukte `type === 'pågående'`.
  - `type`, `offentligIdent`, `ansattFom` og `ansattTom` er fjernet. Det stemmer med den genererte typen `ArbeidsgiverOlpWritable`.
- **`utenlandskNæring.erPågående`** er hardkodet til `false` ved gjenopptak, også når `tilOgMed` mangler.

## Bekreftet og mistanker

Bekreftet ved kodelesing:

- punkt 1–10 under «Må utbedres»
- nb og nn har samme nøkler, og ingen nøkler mangler
- alle 30 feilmeldinger er ordrett like v1
- steget har ingen legacy-importer
- ingenting invaliderer arbeidstid når arbeidssituasjonen endres, men DTO-en filtrerer bort arbeidstid for forhold som ikke lenger er aktive

Mistanker som ikke er verifisert:

- DTO-en kan bli `undefined` når brukeren legger til en ansatt-arbeidsgiver etter at arbeidstid er fylt ut. Da stopper innsendingen.
- `erPågående` ved gjenopptak, se over.
- `getDate4YearsAgo` kan gi en annen grensedato enn `erVirksomhetRegnetSomNyoppstartet` i v1.
- Dialogtekstene i `@sif/soknad-forms` er ikke sammenlignet med `sif-common-forms-ds`.

## Testresultat

- `cd apps/opplaringspenger-soknad-v2 && npx vitest run src/app/steps/arbeidssituasjon`: 3 av 3 tester består. Testene dekker bare utils.
- Playwright er ikke kjørt.

## Scenarioer å teste manuelt eller i Playwright

- Henting av arbeidsgivere feiler.
- Arbeidsgiver med frilansoppdrag (overskrift og perioder).
- Frilanser som sluttet før perioden, og frilanser som sluttet i perioden.
- Selvstendig næringsdrivende med virksomhet utenfor perioden.
- Verneplikt vises og skjules når svarene endres.
- Gjenopptak fra mellomlagring, med desimal i normaltimer og utenlandsk næring uten sluttdato.
- Nynorsk: sjekk lenkene.
- Endre arbeidssituasjon etter at arbeidstid er fylt ut, og send inn.
