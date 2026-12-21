import { arbeidstidStegMessages_nb } from './nb';

export const arbeidstidStegMessages_nn: Record<keyof typeof arbeidstidStegMessages_nb, string> = {
    'fraværIPeriode.FrilansLabel': 'Frilans',
    'fraværIPeriode.SNLabel': 'Sjølvstendig næringsdrivande',
    'fraværIPeriode.StepInfo.1': 'Her skal du svare på kor mykje du er borte frå jobb i tida du er på opplæring',
    'fraværIPeriode.StepInfo.1.b': 'Du får dekt tida du brukar på opplæringa, og tida du brukar på reise.',
    'fraværIPeriode.StepInfo.2':
        'Det vil til dømes sei at viss opplæringa varar i fire timar, og du brukar to timar på å reise til og frå opplæringa, vil du få dekt til samen seks timar av arbeidsdagen.',
    'fraværIPeriode.StepInfo.3.header': 'Når kontaktar me arbeidsgjevaren din?',
    'fraværIPeriode.StepInfo.3.text':
        'Viss du søkjer for fyrste gong, eller viss du har hatt eit opphald i opplæringspengane i minst fire veker, kontaktar me arbeidsgjevaren som du har fråvær frå, for å hente inn inntektsmelding.',
    'fraværIPeriode.jobberIPerioden.spm': 'Kor mykje fråvær har du frå jobb {hvor} på grunn av opplæring og reisetid?',
    'fraværIPeriode.jobberIPerioden.jobberIkke': 'Eg er heilt borte frå jobb fordi eg er på opplæring',
    'fraværIPeriode.jobberIPerioden.jobberVanlig': 'Eg er ikkje borte frå jobb på grunn av opplæring',
    'fraværIPeriode.jobberIPerioden.jobberRedusert': 'Eg er delvis borte frå jobb fordi eg er på opplæring',
    'fraværIPeriode.endring.tittel': 'Obs! Me har endra søknaden.',
    'fraværIPeriode.endring.info': 'Me har endra frå å spørje om kor mykje du jobbar, til kor mykje fråvær du har.',
    'fraværIPeriode.enkeltdager_gruppe.legend':
        'Fyll inn talet på timar du er borte frå jobb på grunn av opplæring og reisetid',
    'fraværIPeriode.arbeidIPeriodeSpørsmål.weekHeader': '{månedOgÅr} - veke {ukenummer}',
    'fraværIPeriode.arbeidIPeriodeSpørsmål.timer': 'Timar',
    'fraværIPeriode.arbeidIPeriodeSpørsmål.minutter': 'Minutt',
    'fraværIPeriode.validation.ingenTidRegistrert':
        'Du har ikkje fylt inn timar med fråvær {hvor} på dagane du har søkt om. Dersom dette stemmer, skal du velje "{ingenFraværSpørsmål}" på spørsmålet ovanfor.',
    'arbeidstid.hosArbeidsgiver': 'hos {navn}',
    'arbeidstid.somFrilanser': 'som frilanser',
    'arbeidstid.somSelvstendig': 'som sjølvstendig næringsdrivande',
    'ingenFraværConfirmation.title': 'Ingen fråvær registrert',
    'ingenFraværConfirmation.heading': 'Fråvær frå jobb',
    'ingenFraværConfirmation.content':
        'Du har oppgitt at du jobbar som normalt og ikkje har fråvær dei dagane du søkjer for. ' +
        'For å ha rett til opplæringspengar må du ha fråvær frå jobb fordi du skal delta på opplæring, ' +
        'eller vere borte frå jobb på grunn av reise til opplæringsstaden. ' +
        'Stemmer det at du ikkje har fråvær frå jobb dei dagane du søkjer for?',
    'ingenFraværConfirmation.okLabel': 'Ja, det stemmer',
    'ingenFraværConfirmation.cancelLabel': 'Nei, det stemmer ikkje',
    'arbeidstidForm.validation.arbeidIPeriode.jobberIPerioden.noValue':
        'Du må svare på om du har fråvær {hvor} i søknadsperioden.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.timeHasNoValue':
        'Du må fylle ut tid med fråvær for {dato} {hvor}.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.hoursAreInvalid':
        'Talet på timar med fråvær på {dato} er ikkje eit gyldig tal.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.minutesAreInvalid':
        'Talet på minutt med fråvær på {dato} er ikkje eit gyldig tal.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.tooManyHours':
        'Talet på timar med fråvær på {dato} kan ikkje overstige 24 timar.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.tooManyMinutes':
        'Talet på minutt med fråvær på {dato} kan ikkje overstige 59 minutt.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.durationIsTooLong':
        'Talet på timar og minutt med fråvær registrert {dato} er for høgt. Tida kan ikkje overstige 24 timar kvar vekedag.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.durationIsTooShort':
        'Talet på timar og minutt med fråvær {dato} kan ikkje vere mindre enn 0 timar og 0 minutt.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.minutesAreNegative':
        'Talet på timar og minutt med fråvær {dato} kan ikkje vere mindre enn 0 timar og 0 minutt.',
    'arbeidstidForm.validation.arbeidIPeriode.enkeltdag.hoursAreNegative':
        'Talet på timar og minutt med fråvær {dato} kan ikkje vere mindre enn 0 timar og 0 minutt.',
};
