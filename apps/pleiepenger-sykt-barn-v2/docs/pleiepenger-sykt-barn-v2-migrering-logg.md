# Migreringslogg for pleiepengesøknaden for sykt barn til v2

Denne loggen bevarer historikken fra migreringen. Faseavsnittene beskriver koden og testresultatene da arbeidet ble gjort, ikke nødvendigvis dagens løsning. Gjeldende status og restarbeid ligger i [migreringsoversikten](pleiepenger-sykt-barn-v2-migrering.md).

## Statusgjennomgang 17. desember 2026

Tilgangssiden er implementert og er dermed ikke lenger et oppfølgingspunkt. Storybook viser nå alle helsidesvisningene i PSB v2, også loading, tilgang, tjenestestatus og feilsider fra fellespakkene. Typesjekk, ESLint og Storybook-bygg bestod. Storybook-bygget ga advarsel om chunks over 500 kB.

Visuell sluttkontroll av oppsummeringsvariantene er gjennomført. Produksjonsworkflowen peker fortsatt bevisst på v1. Den skal først byttes til v2 etter omfattende testing i dev, og som siste steg før prodsetting. Brukere med påbegynt søknad skal varsles i god tid om at de må sende inn før overgangstidspunktet. Overgangen bruker den vanlige prosedyren for mellomlagringer.

## Statusgjennomgang 15. desember 2026

Alle steg og innsending er implementert. Dokumentene er oppdatert mot dagens løsning uten endringer i applikasjonskoden.

Viktige endringer siden fasebeskrivelsene ble skrevet:

- Periodesteget heter nå `søknadsperiode`, ikke `tidsrom`, i v2-koden.
- Appen bruker delte oppsummeringer for søker og medlemskap, og `VirksomhetFormSummaryAnswers` for virksomhetsdetaljer. Den tidligere planen om lokale kopier av alle v1-hjelpere er erstattet av gjenbruk av v2-komponenter.
- `OppsummeringSections.tsx`, `parts/common.tsx` og referansefixturen `enkelSoknadDTO.ts` er fjernet. Dagens mappertest inneholder testdataene og validerer mot det genererte innsendingsskjemaet.
- API-02 er ikke lenger en sperre. `omitBaseZodDiscriminator` finnes ikke i dagens kode. Codegen-oppsettet bruker felles `createSchemaNameResolver` og `shortenDiscriminatorMapping`; mappertestene består mot dagens genererte skjemaer. Codegen er ikke kjørt på nytt i denne gjennomgangen.
- V2-demoen og Storybook er lagt inn i GitHub Pages-workflowen. Manuell dev-deploy tilbyr v2. Produksjonsworkflowen peker fortsatt på v1-workspacen.
- `Dockerfile.dockerignore` er identisk med begge v2-referanseappene og bør beholdes. Den er ikke lenger et åpent avvik.

Den gamle [arbeidslisten for oppsummeringen](pleiepenger-sykt-barn-v2-oppsummering-avvik.md) er erstattet av en beskrivelse av dagens løsning. Den skiller løste punkter og bevisste v2-valg fra gjenstående forskjeller i virksomhetsoppsummeringen. Tilgangssiden fikk senere veiledningen fra v1, se [felles oppfølgingspunkter](v2-oppfolgingspunkter.md).

Kjørt fra repo-roten:

| Kommando                                               | Resultat                                |
| ------------------------------------------------------ | --------------------------------------- |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 test`        | Bestått, 122 tester i 20 filer          |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 check:types` | Bestått                                 |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 lint:eslint` | Bestått                                 |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 build`       | Bestått, advarsel om chunks over 500 kB |

Utvikleren bekreftet senere samme dag at Playwright, kvittering og mellomlagring er OK. Disse punktene er tatt ut av restlisten. Assistenten har ikke kjørt Playwright.

Pnpm varslet om manglende `NPM_TOKEN` i `.npmrc`, uten at kontrollene feilet. Docker-bygg, ny full tekstsammenligning og kontroll av kjørende miljø er ikke utført i denne gjennomgangen. Storybook-bygget ble kjørt i statusgjennomgangen 17. desember. Eldre Playwright-resultater nedenfor gjelder brukerens tidligere kjøringer.

