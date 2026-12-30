# Pleiepenger sykt barn v2: oppsummering og avvik fra v1

## Status 17. desember 2026

Oppsummering og innsending er implementert. Denne filen erstatter den tidligere rettelisten for fase 11. De fleste avvikene er løst, og flere påstander beskrev komponenter som appen ikke lenger bruker.

Forskjellene i den delte virksomhetsoppsummeringen er gjennomgått og avklart. Visuell kontroll i nettleseren er gjennomført. Historiske testresultater står i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md). Gjeldende sluttverifisering står i [migreringsoversikten](pleiepenger-sykt-barn-v2-migrering.md).

## Føringer

- Oppførsel og komponentmønstre følger v2. V1 er kilde for innhold og domeneregler, ikke krav om identisk komponentstruktur.
- Tekstene skal komme fra v1 eller etablerte v2-komponenter. Nye appspesifikke formuleringer må avklares.
- Generert `PleiepengerSyktBarnSøknadWritable` er innsendingskontrakten.
- DTO og oppsummering bruker de samme søknadsdataene. Sammenligningen mellom vedleggslistene i v1 sin DTO og skjematilstand skal ikke gjeninnføres. Backend-kontrollen med `useManglendeVedlegg` beholdes.

## Dagens struktur

Stier i denne seksjonen er relative til `apps/pleiepenger-sykt-barn-v2/`.

| Ansvar                                           | Implementasjon                                           |
| ------------------------------------------------ | -------------------------------------------------------- |
| Skjema, bekreftelse og innsendingssperrer        | `src/app/steps/OppsummeringSteg.tsx`                     |
| Appspesifikke oppsummeringer og feilvisning      | `src/app/steps/oppsummering/parts/`                      |
| Domeneregler før innsending                      | `src/app/steps/oppsummering/validateSoknadDTO.ts`        |
| Formatering av timer og minutter                 | `src/app/steps/oppsummering/oppsummeringStepUtils.ts`    |
| Samlet DTO-mapping                               | `src/app/utils/soknadsdataToSoknadDTO.ts`                |
| Hel payload og varianter mot innsendingsskjemaet | `src/app/utils/__tests__/soknadsdataToSoknadDTO.test.ts` |
| Hele kjeden fra skjema til request-body          | `playwright/tests/soknadsflyt.spec.ts`                   |

Søker og medlemskap bruker delte oppsummeringer. Arbeidssituasjonen bruker blant annet `VirksomhetSummary`, `OpptjeningUtlandFormSummaryAnswers` og `UtenlandskNæringFormSummaryAnswers` fra `@sif/soknad-forms`. Fritekst, ja/nei-svar og vedlegg bruker delte v2-komponenter. `OppsummeringSections.tsx` og `parts/common.tsx` finnes ikke lenger.

Denne løsningen bør beholdes. Lokale kopier av v1-hjelpere ville gitt appen ansvar for visning som allerede eies av fellespakkene. Appen beholder egne seksjoner og mapperne der innholdet er PSB-spesifikt.

## Løste punkter fra den tidligere arbeidslisten

Numrene viser til den opprinnelige listen.

| Punkt                                    | Dagens status                                                                                                                                                                                                  |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2. Vedleggs-URL                          | Mapperne bruker `backendUrl` fra `PersistedVedlegg`.                                                                                                                                                           |
| 3. API-validering                        | Helgeperioder, omsorgstilbud, beskrivelseslengde og inntektsgrense valideres før innsending. Feilene peker tilbake til riktig steg.                                                                            |
| 4–5. Innsendingsfeil og vedleggskontroll | `InnsendingFeiletAlert` bruker `SøknadSubmitErrorAlert` og viser relevant informasjon fra `invalidParameters`. En feilet vedleggskontroll sperrer ikke alene.                                                  |
| 6–10, 14. Arbeidssituasjon               | Arbeidsgivere, frilansoppdrag, normalarbeidstid, utenlandsregistreringer, verneplikt, omsorgsstønad og fosterhjemsgodtgjørelse er implementert.                                                                |
| 11. Arbeid i perioden                    | Viser relevante arbeidsforhold, timer og minutter og arbeidstid per uke. Honorar uten inntektstap filtreres bort.                                                                                              |
| 12. Nattevåk og beredskap                | Beskrivelser vises ved ja, som fritekstsvar. Seksjonen krever både nattevåk og beredskap i søknadsdata.                                                                                                        |
| 13. Tekster                              | Den gamle listen blandet uønskede tekster med godkjente v2-avvik. Den skal ikke brukes som sletteliste. Feilvisning ved manglende DTO er beholdt.                                                              |
| 15. Selvstendig                          | Liste, antall virksomheter, normalarbeidstid og virksomhetsdetaljer finnes. Gjenstående forskjeller står under.                                                                                                |
| 16. Omsorgstilbud                        | Faste dager vises med timer og minutter. Enkeltdager grupperes per måned og bruker `TidsbrukKalender`. Påstanden om flat desimalliste og hardkodet 2024-kalender gjelder ikke lenger.                          |
| 17–18. Periode og barn                   | Opphold, ferie, innleggelse, barnedata, relasjon og relevante fødselsattester vises. Relasjon vises for annet barn, ikke registrert barn.                                                                      |
| 19. Plassering                           | Veiledningen ligger i `FormLayout.Guide`. Manglende vedlegg vises etter bekreftelsen i `AriaLiveRegion`, når det ikke finnes API-valideringsfeil.                                                              |
| 20–21. Medlemskap og søker               | Bruker `MedlemskapSummary` og `SøkerOppsummering`. Egne kopier er ikke nødvendig.                                                                                                                              |
| 22. Codegen                              | API-02 er ikke en aktiv sperre. Dagens skjemaer godtar variantene i mappertestene uten den gamle `omitBaseZodDiscriminator`-rettingen.                                                                         |
| 23–26. Struktur, mapping og tester       | Seksjonene er delt opp, omsorgstilbud har egen mapper, og mappertester validerer mot det genererte innsendingsskjemaet. Den gamle DTO-fixturen og den separate testen `generatedSoknadZod.test.ts` er fjernet. |

