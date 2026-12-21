# Gjennomgang av legeerklæringssteget (v1 mot v2)

Rapporten sammenligner dokumentasjonssteget (`steps/legeerklaring`) i `opplaringspenger-soknad-v2` med v1 (`opplaringspenger-soknad/src/app/søknad/steps/legeerklæring`).

Steget følger v2-mønsteret for vedlegg. Det bruker `useSøknadStepForm`, `VedleggPanel`, de delte vedleggshjelperne fra `@sif/soknad-forms` og `useManglendeVedlegg`. Spørsmål, betingelser, validering, tekster i skjema og oppsummering og innsendt payload er like v1. Avvikene er små. Det største er at steget ikke tar med fødselsattesten fra om-barnet-steget når samlet størrelse kontrolleres, slik om-barnet-steget gjør motsatt vei. V1 hadde samme mangel. Ellers gjelder funnene en ny nynorsk tekst, uklar sjekk av manglende vedlegg etter opplasting og manglende testdekning.

## Må utbedres

Punktene er sortert etter prioritet.

1. **Samlet størrelse tar ikke med fødselsattesten** (`LegeerklæringSteg.tsx:61–70`). `VedleggPanel` og `getVedleggValidator()` får ingen `otherFiles`. Om-barnet-steget sender legeerklæringene som `otherFiles` både til panelet og validatoren (`FødselsattestPart.tsx:23, 32, 38`). Konsekvens: Bruker kan laste opp fødselsattest på 20 MB og legeerklæringer på 20 MB uten feil eller varsel, fordi om-barnet-steget allerede er sendt inn og ikke valideres på nytt. V1 hadde samme mangel (`LegeerklæringForm.tsx:49`, `andreVedlegg` sendes aldri inn fra `LegeerklæringStep.tsx:77`). Dette er en feil i v1 som ikke bør kopieres. Hent fødselsattesten fra `søknadsdata[SøknadStepId.OM_BARNET]` når `type === 'annetBarnUtenFnr'`, og send den til både `otherFiles` og validatoren.
2. **Mulig ny sjekk av manglende vedlegg etter hver opplasting** (`LegeerklæringSteg.tsx:32–34`). Lista med ID-er bygges fra `defaultValues`. `lagre()` oppdaterer `persistedFormValues` i storen (`useMellomlagring.ts:46`). `useStepData` abonnerer på den (`useStepData.ts:58, 62`), og `useSøknadStepForm` regner ut `defaultValues` på nytt ved hver render (`useSøknadStepForm.ts:25`). Da endres query-nøkkelen i `useManglendeVedlegg` (`useVedlegg.ts:31–33`), og hooken sender et nytt `POST /vedlegg/eksisterer`. Dokumentasjonen til hooken sier at sjekken ikke skal kjøres ved lagring eller sletting. V1 låste lista med `useState` (`LegeerklæringForm.tsx:54–57`). Konsekvensen er ekstra kall, ikke feil visning. Ikke bekreftet i nettleser (se «Bekreftet og mistanker»). Samme mønster finnes i `FødselsattestPart.tsx:24–26` og `omsorgspengesoknad-v2/.../DeltBostedSteg.tsx:36–38`, så løsningen bør tas samlet, helst i rammeverket eller ved å låse lista i steget.
3. **Testdekningen mangler for viktige tilfeller** (`legeerklaeringStegUtils.test.ts`).
   - Ingen test viser at ubesvart `skalEttersendeVedlegg` gir `undefined`. Konsistenssjekken er avhengig av det.
   - Ingen test viser at hydrering og tilbakemapping gir identiske søknadsdata for et lagret vedlegg uten andre endringer. Konsistenssjekken sammenligner nettopp dette (`checkConsistencyForSteps.ts`). Den første testen dekker det bare indirekte.
   - Playwright i v2 (`playwright/utils/soknadsflyt.ts:101–102`) svarer bare nei og laster ikke opp noe. V1-testen lastet opp en fil (`6.dokumentasjonStep.ts`). Ingen v2-test dekker opplasting, sletting, ettersending med kategorier eller vedlegg som mangler i backend.