## Fase 1: V2-appskall

Status: ferdig og verifisert 3. desember 2026.

Resultat:

- Appen ligger parallelt med v1 i `apps/pleiepenger-sykt-barn-v2`.
- Vite, TypeScript, Vitest, Storybook, Playwright, MSW og Docker følger v2-mønsteret.
- Appstatus, analytics, språk, APM, login, Skyra og API-klienter er koblet.
- Initial data håndterer søker, barn og 401/403.
- Alle ni steg kan nås med placeholder-innhold og mellomlagring.
- Innsending er deaktivert.
- Ingen deploy-workflow eller Nais-identitet er endret.

Beslutninger:

- Miljøvariabler fra v1 er beholdt når de brukes eller planlegges brukt i senere faser.
- Nais-filene beholder v1-identiteten frem til v2-appen kan erstatte v1.
- Arbeidstid og nattevåk/beredskap var alltid inkludert i grunnskallet.
- Ingen catch-all er brukt i MSW-oppsettet.
- `pnpm-lock.yaml` fikk endringer i transitive Faro/OpenTelemetry-avhengigheter som må vurderes separat før merge.

Verifisert i `apps/pleiepenger-sykt-barn-v2`:

| Kontroll               | Resultat                                         |
| ---------------------- | ------------------------------------------------ |
| `pnpm check:types`     | Bestått                                          |
| `pnpm lint:eslint`     | Bestått                                          |
| `pnpm test`            | 3 tester bestått                                 |
| `pnpm build`           | Bestått                                          |
| `pnpm build-storybook` | Bestått                                          |
| `pnpm pw:run`          | Brukeren har verifisert navigasjon og gjenopptak |

## Fase 2: Data og forventet payload

Status: ferdig 3. desember 2026.

Kartleggingen viste at v2 skal bruke generert `PleiepengerSyktBarnSøknad`. V1 brukes som kilde for scenarioer og spørsmål, ikke som payload-fasit. Kjente feil i v1 skal ikke låses med snapshots.

Referansepayloaden lå på dette tidspunktet i:

`apps/pleiepenger-sykt-barn-v2/src/app/utils/__tests__/fixtures/enkelSoknadDTO.ts`

Den beskrev registrert barn og én ansatt med fullt fravær, med genererte feltnavn og stønadstyper og `satisfies PleiepengerSyktBarnSøknad`. Den var referansedata, ikke bevis på fungerende innsending. Filen er senere fjernet og erstattet av testdata i mappertestene.

### Viktige kontraktbeslutninger på dette tidspunktet

- **API-01, besluttet:** Bruk genererte feltnavn og discriminator-verdier. Eksempler er `fosterhjemgodtgjørelse` og `dataBruktTilUtledningAnnetData`.
- **API-02, daværende sperre:** Zod-skjemaene krevde andre enum-verdier enn TypeScript-typene for enkelte basistyper. Sperren er senere løst; se statusgjennomgangen over.
- **OBS-01, da ikke portert:** V1 kan ta med pågående arbeidsforhold i `arbeidsforholdAvsluttetFørSøknadsperiode`. Senere ble det besluttet å videreføre dette med vilje, med en mappertest som låser oppførselen.
- V1-mapping og lokale API-typer blir beholdt bare så lenge v1-appen trenger dem.

Verifisert:

- `pnpm check:types`
- `pnpm lint:eslint`
- `pnpm test` med 3 tester
- `pnpm build`
- Prettier på DTO-eksempelet

Playwright ble ikke kjørt i denne fasen.

## Fase 3: Opplysninger om barnet

Status: ferdig og verifisert.

Resultat:

