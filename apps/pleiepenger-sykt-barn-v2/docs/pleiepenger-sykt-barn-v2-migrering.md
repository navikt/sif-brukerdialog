# Pleiepenger sykt barn v2: status og gjenstående arbeid

## Status 17. desember 2026

Alle søknadssteg og innsending er implementert i `apps/pleiepenger-sykt-barn-v2`. Fase 1 til 11 er ferdige. Fase 12 gjelder sluttverifisering og avklaringer før v2 erstatter v1, ikke flere uimplementerte steg.

Gjennomgangen er gjort mot dagens kode, mappertester og Playwright-scenarier. Typesjekk, ESLint, 122 Vitest-tester og produksjonsbygg består. Utvikleren har bekreftet at Playwright, kvittering og mellomlagring er OK 15. desember 2026. Resultater fra tidligere kjøringer står i [migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md).

Storybook viser nå også alle helsidesvisningene brukeren kan møte fra rammeverket: loading, ingen tilgang, feil ved henting av initialdata, mellomlagringsfeil, utilgjengelig tjeneste og uventet feil. Storybook-bygget består 17. desember 2026.

| Dokument                                                                | Bruk                                                                  |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Denne filen                                                             | Gjeldende status, prinsipper og gjenstående arbeid                    |
| [Migreringsloggen](pleiepenger-sykt-barn-v2-migrering-logg.md)          | Historikken fra implementeringen, med datidens valg og testresultater |
| [Oppsummering og avvik](pleiepenger-sykt-barn-v2-oppsummering-avvik.md) | Dagens løsning, bevisste forskjeller og restpunkter i oppsummeringen  |
| [Felles oppfølgingspunkter](v2-oppfolgingspunkter.md)                   | Mangler som må vurderes på tvers av v2-appene                         |

## Føringer for videre arbeid

- Bruk v2-rammeverket og delte v2-komponenter for oppførsel og struktur. V1 er kilde for spørsmål, innhold og domeneregler, ikke en mal for Formik-tilstand eller komponentinndeling.
- Behold tekstene fra v1 på nb og nn. Rammeverkstekster, blant annet samtykket på velkomstsiden, følger v2. Andre avvik må være avklart.
- Bruk generert `PleiepengerSyktBarnSøknadWritable` som kontrakt for innsending. Ikke gjeninnfør lokale v1-API-typer eller legacy-importer.
- Behold mellomlagringsversjon 2. V1-mellomlagring skal ikke gjenopptas.
- Brukeren kjører Playwright. Testkode som finnes, er ikke dokumentasjon på at dagens løsning er verifisert i nettleseren.

## Implementert løsning og vurdering

### Appskall, mellomlagring og navigasjon

`src/App.tsx` setter opp appstatus, analytics og språk i `SøknadAppProvider`. `src/main.tsx` starter APM. `src/useInitialData.ts` kombinerer søker og registrerte barn, med filtrering av tvetydige barn.

`src/app/Soknad.tsx` bruker `SøknadProvider` med versjon 2, `mellomlagringGrunnlag={{ antallBarn: barn.length }}` og én felles funksjon for mapping fra skjemaverdier til søknadsdata. Rekkefølge og betingede steg ligger i `src/app/setup/soknadStepConfig.ts`.

Arbeidstid inngår når arbeidssituasjonen gir relevante arbeidsaktiviteter. Nattevåk og beredskap inngår ved ja til omsorgstilbud i fortid eller fremtid. Rammeverket fjerner data og utkast for steg som faller ut.

Ved innsending av et tidligere steg flytter rammeverket `resumeStepId` frem til neste inkluderte steg. `StepRouteGuard` hindrer hopp forbi dette. Inkluderte steg beholder svarene sine, og appens cleanup tilpasser dem ved gjenbesøk. Endret periode skal derfor ikke beskrives som at alle etterfølgende svar slettes.

Dette er en bedre videreføring enn å kopiere v1 sin flate skjematilstand. Rammeverket eier navigasjonen, mens appen eier domenedata og cleanup.

### Steg og vedlegg

Barn, søknadsperiode, arbeidssituasjon, arbeidstid, omsorgstilbud, nattevåk/beredskap, medlemskap og legeerklæring er implementert. Tidligere dokumentasjon kalte periodesteget «Tidsrom». Det heter nå `søknadsperiode` i koden.

Store steg er delt i seksjoner, spørsmål og informasjon. Medlemskapsskjemaet og virksomhetsoppsummeringen kommer fra `@sif/soknad-forms`. Denne oppdelingen bør beholdes fremfor å gjenskape v1-strukturen.

Fødselsattest og legeerklæring bruker `VedleggPanel` og `PersistedVedlegg`. Bare opplastede filer lagres i søknadsdata. Mapperne bruker lagret `backendUrl`, og de to vedleggslistene deler grensen på 24 MB og 100 filer. Legeerklæring er ikke påkrevd for å gå videre.

