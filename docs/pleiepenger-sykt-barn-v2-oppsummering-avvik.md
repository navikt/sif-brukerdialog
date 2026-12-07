# Pleiepenger sykt barn v2: avvik i oppsummeringen mot v1

Denne filen er en arbeidsliste for fase 11 (oppsummering og innsending) i `apps/pleiepenger-sykt-barn-v2`. Hvert punkt sammenligner v2 med v1 (`apps/pleiepenger-sykt-barn`). Bruk filen som utgangspunkt i en ny sesjon.

## Beslutninger fra utvikleren

- Oppførselen skal følge v2-prinsippene og være lik på tvers av v2-appene. Bare innholdet hentes fra v1.
- Alle tekster i oppsummeringen skal være ordrett like i v1 og v2, på både bokmål og nynorsk. v2 skal ikke ha nye tekster. Trengs en tekst som ikke finnes i v1, skal utvikleren vurdere den først.
- Layout og innhold som mangler, skal rettes slik at oppsummeringen blir lik v1.
- API-valideringen fra v1 skal inn i v2 (se punkt 3).
- Sammenligningen av vedlegg i DTO og skjemadata skal ikke porteres. v2 bygger DTO fra de samme vedleggslistene som oppsummeringen bruker. Backend-sjekken med `useManglendeVedlegg` beholdes.
- Vedleggs-URL-er skal hentes fra `backendUrl` på `PersistedVedlegg`. Dette er gjort (se punkt 2).
- Kodegjennomgangen (seksjonen nederst) tas etter at avvikene er rettet.

## Kilder

- v1-oppsummering: `apps/pleiepenger-sykt-barn/src/app/søknad/oppsummering-step/**`. Tekster ligger i `i18n/nb.ts` og `i18n/nn.ts`, og de globale tekstene i `apps/pleiepenger-sykt-barn/src/app/i18n/nb.ts` og `nn.ts`.
- v1-validering: `apps/pleiepenger-sykt-barn/src/app/validation/apiValuesValidation.ts` og `oppsummering-step/api-validation-summary/ApiValidationSummary.tsx`.
- Legacy-komponenter som v1 bruker: `MedlemskapSummary`, `VirksomhetFormSummaryAnswers` og tekstene `@forms.utenlandsopphold.*` i `packages/legacy/sif-common-forms-ds`. `TidEnkeltdager`, `TidFasteDager`, `DagerMedTidListe`, `JaNeiSvar`, `FødselsnummerSvar` og `SummaryList` ligger i `packages/legacy/*`.
    - v2 kan ikke importere fra `packages/legacy`. Det som mangler i `packages/core`, må porteres lokalt i appen.
- v2-oppsummering:
    - Steget: `apps/pleiepenger-sykt-barn-v2/src/app/steps/OppsummeringSteg.tsx`.
    - Seksjonene: `src/app/steps/oppsummering/parts/`, én fil per seksjon.
    - Tekstene: `src/app/steps/oppsummering/i18n/nb.ts` og `nn.ts`.
    - DTO-mappingen: `src/app/utils/soknadsdataToSoknadDTO.ts`.
- v2-referanse: `apps/omsorgspengesoknad-v2/src/app/steps/oppsummering/` og skillen `sif-soknad-oppsummering`.

## Status

| Punkt                                | Status                                                                                                                        |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| 1. Grunnmur og enkle seksjoner       | Gjort. Se «Gjort i punkt 1» under planen.                                                                                     |
| 2. Vedleggs-URL fra `backendUrl`     | Gjort. Mapperne er tilbakestilt, `vi.mock` er fjernet fra `soknadsdataToSoknadDTO.test.ts`, og migreringsloggen er oppdatert. |
| 3. API-validering                    | Gjort. Se «Gjort i API-valideringen» under planen.                                                                            |
| Arbeidssituasjon (plan 3)            | Gjort. Se «Gjort i punkt 3 til 5» under planen.                                                                               |
| Arbeid i perioden (plan 4)           | Gjort.                                                                                                                        |
| Omsorgstilbud og medlemskap (plan 5) | Gjort.                                                                                                                        |
| Øvrige tekster, layout og innhold | Gjort. |
| `VirksomhetSummary` mot v1 | Utsatt. Oppsummeringen er felles for flere apper og rettes i `@sif/soknad-forms` til slutt. |
| Kodegjennomgang | Punkt 24 til 26 er gjort. Punkt 22 venter på avklaring. |

