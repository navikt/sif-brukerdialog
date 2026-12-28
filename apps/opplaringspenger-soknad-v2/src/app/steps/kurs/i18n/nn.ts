import { kursStegMessages_nb } from './nb';

export const kursStegMessages_nn: Record<keyof typeof kursStegMessages_nb, string> = {
    'steg.kurs.veileder.avsnitt.1':
        'Her treng me informasjon om kvar og når du har vore, eller skal, på opplæring. Du kan få opplæringspengar for periodar du er på kurs eller opplæring, og for eventuell reisetid til og frå opplæringsstaden.',
    'steg.kurs.veileder.avsnitt.2':
        'Opplæringa må vere ved ein godkjend helseinstitusjon eller eit offentleg spesialpedagogisk kompetansesenter.',
    'steg.kurs.opplæringsinstitusjon.label': 'Kvar føregår opplæringa?',
    'steg.kurs.opplæringsinstitusjon.readMore.header': 'Eg finn ikkje riktig institusjon',
    'steg.kurs.opplæringsinstitusjon.readMore.content':
        'Viss du ikkje finn institusjonen der du har fått opplæring, trykk på "Legg til" etter at du har skrive inn namnet på institusjonen.',
    'steg.kurs.enkeltdagEllerPeriode.spm': 'Gjeld søknaden enkeltdag eller samanhengande periode?',
    'steg.kurs.enkeltdagEllerPeriode.description':
        'Du kan leggje til fleire enkeltdagar eller periodar etter du har valt.',
    'steg.kurs.enkeltdagEllerPeriode.enkeltdag': 'Enkeltdag',
    'steg.kurs.enkeltdagEllerPeriode.periode': 'Samanhengande periode',
    'steg.kurs.enkeltdager.tittel': 'Kva dagar søkjer du opplæringspengar?',
    'steg.kurs.enkeltdager.leggTil.label': 'Legg til ny dag',
    'steg.kurs.enkeltdager.dag.tittel': 'Dag {dagNr}',
    'steg.kurs.kursperioder.periode.tittel': 'Periode {periodeNr}',
    'steg.kurs.kursperioder.tittel': 'Kva periodar søkjer du opplæringspengar for?',
    'steg.kurs.kursperioder.tekst.tittel': 'Om opplæring eller reise på helgedagar',
    'steg.kurs.kursperioder.tekst.2':
        'Du kan berre få opplæringspengar for vekedagar (måndag til fredag). Difor kan du ikkje velje laurdagar og sundagar.',
    'steg.kurs.kursperioder.leggTil.label': 'Legg til ny periode',
    'kursperiode.fjern.label': 'Fjern periode {harFlerePerioder, select, true { {periodeNr}} other{}}',
    'kursdag.fjern.label': 'Fjern dag {harFlereDager, select, true { {dagNr}} other{}}',
    'steg.kurs.kursperioder.fom.label': 'Frå og med',
    'steg.kurs.kursperioder.tom.label': 'Til og med',
    'steg.kurs.kursperioder.fom.dateHasNoValue':
        'Du må oppgi når perioden starta. Skriv inn eller vel dato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.fom.dateIsAfterMax':
        'Datoen for når perioden starta kan ikkje vere etter {dato}. Skriv inn eller vel dato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.fom.dateIsBeforeMin':
        'Datoen for når perioden starta kan ikkje vere før {dato}. Skriv inn eller vel sluttdato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.fom.dateHasInvalidFormat':
        'Du må oppgi dato for når perioden starta i eit gyldig format. Gyldig format er dd.mm.åååå{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.fom.fromDateIsAfterToDate':
        'Startdatoen for perioden må vere før sluttdatoen, eller på same dag som sluttdatoen. Skriv inn eller vel dato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.tom.dateHasNoValue':
        'Du må oppgi når perioden slutta. Skriv inn eller vel dato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.tom.dateIsAfterMax':
        'Datoen for når perioden slutta kan ikkje vere etter {dato}. Skriv inn eller vel dato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.tom.dateIsBeforeMin':
        'Datoen for når perioden slutta kan ikkje vere før {dato}. Skriv inn eller vel dato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.tom.dateHasInvalidFormat':
        'Du må oppgi dato for når perioden slutta i eit gyldig format. Gyldig format er dd.mm.åååå{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.tom.toDateIsBeforeFromDate':
        'Sluttdatoen for perioden kan ikkje vere før startdatoen. Skriv inn eller vel dato frå datoveljaren{harFlerePerioder, select, true { (periode {periodeNr})} other{}}.',
    'steg.kurs.kursperioder.validation.helg.enPeriode': 'Kursperioden er berre helgedagar.',
    'steg.kurs.kursperioder.validation.helg.flerePerioder': 'Kursperiode {periodeNr} er berre helgedagar.',
    'steg.kurs.kursperioder.validation.startOgSluttErSammeHelg.info':
        'Du kan berre få utbetalt opplæringspengar for vekedagar. Det blir ikkje utbetalt opplæringspengar for laurdag eller sundag sjølv om du har hatt fråvær frå jobb. Du kan difor ikkje søkje opplæringspengar berre for laurdag og/eller sundag.',
    'steg.kurs.kursdager.dato.label': 'Vel dato',
    'steg.kurs.kursdager.dateHasNoValue':
        '{harFlereDager, select, true { Dag {dagNr}: } other{}}Du må velje dato. Skriv inn eller vel dato frå datoveljaren.',
    'steg.kurs.kursdager.dateHasInvalidFormat':
        '{harFlereDager, select, true { Dag {dagNr}: } other{}}Du må oppgje dato i eit gyldig format. Gyldig format er dd.mm.åååå.',
    'steg.kurs.kursdager.likeKursdager':
        '{harFlereDager, select, true { Dag {dagNr}: } other{}}Du har oppgjeve same dato fleire gongar.',
    'steg.kurs.kursdager.erHelgedag':
        '{harFlereDager, select, true { Dag {dagNr}: } other{}}Du kan ikkje velje ein laurdag eller sundag.',
    'steg.kurs.reiserUtenforKursdager.label':
        'Er nokon av dagane i {antallPerioder, plural, one {perioden} other {periodane}} du søkjer for, berre reisedagar?',
    'steg.kurs.reiserUtenforKursdager.info.tittel': 'Kva tyder dette?',
    'steg.kurs.reiserUtenforKursdager.info.tekst.1':
        'Dersom du må vere borte frå jobb fleire dagar enn du har opplæring, kan du ha rett til opplæringspengar også dei dagane du er på reise.',
    'steg.kurs.reiserUtenforKursdager.info.tekst.2':
        'Her informerer du oss om kva dagar i søknadsperioden du må bruke for å reise til opplæringsstaden, og difor ikkje kunne jobbe som vanleg. Du kan berre registrere reisedagar som er innanfor perioden du søkjer om opplæringspengar.',
    'steg.kurs.reiserUtenforKursdager.info.tekst.3':
        'Du treng ikkje å fylle ut noko her dersom du reiser til og frå opplæringa same dag som du har opplæring.',
    'steg.kurs.reisedager.førPeriodeLagtTil': 'Du må legge inn ein søknadsperiode før du kan legge til reisedagar.',
    'steg.kurs.reisedagerFormPart.modal.addLabel': 'Legg til reisedag',
    'steg.kurs.reisedagerFormPart.modal.listTitle': 'Reise på dagar du ikkje har kurs eller opplæring',
    'steg.kurs.reisedagerFormPart.modal.modalDescription':
        'Du kan berre velje dagar som du har søkt om opplæringspengar.',
    'steg.kurs.reisedagerFormPart.modal.modalTitle': 'Reisedagar',
    'steg.kurs.reisedagerFormPart.reisedagerBeskrivelse.label': 'Årsak for reisetid',
    'steg.kurs.reisedagerFormPart.reisedagerBeskrivelse.description':
        'Fordi du reiser på andre dagar enn du har kurs eller opplæring, må du beskrive kvifor det er nødvendig å reise på andre dagar. Det kan for eksempel vere at det er lang reiseveg og/eller avgrensa moglegheit til å reise same dag.',
    'steg.kurs.skalTaUtFerieIPerioden.label': 'Skal du ha ferie i løpet av søknadsperioden?',
    'steg.kurs.ferie.addLabel': 'Legg til ferie',
    'steg.kurs.ferie.listTitle': 'Ferie i perioden',
    'steg.kurs.ferie.modalDescription': 'Du kan berre velje dagar som du har søkt om opplæringspengar.',
    'steg.kurs.ferie.modalTitle': 'Legg til ferie',
    'steg.kurs.utenlandsopphold.spm': 'Oppheld du deg i utlandet i nokre av dagane du søkjer for?',
    'steg.kurs.utenlandsopphold.listTitle': 'Utanlandsopphald i perioden',
    'steg.kurs.utenlandsopphold.addLabel': 'Legg til utanlandsopphald',
    'steg.kurs.utenlandsopphold.modalTitle': 'Utanlandsopphald',
    'steg.kurs.godkjentHelseinstitusjon.label': 'Kva er ein godkjend helseinstitusjon?',
    'steg.kurs.godkjentHelseinstitusjon.text.1':
        'For å få opplæringspengar, må du få opplæringa på ein godkjend helseinstitusjon eller ved eit spesialpedagogisk kompetansesenter.',
    'steg.kurs.godkjentHelseinstitusjon.text.2':
        'Opplæring ved offentlege helseinstitusjonar i kommune- eller spesialisthelsetenesta kan gi rett til opplæringspengar. ' +
        'Det vil seie at for eksempel sjukehus og BUP kan reknast som godkjend institusjon. ' +
        'Det same gjeld private helseinstitusjonar som har avtale med helseføretaka, ' +
        'helsesportsenter og kompetansesenter for sjeldne diagnosar.',
    'steg.kurs.godkjentHelseinstitusjon.text.3':
        'Du kan også få opplæringspengar for foreldrekurs ved eit offentleg spesialpedagogisk kompetansesenter. ' +
        'Det kan for eksempel vere kurs for høyrsels- og synshemma barn, kurs hos PPT og liknande. ' +
        'I nokre tilfelle kan også private kompetansesenter godkjennast, dersom det er kvalitetsmessig ' +
        'likestilt med det offentlege tilbodet.',
    'steg.kurs.godkjentHelseinstitusjon.text.4': 'Kva er ikkje ein godkjend institusjon?',
    'steg.kurs.godkjentHelseinstitusjon.text.5':
        'Som hovudregel gis det ikkje opplæringspengar for kurs som blir arrangerte av humanitære organisasjonar og brukarorganisasjonar.',
    'steg.kurs.validation.opplæringsinstitusjon.stringHasNoValue': 'Du må fylle ut kvar opplæringa føregår.',
    'steg.kurs.validation.opplæringsinstitusjon.stringIsTooShort':
        'Du må beskrive kvar opplæringa føregår med minst 2 teikn.',
    'steg.kurs.validation.opplæringsinstitusjon.stringIsTooLong':
        'Namnet på institusjonen kan ikkje innehalde fleire enn {maks} teikn.',
    'steg.kurs.validation.enkeltdagEllerPeriode.noValue':
        'Du må velje om søknaden gjeld enkeltdag eller samanhengande periode.',
    'steg.kurs.validation.kursperioder.overlap':
        'Nokre av periodane du har lagt til overlappar kvarandre. Sjå over frå- og til-datoane og korriger. Om periodane overlappar, må du slå desse periodane saman til éi.',
    'steg.kurs.validation.reiserUtenforKursdager.yesOrNoIsUnanswered':
        'Du må svare på om du reiser på dagar du ikkje har kurs eller opplæring.',
    'steg.kurs.validation.reisedager.listIsEmpty':
        'Du har krysset av for at du reiser på dagar du ikkje har kurs eller opplæring, då må du legge til minst éin dag med reise.',
    'steg.kurs.validation.reisedager.weekend': 'Ein reisedag kan ikkje vera ein laurdag eller sundag.',
    'steg.kurs.validation.reisedager.duplicateDate': 'Du kan ikkje legge inn same reisedag fleire gonger.',
    'steg.kurs.reisedager.utenforSøknadsperioden': 'Reisedag er ikkje innanfor dagane du søkjer.',
    'steg.kurs.validation.reisedager.outsideKursperioder':
        'Reisedag er ikkje innanfor dagane du søkjer. Dette kan skje om du har endra kva dagar du søkjer opplæringspengar, etter at du har lagt til reisedag. Du må endre eller fjerne reisedag som ikkje er innanfor dagane du søkjer.',
    'steg.kurs.validation.reisedagerBeskrivelse.stringHasNoValue':
        'Du må beskrive kvifor du reiser på andre dagar enn du har kurs eller opplæring.',
    'steg.kurs.validation.reisedagerBeskrivelse.stringIsTooShort':
        'For få teikn. Du må beskrive kvifor du reiser på andre dagar enn du har kurs eller opplæring med fleire teikn.',
    'steg.kurs.validation.reisedagerBeskrivelse.stringIsTooLong':
        'For mange teikn. Beskrivinga kan ikkje bestå av fleire enn {antall} teikn.',
    'steg.kurs.validation.reisedagerBeskrivelse.stringHasInvalidCharacters':
        'Skildringa inneheld ugyldige teikn. Ugyldige teikn kan til dømes vere emojar, ' +
        'spesialteikn som « », §, @, eller skjulte formateringsteikn som innrykk, tabulatorar og listeformatering. ' +
        'Dette kan mellom anna oppstå dersom tekst vert kopiert frå andre stader. ' +
        'Du kan prøve å skrive inn teksten på nytt direkte i feltet.',
    'steg.kurs.validation.ferieuttak.listIsEmpty':
        'Du har krysset av for at du har ferie i søknadsperioden, då må du legge til minst éi ferie.',
    'steg.kurs.validation.ferieuttak.outsideKursperioder':
        'Ferie er ikkje innanfor dagane du søkjer. Dette kan skje om du har endra kva dagar du søkjer opplæringspengar, etter at du har lagt til ferie. Du må endre eller fjerne ferie som ikkje er innanfor dagane du søkjer.',
    'steg.kurs.validation.skalTaUtFerieIPerioden.yesOrNoIsUnanswered':
        'Du må svare på om du skal ha ferie i løpet av søknadsperioden.',
    'steg.kurs.validation.skalOppholdeSegIUtlandetIPerioden.yesOrNoIsUnanswered':
        'Du må svare på om du oppheld deg i utlandet i nokre av dagane du søkjer for.',
    'steg.kurs.validation.utenlandsoppholdIPerioden.listIsEmpty':
        'Du har svart ja til at du oppheld deg i utlandet i nokre av dagane du søkjer for. Legg til minst eitt utanlandsopphald.',
    'steg.kurs.validation.utenlandsoppholdIPerioden.outsideKursperioder':
        'Du har lagt inn utanlandsopphald som er utanfor søknadsperioden.',
    'steg.kurs.validation.utenlandsoppholdIPerioden.overlap':
        'Du har lagt inn utanlandsopphald med datoar som overlappar kvarandre.',
};
