# Gjennomgang av kurssteget (v1 mot v2)

Rapporten sammenligner steget «Om opplæringen» i `opplaringspenger-soknad-v2` med v1 (`opplaringspenger-soknad`). Vi har sjekket v2-standarder, intl, mockdata og paritet i funksjon, tekst, validering, dataflyt, skjemadata og søknadsdata.

Den opprinnelige gjennomgangen viste at datagrunnlaget stemte med v1, men at steget ikke fulgte v2-standardene fullt ut. Intl-bruken, flere tekster og valideringer avvek fra v1. Testene for kurssteget bestod (4 av 4), men dekket bare utils.

## Status etter oppfølging

Åtte av ti utbedringspunkter er helt rettet, og to er delvis rettet. Punkt som gjenstår, er samlet i en egen liste under.

### Utbedret

- Steget bruker `useAppIntl`/`AppText`, sender med `locale` og har ingen dynamiske nøkkel-casts.
- Tekstene ligger i `i18n/nb.ts` og `i18n/nn.ts`. `messages.ts` og de ubrukte nøklene er fjernet.
- Avvikende v1-tekster er kopiert inn ordrett.
- Steget er delt i mindre komponenter under `info/`, `seksjoner/` og `spørsmål/`.
- Kursdager og kursperioder har rett grense- og gjensidig datovalidering.
- Kursholder bruker `getStringValidator` med maks 100 tegn.
- «Periode N» og «Dag N» vises bare når det finnes flere elementer.
- Institusjonslisten er kopiert fra v1.

### Gjenstår

- Reisedager skal bruke `EnkeltdatoerListAndDialog` i stedet for `ModalFormAndList` og `EnkeltdatoFormDialog`. Ferie og utenlandsopphold bruker allerede de delte dialogene fra `@sif/soknad-forms`.
- Nullstilling av felter skal samles på ett sted. Den skjer fortsatt både i `KursSteg.tsx` og `cleanupKursFormValues`.

Oppsummeringen bruker samme spørsmål og kapitalisert datoformat for reisedager. Ferie og utenlandsopphold har fortsatt et annet datoformat enn v1. Dette inngår i oppsummeringsrapporten som et åpent avklaringspunkt.

Alle Playwright-testene er kjørt og passer.

## Opprinnelige funn

Punktene i dette avsnittet beskriver tilstanden før oppfølgingen. Se «Utbedringspunkter og status» for dagens tilstand.

### Struktur

- `KursSteg.tsx` er på 1321 linjer i én fil, med flere komponenter og mye validering inline. Den bør deles i `seksjoner/`, `spørsmål/` og `info/`.
- Steget har egne dialoger for ferie, utenlandsopphold og reisedager. `@sif/soknad-forms` har allerede `FerieuttakListAndDialog`, `UtenlandsoppholdListAndDialog` og `EnkeltdatoerListAndDialog`, og pleiepenger-sykt-barn-v2 bruker de to første. v1 brukte tilsvarende felleskomponenter.
- Startverdiene er definert to steder: `initialKursFormValues` i `types.ts` og `initialKursValues` i `utils.ts`.
- Feltene nullstilles to ganger, både med `useEffect`/`setValue` og i `cleanupKursFormValues`.
- `toKursSøknadsdata` validerer alt på nytt. Den har også en egen regex for ugyldige tegn, som dupliserer `@sif/validation`.

### Intl

- Steget har en egen `useKursText()` som bruker `useIntl()` direkte, med `defaultMessage` som reserve. `RangeList` bruker også `useIntl()`.
- Ingen steder brukes `useAppIntl`/`AppText`.
- Dynamiske nøkler castes med `as KursMessageKey`.
- `dateFormatter` kalles uten `locale`.
- Tekstene ligger i `messages.ts`, og `i18n/nb.ts`/`nn.ts` bare videreeksporterer. I om-barnet-steget er det motsatt: tekstene ligger i `i18n/nb.ts` og `nn.ts`.
- `steg.kurs.dialog.cancel`/`submit` er egne kopier av tekster som rammeverket allerede har.

### Tekstparitet

Tekstene er sammenlignet maskinelt for nb og nn. De fleste er like, men har fått nye nøkkelnavn, for eksempel `kursperiode.form.*` → `steg.kurs.kursperioder.*`.

Disse tekstene avviker fra v1:

| Nøkkel | Språk | v1 | v2 |
| --- | --- | --- | --- |
| `counsellorPanel.avsnitt.2` | nb | «kompetansenter» | «kompetansesenter» |
| `reiserUtenforKursdager.yesOrNoIsUnanswered` | nb | «Du må svare på noen av dagene i periodene som du søker for, kun er reisedager.» | «Du må svare på om noen av dagene i periodene du søker for, kun er reisedager.» |
| `reiserUtenforKursdager.yesOrNoIsUnanswered` | nn | «Du må svare på om du reiser på dagar du ikkje har kurs eller opplæring.» | «Du må svare på om nokon av dagane i periodane du søkjer for, berre er reisedagar.» |
| `reisedagerBeskrivelse.stringIsTooLong` | nn | «Beskrivinga» | «Skildringa» |
| `startOgSluttErSammeHelg.flerePerioder` | nn | «helgedagar» | «helgedager» |

Disse nøklene finnes ikke i v1:

- `kursperioder.invalidDate`, `weekendOnly` og `dateHasNoValue`
- `kursdager.listIsEmpty`, `invalidDate` og `duplicateDate`
- `reisedager.duplicateDate`
- `form.invalidTravelDescription`

`kursperioder.invalidDate` lover også en regel som ikke er implementert: «Sluttdato kan ikke være mer enn ett år etter startdato».