## Plan for rettingene (en porsjon om gangen)

1. **Grunnmur og enkle seksjoner.**
    - Del `OppsummeringSections.tsx` opp i `steps/oppsummering/parts/`, med én fil per seksjon slik v1 er delt opp.
    - Flytt over søker, barn, tidsrom med utenlandsopphold, legeerklæring og nattevåk/beredskap med v1-tekstene.
    - Infoteksten skal stå i `Guide`.
    - Varselet om manglende vedlegg og feilen ved innsending skal vises slik v1 gjør det.
2. **API-validering.**
    - Lag `validateSøknadDTO` med tester og `ApiValidationSummary`.
    - Send-knappen skal skjules eller sperres slik som i v1.
3. **Arbeidssituasjon.** Arbeidsgivere, frilans med oppdrag, selvstendig, opptjening og næring i utlandet, verneplikt, omsorgsstønad og fosterhjem.
4. **Arbeid i perioden.** Timer og minutter, ukevisning og honorar-variantene.
5. **Omsorgstilbud og medlemskap.** Disse er de tyngste delene, fordi visningen må porteres fra legacy-pakkene.

### Gjort i punkt 3 til 5

- Arbeidssituasjon, arbeid i perioden, omsorgstilbud og medlemskap viser det samme som v1, med v1-tekstene på bokmål og nynorsk. Dette dekker avvik 6 til 11, 14, 16 og 20.
- Frilansoppdragene ligger ikke i søknadsdataene. Oppsummeringen henter dem med samme spørring som arbeidssituasjonssteget, så svaret kommer fra cachen.
- Honorar-variantene i arbeid i perioden er ikke tatt med. v1 setter aldri `gjelderHonorar`, så tekstene vises aldri der heller.
- Avvik: selvstendig næringsdrivende bruker `VirksomhetSummary` fra `@sif/soknad-forms`. Tekstene og formatet er ikke sjekket mot v1 `VirksomhetFormSummaryAnswers`.
- Visningen av faste dager og enkeltdager er portert lokalt til `OmsorgstilbudOppsummering.tsx`, fordi v2 ikke kan importere fra legacy-pakkene.

### Gjort i API-valideringen

- Reglene og tekstene er portert fra v1. Nattevåk og beredskap lenker til det egne steget i v2.
- Avvik: send-knappen er deaktivert, ikke skjult, fordi `SøknadStepForm` bare støtter deaktivering. v1s tomme `catch` er ikke videreført.

### Gjort i punkt 1

- `OppsummeringSections.tsx` er slettet. Seksjonene ligger i `steps/oppsummering/parts/` med én fil per seksjon. Felles hjelpere (`Summary`, `Answer`, `JaEllerNei`, `Sitat`, `FødselsnummerSvar` og datoformatering) ligger i `parts/common.tsx`.
- Arbeidssituasjon, arbeidstid, omsorgstilbud og medlemskap er flyttet uendret. De rettes i punkt 3 til 5.
- Søker, barn, tidsrom med utenlandsopphold, nattevåk/beredskap og legeerklæring viser det samme som v1. Dette dekker avvik 12, 17, 18 og 21.
- Infoteksten står i `FormLayout.Guide`. Varselet om manglende vedlegg står etter avkrysningen i en `aria-live="polite"`-region (avvik 19).
- `InnsendingFeiletAlert` er portert ordrett fra v1 `InnsendingFeiletInformasjon` (avvik 4).
- En feilet vedleggskontroll sperrer ikke lenger innsending, og `vedlegg.kontrollFeil` er fjernet (avvik 3, siste kulepunkt, og avvik 5).
- Tekstene som bare fantes i v2, er fjernet, bortsett fra `arbeidssituasjon.normalarbeidstid` og `ingenArbeidsgivere`, som hører til punkt 3 (avvik 13). Nynorsk er rettet mot v1 for tidsrom-overskriften, nattevåk-overskriften og bekreftelsesteksten.

