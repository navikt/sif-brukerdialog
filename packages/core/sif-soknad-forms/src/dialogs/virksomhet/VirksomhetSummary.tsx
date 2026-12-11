import { Buildings3Icon } from '@navikt/aksel-icons';
import { ExpansionCard, FormSummary, HStack, Show } from '@navikt/ds-react';
import { YesOrNo } from '@sif/rhf';
import { FritekstSvar, JaNeiSvar } from '@sif/soknad-ui/components';
import { getCountryName, prettifyDate } from '@sif/utils';

import { useSifSoknadFormsIntl } from '../../i18n';
import { Næringstype, Virksomhet } from './types';
import { VirksomhetPeriodeFormSummaryAnswers } from './VirksomhetPeriodeFormSummaryAnswers';
import { erFiskerNæringstype, erVirksomhetRegnetSomNyoppstartet } from './virksomhetUtils';

interface Props {
    virksomhet: Virksomhet;
    harFlereVirksomheter?: boolean;
}

const SummaryAnswer = ({ label, children }: { label: string; children: React.ReactNode }) => (
    <FormSummary.Answer>
        <FormSummary.Label>{label}</FormSummary.Label>
        <FormSummary.Value>{children}</FormSummary.Value>
    </FormSummary.Answer>
);

export const VirksomhetSummary = ({ virksomhet }: Props) => {
    const sifIntl = useSifSoknadFormsIntl();
    const { text, locale } = sifIntl;
    const erNyoppstartet = erVirksomhetRegnetSomNyoppstartet(virksomhet.fom);

    const land = virksomhet.registrertILand
        ? getCountryName(virksomhet.registrertILand, locale)
        : getCountryName('NO', locale);

    const getNæringstypeLabel = () => {
        if (erFiskerNæringstype(virksomhet.næringstype) && virksomhet.fiskerErPåBladB !== undefined) {
            const næringstekst = text(`@sifSoknadForms.virksomhet.form.næringstype.${Næringstype.FISKE}`);
            const bladBTekst =
                virksomhet.fiskerErPåBladB === YesOrNo.YES
                    ? text('@sifSoknadForms.virksomhet.summary.fisker.påBladB')
                    : text('@sifSoknadForms.virksomhet.summary.fisker.ikkePåBladB');
            return `${næringstekst} (${bladBTekst})`;
        }
        return text(`@sifSoknadForms.virksomhet.form.næringstype.${virksomhet.næringstype}`);
    };

    const headerDescription =
        virksomhet.registrertINorge === YesOrNo.YES && virksomhet.organisasjonsnummer
            ? `${land}, org.nr. ${virksomhet.organisasjonsnummer}`
            : land;

    return (
        <ExpansionCard size="small" aria-label={virksomhet.navnPåVirksomheten} data-color="neutral">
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
                <FormSummary className="sif-formSummary-borderless">
                    <FormSummary.Answers>
                        <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.næringstype')}>
                            {getNæringstypeLabel()}
                        </SummaryAnswer>
                        <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.startet')}>
                            {prettifyDate(virksomhet.fom)}
                            {!virksomhet.tom && ` (${text('@sifSoknadForms.virksomhet.summary.pågående')})`}
                        </SummaryAnswer>
                        {virksomhet.tom && (
                            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.avsluttet')}>
                                {prettifyDate(virksomhet.tom)}
                            </SummaryAnswer>
                        )}
                        {erNyoppstartet && virksomhet.næringsinntekt !== undefined && (
                            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.næringsinntekt')}>
                                {virksomhet.næringsinntekt.toLocaleString()}
                            </SummaryAnswer>
                        )}
                        {erNyoppstartet &&
                            virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene !== undefined && (
                                <SummaryAnswer
                                    label={text('@sifSoknadForms.virksomhet.form.harBlittYrkesaktiv.legend')}>
                                    <JaNeiSvar
                                        harSvartJa={
                                            virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene ===
                                            YesOrNo.YES
                                        }
                                    />
                                </SummaryAnswer>
                            )}
                        {erNyoppstartet &&
                            virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene === YesOrNo.YES &&
                            virksomhet.blittYrkesaktivDato && (
                                <SummaryAnswer
                                    label={text('@sifSoknadForms.virksomhet.form.blittYrkesaktivDato.label')}>
                                    {prettifyDate(virksomhet.blittYrkesaktivDato)}
                                </SummaryAnswer>
                            )}
                        {!erNyoppstartet &&
                            virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår !== undefined && (
                                <SummaryAnswer label={text('@sifSoknadForms.virksomhet.form.varigEndring.legend')}>
                                    <JaNeiSvar
                                        harSvartJa={
                                            virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår === YesOrNo.YES
                                        }
                                    />
                                </SummaryAnswer>
                            )}
                        {!erNyoppstartet && virksomhet.varigEndringINæringsinntekt_dato && (
                            <>
                                <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.varigEndring.dato')}>
                                    {prettifyDate(virksomhet.varigEndringINæringsinntekt_dato)}
                                </SummaryAnswer>
                                {virksomhet.varigEndringINæringsinntekt_inntektEtterEndring !== undefined && (
                                    <SummaryAnswer
                                        label={text('@sifSoknadForms.virksomhet.summary.varigEndring.næringsinntekt')}>
                                        {virksomhet.varigEndringINæringsinntekt_inntektEtterEndring.toLocaleString()}
                                    </SummaryAnswer>
                                )}
                                {virksomhet.varigEndringINæringsinntekt_forklaring && (
                                    <SummaryAnswer
                                        label={text('@sifSoknadForms.virksomhet.summary.varigEndring.beskrivelse')}>
                                        <FritekstSvar>{virksomhet.varigEndringINæringsinntekt_forklaring}</FritekstSvar>
                                    </SummaryAnswer>
                                )}
                            </>
                        )}
                        {virksomhet.registrertINorge === YesOrNo.YES && virksomhet.harRegnskapsfører !== undefined && (
                            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.form.harRegnskapsfører.legend')}>
                                <JaNeiSvar harSvartJa={virksomhet.harRegnskapsfører === YesOrNo.YES} />
                            </SummaryAnswer>
                        )}
                        {virksomhet.registrertINorge === YesOrNo.YES &&
                            virksomhet.harRegnskapsfører === YesOrNo.YES &&
                            virksomhet.regnskapsfører_navn && (
                                <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.regnskapsfører.header')}>
                                    {text('@sifSoknadForms.virksomhet.summary.regnskapsfører.info', {
                                        navn: virksomhet.regnskapsfører_navn,
                                        telefon: virksomhet.regnskapsfører_telefon,
                                    })}
                                </SummaryAnswer>
                            )}
                    </FormSummary.Answers>
                </FormSummary>
            </ExpansionCard.Content>
        </ExpansionCard>
    );
};

