# Gjennomgang av arbeidstidssteget (v1 mot v2)

Gjennomgangen følger `codereview-steg.md`. v1 er `apps/opplaringspenger-soknad`, og PSB-v2 er brukt som referanse for v2-mønster.

Steget er ikke klart for merge. Dataflyten fra skjema til søknadsdata er solid, og tekstene er i hovedsak ordrett like v1. To feil påvirker innsendingen. En frilanser som sluttet samme dag som kurset starter, blir stående fast på oppsummeringen. Helgedager blir sendt med fravær, noe v1 ikke gjorde. I tillegg bryter intl-oppsettet med v2-mønsteret, og seksjonstitlene for frilans og SN er hardkodet på bokmål.

## Må utbedres

1. **Frilanser som sluttet samme dag som kursstart kan ikke sende inn.** Arbeidssituasjon regner sluttdato lik kursstart som aktiv (`steps/arbeidssituasjon/arbeidssituasjonStegUtils.ts:35`, `>=`) og lagrer typen `sluttetISøknadsperiode`. Steg-config (`setup/soknadStepConfig.ts:20`) og `getArbeidstidAktiviteter` (`steps/arbeidstid/arbeidstidStegUtils.ts:59`) bruker `>`, så steget eller seksjonen utelates. DTO-en regner frilansen som aktiv (`utils/soknadsdataToSoknadDTO.ts:124–125`), finner ingen arbeidstid og returnerer `undefined` (`:244–248`). Oppsummeringen viser da `oppsummering.manglendeData` og stopper innsendingen. Verifisert med en midlertidig test: `erFrilanserIKurs` gir `true`, `skalViseArbeidstid` gir `false` og `getArbeidstidAktiviteter` gir 0 aktiviteter. Bruk én felles regel på alle tre stedene.
2. **Helgedager vises i skjemaet og sendes med fravær.** `søknadsdatoer` tar med helg i periodemodus (`steps/kurs/utils.ts:67`). Skjemaet viser et tidsfelt per dato (`ArbeidstidSteg.tsx:111–135`), og `toArbeidIPeriode` sender alle datoer (`utils/soknadsdataToSoknadDTO.ts:30–38`). Ved helt fravær får lørdag og søndag normaltimer delt på 5. v1 viste bare ukedager (`DurationWeekdaysInput`) og filtrerte bort helg i API-dataene (`tidsbrukApiUtils.ts:71`, `getDatesInDateRange(periode, true)`).
3. **Intl følger ikke v2-mønsteret.** Steget lager en lokal `useStepIntl` med `useIntl` (`ArbeidstidSteg.tsx:11`, `:25`) og bruker `text()` i JSX i stedet for `AppText` (`:63–109`, `:194–198`, `:211–230`). Om-barnet og PSB-v2 bruker `useAppIntl` og `AppText` fra `@app/i18n`. Kursrapporten påpekte det samme.
4. **Seksjonstitlene for frilans og SN er hardkodet.** `navn: 'Frilans'` og `navn: 'Selvstendig næringsdrivende'` (`arbeidstidStegUtils.ts:64`, `:73`) brukes som tittel (`ArbeidstidSteg.tsx:202`). Nynorsk mister «Sjølvstendig næringsdrivande». v1 brukte `fraværIPeriode.FrilansLabel` og `fraværIPeriode.SNLabel`. Flytt tekstene til i18n med v1-ordlyden, slik PSB-v2 gjør i `getTittel`.
5. **Logging av bekreftelsesdialogen mangler.** v1 logget `bekrefterIngenFraværFraArbeid` og `avkrefterIngenFraværFraArbeid` (`hooks/useLogSøknadInfo.ts`). PSB-v2 logger de samme hendelsene med `useAnalyticsInstance`. v2 logger ingenting (`ArbeidstidSteg.tsx:218–230`), selv om appen har analytics (`App.tsx:51`).
6. **Død og duplisert kode.** `skalViseArbeidstid` i `arbeidstidStegUtils.ts:264–268` brukes ikke. Steg-config har sin egen versjon med en annen regel. Aliasene `getArbeidstidStepInitialValues` og `getArbeidstidSøknadsdataFromFormValues` (`:270–271`) brukes ikke. `index.ts` eksporterer også `cleanupArbeidstidFormValues`, `getArbeidstidAktiviteter`, `harKunValgtJobberSomNormalt`, `toArbeidIPeriodeSøknadsdata` og `toArbeidstidFormValues`, som ingen bruker utenfor steget.
7. **Struktur.** `ArbeidIPeriodeSpørsmål` ligger inline i stegfila (`ArbeidstidSteg.tsx:38–145`). PSB-v2 har den i egen fil. `dato as ISODate` (`:118`, `:130`) skjuler at `søknadsdatoer` er typet som `string[]`.

## Må avklares

