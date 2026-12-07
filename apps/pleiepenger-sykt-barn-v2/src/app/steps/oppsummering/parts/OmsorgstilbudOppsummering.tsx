import { type AppMessageKeys, AppText, useAppIntl } from '@app/i18n';
import { getOmsorgstilbudPeriodeType } from '@app/steps/omsorgstilbud/omsorgstilbudStegUtils';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { Box, Heading, List, VStack } from '@navikt/ds-react';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import {
    dateFormatter,
    getDagensDatoIOslo,
    getISOWeekNumber,
    type ISODate,
    ISODurationToNumberDuration,
} from '@sif/utils';

import { Answer, type Dto, Summary } from './common';

const ukedagKeys: Record<keyof pleiepengerSyktBarnSoknad.PlanUkedager, AppMessageKeys> = {
    mandag: 'oppsummeringSteg.mandag.caps',
    tirsdag: 'oppsummeringSteg.tirsdag.caps',
    onsdag: 'oppsummeringSteg.onsdag.caps',
    torsdag: 'oppsummeringSteg.torsdag.caps',
    fredag: 'oppsummeringSteg.fredag.caps',
};

const toTimerOgMinutter = (isoDuration: string) => {
    const { hours = 0, minutes = 0 } = ISODurationToNumberDuration(isoDuration) ?? {};
    return { hours, minutes };
};

const groupBy = <T,>(items: T[], getKey: (item: T) => string) =>
    items.reduce<Record<string, T[]>>((grupper, item) => {
        (grupper[getKey(item)] ??= []).push(item);
        return grupper;
    }, {});

const TidFasteDager = ({ ukedager }: { ukedager: pleiepengerSyktBarnSoknad.PlanUkedager }) => {
    const { text } = useAppIntl();
    const dager = (Object.keys(ukedagKeys) as Array<keyof typeof ukedagKeys>).filter(
        (dag) => ukedager[dag] !== undefined,
    );
    if (dager.length === 0) {
        return <AppText id="oppsummeringSteg.dagerMedTid.ingenDagerRegistrert" />;
    }
    return (
        <List>
            {dager.map((dag) => {
                const { hours: timer, minutes: minutter } = toTimerOgMinutter(ukedager[dag]!);
                return (
                    <List.Item key={dag}>
                        {`${text(ukedagKeys[dag])}: ${text('oppsummeringSteg.tid.timerOgMinutter', { timer, minutter })}`}
                    </List.Item>
                );
            })}
        </List>
    );
};

const TidEnkeltdager = ({ dager }: { dager: pleiepengerSyktBarnSoknad.Enkeltdag[] }) => {
    const { locale } = useAppIntl();
    if (dager.length === 0) {
        return <AppText id="oppsummeringSteg.dagerMedTid.ingenDagerRegistrert" />;
    }
    const sorterteDager = [...dager].sort((a, b) => a.dato.localeCompare(b.dato));
    const måneder = groupBy(sorterteDager, ({ dato }) => dato.substring(0, 7));
    return (
        <VStack gap="space-24">
            {Object.entries(måneder).map(([måned, dagerIMåned]) => (
                <VStack gap="space-8" key={måned}>
                    <Heading level="3" size="xsmall">
                        {dateFormatter.MonthFullYear(dagerIMåned[0].dato as ISODate, locale)}
                    </Heading>
                    <VStack gap="space-24">
                        {Object.entries(groupBy(dagerIMåned, ({ dato }) => `${getISOWeekNumber(dato as ISODate)}`)).map(
                            ([uke, dagerIUke]) => (
                                <div key={uke}>
                                    <Heading level="4" size="xsmall">
                                        <AppText id="oppsummeringSteg.dagerMedTid.uke" values={{ uke }} />
                                    </Heading>
                                    <Box
                                        as="ol"
                                        marginBlock="space-0"
                                        paddingInline="space-0"
                                        style={{ listStyle: 'none' }}>
                                        {dagerIUke.map((dag) => (
                                            <li key={dag.dato}>
                                                {dateFormatter.dayCompactDate(dag.dato as ISODate, locale)}:{' '}
                                                <AppText
                                                    id="oppsummeringSteg.tid.full.hoursAndMinutes"
                                                    values={toTimerOgMinutter(dag.tid)}
                                                />
                                            </li>
                                        ))}
                                    </Box>
                                </div>
                            ),
                        )}
                    </VStack>
                </VStack>
            ))}
        </VStack>
    );
};

export const OmsorgstilbudOppsummering = ({ dto }: { dto: Dto }) => {
    const omsorgstilbud = dto.omsorgstilbud;
    const periodeType = getOmsorgstilbudPeriodeType(
        { fraOgMed: dto.fraOgMed as ISODate, tilOgMed: dto.tilOgMed as ISODate },
        getDagensDatoIOslo(),
    );
    const visFortid = periodeType !== 'fremtid';
    const visFremtid = periodeType !== 'fortid';
    const fremtidSpm =
        periodeType === 'fortidOgFremtid'
            ? 'oppsummeringSteg.omsorgstilbud.fremtid.spm'
            : 'oppsummeringSteg.omsorgstilbud.fremtid.spm.kunFremtid';

    return (
        <Summary title={<AppText id="oppsummeringSteg.omsorgstilbud.header" />} editStep={SøknadStepId.OMSORGSTILBUD}>
            {omsorgstilbud === undefined ? (
                <>
                    {visFortid && (
                        <Answer label={<AppText id="oppsummeringSteg.omsorgstilbud.fortid.spm" />}>
                            <AppText id="oppsummeringSteg.omsorgstilbud.svar.NEI" />
                        </Answer>
                    )}
                    {visFremtid && (
                        <Answer label={<AppText id={fremtidSpm} />}>
                            <AppText id="oppsummeringSteg.omsorgstilbud.svar.NEI" />
                        </Answer>
                    )}
                </>
            ) : (
                <>
                    {omsorgstilbud.svarFortid && (
                        <Answer label={<AppText id="oppsummeringSteg.omsorgstilbud.fortid.spm" />}>
                            <AppText id={`oppsummeringSteg.omsorgstilbud.svar.${omsorgstilbud.svarFortid}`} />
                        </Answer>
                    )}
                    {omsorgstilbud.svarFremtid && (
                        <Answer label={<AppText id={fremtidSpm} />}>
                            <AppText id={`oppsummeringSteg.omsorgstilbud.svar.${omsorgstilbud.svarFremtid}`} />
                        </Answer>
                    )}
                    {omsorgstilbud.ukedager && (
                        <Answer
                            label={
                                <AppText
                                    id={
                                        periodeType === 'fortid'
                                            ? 'oppsummeringSteg.omsorgstilbud.fast.header.fortid'
                                            : 'oppsummeringSteg.omsorgstilbud.fast.header'
                                    }
                                />
                            }>
                            <TidFasteDager ukedager={omsorgstilbud.ukedager} />
                        </Answer>
                    )}
                    {omsorgstilbud.enkeltdager && (
                        <Answer label={<AppText id="oppsummeringSteg.omsorgstilbud.enkeltdager.header" />}>
                            <Box marginBlock="space-24 space-0">
                                <TidEnkeltdager dager={omsorgstilbud.enkeltdager} />
                            </Box>
                        </Answer>
                    )}
                </>
            )}
        </Summary>
    );
};
