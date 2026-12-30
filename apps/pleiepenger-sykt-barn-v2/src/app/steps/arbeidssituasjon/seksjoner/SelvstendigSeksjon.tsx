import { useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { Link, ReadMore } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { useMellomlagring } from '@sif/soknad-app';
import { VirksomhetFormAndInfo } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import { getYesOrNoValidator } from '@sif/validation';
import { Controller, useFormContext } from 'react-hook-form';

import { TimeInput, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import {
    getVirksomhetIPeriodeValidator,
    MAKS_TIMER_PER_UKE,
    MIN_MINUTTER_NORMALARBEIDSTID,
    validateNormalarbeidstid,
} from '../arbeidssituasjonValidation';
import { InfoArbeiderNormaltTimerSN } from '../info/InfoArbeiderNormaltTimerIUken';
import { ArbeidssituasjonFormValues } from '../types';

export const SelvstendigSeksjon = ({ fraOgMed, tilOgMed }: { fraOgMed: ISODate; tilOgMed: ISODate }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { lagre } = useMellomlagring();
    const { watch, control } = useFormContext<ArbeidssituasjonFormValues>();
    const selvstendig = watch('selvstendig');
    const harSvartFlereVirksomheter =
        selvstendig?.harFlereVirksomheter === YesOrNo.YES || selvstendig?.harFlereVirksomheter === YesOrNo.NO;
    const intlValues = {
        jobber: text('arbeidsforhold.arbeidsforholdIntlValues.jobber'),
        hvor: text('arbeidsforhold.arbeidsforholdIntlValues.somSN'),
    };
    const skatteetatenUrl = getLenker().skatteetatenNaeringsinntekt;

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.sn.tittel')}>
            <FormLayout.Questions>
                <YesOrNoQuestion
                    name="selvstendig.harHattInntektSomSN"
                    legend={text('selvstendig.harDuHattInntekt.spm')}
                    description={
                        <ReadMore header={text('selvstendig.harDuHattInntekt.hjelpetekst.tittel')}>
                            {text('selvstendig.harDuHattInntekt.hjelpetekst')}{' '}
                            <Link href={skatteetatenUrl} target="_blank" rel="noopener noreferrer">
                                {text('selvstendig.harDuHattInntekt.hjelpetekst.snSkatteetatenLenke')}
                            </Link>
                        </ReadMore>
                    }
                    validate={validateField('selvstendig.harHattInntektSomSN', getYesOrNoValidator())}
                />
                {selvstendig?.harHattInntektSomSN === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop>
                        <FormLayout.Questions>
                            <YesOrNoQuestion
                                name="selvstendig.harFlereVirksomheter"
                                legend={text('selvstendig.harFlereVirksomheter.spm')}
                                validate={validateField('selvstendig.harFlereVirksomheter', getYesOrNoValidator())}
                            />
                            {selvstendig.harFlereVirksomheter === YesOrNo.YES && (
                                <SifInfoCard>{text('selvstendig.veileder.flereAktiveVirksomheter')}</SifInfoCard>
                            )}
                            {harSvartFlereVirksomheter && (
                                <Controller
                                    name="selvstendig.virksomhet"
                                    control={control}
                                    rules={{
                                        validate: validateField(
                                            'selvstendig.virksomhet',
                                            getVirksomhetIPeriodeValidator(fraOgMed, tilOgMed),
                                        ),
                                    }}
                                    render={({ field }) => (
                                        <SifInputGroup
                                            name="selvstendig.virksomhet"
                                            legend={text('selvstendig.infoDialog.infoTittel')}
                                            hideLegend={!selvstendig.virksomhet}>
                                            <VirksomhetFormAndInfo
                                                virksomhet={selvstendig.virksomhet}
                                                harFlereVirksomheter={selvstendig.harFlereVirksomheter === YesOrNo.YES}
                                                labels={{
                                                    addLabel: text('selvstendig.infoDialog.registrerKnapp'),
                                                    editLabel: text('selvstendig.infoDialog.endreKnapp'),
                                                    deleteLabel: text('selvstendig.infoDialog.fjernKnapp'),
                                                }}
                                                onChange={(virksomhet) => {
                                                    field.onChange(virksomhet);
                                                    void lagre();
                                                }}
                                            />
                                        </SifInputGroup>
                                    )}
                                />
                            )}
                            {selvstendig.virksomhet !== undefined && (
                                <TimeInput
                                    name="selvstendig.timerPerUke"
                                    label={text('arbeidsforhold.arbeiderNormaltTimerPerUke.snitt.spm', intlValues)}
                                    description={<InfoArbeiderNormaltTimerSN />}
                                    timeInputLayout={{ justifyContent: 'left', compact: true }}
                                    validate={validateField(
                                        'arbeidsforhold.arbeiderNormaltTimerPerUke',
                                        validateNormalarbeidstid,
                                        {
                                            ...intlValues,
                                            min: text('arbeidstid.minutter', {
                                                minutter: MIN_MINUTTER_NORMALARBEIDSTID,
                                            }),
                                            max: text('arbeidstid.timer', { timer: MAKS_TIMER_PER_UKE }),
                                        },
                                    )}
                                />
                            )}
                        </FormLayout.Questions>
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};
