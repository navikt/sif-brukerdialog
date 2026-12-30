# Gjennomgang av arbeidssituasjonssteget (v1 mot v2)

## Konklusjon

Arbeidssituasjonssteget følger v1s funksjonelle oppførsel for de variantene vi støtter i dag. Funksjonsavvik, gjenopptaksfeil, manglende innhold og strukturavvik er utbedret.

Tekniske v2-avvik er avklart separat. De påvirker ikke brukeropplevelsen eller støttes ikke av dagens API-kontrakt.

Alle Playwright-testene er kjørt og passer.

## Utbedret

1. **Språklenker.** Lenker til Skatteetaten og nav.no ligger nå i `lenker.ts`. Bokmål og nynorsk får riktig URL.
2. **Frilansoppdrag.** Når vi har registrerte frilansoppdrag, viser steget overskriften «Om deg som frilanser» og perioden til hvert oppdrag.
3. **Frilansflyt.** Normalarbeidstid vises først når startdato og svaret om fortsatt frilansarbeid er gyldig. Skjulte svar beholdes dersom brukeren endrer valg og går tilbake.
4. **Gjenopptak.** Desimaltimer lagres som «7,5», ikke «7.5». Utenlandsk næring uten sluttdato gjenopptas som pågående.
5. **Dialoger.** Dialogkomponentene i `@sif/soknad-forms` har egne titler og tilgjengelige `Dialog.Title`-elementer. Steget bruker disse standarddialogene.
6. **Intl.** Steget bruker `useAppIntl` og `AppText`. Den lokale intl-hooken og castingen av nøkkeltyper er fjernet.
7. **Struktur.** `ArbeidssituasjonSteg.tsx` er delt i `seksjoner/`, `info/` og `arbeidssituasjonValidation.ts`.
8. **Skjulte felt.** `shouldUnregister` er fjernet. Skjulte felter beholdes i skjematilstanden, mens valideringsfeil avregistreres. `cleanupArbeidssituasjonFormValues` fjerner fortsatt skjulte data fra søknadsdata og payload.
9. **Datovalidering.** Frilansdatoene valideres med `getISODateValidator` og ISO-datostrenger. Egne `Date`-konverteringer og casts er fjernet.
10. **Opprydding.** Ubrukte eksportaliaser, den ubrukte parameteren i `syncArbeidsgivere` og casts i mappingene er fjernet.
11. **Informasjon ved feil.** `HentArbeidsforholdFeilet` bruker warning-varianten fra v2, som er lik virkning og mening som varselet i v1.
12. **Tekster.** `yting` er rettet til `ytelse`, ubrukt suffix er fjernet, og skrivefeil og dobbelt mellomrom i valideringstekstene er rettet.
13. **Innsending.** Manglende svar om arbeidstid gir `HELT_FRAVÆR` med 0 timer, slik v1 gjør. Et lagret vernepliktsvar sendes også videre.
14. **Arbeidstid etter endring.** Arbeidstidssteget regnes som ufullstendig hvis et nytt aktivt arbeidsforhold mangler arbeidstidsdata. Søknaden stoppes derfor ikke av en uventet ufullstendig DTO.
15. **Mockdata og tester.** Det er lagt til scenarioer for frilansoppdrag og ingen arbeidsgiver, en komponenttest for brukerflyten og tester for gjenopptak og DTO-avvik. Alle Playwright-testene er kjørt og passer.

## Gjenstår

- Fjern den gjenstående casten til `ArbeidssituasjonFormValues` i `ArbeidssituasjonSteg.tsx` hvis steget skal ha helt typesikre kallsteder.

## Åpne avklaringer

- Det finnes ingen åpne funksjonelle avklaringer fra den opprinnelige steggjennomgangen.

## Avklarte v2-forskjeller

- **`context` i skjemaverdiene.** Periode og locale brukes av konsistenssjekken i `formValuesToSøknadsdata`. Samme mønster brukes i arbeidstidssteget. Feltet beholdes foreløpig.
- **Deduplisering av arbeidsgivere på organisasjonsnummer.** v2 bruker én oppføring per arbeidsgiveridentifikator. Samme identifikator brukes som nøkkel i søknadsdata og arbeidstid, så separate duplikater ville gi ustabil mapping.
- **Private arbeidsgivere.** V2 støtter dem ikke i API-kontrakten, og v1-appen støtter dem ikke i praksis i dag. Manglende `offentligIdent` er derfor ikke en regresjon i dagens løsning.
- **`type`, `ansattFom` og `ansattTom` i arbeidsgiverpayload.** Feltene finnes internt og brukes i visningen, men er ikke med i generert `ArbeidsgiverOlpWritable`. Den nye kontrakten sender `navn`, `organisasjonsnummer`, `erAnsatt` og `arbeidsforhold`.
- **`erAnsatt`.** v2 bruker `erAnsattISøknadsperiode`. Verdien har samme betydning som sjekken på `type === 'pågående'` i v1.
- **`KravTilJobbInfo`.** Informasjonen vises tett knyttet til svaret «Nei» på verneplikt. Mening og rekkefølge i svarflyten er ivaretatt.
- **Standardtitler i dialoger.** V2 bruker `@sif/soknad-forms` sine standardtitler. Dette er en teknisk v2-konvensjon og påvirker ikke hvilke spørsmål brukeren må svare på.
- **Nyoppstartet virksomhet.** Utledningen bruker nå `erVirksomhetRegnetSomNyoppstartet` fra `@sif/soknad-forms`, samme funksjon som dialog og oppsummering bruker.

## Bekreftet etter utbedring

- nb og nn har samme nøkler og parametere.
- Steget har ingen legacy-importer.
- Skjulte svar beholdes i skjemaet, men sendes ikke når de ikke gjelder.
- Gjenopptak av desimaltimer og pågående utenlandsk næring er dekket av test.
- Nytt aktivt arbeidsforhold krever arbeidstid før stegflyten regnes som komplett.
- Normalarbeidstid oppgis i timer og minutter og må være minst ett minutt.
- Dialogkomponentene i `@sif/soknad-forms` har titler. Standardtekstene er kontrollert mot komponentenes faktiske kallsteder.
- Dialogene får eksplisitte `dialogTitle`-verdier der de brukes, og de delte dialogkomponentene rendrer `Dialog.Title`.

En cast til `ArbeidssituasjonFormValues` finnes fortsatt i `ArbeidssituasjonSteg.tsx`. Den påvirker ikke punkt 10s funksjonelle regel, men formuleringen «casts i mappingene er fjernet» gjelder ikke alle stegets kallsteder.

## Testresultat

Kjørte:

- `pnpm --dir apps/opplaringspenger-soknad-v2 lint:tsc`
- `pnpm --dir apps/opplaringspenger-soknad-v2 lint:eslint`
- `pnpm --dir apps/opplaringspenger-soknad-v2 test`

Resultat: TypeScript og ESLint består. Vitest kjører 9 testfiler med 42 beståtte tester.

Alle Playwright-testene er kjørt og passer.

## Scenarioer for samlet verifisering

- Henting av arbeidsgivere feiler.
- Arbeidsgiver med frilansoppdrag viser overskrift og perioder.
- Frilanser slutter før perioden eller i perioden.
- Selvstendig næringsdrivende har virksomhet utenfor perioden.
- Verneplikt vises og skjules når svarene endres.
- Gjenopptak fra mellomlagring med desimaltimer og utenlandsk næring uten sluttdato.
- Nynorsk bruker riktige lenker.
- Arbeidssituasjon endres etter at arbeidstid er fylt ut, og søknaden kan sendes inn først når aktiv arbeidstid er komplett.