### Avvik fra v1 etter punkt 1

- Innsendingsfeilen har fått tekstnøkler under `oppsummeringSteg.innsendingFeilet.*`. Bokmål er ordrett fra v1, og nynorsk er et forslag som utvikleren må godkjenne. Teksten om tilbakeknappen viser til «fortsett»-knappen, men knappen heter «Neste steg» i v2.
- Utenlandsoppholdet bruker de eksisterende `@sifSoknadForms.utenlandsopphold.*`-tekstene. På nynorsk står «Periode(r) barnet er innlagd» med stor P, mens v1 hadde liten p. Godtatt av utvikleren.
- Fødselsattest viser én tom-tekst («Ingen fødselsattest er lastet opp»). v1 viste i tillegg standardteksten fra vedleggslista. Godtatt av utvikleren.
- Når DTO eller barnedata mangler, følger steget v2-mønsteret fra omsorgspengesoknad-v2: skjemaet vises, `SifInfoCard` viser `feil.tittel` og `feil.innhold`, og innsending er sperret. v1 viste bare «Det oppstod en feil - api-data mangler».
- Varselet om manglende vedlegg ble først vist også ved API-valideringsfeil. Dette er rettet i API-valideringen.
- Avvik 17 sier `D. MMMM YYYY` for utenlandsopphold. v1 bruker det for søknadsperioden, men `D. MMM YYYY` for opphold, ferie og innleggelsesperioder. v2 følger v1-koden.

### Kjent problem i testene

Playwright er ikke kjørt etter punkt 1.

## Avvik i data

1. **Utledningsdata.** v2 viderefører en feil fra v1 med vilje. Arbeidsgivere som ikke har sluttet før søknadsperioden, havner i `arbeidsforholdAvsluttetFørSøknadsperiode` med `erAnsatt:false, sluttetFørSøknadsdato:true`.
    - v2 sender `[]` der v1 sendte `undefined`.
    - v2 sender `{}` når arbeidssituasjonen mangler.
2. **Vedleggs-URL.** Gjort. Se statustabellen.
3. **API-validering.** Gjort, med avvikene beskrevet under «Gjort i API-valideringen». v1 stopper innsendingen i disse tilfellene (`validateApiValues`):
    - søknaden gjelder bare lørdag og/eller søndag (`søkerKunHelgedager`)
    - omsorgstilbudet er ugyldig: faste dager er 0 timer eller over 37,5 timer, eller listen over enkeltdager er tom
    - tilleggsinformasjonen om nattevåk eller beredskap er over 1 000 tegn
    - næringsinntekten eller `varigEndring.inntektEtterEndring` er over 10 000 000
    - vedlegg eller fødselsattest i API-dataene avviker fra skjemaverdiene
        - Utelatt i v2 etter avklaring med utvikleren. DTO og visning kommer fra samme søknadsdata.
    - Ved feil viser v1 `ErrorSummary` med tittelen `apiValidationError.tittel`, feilmeldingen, `navigasjonTilStegInfo` og lenken «Gå til "{stegtittel}"». Send-knappen er skjult.
    - v2 sperret tidligere innsendingen når selve vedleggskontrollen feilet (`isError`). Dette er fjernet i punkt 1, i tråd med v1 og vedleggsskillen.

## Avvik i tekster

4. **Feil ved innsending.** v2 viser den rå `sendSøknadError.message`. v1 bruker `InnsendingFeiletInformasjon` med fast tekst og viser `invalidParameters`.
5. **Feil i vedleggskontrollen.** `oppsummeringSteg.vedlegg.kontrollFeil` gjenbruker v1-teksten om legeerklæringen for en annen situasjon. Teksten skal fjernes.
6. **Arbeidsgiver.** v1 har én `Answer` per arbeidsgiver med tittelen «{navn} (organisasjonsnummer {organisasjonsnummer})». v2 har overskriften «Arbeidsgivere» og deretter «navn (orgnr)».
7. **Normalarbeidstid.** v1 skriver «Jobbet normalt …» (`avsluttet.tid`) når `erAnsatt` er `false`. v2 skriver alltid «Jobber normalt …». v1 viser sluttet-tekstene bare når feature-togglen `spørOmSluttetISøknadsperiode` er på.
8. **Opptjening i utlandet, utenlandsk næring og verneplikt.**
    - v1 bruker hele setninger: «Har (ikke) jobbet …», «Utøvde (ikke) verneplikt …».
    - v1 viser per element «Periode: {periode}» og «Jobbet i {landnavn} som {hva} hos {hvor}».
    - v2 viser Ja/Nei eller en enkel liste.
    - Ledeteksten i v2 er «Jobb i annet EØS-land». I v1 er den «Jobbet i annet EØS-land», og nynorsk-versjonen er også feil.
