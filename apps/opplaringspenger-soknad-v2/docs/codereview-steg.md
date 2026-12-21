# Prompt for gjennomgang av et steg

Bytt ut `[STEG]` før bruk.

```text
Vi verifiserer v2-versjonen av opplæringspenger steg for steg. Gjennomgå [STEG] i apps/opplaringspenger-soknad-v2 mot det tilsvarende steget i apps/opplaringspenger-soknad.

Dette er en gjennomgang, ikke en implementeringsoppgave. Ikke endre kode eller opprett filer.

Grunnlag
- Følg relevante skills og etablerte v2-mønstre. Bruk om-barnet-steget som lokal referanse for oppryddet struktur og intl.
- Felles rammeverksoppførsel og komponentmønstre skal følge v2. Bruk v1 som grunnlag for faglige regler, innhold, betingede spørsmål og data som sendes inn.
- Les aktive kallsteder og implementasjoner før du konkluderer. En tekstnøkkel i v1 beviser ikke at teksten brukes.
- Rapporten docs/kurs-steg-gjennomgang.md i v2-appen beskriver tidligere funn. Bruk dem som kontrollpunkter, ikke som bevis på feil i dette steget.
- Endringene som er gjort er utført av en modell med dårlig resonnering, slik at det kan være avvik som rett og slett er feil. Brukeropplevelsen skal være som i v1

Kontroller særlig

1. V2-standard og struktur
- Brukes rammeverkets hooks og komponenter fremfor lokale kopier?
- Finnes det delte komponenter eller dialoger i packages/core som bør erstatte egenimplementasjon? Les kontrakten før du anbefaler bytte.
- Er store steg delt hensiktsmessig i seksjoner/, spørsmål/ og info/?
- Finnes dupliserte startverdier, validatorer, opprydding eller effekter? Skill nødvendig ansvar i ulike lag fra reell dobbeltlogikk. Ikke anbefal å fjerne validering uten å kontrollere konsekvensene.
- Har appen legacy-importer eller manglende direkte avhengigheter?

2. Intl og tekst
- Brukes useAppIntl/AppText fremfor direkte useIntl, lokale teksthooks eller defaultMessage som skjuler manglende nøkler?
- Er nøklene typesikre uten casts, og får dato-/landformatering riktig locale?
- Ligger tekstene etter appens etablerte i18n-mønster?
- Sammenlign aktive tekster ordrett for både nb og nn, inkludert feilmeldinger, hjelpetekster og dialoger.
- Skill rammeverkets standardtekst fra appens faglige tekst. Finn nye, endrede og ubrukte tekster. Ikke foreslå ny ordlyd.

3. Funksjon og validering
- Kartlegg synlige spørsmål, påkrevde svar og betingelser for hver variant.
- Sammenlign faktiske validatorer: grenser, datoer, overlapp, duplikater, avhengige felt og feilmeldinger.
- Kontroller at ugyldige svar gir synlig feil, ikke bare undefined fra mappingen.
- Kontroller hva som skjer når brukeren endrer tidligere svar og felt skjules, datoer endres eller listeelementer slettes.
- Skill tilsiktet v2-oppførsel fra faglige avvik og mulige feil i v1. Ikke krev at feil i v1 kopieres.

4. Dataflyt
- Følg hele kjeden: startverdier → skjemadata → cleanup → søknadsdata → gjenopptak → oppsummering → generert DTO.
- Bevares ubesvart, ja og nei uten at mappingen finner på svar?
- Fjernes skjulte eller utdaterte data fra oppsummering og innsending?
- Trenger andre steg synkronisering eller invalidering når dette steget endres? Verifiser rammeverkets faktiske håndtering, ikke anta at konsistenssjekken ordner det.
- Sammenlign relevant payload med v1. Interne typenavn trenger ikke være like hvis informasjon og kontrakt er bevart.

5. Mockdata og tester
- Sammenlign relevante mockdata, scenarioer og MSW-responser med v1. Oppgi konkrete forskjeller.
- Vurder dekning for mapping begge veier, betingelser, svarendringer og payload.
- Kjør målrettede eksisterende enhetstester når det er mulig. Ikke kjør pnpm install eller Playwright. Oppgi hvilke manuelle/Playwright-scenarioer jeg bør kjøre.

6. Språk
- Ikke lag engelske uttrykk for domeneord og seksjoner som har norske navn i koden
- Eksempel:  svar på ferie skal da ikke være travelAnswer, men ferieSvar.

Leveranse
- Kort konklusjon om hva som er verifisert og hva som avviker.
- Prioritert liste over det som må utbedres, med konkret konsekvens og fil-/linjereferanser.
- Egen liste over faglige avklaringer og tilsiktede v2-forskjeller som må besluttes.
- Skill bekreftede funn fra mistanker og forhold som ikke er kontrollert.
- Oppgi eksakte testkommandoer og resultater. Ikke presenter beståtte utils-tester som bevis på at UI eller hele dataflyten fungerer.
```

Lagre rapporten under applikasjonens docs folder med [stegnavn]-gjennomgang.md som filnavn
