import { arbeidstidMessages_nb } from './nb';

export const arbeidstidMessages_nn: Record<keyof typeof arbeidstidMessages_nb, string> = {
    ...arbeidstidMessages_nb,
    'arbeidIPeriode.spørsmål.ANSATT.arbeiderIPerioden': 'Kva situasjon gjeld for deg {hvor} i søknadsperioden?',
    'arbeidIPeriode.spørsmål.ANSATT.erLiktHverUke': 'Jobbar du like mykje kvar veke {hvor} i perioden?',
    'arbeidIPeriode.spørsmål.ANSATT.snittTimerPerUke': 'Kor mange timar jobbar du kvar veke {hvor} i perioden?',
    'arbeidIPeriode.spørsmål.ANSATT.arbeidsuker':
        'Oppgje kor mange timar du jobbar {hvor} i kvar enkeltveke i perioden?',
    'arbeidIPeriode.spørsmål.FRILANSER.arbeiderIPerioden':
        'Kva situasjon gjeld for deg som frilansar i søknadsperioden?',
    'arbeidIPeriode.spørsmål.FRILANSER.erLiktHverUke': 'Jobbar du like mykje kvar veke som frilansar i perioden?',
    'arbeidIPeriode.spørsmål.FRILANSER.snittTimerPerUke':
        'Kor mange timar jobbar du kvar veke som frilansar i perioden?',
    'arbeidIPeriode.spørsmål.FRILANSER.arbeidsuker':
        'Oppgje kor mange timar du jobbar som frilansar i kvar enkeltveke i perioden?',
    'arbeidIPeriode.spørsmål.SELVSTENDIG.arbeiderIPerioden':
        'Kva situasjon gjeld for deg som sjølvstendig næringsdrivande i søknadsperioden?',
    'arbeidIPeriode.spørsmål.SELVSTENDIG.erLiktHverUke':
        'Jobbar du like mykje kvar veke som sjølvstendig næringsdrivande i perioden?',
    'arbeidIPeriode.spørsmål.SELVSTENDIG.snittTimerPerUke':
        'Kor mange timar jobbar du kvar veke som sjølvstendig næringsdrivande i perioden?',
    'arbeidIPeriode.spørsmål.SELVSTENDIG.arbeidsuker':
        'Oppgje kor mange timar du jobbar som sjølvstendig næringsdrivande i kvar enkeltveke i perioden?',
    'arbeidIPeriode.erLiktHverUke.ja': 'Ja',
    'arbeidIPeriode.erLiktHverUke.nei': 'Nei, det varierar',
    'arbeidIPeriode.arbeiderIPerioden.svar.jobberIkke': 'Eg jobbar ikkje',
    'arbeidIPeriode.arbeiderIPerioden.svar.jobberRedusert': 'Eg kombinerer delvis jobb med pleiepengar',
    'arbeidIPeriode.arbeiderIPerioden.svar.jobberVanlig':
        'Eg jobbar som normalt, og har ikkje fråvær på grunn av pleiepengar',
    'arbeidIPeriode.arbeiderIPerioden.description':
        'Hugs at du også skal ta med eventuell jobb som du mottek honorar for.',
    'arbeidIPeriode.uke.ukenummer': 'Veke {ukenummer}',
    'arbeidIPeriode.uke.dagInfo.enDag': 'berre {fraDag}',
    'arbeidIPeriode.uke.dagInfo.toDager': '{fraDag} og {tilDag}',
    'arbeidIPeriode.uke.dagInfo.flereDager': '{fraDag} til {tilDag}',
    'arbeidstid.timer': '{timer, plural, one {# time} other {# timar}}',
    'arbeidstid.minutter': '{minutter, plural, one {# minutt} other {# minuttar}}',
    'arbeidstid.timerOgMinutter':
        '{timer, plural, one {# time} other {# timar}} og {minutter, plural, one {# minutt} other {# minuttar}}',
    'arbeidIPeriode.info.ansatt.tittel': 'Delvis jobb hos {arbeidsgiverNavn} i perioden',
    'arbeidIPeriode.info.frilanser.tittel': 'Delvis jobb som frilansar i perioden',
    'arbeidIPeriode.info.selvstendig.tittel': 'Kor mykje jobbar du som sjølvstendig næringsdrivande i perioden?',
    'arbeidIPeriode.info.frilanser.tekst.FRILANS':
        'No må me vite kor mange timar du jobbar som frilansar i perioden du søkjer for.',
    'arbeidIPeriode.info.frilanser.tekst.FRILANS_HONORAR':
        'No må me vite kor mange timar du jobbar som frilansar i perioden du søkjer for. Du skal altså leggje saman tida du jobbar som frilansar, med tida du brukar på det du mottek honorar for. Du skal oppgje denne tida samla.',
    'arbeidIPeriode.info.frilanser.tekst.HONORAR':
        'No må me vite kor mange timar du jobbar som frilansar i perioden du søkjer for. Det vil seie kor mange timar du brukar på arbeidet du får honorar for.',
    'arbeidIPeriode.StepInfo.1':
        'Her skal du svare på om du jobbar noko i perioden du søkjer om. Altså om du kombinerer pleiepengar med delvis jobb.',
    'arbeidIPeriode.StepInfo.2':
        'Pleiepengane blir gradert mot den tida du jobbar. Det vil seie at viss du til dømes i søknadsperioden jobbar 30 prosent, kan du ha rett til opptil 70 prosent pleiepengar.',
    'arbeidIPeriode.StepInfo.3':
        'Viss du søkjer for fyrste gong, eller du har hatt eit opphald i pleiepengane i minst fire veker, vil me kontakte arbeidsgjevarar som du har heilt eller delvis fråvær frå for å innhente inntektsmelding.',
    'arbeidIPeriode.redusert.info.tekst':
        'Viss du er usikker på kor mykje du skal jobbe framover i tid, legg du inn slik du trur du skal jobbe. Viss det seinare viser seg at du jobbar meir eller mindre enn du trur no, melder du frå om endring i slutten av den aktuelle månaden.',
    'arbeidIPeriode.redusert.info.tekst.mottarOmsorgsstønad':
        'Du skal ikkje ta med tid for fosterheimsgodtgjersle og omsorgsstønad.',
    'arbeidIPeriode.redusert.endring.tittel': 'Korleis melder eg frå om endring?',
    'arbeidIPeriode.redusert.endring.arb_frilans.tekst':
        'Du sender endringsmelding for pleiepengar som du finn under «Skjema og søknad» på nav.no, eller på «Dine pleiepengar» på innlogga side. I endringsmeldinga kan du enkelt registrere kor mykje du har jobba.',
    'arbeidIPeriode.redusert.endring.sn.tekst':
        'Du sender ei melding med kor mykje du har jobba via «Skriv til oss»-tenesta på innlogga side.',
    'arbeidstid.bekreftIngenFravær.tittel': 'Ingen fråvær registrert',
    'arbeidstid.bekreftIngenFravær.undertittel': 'Fråvær frå jobb',
    'arbeidstid.bekreftIngenFravær.tekst':
        'Du har oppgjeve at du jobbar som normalt og ikkje har fråvær i perioden du søkjer for. For å ha rett til pleiepengar må du ha fråvær frå jobb fordi du tek vare på og pleier barn. Stemmer det at du ikkje har fråvær frå jobb i perioden du søkjer for?',
    'arbeidstid.bekreftIngenFravær.ja': 'Ja, det stemmer',
    'arbeidstid.bekreftIngenFravær.nei': 'Nei, det stemmer ikkje',
    'arbeidstidForm.validation.arbeidIPeriode.arbeiderIPerioden.noValue':
        'Du må svare på kva situasjon som gjeld for deg {hvor} i søknadsperioden.',
    'arbeidstidForm.validation.arbeidIPeriode.erLiktHverUke.noValue':
        'Du må svare på om du jobbar like mykje kvar veke {hvor} i perioden.',
    'arbeidstidForm.validation.arbeidIPeriode.snittTimerPerUke.timeHasNoValue':
        'Du må oppgje kor mange timar og minutt du jobbar {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.snittTimerPerUke.hoursAreInvalid':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du jobbar {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.snittTimerPerUke.minutesAreInvalid':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du jobbar {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.snittTimerPerUke.tooManyMinutes':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du jobbar {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.snittTimerPerUke.hoursAreNegative':
        'Tida du jobbar {hvor} kan ikkje vere kortare enn {min}.',
    'arbeidstidForm.validation.arbeidIPeriode.snittTimerPerUke.minutesAreNegative':
        'Tida du jobbar {hvor} kan ikkje vere kortare enn {min}.',
    'arbeidstidForm.validation.arbeidIPeriode.snittTimerPerUke.durationIsTooLong':
        'Tida du jobbar {hvor} kan ikkje vere lengre enn det du jobbar normalt ({max}).',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.timeHasNoValue':
        'Du må oppgje kor mange timar og minutt du jobbar i veke {ukenummer} {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.hoursAreInvalid':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du jobbar i veke {ukenummer} {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.minutesAreInvalid':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du jobbar i veke {ukenummer} {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.tooManyMinutes':
        'Du må oppgje ei gyldig tid for kor mange timar og minutt du jobbar i veke {ukenummer} {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.hoursAreNegative':
        'Tida du jobbar i veke {ukenummer} {hvor} kan ikkje vere kortare enn {min}.',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.minutesAreNegative':
        'Tida du jobbar i veke {ukenummer} {hvor} kan ikkje vere kortare enn {min}.',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.durationIsTooLong':
        'Tida du jobbar i veke {ukenummer} {hvor} kan ikkje vere lengre enn {max}.',
    'arbeidstidForm.validation.arbeidIPeriode.arbeidsuke.flereTimerEnnTilgjengeligIUke':
        'Talet på timar du har oppgjeve i veke {ukenummer} {hvor} kan ikkje vere meir enn det er timar i døgnet ({dagInfo}).',
};
