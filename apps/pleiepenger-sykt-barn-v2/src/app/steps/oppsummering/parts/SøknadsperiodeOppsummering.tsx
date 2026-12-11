import { AppText } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import type { SøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { FormSummary, List } from '@navikt/ds-react';
import { useStepNavigation } from '@sif/soknad-app';
import { JaNeiSvar } from '@sif/soknad-ui/components';
import { dateFormatter } from '@sif/utils';

const Utenlandsopphold = ({ opphold }: { opphold: SøknadDTO['utenlandsoppholdIPerioden']['opphold'][number] }) => {
    const land = opphold.landnavn;
    return (
        <FormSummary.Answers>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <AppText id="@sifSoknadForms.utenlandsopphold.form.erSammenMedBarnet.legend" values={{ land }} />
                </FormSummary.Label>
                <FormSummary.Value>
                    <JaNeiSvar harSvartJa={opphold.erSammenMedBarnet === true} />
                </FormSummary.Value>
            </FormSummary.Answer>
            {opphold.erUtenforEøs && (
                <>
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText
                                id="@sifSoknadForms.utenlandsopphold.form.erBarnetInnlagt.legend"
                                values={{ land }}
                            />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <JaNeiSvar harSvartJa={opphold.erBarnetInnlagt === true} />
                        </FormSummary.Value>
                    </FormSummary.Answer>
                    {opphold.perioderBarnetErInnlagt.length > 0 && (
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="@sifSoknadForms.utenlandsopphold.form.barnInnlagtPerioder.legend" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <List>
                                    {opphold.perioderBarnetErInnlagt.map((periode) => (
                                        <List.Item key={periode.fraOgMed}>
                                            {dateFormatter.dateShortMonthYear(periode.fraOgMed)} -{' '}
                                            {dateFormatter.dateShortMonthYear(periode.tilOgMed)}
                                        </List.Item>
                                    ))}
                                </List>
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    )}
                    {opphold.årsak && (
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="@sifSoknadForms.utenlandsopphold.form.årsak.legend" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <AppText id={`@sifSoknadForms.utenlandsopphold.form.årsak.${opphold.årsak}`} />
                            </FormSummary.Value>
                        </FormSummary.Answer>
                    )}
                </>
            )}
        </FormSummary.Answers>
    );
};

export const SøknadsperiodeOppsummering = ({ dto }: { dto: SøknadDTO }) => {
    const { navigateToStep } = useStepNavigation();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.søknadsperiode.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.søknadsperiode.periode" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <AppText
                            id="oppsummeringSteg.søknadsperiode.fomTom"
                            values={{ fom: dateFormatter.full(dto.fraOgMed), tom: dateFormatter.full(dto.tilOgMed) }}
                        />
                    </FormSummary.Value>
                </FormSummary.Answer>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.søknadsperiode.utenlandsopphold" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        <JaNeiSvar
                            harSvartJa={dto.utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden === true}
                        />
                    </FormSummary.Value>
                </FormSummary.Answer>
                {dto.utenlandsoppholdIPerioden.opphold.length > 0 && (
                    <FormSummary.Answer>
                        <FormSummary.Label>
                            <AppText id="oppsummeringSteg.søknadsperiode.utenlandsoppholdListe" />
                        </FormSummary.Label>
                        <FormSummary.Value>
                            <List>
                                {dto.utenlandsoppholdIPerioden.opphold.map((opphold) => (
                                    <List.Item
                                        key={`${opphold.fraOgMed}-${opphold.landkode}`}
                                        title={`${opphold.landnavn}: ${dateFormatter.dateShortMonthYear(opphold.fraOgMed)} - ${dateFormatter.dateShortMonthYear(opphold.tilOgMed)}:`}>
                                        <Utenlandsopphold opphold={opphold} />
                                    </List.Item>
                                ))}
                            </List>
                        </FormSummary.Value>
                    </FormSummary.Answer>
                )}
                {dto.ferieuttakIPerioden && (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.søknadsperiode.ferie" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                <JaNeiSvar harSvartJa={dto.ferieuttakIPerioden.skalTaUtFerieIPerioden} />
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        {dto.ferieuttakIPerioden.ferieuttak.length > 0 && (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.søknadsperiode.ferieListe" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <List>
                                        {dto.ferieuttakIPerioden.ferieuttak.map((ferie) => (
                                            <List.Item key={ferie.fraOgMed}>
                                                {dateFormatter.dateShortMonthYear(ferie.fraOgMed)} -{' '}
                                                {dateFormatter.dateShortMonthYear(ferie.tilOgMed)}
                                            </List.Item>
                                        ))}
                                    </List>
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        )}
                    </>
                )}
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        navigateToStep(SøknadStepId.SOKNADSPERIODE);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
