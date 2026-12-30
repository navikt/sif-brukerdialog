import { arbeidssituasjonStegMessages_nb } from './nb';

export const arbeidssituasjonStegMessages_nn: Record<keyof typeof arbeidssituasjonStegMessages_nb, string> = {
    'steg.arbeidssituasjon.arbeidsgivere.tittel': 'Arbeidsgivarar',
    'steg.arbeidssituasjon.veileder.1':
        'No treng vi informasjon om arbeidssituasjonen din og kor mykje du vanlegvis jobbar. Dette treng vi for å sjå kor mykje du taper i løn på grunn av kurs eller opplæring.',
    'steg.arbeidssituasjon.veileder.medArbeidsgiver':
        'Nedanfor ser du {antall, plural, one {arbeidsgivaren} other {arbeidsgivarane}} du er registrert som tilsett hos i AA-registeret i perioden du søkjer om opplæringspengar for. For at vi skal vere sikre på at opplysningane er riktige, må du stadfeste om du er, eller har vore, tilsett der.',
    'steg.arbeidssituasjon.veileder.ingenArbeidsgiverFunnet':
        'Vi har ikkje funne nokon arbeidsgivarar registrert på deg i AA-registeret.',
    'steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver.header': 'Arbeidsgivaren min visast ikkje',
    'steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver':
        'Dersom du i nokre av dagane du søkjer for er, eller var, tilsett hos ein arbeidsgivar som ikkje visast her, må du be arbeidsgivaren om å sende ei ny A-melding. Det gjer dei anten via sitt eige lønns- og personalsystem eller via Altinn.',
    'steg.arbeidssituasjon.frilanser.tittel': 'Frilans',
    'arbeidssituasjonFrilanser.frilanserPart.tittel': 'Om deg som frilanser',
    'frilansoppdragListe.oppdrag': 'Periode: {kurs}',
    'frilansoppdragListe.kurs.avsluttet': 'frå {fra} til {til}',
    'frilansoppdragListe.kurs.pågående': 'frå {fra} - pågåande',
    'frilansoppdragInfo.tittel': 'Registrerte frilansoppdrag i perioden:',
    'frilansoppdragInfo.tekst':
        'Dette er frilansoppdrag registrerte i AA-registeret i perioden du søkjer om opplæringspengar. Dersom informasjonen ikkje stemmer, må du ta kontakt med oppdragsgivar og be dei oppdatere informasjonen i AA-registeret.',
    'hentArbeidsforholdFeiletInfo.tittel': 'Henting av arbeidsforhold feila',
    'hentArbeidsforholdFeiletInfo.tekst.1':
        'Me klarte ikkje å hente informasjon om arbeidsforholda dine akkurat no. Viss du har eitt eller fleire arbeidsforhold som ikkje blir viste her, kan du vente litt og prøve igjen.',
    'hentArbeidsforholdFeiletInfo.tekst.2':
        'Gjeld søknaden din ein periode som er meir enn 3 månader tilbake i tid? Då bør du halde fram med å fylle ut søknaden og sende inn no, sjølv om du ikkje ser arbeidsforholda dine.',
    'hentArbeidsforholdFeiletInfo.tekst.3':
        'Viss du ikkje hadde nokon arbeidsforhold i perioden du søkjer for, kan du halde fram med å fylle ut søknaden og sende inn no.',
    'steg.arbeidssituasjon.sn.tittel': 'Sjølvstendig næringsdrivande',
    'steg.arbeidssituasjon.opptjeningUtland.tittel': 'Jobba i eit anna EØS-land',
    'steg.arbeidssituasjon.opptjeningUtland.spm':
        'Har du jobba som arbeidstakar eller frilanser i eit anna EØS-land i løpet av dei 3 siste månadane før perioden du søkjer om?',
    'steg.arbeidssituasjon.opptjeningUtland.addLabel': 'Legg til jobb i eit anna EØS-land',
    'steg.arbeidssituasjon.opptjeningUtland.listTitle': 'Registrert jobb i eit anna EØS-land',
    'steg.arbeidssituasjon.opptjeningUtland.modalTitle': 'Jobb i EØS-land',
    'steg.arbeidssituasjon.utenlandskNæring.spm':
        'Har du jobba som sjølvstendig næringsdrivande i eit anna EØS-land i løpet av dei 3 siste åra før perioden du søkjer om?',
    'steg.arbeidssituasjon.utenlandskNæring.addLabel': 'Legg til næringsverksemd i eit anna EØS-land',
    'steg.arbeidssituasjon.utenlandskNæring.listTitle': 'Næringsverksemd i eit anna EØS-land',
    'steg.arbeidssituasjon.utenlandskNæring.modalTitle': 'Verksemd',
    'steg.arbeidssituasjon.verneplikt.tittel': 'Verneplikt',
    'steg.arbeidssituasjon.verneplikt.spm': 'Utførte du verneplikt på tidspunktet du søkjer opplæringspengar frå?',
    'steg.arbeidssituasjon.verneplikt.info.tittel': 'Kva tyder dette?',
    'steg.arbeidssituasjon.verneplikt.info.tekst':
        'Du skal svare ja på dette spørsmålet om du har utført verneplikt i minst 28 dagar på starttidspunktet for perioden du søkjer for, eller om perioden med verneplikt var meint å vare i minst 28 dagar.',
    'steg.arbeidssituasjon.jobbInfo.tittel': 'Du må ha jobba i minst fire veker for å kunne søkje om opplæringspengar',
    'steg.arbeidssituasjon.jobbInfo.1':
        'For å ha rett til opplæringspengar må du har jobba i minst fire veker før du startar opplæringa.',
    'steg.arbeidssituasjon.jobbInfo.2':
        'Du kan sende inn søknaden sjølv om du ikkje har jobba, men då kan det vere at du får avslag på søknaden. ',
    'steg.arbeidssituasjon.jobbInfo.3':
        'Om du har hatt ei av desse pengestøttene i minst fire veker før opplæringa, blir det rekna som jobb:',
    'steg.arbeidssituasjon.jobbInfo.3.1': 'sjukepengar',
    'steg.arbeidssituasjon.jobbInfo.3.2': 'dagpengar',
    'steg.arbeidssituasjon.jobbInfo.3.3': 'foreldre- og svangerskapspengar',
    'steg.arbeidssituasjon.jobbInfo.3.4': 'pleie-, opplærings- og omsorgspengar',
    'steg.arbeidssituasjon.jobbInfo.4': 'Les meir om vilkåra for å få opplæringspengar på nav.no.',
    'arbeidsforhold.erAnsatt.spm': 'Stemmer det at du er tilsett hos {navn} i perioden du søkjer for?',
    'arbeidsforhold.ikkeAnsatt.info':
        'Når du ikkje er tilsett her lenger, må du be denne arbeidsgivaren om å sende ei ny A-melding med sluttdato. Dette gjer dei anten via sitt eige lønns- og personalsystem eller via Altinn.',
    'arbeidsforhold.jobberNormaltTimer.spm':
        'Kor mange timar jobbar du vanlegvis per veke hos {navn} når du ikkje har fråvær?',
    'arbeidsforhold.jobberNormaltTimer.avsluttet.spm': 'Kor mange timar jobba du vanlegvis per veke hos {navn}?',
    'arbeidsforhold.part.jobber': 'jobbar',
    'arbeidsforhold.part.jobbet': 'jobba',
    'arbeidsforhold.part.hosArbeidsgiver': 'hos {navn}',
    'arbeidsforhold.part.som.FRILANSER': 'som frilanser',
    'arbeidsforhold.part.som.SELVSTENDIG': 'som sjølvstendig næringsdrivande',
    'arbeidsforhold.normalTimer.info.tittel': 'Jobbar du turnus, varierande eller mottar ytelse?',
    'arbeidsforhold.ansatt.normalTimer.info':
        'Om du er usikker på kor mange timar du jobbar per veke, finn du som regel svaret i arbeidskontrakten din. Du kan også høyre med arbeidsgivaren din.',
    'arbeidsforhold.frilanser.normalTimer.info':
        'Her skal du oppgi kor mange timar du vanlegvis jobbar som frilanser når du ikkje har fråvær på grunn av til dømes pleiepengar.',
    'arbeidsforhold.selvstendig.normalTimer.info':
        'Her skal du oppgi kor mange timar du vanlegvis jobbar som sjølvstendig næringsdrivande når du ikkje har fråvær på grunn av til dømes pleiepengar.',
    'arbeidsforhold.normalTimer.info.list.item.1':
        'Om du jobbar like mange timar kvar veke, er det desse timane du oppgir.',
    'arbeidsforhold.normalTimer.info.list.item.2':
        'Om du jobbar turnus eller har ein annan varierande arbeidstid, legg du inn eit snitt per veke.',
    'arbeidsforhold.normalTimer.info.turnus.tittel': 'Korleis reknar eg ut eit snitt når eg jobbar turnus?',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.1':
        'Du reknar ut snittet ved å leggje saman talet på timar du jobbar totalt i heile turnusperioden din, og deler det med talet på veker som turnusperioden din består av.',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.2': 'Døme:',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.3':
        'Du har ein turnus som går over 3 veker. Den første veka jobbar du 20 timar, den andre 40 timar og den tredje veka jobbar du 15 timar. Då legg du saman talet på timar du har jobba og deler med talet på veker i turnusperioden din.',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.4': 'Då blir reknestykket slik i dette dømet:',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.4a': '20 timar + 40 timar + 15 timar = 75 timar',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.4b':
        'Så deler du talet på timar med talet på veker i turnusperioden din: 75 / 3 = 25',
    'arbeidsforhold.normalTimer.info.turnus.avsnitt.5':
        'Du jobbar altså i snitt 25 timar per veke, og det er dette talet du oppgir.',
    'arbeidsforhold.normalTimer.info.varierende.tittel': 'Korleis reknar eg ut eit snitt ved varierande arbeidstid?',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.1':
        'Du reknar ut eit snitt ved å leggje saman talet på timar du totalt har jobba dei siste 12 vekene og deler det med 12. Om du ikkje har jobba i 12 veker, reknar du ut snittet på same måten ved å bruke dei vekene du har jobba.',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.2': 'Døme når du har jobba dei siste 12 vekene:',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.3':
        'Dei siste 12 vekene har du jobba 250 timar. Då deler du talet på timar du har jobba med 12: 250 timar / 12 veker = 20,8',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.4':
        'Du jobbar altså i snitt 20,8 timar per veke, og det er dette talet du oppgir.',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.5':
        'Slik reknar du ut eit snitt når du har jobba mindre enn 12 veker:',
    'arbeidsforhold.normalTimer.info.varierende.avsnitt.6':
        'Då deler du talet på timar med talet på veker du har jobba. Om du til dømes har jobba i 7 veker, så deler du talet på timar du har jobba med 7.',
    'arbeidsforhold.normalTimer.info.utbetalingFraNAV.tittel': 'Kva om eg får utbetaling frå Nav no?',
    'arbeidsforhold.normalTimer.info.utbetalingFraNAV.avsnitt.1':
        'Om du for dette arbeidsforholdet til dømes får foreldrepengar, sjukepengar eller anna frå Nav no, registrerer du det som var normalarbeidstida di før du begynte å få denne utbetalinga frå Nav.',
    'frilanser.harDuHattInntekt.spm': 'Er du frilanser i perioden du søkjer for?',
    'frilanser.nårStartet.spm': 'Når starta du å jobbe som frilanser?',
    'frilanser.jobberFortsatt.spm': 'Jobbar du framleis som frilanser?',
    'frilanser.nårSluttet.spm': 'Når slutta du som frilanser?',
    'frilanser.jobberNormaltTimer.spm':
        'Kor mange timar jobbar du normalt per veke som frilanser når du ikkje har fråvær?',
    'frilanser.jobberNormaltTimer.avsluttet.spm':
        'Kor mange timar jobba du normalt per veke som frilanser då du ikkje hadde fråvær?',
    'frilanser.hjelpetekst.spm': 'Kva tyder det å vere frilanser?',
    'frilanser.hjelpetekst':
        'Du er frilanser når du får løn for enkeltståande oppdrag utan å vere fast eller mellombels tilsett hos den du utfører oppdraget for. Dersom du er usikker på om du er frilanser, kan du sjekke om oppdraga dine er registrerte som frilansoppdrag på',
    'frilanser.hjelpetekst.skatteetatenLenke': 'skatteetaten sine nettsider.',
    'frilanser.hjelpetekst.2.heading': 'Omsorgsstønad og fosterheimsgodtgjersle',
    'frilanser.hjelpetekst.2':
        'Du treng ikkje å oppgi omsorgsstønad eller fosterheimsgodtgjersle dersom du held fram med å få det under opplæringa.',
    'selvstendig.harDuHattInntekt.spm': 'Er du sjølvstendig næringsdrivande i perioden du søkjer for?',
    'selvstendig.infoDialog.tittel': 'Verksemd',
    'selvstendig.harDuHattInntekt.hjelpetekst.tittel': 'Kva tyder det å vere sjølvstendig næringsdrivande?',
    'selvstendig.harDuHattInntekt.hjelpetekst':
        'Du er sjølvstendig næringsdrivande dersom du har eit enkeltpersonføretak (ENK), eit ansvarleg selskap (ANS), eller eit ansvarleg selskap med delt ansvar (DA).',
    'selvstendig.harDuHattInntekt.hjelpetekst.snSkatteetatenLenke':
        'Du kan også lese på skatteetaten sine nettsider om andre situasjonar der du kan reknast som sjølvstendig næringsdrivande.',
    'selvstendig.harFlereVirksomheter.spm': 'Har du fleire enn éi næringsverksemd som er aktiv?',
    'selvstendig.veileder.flereAktiveVirksomheter':
        'Dersom du har fleire aktive næringsverksemder, skal du berre legge inn den eldste verksemda. Har du til dømes ei verksemd du starta i 2012 og ei anna du starta i 2020, skal du berre legge inn verksemda du starta i 2012.',
    'selvstendig.infoDialog.infoTittel': 'Næringsverksemd som du har lagt inn:',
    'selvstendig.infoDialog.registrerKnapp': 'Registrer verksemd',
    'selvstendig.infoDialog.endreKnapp': 'Endre opplysningar',
    'selvstendig.infoDialog.fjernKnapp': 'Fjern verksemd',
    'sn.arbeidsforhold.spm':
        'Kor mange timar jobbar du normalt per veke som sjølvstendig næringsdrivande når du ikkje har fråvær?',
    'arbeidssituasjonForm.validation.arbeidsforhold.erAnsatt.yesOrNoIsUnanswered':
        'Du må svare på om du er tilsett hos {navn} i perioden du søkjer opplæringspengar.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.timeHasNoValue':
        'Du må oppgje kor mange timar og minutt du {jobber} per veke {hvor} i perioden når du ikkje har fråvær.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.hoursAreInvalid':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du normalt {jobber} per veke {hvor}.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.minutesAreInvalid':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du normalt {jobber} per veke {hvor}.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.tooManyMinutes':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du normalt {jobber} per veke {hvor}.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.hoursAreNegative':
        'Tida du normalt {jobber} per veke {hvor} kan ikkje vere kortare enn {min} minutt.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.minutesAreNegative':
        'Tida du normalt {jobber} per veke {hvor} kan ikkje vere kortare enn {min} minutt.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.durationIsTooShort':
        'Tida du normalt {jobber} per veke {hvor} kan ikkje vere kortare enn {min} minutt.',
    'arbeidssituasjonForm.validation.arbeidsforhold.jobberNormaltTimer.durationIsTooLong':
        'Tida du normalt {jobber} per veke {hvor} kan ikkje vere lengre enn {max} timar.',
    'arbeidssituasjonForm.validation.frilans.harHattInntektSomFrilanser.yesOrNoIsUnanswered':
        'Du må svare på om du er frilanser i perioden du søkjer for.',
    'arbeidssituasjonForm.validation.frilans.jobberFortsattSomFrilans.yesOrNoIsUnanswered':
        'Du må svare på om du framleis jobbar som frilanser.',
    'arbeidssituasjonForm.validation.frilans.startdato.dateHasNoValue':
        'Du må oppgi kva dato du starta som frilanser. Skriv inn eller vel dato frå kalenderen.',
    'arbeidssituasjonForm.validation.frilans.startdato.dateHasInvalidFormat':
        'Du må oppgi datoen for når du starta som frilanser i eit gyldig format. Gyldig format er dd.mm.åååå.',
    'arbeidssituasjonForm.validation.frilans.startdato.dateIsBeforeMin': 'Datoen kan ikkje vera før {dato}.',
    'arbeidssituasjonForm.validation.frilans.startdato.dateIsAfterMax':
        'Datoen for når du starta som frilanser kan ikkje vere etter dagens dato.',
    'arbeidssituasjonForm.validation.frilans.startdato.startetEtterSøknadsperiode':
        "Du har oppgitt at du starta som frilanser etter perioden du søkjer for. Dersom dette stemmer, kan du svare 'Nei' på spørsmålet om du var frilanser i perioden du søkjer for.",
    'arbeidssituasjonForm.validation.frilans.sluttdato.dateHasNoValue':
        'Du må oppgi når du slutta som frilanser. Skriv inn eller vel dato frå kalenderen.',
    'arbeidssituasjonForm.validation.frilans.sluttdato.dateHasInvalidFormat':
        'Du må oppgi datoen for når du slutta som frilanser i eit gyldig format. Gyldig format er dd.mm.åååå.',
    'arbeidssituasjonForm.validation.frilans.sluttdato.dateIsBeforeMin':
        'Datoen for når du slutta som frilanser kan ikkje vere før datoen du starta.',
    'arbeidssituasjonForm.validation.frilans.sluttdato.dateIsAfterMax':
        'Datoen for når du slutta som frilanser kan ikkje vere etter dagens dato.',
    'arbeidssituasjonForm.validation.frilans.sluttdato.sluttetFørSøknadsperiode':
        "Du har oppgitt at du slutta som frilanser før perioden du søkjer for. Dersom dette stemmer, kan du svare 'Nei' på spørsmålet om du var frilanser i perioden du søkjer for.",
    'arbeidssituasjonForm.validation.selvstendig.harHattInntektSomSN.yesOrNoIsUnanswered':
        'Du må svare på om du er sjølvstendig næringsdrivande i perioden du søkjer for.',
    'arbeidssituasjonForm.validation.selvstendig.harFlereVirksomheter.yesOrNoIsUnanswered':
        'Du må svare på om du har fleire enn éi aktiv verksemd.',
    'arbeidssituasjonForm.validation.selvstendig.virksomhet.noValue':
        'Du må oppgi informasjon om verksemda di som sjølvstendig næringsdrivande.',
    'arbeidssituasjonForm.validation.selvstendig.virksomhet.sluttetFørSøknadsperiode':
        "Du har oppgitt at du slutta som sjølvstendig næringsdrivande før perioden du søkjer for. Dersom dette stemmer, kan du svare 'Nei' på spørsmålet om du var sjølvstendig næringsdrivande i perioden du søkjer for.",
    'arbeidssituasjonForm.validation.selvstendig.virksomhet.startetEtterSøknadsperiode':
        "Du har oppgitt at du starta som sjølvstendig næringsdrivande etter perioden du søkjer for. Dersom dette stemmer, kan du svare 'Nei' på spørsmålet om du var sjølvstendig næringsdrivande i perioden du søkjer for.",
    'arbeidssituasjonForm.validation.harOpptjeningUtland.yesOrNoIsUnanswered':
        'Du må svare på om du har jobba som arbeidstakar eller frilanser i eit anna EØS-land i løpet av dei siste tre månadane før første dag med opplæringspengar.',
    'arbeidssituasjonForm.validation.opptjeningUtland.listIsEmpty': 'Du må leggje til jobb i eit anna EØS-land.',
    'arbeidssituasjonForm.validation.harUtenlandskNæring.yesOrNoIsUnanswered':
        'Du må svare på om du har jobba som sjølvstendig næringsdrivande i eit anna EØS-land i løpet av dei siste tre åra før perioden du søkjer om.',
    'arbeidssituasjonForm.validation.utenlandskNæring.listIsEmpty':
        'Du må leggje til næringsverksemd i eit anna EØS-land.',
    'arbeidssituasjonForm.validation.harVærtEllerErVernepliktig.yesOrNoIsUnanswered':
        'Du må svare på om du utførte verneplikt på tidspunktet du søkjer opplæringspengar frå.',
};
