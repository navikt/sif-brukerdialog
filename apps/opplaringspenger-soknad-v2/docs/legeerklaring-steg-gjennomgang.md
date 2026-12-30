# Gjennomgang av legeerklæringssteget (v1 mot v2)

Rapporten sammenligner dokumentasjonssteget (`steps/legeerklaring`) i `opplaringspenger-soknad-v2` med v1 (`opplaringspenger-soknad/src/app/søknad/steps/legeerklæring`).

Steget følger v2-mønsteret for vedlegg. Det bruker `useSøknadStepForm`, `VedleggPanel`, de delte vedleggshjelperne fra `@sif/soknad-forms` og `useManglendeVedlegg`. Spørsmål, betingelser, validering, tekster i skjema og oppsummering og innsendt payload er like v1. Den opprinnelige gjennomgangen fant at samlet størrelse ikke tok med fødselsattesten, en mulig ekstra sjekk etter opplasting og manglende testdekning. Disse tekniske problemene er rettet nedenfor. Den nye nynorske teksten og ønsket nullstillingsoppførsel står fortsatt åpne.

## Status etter oppfølging

### Utbedret

- Fødselsattesten inngår nå i både `otherFiles` og validatoren.
- Vedleggs-ID-ene låses med `useState`, slik at opplasting eller sletting ikke endrer queryen i `useManglendeVedlegg`.
- Ubrukte eksporter er fjernet.
- Norske navn er brukt for veiledertekstene, og hjelpefila heter `legeerklæringStegUtils.ts`.
- Standardmocken regner opplastede vedlegg som eksisterende. Egne scenarioer dekker manglende vedlegg og backendfeil.
- Enhetstester dekker ubesvart svar og roundtrip av lagrede vedlegg. Playwright dekker opplasting, kategorier, payload og backendfeil.

### Gjenstår

- Legg til eksplisitt Playwright-test for sletting.
- Legg til eksplisitt Playwright-test for kategorinullstilling ved «ja» til «nei» og tilbake til «ja».

### Åpne avklaringer

- Nullstilling av kategorier må dokumenteres som ønsket v2-oppførsel eller endres.

## Opprinnelige utbedringspunkter og status

Punktene er sortert etter prioritet.

1. **Utbedret: samlet størrelse tar ikke med fødselsattesten.** Steget henter attesten fra `OM_BARNET` og sender den til både `VedleggPanel` og validatoren. Begrensningen gjelder dermed total vedleggssamling.
2. **Utbedret: sjekk av manglende vedlegg etter hver opplasting.** Steget låser lista med vedleggs-ID-er ved første render, slik at query-nøkkelen ikke endres når `defaultValues` oppdateres etter opplasting eller sletting.
3. **Delvis utbedret: testdekningen manglet for viktige tilfeller.** Enhetstester og Playwright dekker nå hovedflyten. Sletting og kategorinullstilling etter svarendring mangler fortsatt som eksplisitte Playwright-scenarioer.
   - Enhetstester dekker nå at ubesvart svar gir `undefined`, og at et lagret vedlegg kan hydreres og mappes tilbake uendret.
   - Playwright dekker opplasting, ettersending med kategorier, payload og vedlegg som backend ikke finner.
   - Sletting og kategorinullstilling etter svarendring mangler fortsatt som egne scenarioer.
4. **Utbedret: ubrukte eksporter i `index.ts`.** Indeksen eksporterer bare komponenter og typer som har aktive brukere.

## Åpne avklaringer

- **Valgte kategorier nullstilles når bruker svarer nei** (`LegeerklæringSteg.tsx:26`). Med `shouldUnregister: true` mister bruker valgene i avkrysningsgruppen hvis svaret endres fra ja til nei og tilbake. V1 husket valgene i skjemaet, men sendte dem ikke inn. Payload er lik. Avklar om dette er ønsket v2-oppførsel. Det er konsistent med arbeidssituasjon og arbeidstid i samme app.

## Avklart

- **Nynorsk tekst.** Steget beholder «Kva vedlegg skal du ettersende?». Dette er godkjent i den helhetlige gjennomgangen.
- **Vedlegg lagres ikke i søknadsdata før steget sendes inn.** V1 skrev vedleggene til søknadsdata ved hver endring (`LegeerklæringStep.tsx:51–60`) og satte `skalEttersendeVedlegg: false` hvis spørsmålet var ubesvart. V2 lagrer bare utkastet (`lagre()`), og konsistenssjekken fanger avvik før oppsummeringen. Konsekvens: Går bruker tilbake til om-barnet-steget uten å sende inn dette steget, teller `otherFiles` der bare de innsendte legeerklæringene. Dette er tilsiktet v2-oppførsel og er ikke en regresjon når stegene gjennomføres i vanlig rekkefølge.
- **Maks antall vedlegg.** V1 tillot 100 opplastede vedlegg i validatoren. V2 tillater 20 per felt (`VedleggPanel`) og 20 totalt i `getVedleggValidator`. Dette kommer fra rammeverket og er felles for v2.
- **Norske navn.** `counsellorPanel` og `legeerklaering` i de aktive stegmappene er fjernet. Steget bruker `veileder` og `legeerklæring`.
- **Mockdata for manglende vedlegg.** Standardmocken svarer at opplastede vedlegg finnes, og egne scenarioer kan simulere manglende vedlegg og backendfeil.

