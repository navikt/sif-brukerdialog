import { FormSummary } from '@navikt/ds-react';
import { dateFormatter, type ISODate } from '@sif/utils';

import { SifSoknadFormsText, useSifSoknadFormsIntl } from '../../i18n';
import { OpptjeningAktivitet } from './types';

export interface OpptjeningUtlandFormSummaryData {
    fraOgMed: ISODate;
    tilOgMed: ISODate;
    land: {
        landkode: string;
        landnavn: string;
    };
    opptjeningType: 'ARBEIDSTAKER' | 'FRILANSER';
    navn: string;
}

interface Props {
    opptjening: OpptjeningUtlandFormSummaryData;
}

export const OpptjeningUtlandFormSummaryAnswers = ({ opptjening }: Props) => {
    const { locale, text } = useSifSoknadFormsIntl();
    const navnLabel =
        opptjening.opptjeningType === OpptjeningAktivitet.ARBEIDSTAKER
            ? '@sifSoknadForms.opptjeningUtland.summary.arbeidsgiver'
            : '@sifSoknadForms.opptjeningUtland.summary.oppdragsgiver';

    return (
        <FormSummary.Answers>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadFormsText id={navnLabel} />
                </FormSummary.Label>
                <FormSummary.Value>{opptjening.navn}</FormSummary.Value>
            </FormSummary.Answer>
            <FormSummary.Answer>
                <FormSummary.Label>{text('@sifSoknadForms.opptjeningUtland.form.fom.label')}</FormSummary.Label>
                <FormSummary.Value>{dateFormatter.compact(opptjening.fraOgMed, locale)}</FormSummary.Value>
            </FormSummary.Answer>
            <FormSummary.Answer>
                <FormSummary.Label>{text('@sifSoknadForms.opptjeningUtland.form.tom.label')}</FormSummary.Label>
                <FormSummary.Value>{dateFormatter.compact(opptjening.tilOgMed, locale)}</FormSummary.Value>
            </FormSummary.Answer>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadFormsText id="@sifSoknadForms.opptjeningUtland.summary.land" />
                </FormSummary.Label>
                <FormSummary.Value>{opptjening.land.landnavn}</FormSummary.Value>
            </FormSummary.Answer>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadFormsText id="@sifSoknadForms.opptjeningUtland.summary.opptjeningType" />
                </FormSummary.Label>
                <FormSummary.Value>
                    {text(`@sifSoknadForms.opptjeningUtland.form.opptjeningType.${opptjening.opptjeningType}`)}
                </FormSummary.Value>
            </FormSummary.Answer>
        </FormSummary.Answers>
    );
};
