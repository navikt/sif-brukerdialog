import { Buildings3Icon } from '@navikt/aksel-icons';
import { BodyShort, ExpansionCard, FormSummary, HStack, Show } from '@navikt/ds-react';
import { YesOrNo } from '@sif/rhf';
import { BorderlessFormSummary, FritekstSvar, HeltallSvar, JaNeiSvar } from '@sif/soknad-ui/components';
import { dateFormatter, getCountryName } from '@sif/utils';

import { useSifSoknadFormsIntl } from '../../i18n';
import { Virksomhet } from './types';
import {
    VirksomhetPeriodeFormSummaryAnswers,
    type VirksomhetSummaryLabelStyle,
} from './VirksomhetPeriodeFormSummaryAnswers';
import { erFiskerNæringstype, erVirksomhetRegnetSomNyoppstartet } from './virksomhetUtils';

interface Props {
    virksomhet: Virksomhet;
    harFlereVirksomheter?: boolean;
    variant?: 'summary' | 'expansion-card';
    /** question: spørsmålet fra skjemaet, short: kort label */
    labelStyle?: VirksomhetSummaryLabelStyle;
}

type LabelKey =
    | 'næringstype.legend'
    | 'fiskerErPåBladB.legend'
    | 'navnPåVirksomheten.label'
    | 'registrertINorge.legend'
    | 'registrertILand.label'
    | 'organisasjonsnummer.label'
    | 'næringsinntekt.label'
    | 'næringsinntekt.flereVirksomheter.label'
    | 'harBlittYrkesaktiv.legend'
    | 'blittYrkesaktivDato.label'
    | 'varigEndring.legend'
    | 'varigEndring.dato.label'
    | 'varigEndring.inntekt.label'
    | 'varigEndring.forklaring.label'
    | 'harRegnskapsfører.legend'
    | 'regnskapsfører_navn.label'
    | 'regnskapsfører_telefon.label';

const SummaryAnswer = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <FormSummary.Answer>
        <FormSummary.Label>{label}</FormSummary.Label>
        <FormSummary.Value>{children}</FormSummary.Value>
    </FormSummary.Answer>
);

