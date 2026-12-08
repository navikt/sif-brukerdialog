import { tidEnkeltdagMessages_nb } from './nb';

export const tidEnkeltdagMessages_nn: Record<keyof typeof tidEnkeltdagMessages_nb, string> = {
    '@sifSoknadForms.tidEnkeltdag.dialog.lagreKnapp': 'Lagre',
    '@sifSoknadForms.tidEnkeltdag.dialog.avbrytKnapp': 'Avbryt',
    '@sifSoknadForms.tidEnkeltdag.dagerNavn': '{dag}ar',
    '@sifSoknadForms.tidEnkeltdag.gjelderFlereDager.label': 'Gjenta denne tida for fleire dagar',
    '@sifSoknadForms.tidEnkeltdag.gjelderFlereDager.info':
        'Vel kva andre dagar du ønskjer at denne tida skal registrerast på:',
    '@sifSoknadForms.tidEnkeltdag.gjentagelse.alleDagerIUke': 'Alle dagar i veke {ukeNavn}',
    '@sifSoknadForms.tidEnkeltdag.gjentagelse.alleDagerIMåned': 'Alle dagar i {månedNavn}',
    '@sifSoknadForms.tidEnkeltdag.gjentagelse.sammeDagUtMånedFom': 'Alle {dagerNavn} i {månedNavn}, frå og med {fra}',
    '@sifSoknadForms.tidEnkeltdag.gjentagelse.sammeDagUtSøknadsperiodenFom':
        'Alle {dagerNavn} i heile søknadsperioden, frå og med {fra}',
    '@sifSoknadForms.tidEnkeltdag.gjentagelse.alleDagerUtSøknadsperioden':
        'Alle dagar i heile søknadsperioden, frå og med {fra}',
    '@sifSoknadForms.tidEnkeltdag.gjentagelse.separator.alleUkedager': 'Alle dagar',
    '@sifSoknadForms.tidEnkeltdag.gjentagelse.separator.alleSammeDag': 'Alle {dagnavn}',
    '@sifSoknadForms.tidEnkeltdag.validation.erBarnetIOmsorgstilbud.yesOrNoIsUnanswered':
        'Du må svare ja eller nei på om barnet er i omsorgstilbod denne dagen.',
    '@sifSoknadForms.tidEnkeltdag.validation.gjentagelse.noValue':
        'Du må velje kva fleire dagar tida skal gjelde, eller velje bort valet om at det gjeld fleire dagar.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.timeHasNoValue': 'Du må fylle inn timar og minutt.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.hoursAreInvalid': 'Talet på timar er ikkje eit gyldig tal.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.hoursAreNegative': 'Talet på timar kan ikkje vere eit negativt tal.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.minutesAreInvalid': 'Talet på minutt er ikkje eit gyldig tal.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.minutesAreNegative':
        'Talet på minutt kan ikkje vere eit negativt tal.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.tooManyHours':
        'Talet på timar og minutt kan ikkje overstige {maksTimer} timar og {maksMinutter} minutt.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.tooManyMinutes':
        'Talet på timar og minutt kan ikkje overstige {maksTimer} timar og {maksMinutter} minutt.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.durationIsTooLong':
        'Talet på timar og minutt kan ikkje overstige {maksTimer} timar og {maksMinutter} minutt.',
    '@sifSoknadForms.tidEnkeltdag.validation.tid.durationIsTooShort':
        'Talet på timar og minutt kan ikkje vere mindre enn {minTimer} timar og {minMinutter} minutt.',
};
