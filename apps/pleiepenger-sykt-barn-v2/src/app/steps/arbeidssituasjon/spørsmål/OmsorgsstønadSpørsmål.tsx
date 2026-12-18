import { useAppIntl } from '@app/i18n';
import { ReadMore } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import { getRequiredFieldValidator, getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { TimeInput, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { MAKS_TIMER_PER_UKE, MIN_TIMER_OMSORGSSTØNAD, validateOmsorgsstønadTimer } from '../arbeidssituasjonValidation';
import { ArbeidssituasjonFormValues } from '../types';
import { PeriodeSpørsmål } from './PeriodeSpørsmål';

type Props = { fraOgMed: ISODate; tilOgMed: ISODate };

export const OmsorgsstønadSpørsmål = ({ fraOgMed, tilOgMed }: Props) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const omsorgsstønad = watch('omsorgsstønad');

    return (
        <FormLayout.Questions>
            <YesOrNoQuestion
                name="omsorgsstønad.mottarOmsorgsstønad"
                legend={text('steg.arbeidssituasjon.omsorgsstønad.mottarOmsorgsstønad.spm')}
                description={
                    <ReadMore
                        header={text('steg.arbeidssituasjon.omsorgsstønad.mottarOmsorgsstønad.spm.description.tittel')}>
                        {text('steg.arbeidssituasjon.omsorgsstønad.mottarOmsorgsstønad.spm.description')}
                    </ReadMore>
                }
                validate={validateField('omsorgsstønad.mottarOmsorgsstønad', getYesOrNoValidator())}
            />
            {omsorgsstønad?.mottarOmsorgsstønad === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    <FormLayout.Questions>
                        <TimeInput
                            name="omsorgsstønad.antallTimer"
                            label={text('steg.arbeidssituasjon.omsorgsstønad.antallTimer.spm')}
                            description={
                                <div>
                                    <ReadMore
                                        header={text('steg.arbeidssituasjon.omsorgsstønad.antallTimer.info.tittel')}>
                                        {text('steg.arbeidssituasjon.omsorgsstønad.antallTimer.info.tekst')}
                                    </ReadMore>
                                </div>
                            }
                            timeInputLayout={{ justifyContent: 'left', compact: true }}
                            validate={validateField('omsorgsstønad.antallTimer', validateOmsorgsstønadTimer, {
                                min: text('arbeidstid.timer', { timer: MIN_TIMER_OMSORGSSTØNAD }),
                                max: text('arbeidstid.timer', { timer: MAKS_TIMER_PER_UKE }),
                            })}
                        />
                        <YesOrNoQuestion
                            name="omsorgsstønad.mottarOmsorgsstønadIHelePerioden"
                            legend={text('steg.arbeidssituasjon.omsorgsstønad.mottarOmsorgsstønadIHelePerioden.spm')}
                            validate={validateField(
                                'omsorgsstønad.mottarOmsorgsstønadIHelePerioden',
                                getRequiredFieldValidator(),
                            )}
                        />
                        {omsorgsstønad.mottarOmsorgsstønadIHelePerioden === YesOrNo.NO && (
                            <PeriodeSpørsmål
                                prefix="omsorgsstønad"
                                fraOgMed={fraOgMed}
                                tilOgMed={tilOgMed}
                                values={omsorgsstønad}
                                starterLabel={text('steg.arbeidssituasjon.omsorgsstønad.starterUndeveis.spm')}
                                slutterLabel={text('steg.arbeidssituasjon.omsorgsstønad.slutterUndeveis.spm')}
                            />
                        )}
                    </FormLayout.Questions>
                </FormLayout.Panel>
            )}
        </FormLayout.Questions>
    );
};