export const VirksomhetFormSummaryAnswers = ({ virksomhet, harFlereVirksomheter }: Props) => {
    const sifIntl = useSifSoknadFormsIntl();
    const { text, locale } = sifIntl;
    const erNyoppstartet = erVirksomhetRegnetSomNyoppstartet(virksomhet.fom);
    const land = virksomhet.registrertILand
        ? getCountryName(virksomhet.registrertILand, locale)
        : getCountryName('NO', locale);

    const næringstype = (() => {
        const label = text(`@sifSoknadForms.virksomhet.form.næringstype.${virksomhet.næringstype}`);
        if (erFiskerNæringstype(virksomhet.næringstype) && virksomhet.fiskerErPåBladB !== undefined) {
            const bladBTekst = text(
                virksomhet.fiskerErPåBladB === YesOrNo.YES
                    ? '@sifSoknadForms.virksomhet.summary.fisker.påBladB'
                    : '@sifSoknadForms.virksomhet.summary.fisker.ikkePåBladB',
            );
            return `${label} (${bladBTekst})`;
        }
        return label;
    })();

    return (
        <FormSummary.Answers>
            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.navn')}>
                {virksomhet.navnPåVirksomheten}
            </SummaryAnswer>
            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.næringstype')}>{næringstype}</SummaryAnswer>
            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.land')}>{land}</SummaryAnswer>
            {virksomhet.registrertINorge === YesOrNo.YES && virksomhet.organisasjonsnummer && (
                <SummaryAnswer label={text('@sifSoknadForms.virksomhet.summary.organisasjonsnummer')}>
                    {virksomhet.organisasjonsnummer}
                </SummaryAnswer>
            )}
            <VirksomhetPeriodeFormSummaryAnswers fraOgMed={virksomhet.fom} tilOgMed={virksomhet.tom} />

            {erNyoppstartet && virksomhet.næringsinntekt !== undefined && (
                <SummaryAnswer
                    label={text(
                        harFlereVirksomheter
                            ? '@sifSoknadForms.virksomhet.form.næringsinntekt.flereVirksomheter.label'
                            : '@sifSoknadForms.virksomhet.form.næringsinntekt.label',
                    )}>
                    {virksomhet.næringsinntekt.toLocaleString()}
                </SummaryAnswer>
            )}

            {erNyoppstartet && virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene !== undefined && (
                <>
                    <SummaryAnswer label={text('@sifSoknadForms.virksomhet.form.harBlittYrkesaktiv.legend')}>
                        <JaNeiSvar
                            harSvartJa={
                                virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene === YesOrNo.YES
                            }
                        />
                    </SummaryAnswer>
                    {virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene === YesOrNo.YES &&
                        virksomhet.blittYrkesaktivDato && (
                            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.form.blittYrkesaktivDato.label')}>
                                {prettifyDate(virksomhet.blittYrkesaktivDato)}
                            </SummaryAnswer>
                        )}
                </>
            )}

            {!erNyoppstartet && virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår !== undefined && (
                <>
                    <SummaryAnswer label={text('@sifSoknadForms.virksomhet.form.varigEndring.legend')}>
                        <JaNeiSvar
                            harSvartJa={virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår === YesOrNo.YES}
                        />
                    </SummaryAnswer>
                    {virksomhet.varigEndringINæringsinntekt_dato && (
                        <>
                            <SummaryAnswer label={text('@sifSoknadForms.virksomhet.form.varigEndring.dato.label')}>
                                {prettifyDate(virksomhet.varigEndringINæringsinntekt_dato)}
                            </SummaryAnswer>
                            {virksomhet.varigEndringINæringsinntekt_inntektEtterEndring !== undefined && (
                                <SummaryAnswer
                                    label={text('@sifSoknadForms.virksomhet.form.varigEndring.inntekt.label')}>
                                    {virksomhet.varigEndringINæringsinntekt_inntektEtterEndring.toLocaleString()}
                                </SummaryAnswer>
                            )}
                            {virksomhet.varigEndringINæringsinntekt_forklaring && (
                                <SummaryAnswer
                                    label={text('@sifSoknadForms.virksomhet.form.varigEndring.forklaring.label')}>
                                    <FritekstSvar>{virksomhet.varigEndringINæringsinntekt_forklaring}</FritekstSvar>
                                </SummaryAnswer>
                            )}
                        </>
                    )}
                </>
            )}

            {virksomhet.registrertINorge === YesOrNo.YES && (
                <SummaryAnswer label={text('@sifSoknadForms.virksomhet.form.harRegnskapsfører.legend')}>
                    {virksomhet.harRegnskapsfører === YesOrNo.YES && virksomhet.regnskapsfører_navn ? (
                        `${virksomhet.regnskapsfører_navn}, tlf. ${virksomhet.regnskapsfører_telefon}`
                    ) : (
                        <JaNeiSvar harSvartJa={false} />
                    )}
                </SummaryAnswer>
            )}
        </FormSummary.Answers>
    );
};
