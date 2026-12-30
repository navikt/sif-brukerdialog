import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { Link, ReadMore } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { useMellomlagring } from '@sif/soknad-app';
import { VirksomhetFormAndInfo } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { yesOrNoIsAnswered } from '@sif/utils';
import { getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { TimeInput, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import {
    normalarbeidstidGrenseverdier,
    normalTimerValidator,
    validateVirksomhetIPeriode,
} from '../arbeidssituasjonValidation';
import { NormalTimerHjelp } from '../info/NormalTimerHjelp';
import type { ArbeidssituasjonFormValues } from '../types';

export const SelvstendigSeksjon = ({ fraOgMed, tilOgMed }: { fraOgMed: string; tilOgMed: string }) => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { lagre } = useMellomlagring();
    const { control, unregister, watch } = useFormContext<ArbeidssituasjonFormValues>();
    const selvstendig = watch('selvstendig');

    useEffect(() => {
        if (selvstendig?.harHattInntektSomSN !== YesOrNo.YES) {
            unregister(
                ['selvstendig.harFlereVirksomheter', 'selvstendig.virksomhet', 'selvstendig.jobberNormaltTimer'],
                { keepDefaultValue: true, keepError: false, keepValue: true },
            );
        } else if (!selvstendig.virksomhet) {
            unregister('selvstendig.jobberNormaltTimer', {
                keepDefaultValue: true,
                keepError: false,
                keepValue: true,
            });
        }
    }, [selvstendig?.harHattInntektSomSN, selvstendig?.virksomhet, unregister]);

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.sn.tittel')}>
            <FormLayout.Questions>
                <YesOrNoQuestion
                    name="selvstendig.harHattInntektSomSN"
                    legend={text('selvstendig.harDuHattInntekt.spm')}
                    description={
                        <ReadMore header={text('selvstendig.harDuHattInntekt.hjelpetekst.tittel')}>
                            <AppText id="selvstendig.harDuHattInntekt.hjelpetekst" />{' '}
                            <Link href={getLenker(locale).skattNæring} target="_blank" rel="noopener noreferrer">
                                <AppText id="selvstendig.harDuHattInntekt.hjelpetekst.snSkatteetatenLenke" />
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
                                <FormLayout.QuestionRelatedMessage>
                                    <SifInfoCard>
                                        <AppText id="selvstendig.veileder.flereAktiveVirksomheter" />
                                    </SifInfoCard>
                                </FormLayout.QuestionRelatedMessage>
                            )}
                            {yesOrNoIsAnswered(selvstendig.harFlereVirksomheter) && (
                                <Controller
                                    name="selvstendig.virksomhet"
                                    control={control}
                                    rules={{
                                        validate: validateField(
                                            'selvstendig.virksomhet',
                                            validateVirksomhetIPeriode(fraOgMed, tilOgMed),
                                        ),
                                    }}
                                    render={({ field }) => (
                                        <SifInputGroup
                                            name="selvstendig.virksomhet"
                                            legend={text('selvstendig.infoDialog.infoTittel')}>
                                            <VirksomhetFormAndInfo
                                                virksomhet={selvstendig.virksomhet}
                                                harFlereVirksomheter={selvstendig.harFlereVirksomheter === YesOrNo.YES}
                                                dialogTitle={text('selvstendig.infoDialog.tittel')}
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
                            {selvstendig.virksomhet && (
                                <TimeInput
                                    name="selvstendig.jobberNormaltTimer"
                                    label={text('sn.arbeidsforhold.spm')}
                                    description={<NormalTimerHjelp type="arbeidsforhold.selvstendig" />}
                                    timeInputLayout={{ justifyContent: 'left', compact: true }}
                                    validate={validateField('arbeidsforhold.jobberNormaltTimer', normalTimerValidator, {
                                        jobber: text('arbeidsforhold.part.jobber'),
                                        hvor: text('arbeidsforhold.part.som.SELVSTENDIG'),
                                        ...normalarbeidstidGrenseverdier,
                                    })}
                                />
                            )}
                        </FormLayout.Questions>
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};
