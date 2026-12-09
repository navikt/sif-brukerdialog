import { omsorgstilbudPeriodeMessages_nb } from './nb';

export const omsorgstilbudPeriodeMessages_nn: Record<keyof typeof omsorgstilbudPeriodeMessages_nb, string> = {
    '@sifSoknadForms.omsorgstilbudPeriodeDialog.contentLabel': 'Registrer tid i omsorgstilbod',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.submitButtonLabel': 'Ok',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.cancelButtonLabel': 'Avbryt',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.periode.legend': 'Vel periode',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.fraOgMed.label': 'Frå og med',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.tilOgMed.label': 'Til og med',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.tidFasteDager.label':
        'Fyll ut tida i omsorgstilbodet som er fast og regelmessig:',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.fom.dateHasNoValue': 'Du må fylle ut perioden sin frå-dato.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.fom.dateHasInvalidFormat':
        'Du må oppgje perioden sin frå-dato i eit gyldig datoformat. Gyldig format er dd.mm.åååå.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.fom.fromDateIsAfterToDate':
        'Frå-datoen kan ikkje vere etter til-datoen. Skriv inn eller vel dato frå kalenderen.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.fom.dateIsBeforeMin':
        'Frå-datoen kan ikkje vere før perioden du har søkt om.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.fom.dateIsAfterMax':
        'Frå-datoen kan ikkje vere etter perioden du har søkt for.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.fom.dateIsNotWeekday':
        'Frå-dato må vere ein vekedag, det kan ikkje vere ein laurdag eller sundag. Skriv inn eller vel dato frå kalenderen.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tom.dateHasNoValue': 'Du må fylle ut perioden sin til-dato.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tom.dateHasInvalidFormat':
        'Du må oppgje perioden sin til-dato i eit gyldig datoformat. Gyldig format er dd.mm.åååå.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tom.toDateIsBeforeFromDate':
        'Til-datoen kan ikkje vere før frå-datoen. Skriv inn eller vel dato frå kalenderen.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tom.dateIsBeforeMin':
        'Til-datoen kan ikkje vere før perioden du har søkt om.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tom.dateIsAfterMax':
        'Til-datoen kan ikkje vere etter perioden du har søkt for.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tom.dateIsNotWeekday':
        'Til-dato må vere ein vekedag, det kan ikkje vere ein laurdag eller sundag. Skriv inn eller vel dato frå kalenderen.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.gruppe.ingenTidRegistrert':
        'Du må fylle ut tida i omsorgstilbodet som er fast og regelmessig.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.gruppe.forMangeTimerTotalt':
        'Du kan ikkje oppgje meir enn 37 timar og 30 minutt for ei veke.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.timeHasNoValue':
        'Du må fylle ut timar og minutt for {dag}.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.hoursAreInvalid':
        'Talet på timar på {dag} er ikkje eit gyldig tal.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.minutesAreInvalid':
        'Talet på minutt på {dag} er ikkje eit gyldig tal.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.tooManyHours':
        'Talet på timar på {dag} kan ikkje overstige 7 timar og 30 minutt.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.tooManyMinutes':
        'Talet på minutt på {dag} kan ikkje overstige 59 minutt.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.durationIsTooLong':
        'Talet på timar og minutt registrert {dag} er for høgt. Tida kan ikkje overstige 7 timar og 30 minutt kvar vekedag.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.durationIsTooShort':
        'Talet på timar og minutt {dag} kan ikkje vere mindre enn 0 timar og 0 minutt.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.minutesAreNegative':
        'Talet på timar og minutt {dag} kan ikkje vere mindre enn 0 timar og 0 minutt.',
    '@sifSoknadForms.omsorgstilbudPeriodeForm.validation.tidFasteDager.tid.hoursAreNegative':
        'Talet på timar og minutt {dag} kan ikkje vere mindre enn 0 timar og 0 minutt.',
};
