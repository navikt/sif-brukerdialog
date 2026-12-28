# Prompt for helhetlig gjennomgang av søknaden

Brukes etter at alle stegene er gjennomgått hver for seg. Kjør Playwright før du starter, og legg ved resultatet.

```text
Vi verifiserer v2-versjonen av opplæringspenger som helhet. Gjennomgå hele søknaden i apps/opplaringspenger-soknad-v2 mot apps/opplaringspenger-soknad (v1).

Dette er en gjennomgang, ikke en implementeringsoppgave. Ikke endre kode. Den eneste fila du skal lage er rapporten docs/helhet-gjennomgang.md i v2-appen.

Krav
- Opplevd funksjonalitet skal være lik v1: samme spørsmål, samme betingelser, samme rekkefølge, samme validering og samme innhold i oppsummering og kvittering.
- Tekstene skal være ordrett like v1 for både nb og nn. Rammeverkets standardtekster i v2 er unntatt.
- Dataene skal samles inn korrekt: alt brukeren svarer skal komme fram i innsendt søknad, og skjulte eller utdaterte svar skal ikke sendes.
- Felles rammeverksoppførsel og komponentmønstre skal følge v2 og være lik de andre v2-appene. Bruk v1 som fasit for innhold, faglige regler og data.

Grunnlag
- Rapportene docs/*-steg-gjennomgang.md beskriver funn per steg og hva som er rettet. Bruk dem som kontrollpunkter, ikke som bevis. Rettingene kan ha laget nye avvik.
- Les aktive kallsteder og implementasjoner før du konkluderer. En tekstnøkkel i v1 beviser ikke at teksten brukes.
- Følg relevante skills (sif-v2-migrering, sif-soknad-setup, sif-soknad-oppsummering, sif-intl).

Kontroller særlig

1. Brukerflyt fra start til slutt
- Gå gjennom velkomstside, alle steg, oppsummering og kvittering for de viktigste variantene: arbeidstaker, frilanser, selvstendig, kombinasjoner, ingen arbeid, utenlandsopphold og manglende vedlegg.
- Kontroller at steg vises eller hoppes over under samme betingelser som i v1.
- Kontroller hva som skjer når brukeren går tilbake og endrer svar som påvirker senere steg.
- Kontroller mellomlagring og gjenopptak: lander brukeren på riktig steg med riktige svar?

2. Tekster
- Sammenlign aktive tekster ordrett mot v1 i nb og nn for alle steg, inkludert feilmeldinger, hjelpetekster, dialoger, oppsummering og kvittering.
- Finn manglende, endrede og ubrukte nøkler. Ikke foreslå ny ordlyd.
- Kontroller at dato, land og tall formateres med valgt språk.

3. Datainnsamling
- Følg hele kjeden for hvert felt: skjemadata → søknadsdata → DTO → oppsummering → innsendt payload.
- Kontroller at ubesvart, ja og nei bevares uten at mappingen finner på svar.
- Kontroller at data fra skjulte spørsmål og slettede listeelementer fjernes.
- Kontroller synkronisering mellom steg, for eksempel når periode eller arbeidsforhold endres.

4. Konsistens mellom stegene
- Samme mønster for validering, varsler (SifAlert, SifInfoCard, AriaLiveRegion), intl og struktur i alle steg.
- Ingen lokale kopier av rammeverkskomponenter eller legacy-importer.

5. Tester
- Kjør pnpm lint:tsc, pnpm lint:eslint og pnpm test i v2-appen. Ikke kjør pnpm install eller Playwright.
- Vurder om mapping og payload har dekning for variantene over. Oppgi hvilke Playwright-scenarioer jeg bør kjøre.

6. DTO og payload
- Sammenlign payload fra v2 med payload fra v1 felt for felt for de samme variantene.
- Interne typenavn trenger ikke være like hvis informasjon og kontrakt er bevart.

Leveranse (docs/helhet-gjennomgang.md)
- Kort konklusjon om hva som er verifisert og hva som avviker.
- Må utbedres: prioritert liste med konsekvens for brukeren eller dataene, og fil- og linjereferanser.
- Tekstavvik: tabell med nøkkel, språk, v1-tekst og v2-tekst.
- Avvik i DTO: egen seksjon til avklaring. For hvert avvik: felt, v1-verdi, v2-verdi, hvilke varianter som rammes, og om informasjon går tapt. Ikke foreslå løsning, bare beskriv avviket.
- Må avklares: faglige spørsmål og tilsiktede v2-forskjeller, inkludert åpne punkter fra stegrapportene.
- Skill bekreftede funn fra mistanker og fra forhold som ikke er kontrollert.
```
