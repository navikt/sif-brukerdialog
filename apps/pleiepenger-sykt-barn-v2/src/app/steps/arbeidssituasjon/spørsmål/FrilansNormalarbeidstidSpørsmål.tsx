import { useAppIntl } from '@app/i18n';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { useFormContext } from 'react-hook-form';

import { TimeInput } from '../arbeidssituasjonFormComponents';
import { MAKS_TIMER_PER_UKE, MIN_MINUTTER_NORMALARBEIDSTID, validateNormalarbeidstid } from '../arbeidssituasjonValidation';
import {
    InfoArbeiderNormaltTimerFrilanser,
    InfoArbeidetNormaltTimerFrilanserAvsluttet,
} from '../info/InfoArbeiderNormaltTimerIUken';
import { ArbeidssituasjonFormValues } from '../types';

export const FrilansNormalarbeidstidSpørsmål = ({ avsluttet = false }: { avsluttet?: boolean }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const [frilans, omsorgsstønad] = watch(['frilans', 'omsorgsstønad']);
    const mottarOmsorgsstønad = omsorgsstønad?.mottarOmsorgsstønad === YesOrNo.YES;
    const erAktiv = !avsluttet && frilans?.erFortsattFrilanser === YesOrNo.YES;
    const intlValues = {
        jobber: text(
            erAktiv
                ? 'arbeidsforhold.arbeidsforholdIntlValues.jobber'
                : 'arbeidsforhold.arbeidsforholdIntlValues.jobbet',
        ),
        hvor: text('arbeidsforhold.arbeidsforholdIntlValues.somFrilanser'),
    };

    return (
        <TimeInput
            name="frilans.timerPerUke"
            label={text('arbeidsforhold.arbeiderNormaltTimerPerUke.snitt.spm', {
                ...intlValues,
                infoOmsorgsstønad: mottarOmsorgsstønad
                    ? text('arbeidsforhold.arbeiderNormaltTimerPerUke.snitt.infoOmsorgsstønad')
                    : '',
            })}
            description={
                avsluttet ? (
                    <InfoArbeidetNormaltTimerFrilanserAvsluttet />
                ) : frilans?.frilanstype ? (
                    <InfoArbeiderNormaltTimerFrilanser
                        frilanstype={frilans.frilanstype}
                        mottarOmsorgsstønadFosterhjemsgodtgjørelse={mottarOmsorgsstønad}
                    />
                ) : undefined
            }
            timeInputLayout={{ justifyContent: 'left', compact: true }}
            validate={validateField(
                'arbeidsforhold.arbeiderNormaltTimerPerUke',
                (value) => validateNormalarbeidstid(value, mottarOmsorgsstønad ? omsorgsstønad.antallTimer : undefined),
                {
                    ...intlValues,
                    min: text('arbeidstid.minutter', { minutter: MIN_MINUTTER_NORMALARBEIDSTID }),
                    max: text('arbeidstid.timer', { timer: MAKS_TIMER_PER_UKE }),
                },
            )}
        />
    );
};