## Bevisste forskjeller som skal beholdes

### Felles v2-oppførsel

Send-knappen deaktiveres ved API-valideringsfeil i stedet for å skjules som i v1. Manglende DTO eller barnedata gir en `SifInfoCard` og sperret innsending, ikke v1 sin korte feillinje. Dette følger v2-skjemaet.

Tekster om navigasjon viser til «Neste steg», ikke v1 sin «fortsett». Tidligere avklarte tekstforskjeller omfatter også stor forbokstav i nynorsk ledetekst for innleggelsesperioder og én tom-tekst for fødselsattest i stedet for to.

Honorar-tekstene fra v1 sin arbeidstidsoppsummering er ikke portert. V1 setter ikke `gjelderHonorar`, så disse tekstene vises ikke der.

### Vedlegg

Innsending sperres mens vedlegg kontrolleres og når backend oppgir at vedlegg mangler. Feil i selve kontrollen sperrer ikke alene. Det er en videreføring av v1, ikke et uferdig punkt.

Oppsummeringen bruker de lagrede vedleggslistene, og DTO-mapperne henter URL-ene fra de samme filenes `backendUrl`. Den gamle sammenligningen mot en separat Formik-tilstand er derfor utelatt.

### Utledningsdata (tidligere punkt 1 / OBS-01)

V2 sender `arbeidsforholdAvsluttetFørSøknadsperiode: []`. Rettelsen i commit `ca027a902` tok bort v1-filteret som inkluderte forhold som ikke var avsluttet før perioden. Denne forskjellen beholdes når spørsmålet om sluttidspunkt fjernes. Backend-bruken av listen er ikke avklart.

### Normalarbeidstid

Når søknaden ber om normalarbeidstid, må den være minst ett minutt per uke.

### Avsluttede arbeidsforhold

`SIF_PUBLIC_FEATURE_VIS_SPM_SLUTTET_I_PERIODE` og den tilhørende på-oppførselen er fjernet fra v2. Appen beholder v1-oppførselen med flagget av: Både ansatte og tidligere ansatte oppgir normalarbeidstid, men bare ansatte får spørsmål om arbeid i perioden.

DTO sender `sluttetFørSøknadsperiode: false` for ansatte. For tidligere ansatte utelates feltet, og `arbeidsforhold` inneholder normalarbeidstid og `arbeidIPeriode: { type: 'IKKE_BESVART' }`. Tidligere periodesvar og lagret arbeidstid for avsluttede forhold påvirker ikke mappingen. Spørsmål og oppsummeringstekster om sluttidspunktet er fjernet på begge målformer. `SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER` er uendret.

## Avklarte forskjeller i virksomhetsoppsummeringen

Virksomheten bruker én `VirksomhetSummary`-komponent med `version="summary"` og `version="expansion-card"`. Begge viser de samme spørsmålene og svarene. Ved `expansion-card` vises navn og registreringsopplysninger i headeren og gjentas ikke i svarene.

Sammenligningen mot v1 ga disse resultatene:

- V2 viser yrkesaktiv-spørsmålet og datoen som separate spørsmål og svar. Begge opplysningene er med.
- V2 bruker spørsmålsformuleringene fra skjemaet, også for varig endring og regnskapsfører. De korte oppsummeringsvariantene er fjernet.
- V2 viser inntekt i begge gyldige grenene. En nyoppstartet virksomhet viser `næringsinntekt`, mens en eldre virksomhet med varig endring viser inntekt etter endringen.
- Begge beløpene mappes til innsendingen. `HeltallSvar` formaterer dem med appens språk og uten desimaler.
- Regnskapsfører vises som eget ja/nei-svar, navn og telefonnummer.

Normalarbeidstid vises i v2 bare når `arbeidsforhold` finnes. V1 kaller visningen uten samme betingelse. Det er ikke påvist en synlig forskjell for gyldige søknadsdata.

## Hva som er verifisert

15. desember 2026 bestod appens 122 Vitest-tester, typesjekk, ESLint og produksjonsbygg. Mappertestene sjekker hele basispayloaden og representative varianter mot `zInnsendingPleiepengerSyktBarnSøknadBody`. Playwright-koden sjekker hele request-bodyen i hovedflyten og har et eget scenario med arbeidsgiver og aktiv frilanser.

Utvikleren har bekreftet at Playwright, kvittering og mellomlagring er OK 15. desember 2026. Visuell kontroll av alle oppsummeringsvariantene er gjennomført 17. desember 2026. Assistenten har ikke kjørt Playwright. Ingen ny full tekstsammenligning er utført i dokumentasjonsgjennomgangen. Beståtte mappertester dokumenterer ikke at all visning eller ordlyd er lik v1.
