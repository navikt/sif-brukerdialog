import { FormSummary } from '@navikt/ds-react';
import type { ISODate } from '@sif/utils';

import { SifSoknadFormsText, useSifSoknadFormsIntl } from '../../i18n';
import { VirksomhetPeriodeFormSummaryAnswers } from '../virksomhet/VirksomhetPeriodeFormSummaryAnswers';

export interface UtenlandskNæringFormSummaryData {
    næringstype: 'FISKE' | 'JORDBRUK_SKOGBRUK' | 'DAGMAMMA' | 'ANNEN';
    navnPåVirksomheten: string;
    organisasjonsnummer?: string;
    land: {
        landkode: string;
        landnavn: string;
    };
    fraOgMed: ISODate;
    tilOgMed?: ISODate;
}

interface Props {
    næring: UtenlandskNæringFormSummaryData;
}

export const UtenlandskNæringFormSummaryAnswers = ({ næring }: Props) => {
    const { text } = useSifSoknadFormsIntl();
    return (
        <FormSummary.Answers>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadFormsText id="@sifSoknadForms.utenlandskNæring.summary.navn" />
                </FormSummary.Label>
                <FormSummary.Value>{næring.navnPåVirksomheten}</FormSummary.Value>
            </FormSummary.Answer>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadFormsText id="@sifSoknadForms.utenlandskNæring.summary.næringstype" />
                </FormSummary.Label>
                <FormSummary.Value>
                    {text(`@sifSoknadForms.utenlandskNæring.form.næringstype.${næring.næringstype}`)}
                </FormSummary.Value>
            </FormSummary.Answer>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadFormsText id="@sifSoknadForms.utenlandskNæring.summary.registrertILand" />
                </FormSummary.Label>
                <FormSummary.Value>{næring.land.landnavn}</FormSummary.Value>
            </FormSummary.Answer>
            {næring.organisasjonsnummer !== undefined && (
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <SifSoknadFormsText id="@sifSoknadForms.utenlandskNæring.summary.identifikasjonsnummer" />
                    </FormSummary.Label>
                    <FormSummary.Value>{næring.organisasjonsnummer}</FormSummary.Value>
                </FormSummary.Answer>
            )}
            <VirksomhetPeriodeFormSummaryAnswers fraOgMed={næring.fraOgMed} tilOgMed={næring.tilOgMed} />
        </FormSummary.Answers>
    );
};