### Oppsummering og innsending

Oppsummeringen bruker `FormSummary` og delte svar- og oppsummeringskomponenter. Appspesifikke seksjoner ligger i `src/app/steps/oppsummering/parts/`. Den tidligere planen om lokale kopier av alle v1-hjelpere gjelder ikke lenger.

DTO-en bygges fra søknadsdata og sendes med `useSendSøknad` og den genererte klienten. Appen validerer domenereglene før innsending, og klienten validerer mot det genererte innsendingsskjemaet. Mappertestene bruker samme skjema.

Innsending sperres ved ufullstendige data, API-valideringsfeil, pågående vedleggskontroll eller manglende vedlegg. En feilet vedleggskontroll sperrer ikke alene, som i v1. Send-knappen deaktiveres fremfor å skjules.

API-02 er ikke lenger en sperre. Den tidligere PSB-spesifikke `omitBaseZodDiscriminator`-rettingen finnes ikke i dagens kode. Codegen-oppsettet bruker nå felles navne- og diskriminatormapping, og dagens genererte skjemaer godtar variantene i mappertestene.

Se [oppsummeringsdokumentet](pleiepenger-sykt-barn-v2-oppsummering-avvik.md) for de gjennomgåtte og avklarte forskjellene.

### Kvittering, demo, Storybook og Docker

Kvitteringen viser arbeidsgiverinformasjon når søknadsdata har normalarbeidstid for minst ett arbeidsforhold som ikke sluttet før perioden. Den viser også «Dine pleiepenger» og Skyra, uten den tidligere tilbakeknappen.

GitHub Pages-workflowen bygger demoen og Storybook for PSB-v2. Storybook dekker alle appens søknadssteg og sider, inkludert støtte- og feilsider fra rammeverket. Appen kan velges i den manuelle dev-workflowen.

Produksjonsworkflowen peker fortsatt på v1-workspacen. Dette er bevisst. Byttet skjer etter den omfattende testingen i dev, som det siste steget før v2 prodsettes.

`Dockerfile` følger `omsorgspengesoknad-v2`, med forskjeller i `APP` og `SCOPE` og en avsluttende blanklinje. `Dockerfile.dockerignore` er nå identisk i begge appene og i `omsorgsdager-aleneomsorg-dialog-v2`. Den bør beholdes. Det gamle spørsmålet om å fjerne den er ikke lenger relevant.

## Gjenstår før migreringen kan lukkes

1. **Testing i dev.** Gjennomfør omfattende funksjonell og visuell testing i dev.
2. **Miljøkontroll.** Etter testingen skal faktisk deployment, telemetri, innsending og mellomlagring verifiseres i miljøet.
3. **Varsling før overgangen.** Brukere med påbegynt søknad skal varsles i god tid om at de må sende inn før et bestemt tidspunkt.
4. **Bytte til v2 i produksjon.** Oppdater produksjonsworkflowen fra v1-workspace til v2-workspace som siste steg. Byttet skal følge den vanlige prosedyren for håndtering av mellomlagringer.

Tilgangsveiledningen for søkere under 18 år er implementert. Visuell kontroll av alle oppsummeringsvariantene er gjennomført. Ingen av disse punktene står lenger på restlisten.

## Verifisering 17. desember 2026

| Kontroll                                                                 | Resultat |
| ------------------------------------------------------------------------ | -------- |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 check:types`                   | Bestått  |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 lint:eslint`                   | Bestått  |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 build-storybook --quiet`       | Bestått  |

Storybook-bygget ga advarsel om chunks over 500 kB.

## Verifisering 15. desember 2026

| Kommando fra repo-roten                                | Resultat                                |
| ------------------------------------------------------ | --------------------------------------- |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 test`        | Bestått, 122 tester i 20 filer          |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 check:types` | Bestått                                 |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 lint:eslint` | Bestått                                 |
| `pnpm --dir apps/pleiepenger-sykt-barn-v2 build`       | Bestått, advarsel om chunks over 500 kB |

Ingen treff på `sif-common` i appens `src` eller `package.json`. Nais-verdiene i dev og prod er like v1; filene skiller seg bare med en blanklinje. Dette bekrefter konfigurasjonen i repoet, ikke kjørende miljø eller mottatt telemetri.

Utvikleren har bekreftet at Playwright, kvittering og mellomlagring er OK. Assistenten har ikke kjørt Playwright.

Pnpm varslet om manglende `NPM_TOKEN` ved lesing av `.npmrc`. Det hindret ikke kontrollene. Docker-bygg og ny full sammenligning av nb/nn-tekst er ikke kjørt i denne gjennomgangen.
