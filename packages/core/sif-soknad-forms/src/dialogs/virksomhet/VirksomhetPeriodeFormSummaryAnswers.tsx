import { FormSummary } from '@navikt/ds-react';
import { dateFormatter, type ISODate } from '@sif/utils';

import { useSifSoknadFormsIntl } from '../../i18n';

export type VirksomhetSummaryLabelStyle = 'question' | 'short';

interface Props {
    fraOgMed: ISODate;
    tilOgMed?: ISODate;
    labelStyle?: VirksomhetSummaryLabelStyle;
}

export const VirksomhetPeriodeFormSummaryAnswers = ({ fraOgMed, tilOgMed, labelStyle = 'question' }: Props) => {
    const { locale, text } = useSifSoknadFormsIntl();
    const keyPrefix = labelStyle === 'short' ? 'summary' : 'form';

    return (
        <>
            <FormSummary.Answer>
                <FormSummary.Label>{text(`@sifSoknadForms.virksomhet.${keyPrefix}.fom.label`)}</FormSummary.Label>
                <FormSummary.Value>
                    {dateFormatter.compact(fraOgMed, locale)}
                    {!tilOgMed && ` (${text('@sifSoknadForms.virksomhet.summary.pågående')})`}
                </FormSummary.Value>
            </FormSummary.Answer>
            {tilOgMed && (
                <FormSummary.Answer>
                    <FormSummary.Label>{text(`@sifSoknadForms.virksomhet.${keyPrefix}.tom.label`)}</FormSummary.Label>
                    <FormSummary.Value>{dateFormatter.compact(tilOgMed, locale)}</FormSummary.Value>
                </FormSummary.Answer>
            )}
        </>
    );
};