- Registrert barn og annet barn er implementert.
- Skjemaet støtter barn uten fødselsnummer, relasjon og beskrivelse av annen relasjon.
- Fødselsattest vises bare når den er relevant.
- Tvetydige registrerte barn filtreres.
- Eksisterende v2-paneler for registrerte barn og vedlegg er gjenbrukt.
- Mapping til `barn`, `barnRelasjon`, `barnRelasjonBeskrivelse` og `fødselsattestVedleggUrls` er implementert.
- Samlede vedleggsgrenser på tvers av fødselsattest og legeerklæring utsettes til vedleggsfasen.
- Mellomlagringsversjonen ble økt til 2.

Verifisert:

- typesjekk
- ESLint
- 21 Vitest-tester
- produksjonsbygg
- 7 Playwright-tester kjørt av utvikleren
- 47 tekster per språk sammenlignet med kildene
- like ICU-parametere i nb og nn

## Fase 4: Tidsrom

Status: ferdig og verifisert 4. desember 2026.

Resultat:

- Fra- og tildato har samme grenser og håndtering av søknader som bare gjelder helgedager som v1.
- Utenlandsopphold og ferie bruker eksisterende v2-dialoger.
- EØS-variantene, samvær, innleggelse og årsak følger domenetypene i v2-dialogen.
- Dialogene kan åpnes før søknadsperioden er fylt ut, som i v1. Ja krever minst én registrert periode.
- Registrerte perioder beholdes når søknadsperioden endres, og valideres mot de nye datoene. Nei tømmer den tilhørende listen.
- Mappingen dekker søknadsdata og genererte DTO-felter for perioden, utenlandsopphold og ferie.
- Playwright-scenariet går gjennom tidsrom før de resterende placeholder-stegene.

### Kodegjennomgang

Gjennomgangen omfattet de lokale, ikke-committede endringene, ikke hele branchen eller tidligere commits. To avvik fra v1 ble rettet:

- Dialogene for utenlandsopphold og ferie var skjult til begge søknadsdatoene var fylt ut. De vises nå ved ja, også før søknadsperioden er fylt ut.
- Endring av søknadsperioden slettet registrerte utenlandsopphold og ferie. Periodene beholdes nå og valideres mot nye datoer.

V1 krever også minst én registrert periode ved ja. Nei krever ingen registrering. Regresjonstestene bekreftet begge feilene før rettingen og består etterpå. En egen test dekker overgangen fra ja til nei.

Ingen øvrige blokkerende funn i de gjennomgåtte endringene.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando           | Resultat                              |
| ------------------ | ------------------------------------- |
| `pnpm test`        | 29 tester bestått                     |
| `pnpm check:types` | Bestått                               |
| `pnpm lint:eslint` | Bestått                               |
| `pnpm build`       | Bestått, med advarsel om store chunks |

Kjørt i `packages/core/sif-soknad-forms`:

| Kommando                                                                              | Resultat                                                                         |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `pnpm test src/dialogs/utenlandsopphold/__tests__/UtenlandsoppholdDialogForm.test.ts` | 3 tester bestått                                                                 |
| `pnpm lint:tsc`                                                                       | Bestått                                                                          |
| `pnpm lint:eslint`                                                                    | Bestått med én eksisterende `no-console`-advarsel i `ArbeidUtlandDialogForm.tsx` |

Brukeren har kjørt Playwright. Alle 12 tester passerte 4. desember 2026. Konsistens mot etterfølgende steg må vurderes når disse implementeres.

## Fase 5: Arbeidssituasjon

Status: ferdig og verifisert 4. desember 2026.

Resultat:

- Arbeidsgivere for søknadsperioden hentes med `useArbeidsgivere` og synkroniseres uten å miste svar.
- Feil fra arbeidsgiveroppslaget vises, samtidig som brukeren kan fullføre steget.
- Ansatt, frilans, honorar, selvstendig næringsdrivende, omsorgsstønad og fosterhjemsgodtgjørelse har egne domenevarianter.
- Opptjening i utlandet, utenlandsk næring og verneplikt er portert.
- Skjulte verdier ryddes når svaret endres.
- Feature toggles styrer spørsmål om å slutte i søknadsperioden og normalarbeidstid for registrerte frilansoppdrag.
- Mappingen dekker søknadsdata og arbeidssituasjonsfeltene i generert DTO.
- Playwright-scenariet fyller ut arbeidssituasjonen før det går videre.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando           | Resultat                              |
| ------------------ | ------------------------------------- |
| `pnpm test`        | 33 tester bestått                     |
| `pnpm check:types` | Bestått                               |
| `pnpm lint:eslint` | Bestått                               |
| `pnpm build`       | Bestått, med advarsel om store chunks |

