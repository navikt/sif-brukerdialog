import { type AppIntlShape, AppText, useAppIntl } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { List } from '@navikt/ds-react';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { getISOWeekNumber, type ISODate, ISODurationToNumberDuration } from '@sif/utils';

import { Answer, type Dto, Summary } from './common';

type ArbeidIPeriode = pleiepengerSyktBarnSoknad.ArbeidIPeriode;

export const formatTimerOgMinutter = ({ text }: AppIntlShape, isoDuration: string): string => {
    const { hours: timer = 0, minutes: minutter = 0 } = ISODurationToNumberDuration(isoDuration) ?? {};
    if (minutter === 0) {
        return text('oppsummeringSteg.tid.timer', { timer });
    }
    if (timer === 0) {
        return text('oppsummeringSteg.tid.minutter', { minutter });
    }
    return text('oppsummeringSteg.tid.timerOgMinutter', { timer, minutter });
};

const ArbeidIPeriodeTekst = ({ arbeid }: { arbeid: ArbeidIPeriode }) => {
    const appIntl = useAppIntl();
    const { redusertArbeid } = arbeid;

    if (arbeid.type === 'ARBEIDER_VANLIG' || arbeid.type === 'ARBEIDER_IKKE') {
        return (
            <List>
                <List.Item>
                    <AppText
                        id={
                            arbeid.type === 'ARBEIDER_VANLIG'
                                ? 'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.somVanlig'
                                : 'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.nei'
                        }
                    />
                </List.Item>
            </List>
        );
    }
    if (arbeid.type !== 'ARBEIDER_REDUSERT' || !redusertArbeid) {
        return null;
    }

    return (
        <List>
            <List.Item>
                <AppText id="oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.redusert" />
            </List.Item>
            {redusertArbeid.type === 'TIMER_I_SNITT_PER_UKE' && redusertArbeid.timerPerUke && (
                <List.Item>
                    <AppText
                        id="oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.timerPerUke"
                        values={{ timer: formatTimerOgMinutter(appIntl, redusertArbeid.timerPerUke) }}
                    />
                </List.Item>
            )}
            {redusertArbeid.type === 'ULIKE_UKER_TIMER' && redusertArbeid.arbeidsuker && (
                <List.Item
                    title={appIntl.text(
                        redusertArbeid.arbeidsuker.length === 1
                            ? 'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.ulikeUker.enkeltuke.timer.tittel'
                            : 'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.ulikeUker.timer.tittel',
                    )}>
                    <List>
                        {redusertArbeid.arbeidsuker.map((uke) => (
                            <List.Item key={uke.periode.fraOgMed}>
                                <AppText
                                    id="oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.ulikeUker.timer.uke"
                                    values={{
                                        ukenummer: getISOWeekNumber(uke.periode.fraOgMed as ISODate),
                                        timer: formatTimerOgMinutter(appIntl, uke.timer),
                                    }}
                                />
                            </List.Item>
                        ))}
                    </List>
                </List.Item>
            )}
        </List>
    );
};

export const ArbeidstidOppsummering = ({ dto }: { dto: Dto }) => {
    const { text } = useAppIntl();
    const { frilans, selvstendigNæringsdrivende } = dto;
    // Som i v1: frilans vises ikke når søker bare mottar honorar og ikke mister det
    const misterInntektSomFrilanser = !(frilans.type === 'HONORAR' && frilans.misterHonorar === false);

    const alleArbeidsforhold = [
        ...dto.arbeidsgivere.map(({ navn, organisasjonsnummer, arbeidsforhold }) => ({
            tittel: text('oppsummeringSteg.arbeidssituasjon.arbeidsgiver.tittel', { navn, organisasjonsnummer }),
            arbeid: arbeidsforhold?.arbeidIPeriode,
        })),
        {
            tittel: text('oppsummeringSteg.arbeidIPeriode.frilans.tittel'),
            arbeid:
                frilans.harInntektSomFrilanser && misterInntektSomFrilanser
                    ? frilans.arbeidsforhold?.arbeidIPeriode
                    : undefined,
        },
        {
            tittel: text('oppsummeringSteg.arbeidIPeriode.selvstendig.tittel'),
            arbeid: selvstendigNæringsdrivende.harInntektSomSelvstendig
                ? selvstendigNæringsdrivende.arbeidsforhold?.arbeidIPeriode
                : undefined,
        },
    ].filter(
        (forhold): forhold is { tittel: string; arbeid: ArbeidIPeriode } =>
            forhold.arbeid !== undefined && forhold.arbeid.type !== 'IKKE_BESVART',
    );

    if (alleArbeidsforhold.length === 0) {
        return null;
    }

    return (
        <Summary title={<AppText id="oppsummeringSteg.arbeidIPeriode.header" />} editStep={SøknadStepId.ARBEIDSTID}>
            {alleArbeidsforhold.map((forhold) => (
                <Answer label={forhold.tittel} key={forhold.tittel}>
                    <ArbeidIPeriodeTekst arbeid={forhold.arbeid} />
                </Answer>
            ))}
        </Summary>
    );
};
