import { FormSummary } from '@navikt/ds-react';
import { dateFormatter, type ISODate } from '@sif/utils';

import { SifSoknadFormsText, useSifSoknadFormsIntl } from '../../i18n';

interface Props {
    fraOgMed: ISODate;
    tilOgMed?: ISODate;
}

export const VirksomhetPeriodeFormSummaryAnswers = ({ fraOgMed, tilOgMed }: Props) => {
    const { locale, text } = useSifSoknadFormsIntl();

    return (
        <>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadFormsText id="@sifSoknadForms.virksomhet.summary.startet" />
                </FormSummary.Label>
                <FormSummary.Value>
                    {dateFormatter.compact(fraOgMed, locale)}
                    {!tilOgMed && ` (${text('@sifSoknadForms.virksomhet.summary.pågående')})`}
                </FormSummary.Value>
            </FormSummary.Answer>
            {tilOgMed && (
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <SifSoknadFormsText id="@sifSoknadForms.virksomhet.summary.avsluttet" />
                    </FormSummary.Label>
                    <FormSummary.Value>{dateFormatter.compact(tilOgMed, locale)}</FormSummary.Value>
                </FormSummary.Answer>
            )}
        </>
    );
};
