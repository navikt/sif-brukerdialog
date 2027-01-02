# Arbeidstid i timer og minutter i endringsmelding-pleiepenger

Vurdering av om brukeren kan oppgi arbeidstid per uke i timer og minutter i stedet for desimaltid, og hva som må til for at summen vi viser alltid blir det brukeren skrev inn.

## Konklusjon

Vi kan be om timer og minutter hvis vi sender arbeidstid per dag med sekunder (for eksempel `PT7H27M36S`). Da blir ukesummen alltid eksakt. Hele kjeden etter oss håndterer sekunder i dag: k9-format, k9-brukerdialog-prosessering, k9-sak, `pleiepenger-barn-uttak` og k9-sak-web. Vi har ikke funnet noe som hindrer endringen.

Endringene ligger i vår app. Vi må lese og skrive ISO-varighet med sekunder, fordele faktisk arbeidstid i hele sekunder og sende normal arbeidstid uendret tilbake for eksisterende arbeidsforhold.

Neste steg er å gjøre endringene og teste dem i dev.

## Bakgrunn

Omsorgstilbud spør allerede om timer og minutter per dag. Der fordeles ingenting, så tallene stemmer.

Arbeidstid spør om timer per uke i desimaltid (`EndreArbeidstidForm` og `timerPerUke` for ukjent arbeidsforhold). Appen fordeler ukesummen likt på dagene med arbeidstid og sender tid per dag til k9. Oppsummeringen regner uka tilbake som tid per dag × antall dager.

## Problemet finnes allerede

Avrundingen skjer i `beregnUtils.ts`:

1. `beregnSnittTimerPerDag` deler ukesummen på antall dager og runder til to desimaler, deretter til hele minutter.
2. `getTimerPerUkeFraTimerPerDag` ganger tid per dag med antall dager.

Eksempel: 37,3 timer (37 t 18 min) over 5 dager gir 7,46 timer per dag, altså 7 t 28 min. Uka vises da som 37 t 20 min.

Brukeren merker det sjelden i dag, fordi tallet hen skrev inn ikke var i timer og minutter. Ber vi om timer og minutter, blir avviket synlig.

Vi simulerte alle minuttverdier fra 0 til 24 timer per dag:

| Dager med arbeidstid | Andel som avviker | Maks avvik |
| -------------------- | ----------------- | ---------- |
| 1                    | 0 %               | 0 min      |
| 2                    | 50 %              | 1 min      |
| 3                    | 67 %              | 2 min      |
| 4                    | 75 %              | 2 min      |
| 5                    | 80 %              | 3 min      |

Summen blir bare eksakt når antall minutter er delelig med antall dager.

## Alternativer

### 1. Behold desimaltid og vis omregningen

Feltet viser for eksempel «= 37 t 18 min» mens brukeren skriver. Liten endring, men avviket mot oppsummeringen består.

### 2. Timer og minutter, og vis resultatet per dag

Brukeren oppgir 37 t 18 min og ser «7 t 28 min per dag, totalt 37 t 20 min» før lagring. Brukeren ser og godtar avrundingen. Det kan virke rart at vi endrer tallet hen skrev inn. Ingen endring utenfor appen.

### 3. Timer og minutter med validering

Vi godtar bare verdier der minuttene går opp i antall dager, eller bare hele kvarter. Summen stemmer alltid, men feilmeldingen er vanskelig å forklare. Kvarter går heller ikke opp for 2 og 4 dager (15 min / 2 og 15 min / 4). Vi anbefaler ikke dette, fordi brukeren må løse avrundingsproblemet.

### 4. Fordel restminuttene ujevnt

37 t 18 min over 5 dager gir 2 dager med 7 t 28 min og 3 dager med 7 t 27 min. Summen blir eksakt, og kontrakten (ISO-varighet per periode) er uendret. Til gjengjeld må vi sende perioder per dag i stedet for per uke. `getEndretArbeidstid` og oppsummeringen må summere dagene i stedet for å gange, og saksbehandler ser ulik tid fra dag til dag.

### 5. Send sekunder

37 t 18 min over 5 dager gir `PT7H27M36S` per dag. Et helt antall minutter × 60 er delelig med 1 til 5 dager, så summen blir alltid eksakt. Dette krever minst endring i appen, men forutsetter at hele kjeden godtar sekunder.

## Støtter k9 sekunder?

Vi gikk gjennom kjeden fra innsending til visning for saksbehandler.