Brukeren har kjørt Playwright. Alle 12 tester passerte 4. desember 2026.

## Fase 6: Arbeidstid

Status: ferdig og verifisert 4. desember 2026.

Resultat:

- Ansatt, frilans og selvstendig næringsdrivende støtter fullt fravær, vanlig arbeid og redusert arbeid.
- Redusert arbeid støtter lik arbeidstid hver uke og varierende timer per uke.
- Perioder avgrenses mot søknadsperioden, og gamle arbeidsuker ryddes når tidligere steg endres.
- `isIncluded` bruker faktisk arbeid i perioden. Honorar uten tap inkluderer ikke steget alene.
- Brukeren må bekrefte når alle arbeidsforhold er satt til vanlig arbeid.
- Normalarbeidstid og `arbeidIPeriode` mappes til ISO-varigheter i generert DTO-format.
- Playwright-scenariet fyller ut arbeidstid før det går videre.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando           | Resultat                              |
| ------------------ | ------------------------------------- |
| `pnpm test`        | 56 tester bestått                     |
| `pnpm check:types` | Bestått                               |
| `pnpm lint:eslint` | Bestått                               |
| `pnpm build`       | Bestått, med advarsel om store chunks |

Brukeren har kjørt Playwright. Alle 12 tester passerte 4. desember 2026.

## Fase 7: Omsorgstilbud

Status: ferdig og verifisert 4. desember 2026.

Resultat:

- Steget støtter fortid, fremtid, sikker og usikker besvarelse.
- Fast ukeplan validerer tid per dag og totalgrensen på 37,5 timer.
- Enkeltdager avgrenses mot søknadsperioden og støtter gjentakelse over dager, uker og måneder.
- Skjulte verdier ryddes når besvarelsen endres mellom fast plan og enkeltdager.
- `isIncluded` inkluderer nattevåk og beredskap når omsorgstilbud er registrert som ja i fortid eller fremtid.
- Mappingen dekker søknadsdata og generert `omsorgstilbud`.
- Playwright dekker validering og a11y for omsorgstilbud. Fokuserte tester dekker også tidsrom, arbeidssituasjon og arbeidstid.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando           | Resultat                              |
| ------------------ | ------------------------------------- |
| `pnpm test`        | 72 tester bestått                     |
| `pnpm check:types` | Bestått                               |
| `pnpm lint:eslint` | Bestått                               |
| `pnpm build`       | Bestått, med advarsel om store chunks |

Brukeren har kjørt Playwright. Alle 12 tester passerte 4. desember 2026.

## Fase 8: Nattevåk og beredskap

Status: implementert og verifisert 4. desember 2026.

Resultat:

- Ja/nei-spørsmål og beskrivelser for nattevåk og beredskap er portert med nb- og nn-tekst fra v1.
- Beskrivelsene er påkrevd ved ja og har samme validering for lengde og ugyldige tegn som v1.
- Skjulte beskrivelser ryddes når svaret endres til nei.
- Søknadsdata følger genererte API-feltnavn for `nattevåk` og `beredskap`.
- Steget faller ut når omsorgstilbud ikke er svart ja i fortid eller fremtid, og tidligere svar fjernes fra søknadsdata.
- Playwright dekker validering, betingede beskrivelser, cleanup og tilgjengelighet.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando                      | Resultat                              |
| ----------------------------- | ------------------------------------- |
| `pnpm test`                   | 76 tester bestått                     |
| `pnpm check:types`            | Bestått                               |
| `pnpm lint:eslint`            | Bestått                               |
| `pnpm exec eslint playwright` | Bestått                               |
| `pnpm build`                  | Bestått, med advarsel om store chunks |