## Bekreftet og mistanker

Bekreftet ved kodelesing og sammenligning med v1:

- Steget bruker `useSøknadStepForm`, `SøknadStep`, `SøknadStepForm`, `VedleggPanel`, `toUploadedFile`, `isUploadedVedlegg` og `toPersistedVedlegg`, og har ingen lokale kopier av vedleggshjelperne eller legacy-importer.
- Layout (`FormLayout.Content` med `SifGuidePanel`) er lik kurs-, arbeidssituasjons- og arbeidstidssteget.
- Intl bruker `useAppIntl`, `AppText` og `useSifValidate('legeerklæringForm')`, uten casts eller `defaultMessage`. `nn.ts` er typet mot nøklene i `nb.ts`.
- Tekstene i guidepanelet, vedleggsetiketten, kategoriene og valideringsmeldingene er ordrett like v1 på nb og nn. Feilmeldingene for antall og størrelse er like v1-standardtekstene i `@core.formikVedleggList.validation.*`. `noVedleggUploaded` mangler i v2, men vedlegg er ikke påkrevd, så feilkoden kan ikke oppstå.
- Oppsummeringstekstene (`oppsummering.dokumentasjon.*`) og stegtittelen er ordrett like v1 på nb og nn. Oppsummeringen viser vedlegg fra søknadsdata og ettersending fra DTO-en, som i v1.
- Ubrukte v1-tekster: `vedleggsliste.ingenLegeerklæringLastetOpp` og `dokumenter.advarsel.totalstørrelse.*` brukes ikke i v1 og er riktig utelatt. Varselet om samlet størrelse kommer fra `VedleggPanel`.
- Spørsmål og betingelser er like v1: valgfri opplasting, påkrevd ja/nei om ettersending, og påkrevd valg av minst én kategori når svaret er ja.
- Mappingen bevarer ubesvart, ja og nei. Ubesvart gir `undefined`, så steget regnes ikke som fullført. Kategorier fjernes ved nei (`legeerklaeringStegUtils.ts:31–34`).
- DTO-en er lik v1: `vedlegg` er backend-URL-er, og `vedleggSomSkalEttersendes` sorteres og snus slik at «Annet» kommer sist (`soknadsdataToSoknadDTO.ts:410–416`). V2 kopierer lista før sortering, mens v1 sorterte søknadsdata på stedet.
- Oppsummeringen sjekker manglende vedlegg for både fødselsattest og legeerklæringer, sperrer innsending mens sjekken pågår eller noe mangler, og viser egen feilmelding (`OppsummeringSteg.tsx:54–61, 114–122`).
- Konsistenssjekken fanger utkast som avviker fra innsendte søknadsdata, for eksempel et slettet vedlegg som ikke er sendt inn på nytt.

Sletting er ikke omtalt i en egen Playwright-test. Optimistisk sletting ligger i `useFileUploader` i `@sif/rhf`.

## Testresultat

```
cd apps/opplaringspenger-soknad-v2
npx vitest run src/app/steps/legeerklaring src/app/utils/__tests__/soknadsdataToSoknadDTO.test.ts src/app/steps/om-barnet
```

Resultat: 3 testfiler, 11 tester, alle bestått. Testene dekker mapping og DTO, ikke UI, opplasting eller sjekken av manglende vedlegg.

## Scenarioer å teste manuelt eller i Playwright

1. Last opp to filer, svar nei og gå videre. Kontroller oppsummering og payload (`vedlegg` med to URL-er, `skalEttersendeVedlegg: false`).
2. Svar ja, velg alle tre kategorier og send inn. Kontroller at rekkefølgen i payload er legeerklæring, kursinformasjon, annet.
3. Svar ja, velg kategorier, bytt til nei og tilbake til ja. Kontroller at valgene er nullstilt, og at payload ikke har kategorier ved nei.
4. Last opp en fil, last siden på nytt før steget sendes inn. Kontroller at fila gjenopprettes og at den vises som manglende med v2-mocken.
5. Slett et vedlegg etter at steget er sendt inn, og gå til oppsummeringen via stegindikatoren. Kontroller at konsistenssjekken stopper bruker.
6. Velg annet barn uten fødselsnummer som bor i utlandet, last opp fødselsattest, og last deretter opp legeerklæringer slik at summen passerer 24 MB. Kontroller om varsel eller valideringsfeil vises (punkt 1).
7. Følg nettverkspanelet ved opplasting og sletting i steget, og se om `POST /vedlegg/eksisterer` sendes på nytt (punkt 2).