4. **Ubrukte eksporter i `index.ts`** (`index.ts:4–5`). `toLegeerklæringFormValues`, `LegeerklæringFormFields` og `VedleggType` brukes ikke via indeksen. `formValuesToSøknadsdata.ts:12` importerer typen direkte fra `types`. `VedleggType` reeksporteres i to ledd (`Soknadsdata.ts` → `types.ts` → `index.ts`). Fjern det som ikke brukes.

## Må avklares

- **Ny nynorsk tekst** (`i18n/nn.ts:15`). V1 hardkodet legendene «Skal du ettersende vedlegg?» og «Hvilke vedlegg skal du ettersende?» på bokmål for begge språk (`LegeerklæringForm.tsx:109, 127`). V2 har nynorskteksten «Kva vedlegg skal du ettersende?», som ikke finnes i v1. Den retter en feil i v1, men ordlyden må godkjennes.
- **Valgte kategorier nullstilles når bruker svarer nei** (`LegeerklæringSteg.tsx:26`). Med `shouldUnregister: true` mister bruker valgene i avkrysningsgruppen hvis svaret endres fra ja til nei og tilbake. V1 husket valgene i skjemaet, men sendte dem ikke inn. Payload er lik. Avklar om dette er ønsket v2-oppførsel. Det er konsistent med arbeidssituasjon og arbeidstid i samme app.
- **Vedlegg lagres ikke i søknadsdata før steget sendes inn.** V1 skrev vedleggene til søknadsdata ved hver endring (`LegeerklæringStep.tsx:51–60`) og satte `skalEttersendeVedlegg: false` hvis spørsmålet var ubesvart. V2 lagrer bare utkastet (`lagre()`), og konsistenssjekken fanger avvik før oppsummeringen. Konsekvens: Går bruker tilbake til om-barnet-steget uten å sende inn dette steget, teller `otherFiles` der bare de innsendte legeerklæringene. Dette er tilsiktet v2-oppførsel, men påvirker punkt 1 i «Må utbedres».
- **Maks antall vedlegg.** V1 tillot 100 opplastede vedlegg i validatoren. V2 tillater 20 per felt (`VedleggPanel`) og 20 totalt i `getVedleggValidator`. Dette kommer fra rammeverket og er felles for v2.
- **Engelske og blandede navn.**
  - Tekstnøklene heter `legeerklæringSteg.counsellorPanel.*` (`nb.ts:2–10`). Arbeidssituasjonssteget bruker `veileder`. Navnet er arvet fra v1, men punkt 6 i gjennomgangsprompten ber om norske navn. Kurssteget har samme navn, så valget bør tas for begge.
  - Mappa og steg-ID-en skrives `legeerklaring`, mens filnavn og eksport skrives `legeerklaering` (`legeerklaeringStegUtils.ts`, `legeerklaeringStegMessages_nb`). Velg én skrivemåte.
- **Mockdata for manglende vedlegg.** V2-MSW svarer `finnes` ut fra vedlegg i minnet (`mock/msw/handlers.ts:47–50`). Etter omlasting av siden regnes derfor alle mellomlagrede vedlegg som manglende. Det gjør feilvisningen enkel å teste, men skiller seg fra v1, som alltid svarte `finnes: true`. Avklar om dette er ønsket, eller om det trengs et eget scenario.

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

Mistanker som ikke er kontrollert i nettleser:

- Punkt 2 i «Må utbedres» er utledet fra koden. Kontroller i nettverkspanelet at `POST /vedlegg/eksisterer` sendes på nytt etter opplasting.
- Optimistisk sletting ligger i `useFileUploader` i `@sif/rhf` og er ikke lest i denne gjennomgangen.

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
