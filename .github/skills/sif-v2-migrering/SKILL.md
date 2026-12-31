---
name: sif-v2-migrering
type: action
description: Migrer en hel søknadsapp fra v1 (@navikt/sif-common-*) til v2 (@sif/soknad-app) — fasit, arbeidsflyt, snubletråder og sjekkliste før merge.
---

# sif-v2-migrering

## Bruk når

- En v1-app skal få en `-v2`-motpart.
- En migrert app skal verifiseres før merge.

Regler for hvordan en v2-app er bygd, står i `sif-soknad-setup`, `sif-soknad-add-step` og `sif-soknad-oppsummering`. Denne skillen dekker det som er særskilt for migrering. Enkeltdialoger porteres med `sif-dialog-migration`.

## Grunnlag for migreringen

- **V1-appen** er sammenligningsgrunnlag for faglig flyt, stegrekkefølge, tekst (nb og nn), validering, betinget visning og oppsummering. Følg etablerte v2-mønstre for rammeverksoppførsel og komponenter.
- **Ved en mulig feil i v1:** Følg det aktive kallstedet. Vis utvikleren et konkret eksempel på dagens oppførsel, hva som bør skje i stedet, og konsekvensen for brukeren eller innsendingen. Behold dagens faglige oppførsel til utvikleren har godkjent avviket. Dekk godkjente feilrettinger med regresjonstester i v2. Ikke endre v1 som del av migreringen.
- **Samtykket på velkomstsiden** er et bevisst unntak. En migrert app bruker teksten og komponenten fra v2-rammeverket. Ordlyden i v1 skal ikke kopieres til v2.
- **Den genererte DTO-typen** fra `@sif/*-api` er fasit for innsendingen. Ikke lag lokale API-typer eller casts.
- **En fungerende v2-app** (se referanseappene i `sif-soknad-setup`) er fasit for Vite-, CSS-, Tailwind-, MSW- og Docker-riggen.

## Overgang fra v1 til v2

- Ikke migrer eksisterende mellomlagringer fra v1 til v2. Du trenger heller ikke støtte tidligere v2-utkast mens v2-appen fortsatt er under utvikling og ikke er satt i produksjon.
- Bruk en ny mellomlagringsversjon når formatet endres i denne perioden. Sjekk at appen starter på velkomstsiden i stedet for å prøve å lese et utkast i gammelt format.
- Sammenlign v1 sin invalidering av mellomlagring med v2. Hvis søknaden avhenger av endringer i oppstartsdata, bruk `mellomlagringGrunnlag` med ikke-sensitive, grove verdier.
- **Frem til v2 er satt i produksjon, skal en dev-deploy av v2 erstatte v1 i dev.** La den manuelle workflowen bygge v2-workspacet, men bruk samme Nais-navn, namespace og ingress som v1 i v2 sin `nais/dev-gcp.json`. Behold samme `PUBLIC_PATH` og pek inn- og utlogging til samme host. Behold v2 sin egen APM-nøkkel i dev etter overgangsregelen i `sif-apm`. Ikke endre v1 eller prod som del av dev-oppsettet.
- Avklar tidlig om den manuelle workflowen har v2 som eget byggevalg. Meld fra hvis valget mangler, og be om godkjenning før du endrer workflowen eller deployer. Så lenge begge valg finnes, kan en manuell v1-deploy gjenopprette v1 i dev.

## Arbeidsflyt

1. Sett opp appskallet etter `sif-soknad-setup`. Sammenlign riggen med en v2-app, ikke med v1.
2. Lag en scenariomatrise før du porter steg med betingede spørsmål. For hver faglig variant, noter hvilke felt som vises og må besvares, hva oppsummeringen skal vise, og hva som skal sendes inn. Ta med overganger der et tidligere svar endres og et felt blir skjult. Noter hvilke svar som da må fjernes fra oppsummering og innsending.
3. Port ett steg om gangen: Les v1-komponenten, i18n-filene, hjelpefunksjonene og typene først. Oppdater mappingen til søknadsdata og DTO, og legg til tester for mappingen.
4. Kjør `pnpm check:types`, `pnpm lint:eslint`, `pnpm test` og `pnpm build` i appen etter hvert steg. Bruk matrisen til å dekke synlige og skjulte svar i oppsummeringen med Playwright. Bruk målrettede tester for mapping og validering, fremfor å gjenta hele innsendingsløypa for hver variant. Playwright kjøres av utvikleren.
5. Arbeidsnotater (status, instrukser) kan ligge i appen underveis. Skriv dem etter at koden er ferdig, ikke før. Flytt varig lærdom til skills før merge, og slett notatene når appen er verifisert.

## Snubletråder

