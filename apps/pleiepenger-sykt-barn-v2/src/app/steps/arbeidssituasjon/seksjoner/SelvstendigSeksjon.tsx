import { useAppIntl } from '@app/i18n';
import { Link, ReadMore } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { VirksomhetFormAndInfo } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import { getYesOrNoValidator } from '@sif/validation';
import { Controller, useFormContext } from 'react-hook-form';

import { NumberInput, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { getVirksomhetIPeriodeValidator, validateNormalarbeidstid } from '../arbeidssituasjonValidation';
import { InfoArbeiderNormaltTimerSN } from '../info/InfoArbeiderNormaltTimerIUken';
import { ArbeidssituasjonFormValues } from '../types';

export const SelvstendigSeksjon = ({ fraOgMed, tilOgMed }: { fraOgMed: ISODate; tilOgMed: ISODate }) => {
    const { text, intl } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch, control } = useFormContext<ArbeidssituasjonFormValues>();
    const selvstendig = watch('selvstendig');
    const harSvartFlereVirksomheter =
        selvstendig?.harFlereVirksomheter === YesOrNo.YES || selvstendig?.harFlereVirksomheter === YesOrNo.NO;
    const intlValues = {
        jobber: text('arbeidsforhold.arbeidsforholdIntlValues.jobber'),
        hvor: text('arbeidsforhold.arbeidsforholdIntlValues.somSN'),
    };
    const skatteetatenUrl =
        intl.locale === 'nn'
            ? 'https://www.skatteetaten.no/nn/person/skatt/hjelp-til-rett-skatt/arbeid-trygd-og-pensjon/hobby-ekstrainntekt-og-smajobbar/lonnsarbeid-i-hjemmet/lonn-betalt-over-60-000/naringsdrivende-oppdragstakere/'
            : 'https://www.skatteetaten.no/person/skatt/hjelp-til-riktig-skatt/arbeid-trygd-og-pensjon/hobby-ekstrainntekt-og-smajobber/lonnsarbeid-i-hjemmet/lonn-betalt-over-60-000/naringsdrivende-oppdragstakere';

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
                    <FormLayout.Panel>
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
                                            hideLegend={!field.value}>
                                            <VirksomhetFormAndInfo
                                                virksomhet={field.value}
                                                harFlereVirksomheter={selvstendig.harFlereVirksomheter === YesOrNo.YES}
                                                labels={{
                                                    addLabel: text('selvstendig.infoDialog.registrerKnapp'),
                                                    editLabel: text('selvstendig.infoDialog.endreKnapp'),
                                                    deleteLabel: text('selvstendig.infoDialog.fjernKnapp'),
                                                }}
                                                onChange={field.onChange}
                                            />
                                        </SifInputGroup>
                                    )}
                                />
                            )}
                            {selvstendig.virksomhet !== undefined && (
                                <NumberInput
                                    name="selvstendig.timerPerUke"
                                    label={text('arbeidsforhold.arbeiderNormaltTimerPerUke.snitt.spm', intlValues)}
                                    description={<InfoArbeiderNormaltTimerSN />}
                                    width="xs"
                                    maxLength={5}
                                    validate={validateField(
                                        'arbeidsforhold.arbeiderNormaltTimerPerUke',
                                        validateNormalarbeidstid,
                                        { ...intlValues, min: 0, max: 100 },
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