Brukeren har kjørt `pnpm --dir apps/pleiepenger-sykt-barn-v2 pw:run`. Alle tester passerte.

## Fase 9: Medlemskap

Status: implementert og verifisert 4. desember 2026, inkludert Playwright.

Resultat:

- Gjenbrukbart medlemskapsskjema flyttet til `@sif/soknad-forms` med spørsmål, betingede lister, perioder, validering og cleanup.
- Standardtekster og dialoginnhold ligger i fellespakken. Appen overstyrer teksten der v1-appen har annen ordlyd.
- Pleiepenger-appen eier steg-wrapper, `MedlemskapSøknadsdata`, mapping til mellomlagring og mapping til generert `Medlemskap`.
- Periodene er delt i siste 12 måneder frem til dagen før søknadsdato, og neste 12 måneder fra søknadsdato.
- Overlapp, tom liste og perioder utenfor tillatt tidsrom valideres.
- Playwright-scenariet dekker svar, betinget visning, validering, cleanup og tilgjengelighet.

### Verifisering

Kjørt i `packages/core/sif-soknad-forms` og `apps/pleiepenger-sykt-barn-v2`:

| Workspace                        | Kommando                      | Resultat                              |
| -------------------------------- | ----------------------------- | ------------------------------------- |
| `packages/core/sif-soknad-forms` | `pnpm lint:tsc`               | Bestått                               |
| `packages/core/sif-soknad-forms` | `pnpm lint:eslint`            | Bestått, med én eksisterende advarsel |
| `packages/core/sif-soknad-forms` | `pnpm test`                   | 51 tester bestått                     |
| `apps/pleiepenger-sykt-barn-v2`  | `pnpm check:types`            | Bestått                               |
| `apps/pleiepenger-sykt-barn-v2`  | `pnpm lint:eslint`            | Bestått                               |
| `apps/pleiepenger-sykt-barn-v2`  | `pnpm exec eslint playwright` | Bestått                               |
| `apps/pleiepenger-sykt-barn-v2`  | `pnpm test`                   | 80 tester bestått                     |
| `apps/pleiepenger-sykt-barn-v2`  | `pnpm build`                  | Bestått, med advarsel om store chunks |

Brukeren har kjørt `pnpm --dir apps/pleiepenger-sykt-barn-v2 pw:run`. Alle tester passerte.

## Fase 10: Legeerklæring og vedlegg

Status: implementert og verifisert 4. desember 2026, inkludert Playwright.

Resultat:

- Legeerklæring-steget bruker `VedleggPanel`, `PersistedVedlegg` og eksisterende v2-hooks for opplasting, sletting og kontroll av vedlegg i backend.
- Steget lagrer bare ferdig opplastede filer i søknadsdata og hydrerer dem tilbake til RHF-format fra mellomlagring.
- Brukeren kan gå videre uten legeerklæring.
- Legeerklæring og fødselsattest deler grensen på 24 MB og 100 filer.
- `legeerklæringToSoknadDTO` mapper lagrede vedlegg til backend-URL-er i `vedlegg`.
- Playwright-scenariet dekker opplasting og gjenopptak med eksisterende vedlegg.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando                      | Resultat                              |
| ----------------------------- | ------------------------------------- |
| `pnpm check:types`            | Bestått                               |
| `pnpm lint:eslint`            | Bestått                               |
| `pnpm exec eslint playwright` | Bestått                               |
| `pnpm test`                   | 84 tester bestått                     |
| `pnpm build`                  | Bestått, med advarsel om store chunks |

Etter kodegjennomgang:

- `finnesVedlegg` i `@sif/api` sjekker vedlegg i grupper på maksimalt 20, sender gruppene parallelt og samler resultatene.
- Begge vedleggsstegene bruker ettersendingslenken fra den delte lenkesamlingen via `getLenker()`.
- Fire tester for legeerklæringsmapping er erstattet av én test som dekker mapping fra skjemaverdier til DTO.
- Begge vedleggsstegene bruker `validateVedlegg` direkte. Den ubrukte feilteksten for manglende legeerklæring er fjernet.

