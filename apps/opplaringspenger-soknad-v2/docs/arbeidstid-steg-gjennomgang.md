# Gjennomgang av arbeidstidssteget (v1 mot v2)

Gjennomgangen følger `codereview-steg.md`. v1 er `apps/opplaringspenger-soknad`, og PSB-v2 er brukt som referanse for v2-mønster.

**Status etter utbedring:** Punkt 1–7 er fulgt opp, og v1 er fasit for alle punktene. Skjemaet og innsendingen bruker samme regel for ukedager. Kurssteget avviser perioder som kun består av helgedager, slik v1 gjorde.

- Punkt 1 følger v1: Steget vises bare når frilansen slutter etter kursstart. Frilansseksjonen vises når frilansen overlapper søknadsperioden, også når den slutter på kursstart. Frilans som har sluttet og mangler arbeidstid, utelates fra innsendingen.
- Frilans og SN viser bare dager innenfor sin egen periode, slik v1 gjorde. SN-seksjonen skjules når virksomheten starter etter kurset.
- Tidsfeltene er gruppert per uke med v1-overskriften, og ukene deles ved månedsskifte. Dager det ikke er søkt for, vises gjennomstreket og skjules på smale skjermer.
- Maksgrensen på 24 timer er fjernet. Som i v1 stopper validatoren bare timer over 24.

## Gjenstår

- **Porte ukekomponenten til core.** v1 brukte `DurationWeekdaysInput` fra `@navikt/sif-common-ui`. Den er bygd på Formik og kan ikke brukes i v2. `ArbeidIPeriodeUke` og `getArbeidsuker` er en midlertidig løsning i appen. Komponenten skal portes til RHF i `packages/core` i en egen runde, og appen skal deretter bruke den.
- **Ukevisning i oppsummeringen.** Oppsummeringen viser dagene som en flat liste. v1 grupperte dem per uke med `TidEnkeltdager`. Tas når oppsummeringssteget gjennomgås.
- **Playwright og visuell sjekk.** Ikke kjørt. Se scenarioene nederst.
- **Mockdata** for frilansoppdrag og søker uten arbeid mangler. Se egen del.

Ved første gjennomgang fant vi to feil som kunne stoppe eller gi feil data ved innsending. En frilanser som sluttet samme dag som kurset startet, ble stående fast på oppsummeringen. Innsendingen tok med fravær på helgedager, noe v1 ikke gjorde. Steget hadde også eget intl-oppsett og hardkodede seksjonstitler for frilans og selvstendig næringsdrivende.

## Må utbedres

