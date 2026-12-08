import { FormSummary, List } from '@navikt/ds-react';
import { JaNeiSvar } from '@sif/soknad-ui/components';
import { dateFormatter, ISODate } from '@sif/utils';

import { SifSoknadFormsText } from '../../i18n';
import { MedlemskapSummaryData, MedlemskapSummaryUtenlandsopphold } from './types';

interface Props {
    medlemskap: MedlemskapSummaryData;
    onEdit?: () => void;
}

const UtenlandsoppholdListe = ({ opphold }: { opphold: MedlemskapSummaryUtenlandsopphold[] }) => (
    <List>
        {opphold.map(({ fraOgMed, tilOgMed, landkode, landnavn }) => (
            <List.Item key={`${fraOgMed}-${tilOgMed}-${landkode}`}>
                <SifSoknadFormsText
                    id="@sifSoknadForms.medlemskapForm.summary.tidsperiode"
                    values={{
                        fraOgMed: dateFormatter.compact(fraOgMed as ISODate),
                        tilOgMed: dateFormatter.compact(tilOgMed as ISODate),
                        landnavn,
                    }}
                />
            </List.Item>
        ))}
    </List>
);

export const MedlemskapSummary = ({ medlemskap, onEdit }: Props) => {
    const {
        harBoddIUtlandetSiste12Mnd,
        utenlandsoppholdSiste12Mnd,
        skalBoIUtlandetNeste12Mnd,
        utenlandsoppholdNeste12Mnd,
    } = medlemskap;

    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <SifSoknadFormsText id="@sifSoknadForms.medlemskapForm.summary.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <SifSoknadFormsText id="@sifSoknadForms.medlemskapForm.summary.utlandetSiste12.header" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar harSvartJa={harBoddIUtlandetSiste12Mnd === true} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {harBoddIUtlandetSiste12Mnd === true && utenlandsoppholdSiste12Mnd.length > 0 && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <SifSoknadFormsText id="@sifSoknadForms.medlemskapForm.summary.utlandetSiste12.liste.header" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <UtenlandsoppholdListe opphold={utenlandsoppholdSiste12Mnd} />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <SifSoknadFormsText id="@sifSoknadForms.medlemskapForm.summary.utlandetNeste12.header" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar harSvartJa={skalBoIUtlandetNeste12Mnd === true} />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {skalBoIUtlandetNeste12Mnd === true && utenlandsoppholdNeste12Mnd.length > 0 && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <SifSoknadFormsText id="@sifSoknadForms.medlemskapForm.summary.utlandetNeste12.liste.header" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <UtenlandsoppholdListe opphold={utenlandsoppholdNeste12Mnd} />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
            </FormSummary.Answers>
            {onEdit && (
                <FormSummary.Footer>
                    <FormSummary.EditLink
                        href="#"
                        onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            onEdit();
                        }}
                    />
                </FormSummary.Footer>
            )}
        </FormSummary>
    );
};
