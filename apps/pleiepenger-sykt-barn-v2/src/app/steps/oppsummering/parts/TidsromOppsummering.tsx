import { AppText } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { FormSummary, List } from '@navikt/ds-react';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { JaNeiSvar } from '@sif/soknad-ui/components';

import { Answer, type Dto, formatDato, formatDatoKort, Summary } from './common';

const Utenlandsopphold = ({ opphold }: { opphold: pleiepengerSyktBarnSoknad.Utenlandsopphold }) => {
    const land = opphold.landnavn;
    return (
        <FormSummary.Answers>
            <Answer
                label={
                    <AppText id="@sifSoknadForms.utenlandsopphold.form.erSammenMedBarnet.legend" values={{ land }} />
                }>
                <JaNeiSvar harSvartJa={opphold.erSammenMedBarnet === true} />
            </Answer>
            {opphold.erUtenforEøs && (
                <>
                    <Answer
                        label={
                            <AppText
                                id="@sifSoknadForms.utenlandsopphold.form.erBarnetInnlagt.legend"
                                values={{ land }}
                            />
                        }>
                        <JaNeiSvar harSvartJa={opphold.erBarnetInnlagt === true} />
                    </Answer>
                    {opphold.perioderBarnetErInnlagt.length > 0 && (
                        <Answer
                            label={<AppText id="@sifSoknadForms.utenlandsopphold.form.barnInnlagtPerioder.legend" />}>
                            <List>
                                {opphold.perioderBarnetErInnlagt.map((periode) => (
                                    <List.Item key={periode.fraOgMed}>
                                        {formatDatoKort(periode.fraOgMed)} - {formatDatoKort(periode.tilOgMed)}
                                    </List.Item>
                                ))}
                            </List>
                        </Answer>
                    )}
                    {opphold.årsak && (
                        <Answer label={<AppText id="@sifSoknadForms.utenlandsopphold.form.årsak.legend" />}>
                            <AppText id={`@sifSoknadForms.utenlandsopphold.form.årsak.${opphold.årsak}`} />
                        </Answer>
                    )}
                </>
            )}
        </FormSummary.Answers>
    );
};

export const TidsromOppsummering = ({ dto }: { dto: Dto }) => (
    <Summary title={<AppText id="oppsummeringSteg.tidsrom.header" />} editStep={SøknadStepId.TIDSROM}>
        <Answer label={<AppText id="oppsummeringSteg.tidsrom.periode" />}>
            <AppText
                id="oppsummeringSteg.tidsrom.fomTom"
                values={{ fom: formatDato(dto.fraOgMed), tom: formatDato(dto.tilOgMed) }}
            />
        </Answer>
        <Answer label={<AppText id="oppsummeringSteg.tidsrom.utenlandsopphold" />}>
            <JaNeiSvar harSvartJa={dto.utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden === true} />
        </Answer>
        {dto.utenlandsoppholdIPerioden.opphold.length > 0 && (
            <Answer label={<AppText id="oppsummeringSteg.tidsrom.utenlandsoppholdListe" />}>
                <List>
                    {dto.utenlandsoppholdIPerioden.opphold.map((opphold) => (
                        <List.Item
                            key={`${opphold.fraOgMed}-${opphold.landkode}`}
                            title={`${opphold.landnavn}: ${formatDatoKort(opphold.fraOgMed)} - ${formatDatoKort(opphold.tilOgMed)}:`}>
                            <Utenlandsopphold opphold={opphold} />
                        </List.Item>
                    ))}
                </List>
            </Answer>
        )}
        {dto.ferieuttakIPerioden && (
            <>
                <Answer label={<AppText id="oppsummeringSteg.tidsrom.ferie" />}>
                    <JaNeiSvar harSvartJa={dto.ferieuttakIPerioden.skalTaUtFerieIPerioden} />
                </Answer>
                {dto.ferieuttakIPerioden.ferieuttak.length > 0 && (
                    <Answer label={<AppText id="oppsummeringSteg.tidsrom.ferieListe" />}>
                        <List>
                            {dto.ferieuttakIPerioden.ferieuttak.map((ferie) => (
                                <List.Item key={ferie.fraOgMed}>
                                    {formatDatoKort(ferie.fraOgMed)} - {formatDatoKort(ferie.tilOgMed)}
                                </List.Item>
                            ))}
                        </List>
                    </Answer>
                )}
            </>
        )}
    </Summary>
);