1. **Frilanser som sluttet samme dag som kursstart kan ikke sende inn.** Arbeidssituasjon regner sluttdato lik kursstart som aktiv (`steps/arbeidssituasjon/arbeidssituasjonStegUtils.ts:35`, `>=`) og lagrer typen `sluttetISøknadsperiode`. Steg-config (`setup/soknadStepConfig.ts:20`) og `getArbeidstidAktiviteter` (`steps/arbeidstid/arbeidstidStegUtils.ts:59`) bruker `>`, så steget eller seksjonen utelates. DTO-en regner frilansen som aktiv (`utils/soknadsdataToSoknadDTO.ts:124–125`), finner ingen arbeidstid og returnerer `undefined` (`:244–248`). Oppsummeringen viser da `oppsummering.manglendeData` og stopper innsendingen. Verifisert med en midlertidig test: `erFrilanserIKurs` gir `true`, `skalViseArbeidstid` gir `false` og `getArbeidstidAktiviteter` gir 0 aktiviteter. Bruk én felles regel på alle tre stedene.
2. **Helgedager vises i skjemaet og sendes med fravær.** `søknadsdatoer` tar med helg i periodemodus (`steps/kurs/utils.ts:67`). Skjemaet viser et tidsfelt per dato (`ArbeidstidSteg.tsx:111–135`), og `toArbeidIPeriode` sender alle datoer (`utils/soknadsdataToSoknadDTO.ts:30–38`). Ved helt fravær får lørdag og søndag normaltimer delt på 5. v1 viste bare ukedager (`DurationWeekdaysInput`) og filtrerte bort helg i API-dataene (`tidsbrukApiUtils.ts:71`, `getDatesInDateRange(periode, true)`).
3. **Intl følger ikke v2-mønsteret.** Steget lager en lokal `useStepIntl` med `useIntl` (`ArbeidstidSteg.tsx:11`, `:25`) og bruker `text()` i JSX i stedet for `AppText` (`:63–109`, `:194–198`, `:211–230`). Om-barnet og PSB-v2 bruker `useAppIntl` og `AppText` fra `@app/i18n`. Kursrapporten påpekte det samme.
4. **Seksjonstitlene for frilans og SN er hardkodet.** `navn: 'Frilans'` og `navn: 'Selvstendig næringsdrivende'` (`arbeidstidStegUtils.ts:64`, `:73`) brukes som tittel (`ArbeidstidSteg.tsx:202`). Nynorsk mister «Sjølvstendig næringsdrivande». v1 brukte `fraværIPeriode.FrilansLabel` og `fraværIPeriode.SNLabel`. Flytt tekstene til i18n med v1-ordlyden, slik PSB-v2 gjør i `getTittel`.
5. **Logging av bekreftelsesdialogen mangler.** v1 logget `bekrefterIngenFraværFraArbeid` og `avkrefterIngenFraværFraArbeid` (`hooks/useLogSøknadInfo.ts`). PSB-v2 logger de samme hendelsene med `useAnalyticsInstance`. v2 logger ingenting (`ArbeidstidSteg.tsx:218–230`), selv om appen har analytics (`App.tsx:51`).
6. **Død og duplisert kode.** `skalViseArbeidstid` i `arbeidstidStegUtils.ts:264–268` brukes ikke. Steg-config har sin egen versjon med en annen regel. Aliasene `getArbeidstidStepInitialValues` og `getArbeidstidSøknadsdataFromFormValues` (`:270–271`) brukes ikke. `index.ts` eksporterer også `cleanupArbeidstidFormValues`, `getArbeidstidAktiviteter`, `harKunValgtJobberSomNormalt`, `toArbeidIPeriodeSøknadsdata` og `toArbeidstidFormValues`, som ingen bruker utenfor steget.
7. **Struktur.** `ArbeidIPeriodeSpørsmål` ligger inline i stegfila (`ArbeidstidSteg.tsx:38–145`). PSB-v2 har den i egen fil. `dato as ISODate` (`:118`, `:130`) skjuler at `søknadsdatoer` er typet som `string[]`.

## Avklart

- v1 er fasit for ukevisning, maks timer per dag, regelen for sluttdato og innsending når arbeidstid mangler.
- Avvik fra v1: Dager det ikke er søkt for, vises som gjennomstreket dato uten tidsfelt. I v1 var de deaktiverte tidsfelt. Ved månedsskifte står samme dag i to uker. v1 hadde da to felt med samme navn, men det ene var deaktivert, og Formik validerer ikke deaktiverte felt. I RHF må dette løses bevisst. Avviket vurderes på nytt når komponenten portes til core.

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
- `shouldUnregister: true` sammen med `methods.register('context')` beholder trolig `context` i utkastet, men det er ikke testet ved gjenopptak.

## Mockdata

v2 har bare én arbeidsgiver i scenarioene (`mock/scenarios/scenarioer.ts:8–17`). v1 har i tillegg `arbeidsgiverMedFrilansoppdragMock` og `arbeidsgiverIngenArbeid`, som v1 sine Playwright-tester bruker. v2 mangler scenarioer for frilansoppdrag og for søker uten arbeid.

## Testresultat

- `cd apps/opplaringspenger-soknad-v2 && npx vitest run src/app`: 9 testfiler og 50 tester består.
- Testene dekker periode for frilans og SN, ukegruppering, stegregelen for frilansslutt og innsending når frilans mangler arbeidstid.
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
- Langt kurs over et månedsskifte. Sjekk ukeoverskriftene og at uka deles ved månedsskiftet.
- Frilans som sluttet midt i kurset. Sjekk at bare dagene fram til sluttdato vises.