| Ledd                         | Hva skjer med sekunder                                                                                                    | Kilde                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| k9-format                    | `ArbeidstidPeriodeInfo` validerer bare 0 til 24 timer (`@DurationMin`, `@DurationMax`). Sekunder blir godtatt.             | `navikt/k9-format`, `ArbeidstidPeriodeInfo.java`                         |
| k9-brukerdialog-prosessering | PDF-en regner ut uketimer som tid per dag × 5 og runder ned til hele minutter. `7t27m36s` × 5 gir 37 t 18 min.            | `PSBEndringsmeldingPdfData.kt`, `formaterString` og `tilTimerPerUke`      |
| k9-sak                       | Lagrer `Duration` i `VARCHAR(20)`. Deler selv varigheter med `Duration.dividedBy`, så verdier under hele minutter finnes fra før. | `ArbeidPeriode.java`, `MapArbeid.java` (`justerIHenholdTilAntallet`), `V1.0_243__søknadsperioder-grunnlag.sql` |
| k9-sak-web                   | Leser varigheten med `dayjs.duration`, som tar med sekunder, og viser timer med to desimaler. `PT7H27M36S` vises som 7,46. Mock-dataene for etablert tilsyn bruker allerede sekunder (`PT4H16M30S`). | `formatters.ts` (`beregnDagerTimer`), `GraderingMotArbeidstidDetaljer.tsx`, `etablertTilsynMock.ts` |
| pleiepenger-barn-uttak       | Regner tapt arbeidstid, fordeling og utbetalingsgrad med `BigDecimal` av `toMillis()`. Runder ingen steder til hele minutter. Lagrer `Duration.toString()` i `VARCHAR(40)` og leser med `Duration.parse`. Ingen tester bruker sekunder i dag. | `BeregnUtbetalingsgrader.kt`, `ArbeidExt.kt` (`finnSøkersTapteArbeidstid`), `Felles.kt` (`prosent`), `UtbetalingsgradRepository.kt`, `V1.2__egen_tabell_for_periode.sql` |

PDF-en ganger alltid med 5, også for korte uker. Det er en egen feil, uavhengig av sekunder.

k9-sak-web regner fraværsprosenten i uttaksbildet ut fra timer som allerede er rundet til to desimaler. Prosenten kan derfor avvike noen hundredeler fra den uttak har regnet ut (for eksempel 20,40 % mot 20,43 %). Det skjer også med hele minutter og påvirker bare visningen.

## Hvorfor sekunder gir eksakt sum

Et helt antall minutter er et antall sekunder som er delelig med 60, og 60 er delelig med 1, 2, 3, 4 og 5. Appen fordeler bare på ukedager: `getSakFromK9Sak` lager enkeltdager med `onlyWeekDays`, så en uke har aldri mer enn 5 dager med arbeidstid. Tid per dag blir dermed alltid et helt antall sekunder, og dager × tid per dag blir det brukeren skrev inn.

## Endringer i appen for alternativ 5

### Lese og skrive sekunder

- `durationToISODuration` i `@navikt/sif-common-utils` lager bare `PT{h}H{m}M`. Vi trenger en variant som tar med sekunder.
- `ISODurationToDuration` overser sekunder. Leser `getSakFromK9Sak` tilbake `PT7H27M36S`, får vi 7 t 27 min, og uka vises som 37 t 15 min neste gang brukeren åpner appen. Lesingen må støtte sekunder før vi begynner å sende dem.

### Faktisk arbeidstid

- Fordelingen i `beregnUtils.ts` må regne i hele sekunder i stedet for å runde desimaltid til to desimaler.
- Oppsummeringen må summere tid per dag med sekunder, så uka blir det brukeren skrev inn.
- `EndreArbeidstidForm` og skjemaet for ukjent arbeidsforhold må bytte `NumberInput` med timer- og minuttfelt.

### Normal arbeidstid

Normal arbeidstid skal aldri endres for eksisterende arbeidsforhold. I dag regner `getEndretArbeidstid` den likevel ut på nytt: den summerer uka og deler på antall dager med `beregnSnittTimerPerDag`, som runder til to desimaler. Hvis normaltiden varierer innenfor uka eller ikke går opp i hele minutter, sender vi en annen normaltid enn den k9 har.

For eksisterende arbeidsforhold skal vi sende den samme verdien som vi fikk fra k9, uten å regne på den:

- Ta vare på den rå ISO-strengen for normaltid per dag (`normaltISO`) når `getSakFromK9Sak` lager enkeltdagene, og send den ordrett tilbake. Da kan ikke parsing eller avrunding endre verdien.
- Del opp periodene vi sender der normaltiden skifter, ikke bare der det er hull i dagene. Faktisk arbeidstid er lik for alle dagene i uka, så den kan følge samme oppdeling.

For ukjent arbeidsforhold oppgir brukeren normaltiden. Der må vi fortsatt fordele, men i hele sekunder som for faktisk arbeidstid.

## Test i dev

- Endre en uke med 5, 4, 3, 2 og 1 dag med arbeidstid. Bruk minutter som ikke går opp i antall dager, for eksempel 37 t 18 min.
- Kontroller at oppsummeringen og PDF-en viser det brukeren skrev inn (PDF-en bare for hele uker).
- Kontroller at normal arbeidstid i k9-sak er uendret etter innsending.
- Kontroller at k9-sak lagrer verdiene med sekunder, og at uttaket og k9-sak-web viser dem.
- Åpne endringsmeldingen på nytt og kontroller at uka vises med samme verdi.

## Anbefaling

Vi velger alternativ 5. Normal arbeidstid for eksisterende arbeidsforhold sendes uendret tilbake.

## Åpne spørsmål

- Bekrefter k9-teamet at sekunder er greit?
- Finnes det andre som leser arbeidstid fra søknaden, for eksempel innsyn eller punsj, og som overser sekunder?