9. **Omsorgsstønad.**
    - v1 har flertallsform for timer: «{timer, plural, one {# time} other {# timer}}». v2 viser bare tallet.
    - v2 mangler «Starter {startdato}» og «Slutter {sluttdato}».
10. **Fosterhjem.** v2 mangler disse elementene fra v1:
    - hele eller deler av perioden
    - start- og sluttdato
    - overskriften «Detaljer om frikjøp og fosterhjemsgodtgjørelse:» med beskrivelsen som sitat
11. **Arbeid i perioden.**
    - Titlene er ikke som i v1: «{navn} (organisasjonsnummer …)», `frilans.tittel` og `selvstendigNæringsdrivende.tittel`.
    - v1 viser frilans bare når `_misterInntektSomFrilanser` er sann.
    - v2 mangler honorar-variantene: «Mister alt av honorar» og «Mister ikke honorar på grunn av pleiepenger».
    - Timer skal vises som «x timer og y minutter».
    - Ulike uker skal ha v1-titlene og «Uke {ukenummer}: {timer}». v2 viser datoperioder med desimaltall.
12. **Nattevåk og beredskap.**
    - v1 bruker egne ledetekster: «Beskrivelse av hvordan barnets sykdom …». v2 bruker spørsmålsteksten fra steget.
    - v1 viser beskrivelsen bare ved ja-svar og som sitat.
    - v1 viser seksjonen bare når både nattevåk og beredskap finnes.
13. **Tekster som bare finnes i v2.** Disse skal fjernes eller erstattes:
    - `oppsummeringSteg.feil.tittel/innhold`. v1 viser «Det oppstod en feil - api-data mangler».
    - `oppsummeringSteg.vedlegg.kontrollFeil`
    - `oppsummeringSteg.arbeidssituasjon.normalarbeidstid`
    - `ingenArbeidsgivere`
    - `oppsummeringSteg.innsendingFeilet.tittel`

## Avvik i layout og innhold som mangler

14. **Frilans.**
    - v2 mangler startdato: «Startet som frilanser {dato}» eller «… før {opptjeningStartdato}».
    - v2 mangler sluttdato og listen over frilansoppdrag. I v1 kommer listen fra `values.frilansoppdrag`. Finn ut hvor v2 har disse dataene.
    - v2 mangler spesialtilfellet for HONORAR.
    - v2 mangler normalarbeidstid når brukeren ikke er frilanser.
15. **Selvstendig.**
    - v1 viser en liste med «Er selvstendig næringsdrivende», «Har flere virksomheter» eller «Har 1 virksomhet», normalarbeidstid og «Næringsvirksomhet som du har lagt inn:» med detaljene. v2 mangler dette.
    - Sjekk at `VirksomhetSummary` i `@sif/soknad-forms` har de samme tekstene som v1 `VirksomhetFormSummaryAnswers`. Forskjeller funnet ved første gjennomgang:
      - v1 bruker `FormSummary.Answer` per felt. v2 bruker løse linjer og overskrifter med `level="2"`.
      - v1 viser organisasjonsnummer som eget felt. v2 viser det som «(org.nr. …)» etter landet.
      - v1 viser næringsinntekten alltid når den finnes. v2 viser den bare for nyoppstartede virksomheter.
      - Yrkesaktiv: v1 viser «Ja, ble yrkesaktiv {dato}». v2 viser Ja/Nei og datoen under spørsmålsteksten.
      - Varig endring: v1 har egne ledetekster («Dato for varig endring», «Næringsinntekt etter endring», «Beskrivelse av endring») og viser beskrivelsen som sitat. v2 bruker spørsmålstekstene fra skjemaet.
      - Regnskapsfører: v1 viser «Ja, {navn}, telefon {telefon}». v2 viser «{navn}, tlf. {telefon}».
      - Beløp: v1 bruker `TallSvar`, v2 bruker `toLocaleString()`.
16. **Omsorgstilbud.**
    - v1 viser «Nei» når omsorgstilbudet mangler.
    - Ledeteksten skal være `fremtid.spm.kunFremtid` når søknaden bare gjelder fremtiden, og `fast.header.fortid` når den bare gjelder fortiden.
    - Enkeltdager skal grupperes per måned med overskrift og per uke, slik `TidEnkeltdager` gjør. Faste dager skal vises som i `TidFasteDager`.
    - v2 viser en flat liste med desimaltimer og bruker et hardkodet `'nb-NO'` og 2024-datoer for å finne ukedagene.
17. **Utenlandsopphold i perioden.**
    - v1 viser oppholdene som bullet-blokker med tittelen «{land}: {fom} - {tom}:».
    - v1 viser detaljene: sammen med barnet, innleggelse, innleggelsesperioder og årsak (`@forms.utenlandsopphold.*`).
    - v1 viser datoer som `D. MMMM YYYY`.
    - v1 viser seksjonen bare når objektet finnes.
18. **Barn.**
    - Registrert barn: navn og fødselsdato.
    - Annet barn: fødselsdato eller fnr, deretter navn og årsak.
    - Fødselsattesten vises bare ved `BARNET_BOR_I_UTLANDET`.
    - Relasjonen vises alltid.
    - Beskrivelsen for «Annet» står som sitat i samme `Answer`.
19. **Plassering.**
    - Varselet om manglende vedlegg står etter bekreftelsesboksen, i en `aria-live="polite"`-region. Det vises bare når det ikke finnes API-valideringsfeil.
    - Infoteksten står i `FormLayout.Guide`.
20. **Medlemskap.** Port v1 `MedlemskapSummary` med tekster og layout.
21. **Søker.** Fødselsnummeret skal formateres slik `FødselsnummerSvar` gjør i v1.

## Kodegjennomgang (tas etter rettingene)

22. **Codegen.** `omitBaseZodDiscriminator` i `packages/tooling/codegen/codegenUtils.js` treffer også `zYtelse.and(...)` i 10 skjemaer i `k9-sak-innsyn-api` og `sif-innsyn-api`. Valideringen blir fortsatt riktig, men neste codegen gir endringer i API-er som ikke har noe med PSB å gjøre. Det er en endring på tvers av workspaces, som AGENTS.md krever at avklares først. Vurder å begrense regelen til `pleiepenger-sykt-barn-soknad`.
23. **Struktur.** Løst i punkt 1. `OppsummeringSections.tsx` er delt opp i `parts/`, og alle filene er formatert med Prettier.
24. **`omsorgstilbudToSoknadDTO`.** Løst. Mapperen ligger i egen fil, og ukedagene bruker én felles hjelpefunksjon.
25. **Unødvendig logikk.** Løst.
    - `onSubmit` sjekker bare `kanSendeInn`.
    - `ArbeidIPeriodeTekst` har ikke lenger `IKKE_BESVART`-grenen. `IKKE_BESVART` filtreres bort før komponenten brukes.
    - ~~Fødselsattestene beregnes både i steget og i `BarnOppsummering`.~~ Løst i punkt 1.
    - `formatVarighet` var ubrukt og er fjernet.
26. **Tester.** Løst.
    - `generatedSoknadZod.test.ts` er fjernet. Skjemavalideringen av hele DTO-en i `soknadsdataToSoknadDTO.test.ts` dekker de genererte skjemaene for ekte data. Den ubrukte fixturen `enkelSoknadDTO.ts` er også fjernet.
    - Testene i `soknadsdataToSoknadDTO.test.ts` er delt opp med én regel per test. Faste dager i omsorgstilbudet har fått egen test.
    - Både Playwright og enhetstesten sjekker fortsatt hele forespørselen. Enhetstesten sjekker mappingen fra søknadsdata, og Playwright sjekker hele kjeden fra skjema til forespørsel.