- **Komponenttester for steg.** Ikke skriv `*.test.tsx` som rendrer steg med mockede rammeverk og API-er. Test regler i Vitest og oppførsel i Playwright, se «Tester» i `sif-soknad-add-step`.
- **Appskallet er mer enn ruter.** v1 sin `SoknadApplication` og `App.tsx` har innstillinger for appstatus, språkvelger og analytics. Alle skal ha en v2-motpart. At en env-variabel ligger i Nais, betyr ikke at koden bruker den.
- **Dockerfile skal være lik referanseappens.** Bruk samme images, stages, kommandoer og rekkefølge som `apps/omsorgspengesoknad-v2`. Bare `APP` og `SCOPE` skal peke på v2-workspace og -pakken. Ikke legg inn egne base images eller `USER`-håndtering.
- **Legacy kommer inn bakveien.** Kopierte filer tar med seg `@navikt/sif-common-*`, også CSS-importer som `sif-ds-theme.css` (v2-versjonen ligger i `@sif/soknad-ui`). Legacy skal erstattes, ikke pakkes inn i en wrapper.
- **Indirekte avhengigheter.** Bygget kan virke selv om `@sif/soknad-forms` eller `@sif/validation` bare kommer med via en annen pakke. Hver pakke appen importerer fra, skal stå i appens `package.json`.
- **Tekst skrives om eller ubrukte v1-tekster blir synlige.** Agenten «forbedrer» formuleringer eller kopierer hele i18n-filer uten å kontrollere kallstedene. Kopier synlig v1-tekst ordrett. En nøkkel som bare finnes i en v1 i18n-fil er ikke bevis på at teksten er synlig i v1. Ikke porter den før du har funnet et aktivt kallsted.
- **`toFormValues` finner på svar.** Ubesvart, ja og nei er ulike tilstander. Ikke utled et svar fra om et tilhørende felt finnes, som `starterUndeveis: toYesOrNo(!!fosterhjem.startdato)`. En manglende dato betyr ikke at brukeren har svart nei. Bevar det eksplisitte svaret i søknadsdata når det ikke kan gjenskapes entydig, og la ubesvarte spørsmål forbli ubesvart ved gjenopptak. Kontroller begge retninger av mappingen med tilfeller for ubesvart, ja og nei, også etter cleanup.
- **Direkte `useIntl`.** Når appen eller pakken allerede har en intl-hook, for eksempel `useAppIntl` eller `useSifSoknadFormsIntl`, skal migrert kode bruke den også for `locale`. Bruk `useIntl` direkte bare hvis det ikke finnes en lokal wrapper, eller når selve wrapperen defineres i `i18n/index.tsx`.
- **Filstrukturen kopieres fra v1.** Ikke la v1 sin oppdeling i komponenter styre v2. For store steg med flere seksjoner skal du dele opp i `seksjoner/`, `spørsmål/` og `info/`, slik «Store steg med flere seksjoner» i `sif-soknad-add-step` beskriver. Korte introtekster som bare brukes ett sted, skal ligge inline.
- **Ekstra grener rundt delte komponenter.** Sjekk hva v2-komponenten gjør selv (for eksempel med en tom liste) før du legger til egne varianter.
- **Delte pakker.** En endring i `packages/core` for å dekke et behov i én app gjelder alle apper. Den er et avvik fra v1 og skal stå i PR-en.
- **Notater i utakt med koden.** Status som skrives før koden er endelig, blir feil (for eksempel en annen tallgrense enn den koden bruker).

## Verifiser før merge

- [ ] Ingen treff på `sif-common` i appens `src`, `package.json` og CSS
- [ ] `SøknadAppProvider` dekker alle innstillinger fra v1 sitt appskall
- [ ] Alle `SIF_PUBLIC_*`-variabler i v1 sine Nais-filer finnes i v2 og er enten brukt i koden eller bevisst utelatt
- [ ] Endringer i oppstartsdata som gjør en mellomlagret søknad ugyldig, har en v2-mekanisme i `mellomlagringGrunnlag`
- [ ] V1-mellomlagring blir ignorert og appen starter ryddig på velkomstsiden
- [ ] `toFormValues` bevarer ubesvarte spørsmål og gjenskaper bare ja/nei-svar som er entydig lagret; fravær av datoer eller andre følgefelt blir ikke automatisk nei
- [ ] `Dockerfile` har samme images, stages, kommandoer og rekkefølge som `apps/omsorgspengesoknad-v2`; bare `APP` og `SCOPE` er appspesifikke
- [ ] `Dockerfile.dockerignore` er sammenlignet med samme referanseapp
- [ ] For hvert v1-steg er aktive `text()`-, `<AppText>`- og `FormattedMessage`-kall koblet til teksten som ble portert; ubrukte v1-nøkler er ikke kopiert inn
- [ ] Alle app-eide nb- og nn-tekstverdier i v2 finnes ordrett i aktive v1-komponenter eller i v1 sin aktive standard copy; v2-rammeverkstekst er identifisert som et tilsiktet unntak
- [ ] Ingen v2-kode rendrer en v1-nøkkel som ikke ble rendret i v1. En tekststrengs eksistens i v1 sin i18n-fil er utilstrekkelig
- [ ] Tekstavvik og andre tilsiktede v2-unntak står i PR-en
- [ ] Før produksjonssetting bygger dev-valget v2 og peker til samme Nais-app og adresse som v1. Etter en godkjent deploy er det bekreftet at den eksisterende dev-adressen viser v2, ikke bare at workflowen lyktes.
- [ ] Hvis appen skal testes i dev, er lokale testresultater med mockede API-er rapportert separat fra det som er verifisert mot backend i dev
- [ ] Kode i appen eller pakken bruker lokal intl-hook i stedet for direkte `useIntl` når en slik hook finnes
- [ ] Endringer i delte pakker står i PR-en
- [ ] MSW har eksplisitte handlere, uten catch-all
- [ ] Payload-testen sammenligner hele request-body-en, ikke bare deler av DTO-en. Den dekker v1-paritet og appens bekreftelsesverdier.
- [ ] Playwright-testen fanger og validerer innsendingens request-body minst én gang
- [ ] Appen bruker `SøknadInitialDataLoader`, `useSendSøknad` og `useSøknadStepForm` fra `@sif/soknad-app` og har ingen egen kopi av statuslogikk, innsendingshook eller feillogging. HTTP 403 og 451 fra en påkrevd query gir tilgangsside. Ikke logg persondata eller request-/response-body.
- [ ] Arbeidsnotatene i appen stemmer med koden, og varig lærdom er flyttet til skills