- **Ukevis visning eller flat liste.** v1 viste tidsfeltene gruppert per uke med overskriften `{månedOgÅr} - uke {ukenummer}` og sperret dager det ikke var søkt for. v2 viser én flat liste. Ved et kurs på tre måneder blir det over 60 felt uten gruppering. Må avklares med design.
- **Maks 24 timer per dag.** v2 setter `max: 24t` (`ArbeidstidSteg.tsx:127`). v1 hadde ingen `max`, så validatoren stoppet bare timer over 24 (`tooManyHours`), og 24:30 var lov. v2 er strengere og bruker feilmeldingen `durationIsTooLong`. Trolig ønsket.
- **Skal sluttdato lik kursstart gi spørsmål om fravær?** v1 var selv inkonsekvent: steg-config brukte `isAfter`, mens seksjonen brukte et inkluderende overlapp. Svaret avgjør hvilken regel punkt 1 skal samles om.
- **DTO når arbeidstid mangler.** v2 returnerer `undefined`, mens v1 sendte `HELT_FRAVÆR` med 0 timer. Arbeidssituasjon-rapporten tok opp det samme. Med stegvakten når brukeren bare dette via punkt 1.

## Bekreftet og mistanker

Bekreftet ved kodelesing:

- punkt 1–7 under «Må utbedres», punkt 1 også med en midlertidig test
- radioknapper, bekreftelsesdialog og valideringstekster er ordrett like v1 på nb og nn. v2 har fjernet doble mellomrom i fire valideringstekster og et mellomrom på slutten av `enkeltdager_gruppe.legend`
- bekreftelsesdialogen vises på samme vilkår som i v1, når alle aktiviteter har svaret «som vanlig»
- `packages/core` har ingen delt bekreftelsesdialog. Lokal `Modal` er samme mønster som PSB-v2
- `SifInfoCard` erstatter v1 sin `Alert` og følger v2-reglene
- ingen legacy-importer
- SN med virksomhet som starter etter perioden når ikke arbeidstid. Arbeidssituasjon stopper dette med `startetEtterSøknadsperiode`. v1 skjulte i stedet seksjonen i arbeidstid
- gamle datoer etter endring i kurs er håndtert. `StepRouteGuard` sender brukeren gjennom arbeidstid på nytt etter at kurs eller arbeidssituasjon er lagret, og `toFormValues` og `fromDraft` rydder bort datoer og arbeidsgivere som ikke lenger gjelder. v1 trengte `syncArbeidstidMedKursperioder`, men v2 trenger det ikke. Dette avkrefter også mistanken i arbeidssituasjon-rapporten om ny ansatt etter utfylt arbeidstid
- `useSøknadStepForm` kaster en feil når `toSøknadsdata` gir `undefined`. Valideringen hindrer dette i vanlig flyt: radioknappen er påkrevd, og `enkeltdager` har `{}` som standard
- `enkeltdager: []` i DTO-en stemmer med den genererte typen `ArbeidIPeriode`, der feltet er påkrevd
- oppsummeringens svartekster på nb er ordrett like v1

Mistanker som ikke er verifisert:

- nn-tekstene i oppsummeringen er ikke sammenlignet med v1.
- Oppsummeringen viser dagene som en flat liste. v1 brukte `TidEnkeltdager` gruppert per uke. Henger sammen med avklaringen om ukevis visning.
- `shouldUnregister: true` sammen med `methods.register('context')` beholder trolig `context` i utkastet, men det er ikke testet ved gjenopptak.

## Mockdata

v2 har bare én arbeidsgiver i scenarioene (`mock/scenarios/scenarioer.ts:8–17`). v1 har i tillegg `arbeidsgiverMedFrilansoppdragMock` og `arbeidsgiverIngenArbeid`, som v1 sine Playwright-tester bruker. v2 mangler scenarioer for frilansoppdrag og for søker uten arbeid.

## Testresultat

- `cd apps/opplaringspenger-soknad-v2 && npx vitest run src/app/steps/arbeidstid src/app/utils src/app/setup`: 3 testfiler og 9 tester består.
- Testene for arbeidstid dekker bare mapping og opprydding for ansatte. Frilans, SN, `harKunValgtJobberSomNormalt` og grensen for sluttdato er ikke testet.
- Playwright er ikke kjørt.

## Scenarioer å teste manuelt eller i Playwright

- Frilanser som sluttet samme dag som kurset starter. Gå til oppsummering og prøv å sende inn.
- Kursperiode over en helg med helt fravær. Sjekk `enkeltdagerFravær` i request-bodyen.
- Bare «som vanlig» på alle aktiviteter. Sjekk at dialogen vises, og at «Nei» blir på steget.
- Redusert uten timer. Sjekk feilmeldingen `ingenTidRegistrert`.
- Endre kursdatoer etter utfylt arbeidstid. Sjekk at nye datoer må fylles ut, og at gamle forsvinner.
- Fjern en arbeidsgiver i arbeidssituasjon. Sjekk at svarene for de andre beholdes.
- Nynorsk: seksjonstitler for frilans og SN.
- Gjenopptak fra mellomlagring med redusert arbeidstid.
- Langt kurs (over 4 uker). Vurder lesbarheten i den flate listen.