Disse nøklene brukes ikke: `enkeltdager.tekst`, `enkeltdager.dag.tittel`, `kursperioder.tekst.1` og `reisedagerFormPart.dato.label`.

### UI og validering

- Overskriften «Periode N» vises alltid. v1 viser den bare når det er flere perioder.
- Overskriften «Dag N» vises aldri. v1 viser den når det er flere dager.
- Kursdager mangler feilmeldingene `dateIsBeforeMin`/`dateIsAfterMax`. Listevalideringen `invalidDate` returnerer `true`, så feilen vises ikke. `toKursSøknadsdata` kan da returnere `undefined` uten at brukeren ser noen feil.
- Fra- og til-dato validerer ikke hverandre på nytt når den ene endres, slik v1 gjør.
- Kursholder mangler feilmeldingen `stringIsTooLong`. v1 brukte `getStringValidator` med maks 100 tegn.
- Reisedager har flere avvik:
  - Etiketten er formatert med `dateRangeFormatter`. v1 brukte `capsFirstCharacter(dayCompactDate)`.
  - Varselikonet for datoer utenfor perioden mangler.
  - Tom eller ugyldig dato viser teksten for tom liste.
  - Vi har ikke bekreftet at datoene mellom kursperiodene er sperret (`disabledDateRanges`).
- Utenlandsopphold får id fra indeks. De andre listene får id fra `crypto.randomUUID()`.

### Dataflyt, søknadsdata og DTO

- Kursdelen av API-dataene er lik v1: kursholder med uuid, `kursperioder`/`kursdager` etter modus, og `reise` bare for PERIODE. Det samme gjelder `ferieuttakIPerioden` og `utenlandsoppholdIPerioden`.
- `getKursDatoLimits` gir samme resultat som `getTillattSøknadsperiode`/`getBarnetsFødselsdato` i v1. Annet barn med fnr gir ingen nedre grense i noen av versjonene.
- v1 kjører `syncArbeidstidMedKursperioder` når kurssteget lagres. v2 har ikke noe tilsvarende, men filtrerer på søknadsdatoer når arbeidstidsteget lastes. Hvis brukeren endrer kursdatoene etter å ha fylt ut arbeidstid, fyller DTO-en nye datoer med `PT0H0M` uten å si fra. Konsistenssjekken i rammeverket fanger trolig dette opp, men det er ikke verifisert.

### Mockdata

- v1 har 76 institusjoner. v2-scenariet har 2.
- Ett navn avviker: v1 har «Barnas Fysioterapisenter i Bergen», v2 har «Barnas fysioterapisenter i Bergen».
- Periodene slutter i 2026 i v1 og i 2027 i v2.

### Oppsummering

Oppsummeringssteget er bare sett kort på.

- v2 bruker andre tekstnøkler enn v1.
- Datoene for ferie og utenlandsopphold formateres annerledes (`getDateRangeText`).
- Reisedager mangler `capsFirstCharacter`.

## Utbedringspunkter og status

### Utbedret

1. **Utbedret:** `useKursText` og direkte bruk av `useIntl` er erstattet med `useAppIntl` og `AppText`. Formatterne får `locale`, og de dynamiske nøkkel-castene er fjernet.
2. **Utbedret:** Tekstene ligger i `i18n/nb.ts` og `i18n/nn.ts`. `messages.ts` og de ubrukte nøklene er fjernet.
3. **Utbedret:** Tekstene `yesOrNoIsUnanswered` på nb og nn og `stringIsTooLong` og `flerePerioder` på nn bruker v1-ordlyden. Nye v2-valideringer er beholdt når de fyller et faktisk behov.
5. **Utbedret:** `KursSteg.tsx` er delt i komponenter under `seksjoner/`, `spørsmål/` og `info/`.
6. **Utbedret:** Kursdager valideres mot min og maks. Fra- og til-dato validerer hverandre på nytt etter endringer.
7. **Utbedret:** Kursholder bruker `getStringValidator`, og tekst over 100 tegn gir valideringsfeil.
8. **Utbedret:** «Periode N» og «Dag N» vises bare når lista har flere elementer.
10. **Utbedret:** Institusjonslisten er kopiert fra v1 til v2-scenariet.

### Gjenstår

4. **Delvis utbedret:** Ferie og utenlandsopphold bruker `FerieuttakListAndDialog` og `UtenlandsoppholdListAndDialog`. Reisedager skal fortsatt bytte fra `ModalFormAndList` og `EnkeltdatoFormDialog` til `EnkeltdatoerListAndDialog`.
9. **Delvis utbedret:** Startverdiene finnes bare i `initialKursFormValues`, og `toKursSøknadsdata` validerer ikke alt på nytt. Nullstilling av felter skal samles, siden den fortsatt skjer både i `KursSteg.tsx` og i `cleanupKursFormValues`.

## Åpne avklaringer

- **Avklart:** V2 bruker den rette stavemåten «kompetansesenter».
- **Avklart:** Arbeidstidsdatoene rydder seg mot gjeldende kursdatoer når steget bygges, og en test dekker dette. Konsistenssjekken trenger ikke erstatte `syncArbeidstidMedKursperioder` direkte.
- **Avklart:** Reisedager viser varselikonet og tilgjengelig forklaring når en dato ligger utenfor perioden.
- **Avklart:** V2 stopper like kursdager i `ENKELTDAG`-modus.
- **Delvis avklart:** Reisedager har samme datoformat som v1. Ferie og utenlandsopphold har fortsatt et annet datoformat i oppsummeringen, som må godkjennes eller rettes.

## Avklart

- En periode med bare helgedager gir feil, slik den gjorde i v1. Dette hindrer at søkeren får et arbeidstidssteg uten ukedager å registrere fravær på.
