import { AppText, useAppIntl } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { List } from '@navikt/ds-react';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';

import { Answer, type Dto, formatDato, formatVarighet, Summary } from './common';

const ArbeidIPeriodeTekst = ({ arbeid }: { arbeid: pleiepengerSyktBarnSoknad.ArbeidIPeriode }) => {
    if (arbeid.type === 'ARBEIDER_IKKE') {
        return <AppText id="oppsummeringSteg.arbeidIPeriode.ikke" />;
    }
    if (arbeid.type === 'ARBEIDER_VANLIG') {
        return <AppText id="oppsummeringSteg.arbeidIPeriode.vanlig" />;
    }
    if (arbeid.type === 'IKKE_BESVART') {
        return null;
    }
    return (
        <List>
            <List.Item>
                <AppText id="oppsummeringSteg.arbeidIPeriode.redusert" />
            </List.Item>
            {arbeid.redusertArbeid?.type === 'TIMER_I_SNITT_PER_UKE' && arbeid.redusertArbeid.timerPerUke && (
                <List.Item>
                    <AppText
                        id="oppsummeringSteg.arbeidIPeriode.timer"
                        values={{ timer: formatVarighet(arbeid.redusertArbeid.timerPerUke) }}
                    />
                </List.Item>
            )}
            {arbeid.redusertArbeid?.type === 'ULIKE_UKER_TIMER' &&
                arbeid.redusertArbeid.arbeidsuker?.map((uke) => (
                    <List.Item key={uke.periode.fraOgMed}>
                        {formatDato(uke.periode.fraOgMed)} - {formatDato(uke.periode.tilOgMed)}:{' '}
                        {formatVarighet(uke.timer)}
                    </List.Item>
                ))}
        </List>
    );
};

export const ArbeidstidOppsummering = ({ dto }: { dto: Dto }) => {
    const { text } = useAppIntl();
    const arbeidsforhold = [
        ...dto.arbeidsgivere.map((arbeidsgiver) => ({
            id: arbeidsgiver.organisasjonsnummer,
            tittel: `${arbeidsgiver.navn} (${arbeidsgiver.organisasjonsnummer})`,
            arbeid: arbeidsgiver.arbeidsforhold?.arbeidIPeriode,
        })),
        {
            id: 'frilans',
            tittel: text('oppsummeringSteg.arbeidssituasjon.frilans.header'),
            arbeid: dto.frilans.harInntektSomFrilanser ? dto.frilans.arbeidsforhold?.arbeidIPeriode : undefined,
        },
        {
            id: 'selvstendig',
            tittel: text('oppsummeringSteg.arbeidssituasjon.selvstendig.header'),
            arbeid: dto.selvstendigNæringsdrivende.harInntektSomSelvstendig
                ? dto.selvstendigNæringsdrivende.arbeidsforhold?.arbeidIPeriode
                : undefined,
        },
    ].filter(
        (forhold): forhold is typeof forhold & { arbeid: pleiepengerSyktBarnSoknad.ArbeidIPeriode } =>
            forhold.arbeid !== undefined && forhold.arbeid.type !== 'IKKE_BESVART',
    );

    if (arbeidsforhold.length === 0) {
        return null;
    }

    return (
        <Summary title={<AppText id="oppsummeringSteg.arbeidIPeriode.header" />} editStep={SøknadStepId.ARBEIDSTID}>
            {arbeidsforhold.map((forhold) => (
                <Answer label={forhold.tittel} key={forhold.id}>
                    <ArbeidIPeriodeTekst arbeid={forhold.arbeid} />
                </Answer>
            ))}
        </Summary>
    );
};