Etter endringene bestod 10 berørte enhetstester, typesjekk og ESLint i appen og `@sif/api`. Prettier og `git diff --check` bestod. Full testkjøring og build i tabellen over ble kjørt før disse endringene.

Brukeren har kjørt `pnpm --dir apps/pleiepenger-sykt-barn-v2 pw:run` etter endringene. Alle tester passerte.

## Fase 11: Oppsummering og innsending

Status: ferdig og verifisert med Playwright 7. desember 2026.

Resultat:

- Oppsummeringen viser søker, barn, tidsrom, arbeidssituasjon, arbeidstid, omsorgstilbud, nattevåk, beredskap, medlemskap og legeerklæring.
- Hver seksjon har redigeringslenke til riktig steg.
- En samlet mapper bygger hele `PleiepengerSyktBarnSøknadWritable` fra søknadsdata. Obligatoriske og betingede steg må være fullstendige.
- `dataBruktTilUtledningAnnetData` beholder v1-formatet og lagrer brukerens arbeidsforholdsvalg.
- Vedleggs-URL-er hentes fra `backendUrl`, som lagres ved opplasting. Innsending sperres mens vedlegg kontrolleres og når vedlegg mangler. En feilet kontroll sperrer ikke, som i v1.
- Innsendingen bruker `useSendSøknad` og generert `PleiepengerSyktBarnController`.
- API-02 ble på dette tidspunktet rettet i codegen-postprosesseringen til `k9-brukerdialog-prosessering-api`, avgrenset til PSB-søknaden. Avledede Zod-skjema utelot diskriminatoren fra basisskjemaet før variantens literal ble validert. Denne spesialrettingen er senere fjernet; se statusgjennomgangen over.
- Playwright-scenariet bekrefter at manglende samtykke gir valideringsfeil, fanger innsendingen, validerer hele request-bodyen og forventer kvittering.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando                                                | Resultat                                        |
| ------------------------------------------------------- | ----------------------------------------------- |
| `pnpm check:types`                                      | Bestått                                         |
| `pnpm lint:eslint`                                      | Bestått                                         |
| `pnpm exec eslint playwright`                           | Bestått                                         |
| `pnpm exec vitest run` for de to nye payload-testfilene | 7 tester bestått                                |
| `pnpm build`                                            | Bestått, med advarsel om store chunks           |
| `pnpm test`                                             | 72 bestått, 16 eksisterende `IntlProvider`-feil |

Kjørt i `packages/api/k9-brukerdialog-prosessering-api`:

| Kommando                                                        | Resultat |
| --------------------------------------------------------------- | -------- |
| `pnpm gen-types:pleiepenger-sykt-barn-soknad && pnpm fix-regex` | Bestått  |
| `pnpm lint:tsc`                                                 | Bestått  |
| `pnpm lint:eslint`                                              | Bestått  |

Den egne valideringstesten for genererte skjemaer er senere fjernet. Mappertestene validerer hele payloaden mot generert Zod-schema, også for alle varianter av omsorgsstønad og fosterhjemsgodtgjørelse.

Etter rettingene i [arbeidslista for oppsummeringen](pleiepenger-sykt-barn-v2-oppsummering-avvik.md) passerer `pnpm lint:tsc`, `pnpm lint:eslint` og `pnpm test`. Brukeren kjørte Playwright 7. desember 2026, og alle scenarier passerte.

## Fase 12: Sluttverifisering

### Tekstgjennomgang

Tekstene i nb og nn er sammenlignet på verdi mellom v1 og v2, inkludert tekster fra rammeverket. V1 er fasit for innholdet.

Rettet i v2:

- Velkomstsiden manglet «Om søknaden», «Om hvordan melde fra om endringer» og personopplysninger. Innholdet er portet med v1-tekstene ordrett. Lenken til endringsmeldingen er lagt i appens egen lenkefil.
- Veiledningen i medlemskap kommer fra rammeverket. Den nynorske teksten avvek fra v1, så appen overstyrer nøkkelen med v1-ordlyden.
- 35 valideringstekster i arbeidssituasjon er fjernet. De brukte feilkoder eller feltstier som ingen validator gir, og hadde generiske tekster uten kilde i v1.
- Lastetittelen «Henter arbeidsgivere» er fjernet. V1 viste lasteindikatoren uten tittel.