export const VirksomhetSummary = ({
    virksomhet,
    harFlereVirksomheter,
    variant = 'summary',
    labelStyle = 'question',
}: Props) => {
    const { text, locale } = useSifSoknadFormsIntl();
    // Korte labels har samme nøkkel som spørsmålet, med summary i stedet for form
    const label = (key: LabelKey, values?: Record<string, string>) =>
        text(`@sifSoknadForms.virksomhet.${labelStyle === 'short' ? 'summary' : 'form'}.${key}`, values);
    const erNyoppstartet = erVirksomhetRegnetSomNyoppstartet(virksomhet.fom);
    const erRegistrertINorge = virksomhet.registrertINorge === YesOrNo.YES;
    const land = getCountryName(virksomhet.registrertILand ?? 'NO', locale);

    const answers = (
        <FormSummary.Answers>
            <SummaryAnswer label={label('næringstype.legend')}>
                {text(`@sifSoknadForms.virksomhet.form.næringstype.${virksomhet.næringstype}`)}
            </SummaryAnswer>
            {erFiskerNæringstype(virksomhet.næringstype) && virksomhet.fiskerErPåBladB !== undefined && (
                <SummaryAnswer label={label('fiskerErPåBladB.legend')}>
                    <JaNeiSvar harSvartJa={virksomhet.fiskerErPåBladB === YesOrNo.YES} />
                </SummaryAnswer>
            )}
            {variant === 'summary' && (
                <>
                    <SummaryAnswer label={label('navnPåVirksomheten.label')}>
                        {virksomhet.navnPåVirksomheten}
                    </SummaryAnswer>
                    <SummaryAnswer
                        label={label('registrertINorge.legend', {
                            navn: virksomhet.navnPåVirksomheten,
                        })}>
                        <JaNeiSvar harSvartJa={erRegistrertINorge} />
                    </SummaryAnswer>
                    {!erRegistrertINorge && (
                        <SummaryAnswer
                            label={label('registrertILand.label', {
                                navn: virksomhet.navnPåVirksomheten,
                            })}>
                            {land}
                        </SummaryAnswer>
                    )}
                    {erRegistrertINorge && virksomhet.organisasjonsnummer && (
                        <SummaryAnswer label={label('organisasjonsnummer.label')}>
                            {virksomhet.organisasjonsnummer}
                        </SummaryAnswer>
                    )}
                </>
            )}
            <VirksomhetPeriodeFormSummaryAnswers
                fraOgMed={virksomhet.fom}
                tilOgMed={virksomhet.tom}
                labelStyle={labelStyle}
            />

            {erNyoppstartet && virksomhet.næringsinntekt !== undefined && (
                <SummaryAnswer
                    label={label(
                        harFlereVirksomheter ? 'næringsinntekt.flereVirksomheter.label' : 'næringsinntekt.label',
                    )}>
                    <HeltallSvar verdi={virksomhet.næringsinntekt} />
                </SummaryAnswer>
            )}

            {erNyoppstartet && virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene !== undefined && (
                <>
                    <SummaryAnswer label={label('harBlittYrkesaktiv.legend')}>
                        <JaNeiSvar
                            harSvartJa={
                                virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene === YesOrNo.YES
                            }
                        />
                    </SummaryAnswer>
                    {virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene === YesOrNo.YES &&
                        virksomhet.blittYrkesaktivDato && (
                            <SummaryAnswer label={label('blittYrkesaktivDato.label')}>
                                {dateFormatter.compact(virksomhet.blittYrkesaktivDato, locale)}
                            </SummaryAnswer>
                        )}
                </>
            )}

            {!erNyoppstartet && virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår !== undefined && (
                <>
                    <SummaryAnswer label={label('varigEndring.legend')}>
                        <JaNeiSvar
                            harSvartJa={virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår === YesOrNo.YES}
                        />
                    </SummaryAnswer>
                    {virksomhet.varigEndringINæringsinntekt_dato && (
                        <>
                            <SummaryAnswer label={label('varigEndring.dato.label')}>
                                {dateFormatter.compact(virksomhet.varigEndringINæringsinntekt_dato, locale)}
                            </SummaryAnswer>
                            {virksomhet.varigEndringINæringsinntekt_inntektEtterEndring !== undefined && (
                                <SummaryAnswer label={label('varigEndring.inntekt.label')}>
                                    <HeltallSvar verdi={virksomhet.varigEndringINæringsinntekt_inntektEtterEndring} />
                                </SummaryAnswer>
                            )}
                            {virksomhet.varigEndringINæringsinntekt_forklaring && (
                                <SummaryAnswer label={label('varigEndring.forklaring.label')}>
                                    <FritekstSvar>{virksomhet.varigEndringINæringsinntekt_forklaring}</FritekstSvar>
                                </SummaryAnswer>
                            )}
                        </>
                    )}
                </>
            )}

            {erRegistrertINorge && (
                <>
                    <SummaryAnswer label={label('harRegnskapsfører.legend')}>
                        <JaNeiSvar harSvartJa={virksomhet.harRegnskapsfører === YesOrNo.YES} />
                    </SummaryAnswer>
                    {virksomhet.harRegnskapsfører === YesOrNo.YES && (
                        <>
                            {virksomhet.regnskapsfører_navn && (
                                <SummaryAnswer label={label('regnskapsfører_navn.label')}>
                                    {virksomhet.regnskapsfører_navn}
                                </SummaryAnswer>
                            )}
                            {virksomhet.regnskapsfører_telefon && (
                                <SummaryAnswer label={label('regnskapsfører_telefon.label')}>
                                    {virksomhet.regnskapsfører_telefon}
                                </SummaryAnswer>
                            )}
                        </>
                    )}
                </>
            )}
        </FormSummary.Answers>
    );

    if (variant === 'summary') {
        return (
            <FormSummary>
                <FormSummary.Header>
                    <FormSummary.Heading level="3">
                        <BodyShort size="large" weight="semibold" as="div">
                            {text('@sifSoknadForms.virksomhet.summary.heading')}
                        </BodyShort>
                    </FormSummary.Heading>
                </FormSummary.Header>
                {answers}
            </FormSummary>
        );
    }

    const headerDescription =
        erRegistrertINorge && virksomhet.organisasjonsnummer
            ? `${land}, org.nr. ${virksomhet.organisasjonsnummer}`
            : land;

    return (
        <ExpansionCard size="small" aria-label={virksomhet.navnPåVirksomheten} data-color="neutral" defaultOpen={true}>
            <ExpansionCard.Header>
                <HStack wrap={false} gap="space-8" align="center">
                    <Show above="sm">
                        <Buildings3Icon aria-hidden fontSize="1.5rem" />
                    </Show>
                    <ExpansionCard.Title as="h3" size="small">
                        {virksomhet.navnPåVirksomheten}
                    </ExpansionCard.Title>
                </HStack>
                <ExpansionCard.Description>{headerDescription}</ExpansionCard.Description>
            </ExpansionCard.Header>
            <ExpansionCard.Content>
                <BorderlessFormSummary>{answers}</BorderlessFormSummary>
            </ExpansionCard.Content>
        </ExpansionCard>
    );
};