Bevisste avvik og v1-tekster som ikke er tatt med:

- Skrivefeil er rettet i v2: «variere», «må vite» og «minutter».
- 39 v1-tekster er ikke i bruk i v1.
- Noen v1-tekster finnes i kode, men vises aldri. Det gjelder honorartekstene i oppsummeringen av arbeidstid (`gjelderHonorar` blir aldri satt) og infoteksten om flere barn i omsorgstilbud (komponenten blir aldri brukt). Det gjelder også titlene for EØS-land i oppsummeringen, der v1 bruker andre nøkler, som v2 har.
- V1 sammenligner vedleggslister som er bygd fra de samme skjemadataene. V2 lagrer bare opplastede vedlegg og sjekker mot backend at de finnes, med v1-teksten `vedleggMangler`.
- Varselet om bare helgedager i omsorgstilbud vises ikke. V2 stopper slike perioder i tidsrom-steget og i oppsummeringen.
- Ansvar og samtykke, sidetitler, feilsider, kalender og enkeltdagsdialog eies av rammeverket.

### Verifisering

Kjørt i `apps/pleiepenger-sykt-barn-v2`:

| Kommando           | Resultat            |
| ------------------ | ------------------- |
| `pnpm check:types` | Bestått             |
| `pnpm lint:eslint` | Bestått             |
| `pnpm test`        | Bestått, 102 tester |
| `pnpm build`       | Bestått             |

Playwright for velkomstsiden ble ikke kjørt i denne fasen. Dagens test kontrollerer tittel og tilgjengelighet. En ny kjøring og kontroll av innholdet gjenstår i sluttverifiseringen.

## Kartlagte v1-kilder

Stier nedenfor er relative til `apps/pleiepenger-sykt-barn/src/app/søknad/`.

| Steg                   | V1-kilder                                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Opplysninger om barnet | `opplysninger-om-barnet-step/OpplysningerOmBarnetStep.tsx`, `AnnetBarnPart.tsx`, `RegistrertBarnPart.tsx`, `FødselsattestPart.tsx`, `utils/registrerteBarnUtils.ts` |
| Tidsrom                | `tidsrom-step/TidsromStep.tsx`, `validation/fieldValidations.ts`, `tidsrom-step/cleanupTidsromStep.ts`                                                              |
| Arbeidssituasjon       | `arbeidssituasjon-step/ArbeidssituasjonStep.tsx`, `components/`, `validation/`, cleanup-filer og `arbeidsgivereUtils.ts`                                            |
| Arbeidstid             | `arbeidstid-step/ArbeidstidStep.tsx`, `components/`, `validationArbeidIPeriodeSpørsmål.ts`, cleanup og bekreftelsesdialog                                           |
| Omsorgstilbud          | `omsorgstilbud-step/OmsorgstilbudStep.tsx`, `OmsorgstilbudSpørsmål.tsx`, validering og `omsorgstilbudStepUtils.ts`                                                  |
| Nattevåk og beredskap  | `nattevåk-og-beredskap-step/NattevåkOgBeredskapStep.tsx`                                                                                                            |
| Medlemskap             | `medlemskap-step/MedlemskapStep.tsx`, `medlemskapFieldValidations.ts`, `utils/medlemsskapUtils.ts`                                                                  |
| Legeerklæring          | `legeerklæring-step/LegeerklæringStep.tsx`, `cleanupLegeerklæringStep.ts`, felles vedleggshjelpere                                                                  |
| Oppsummering           | `oppsummering-step/OppsummeringStep.tsx`, summary-komponenter, `validation/apiValuesValidation.ts`                                                                  |

Domeneuttrekkene ligger i v1 under `utils/formValuesToSøknadsdata/`. Payload-mappingen ligger under `utils/søknadsdataToApiData/`.
