import { AppMessageKeys, AppText, useAppIntl } from '@app/i18n';
import { getOmsorgstilbudPeriodeType } from '@app/steps/omsorgstilbud/omsorgstilbudStegUtils';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { Accordion, Box, List, VStack } from '@navikt/ds-react';
import { TidsbrukKalender } from '@sif/soknad-ui';
import {
    DateDurationMap,
    dateFormatter,
    DateRange,
    dateRangeUtils,
    dateToISODate,
    getDagensDatoIOslo,
    getDatesInMonth,
    isDateInDateRange,
    ISODate,
    ISODurationToDuration,
    ISODurationToNumberDuration,
} from '@sif/utils';

import { Answer, Dto, Summary } from './common';

type Omsorgstilbud = NonNullable<Dto['omsorgstilbud']>;
type Enkeltdag = NonNullable<Omsorgstilbud['enkeltdager']>[number];
type PlanUkedager = NonNullable<Omsorgstilbud['ukedager']>;

const ukedagKeys: Record<keyof PlanUkedager, AppMessageKeys> = {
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

const TidFasteDager = ({ ukedager }: { ukedager: PlanUkedager }) => {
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

const getDatoerUtenforPeriode = (måned: ISODate, periode?: DateRange): ISODate[] | undefined =>
    periode ? getDatesInMonth(måned, true).filter((dato) => !isDateInDateRange(dato, periode)) : undefined;

const TidEnkeltdager = ({ dager, periode }: { dager: Enkeltdag[]; periode: DateRange }) => {
    const { locale } = useAppIntl();
    if (dager.length === 0) {
        return <AppText id="oppsummeringSteg.dagerMedTid.ingenDagerRegistrert" />;
    }
    const sorterteDager = [...dager].sort((a, b) => a.dato.localeCompare(b.dato));
    const måneder = groupBy(sorterteDager, ({ dato }) => dato.substring(0, 7));
    return (
        <VStack gap="space-24">
            <Accordion>
                {Object.entries(måneder).map(([måned, dagerIMåned]) => {
                    const månedISO = dateToISODate(`${måned}-01`);
                    const månedDateRange = dateRangeUtils.getMonthDateRange(månedISO);
                    const utilgjengeligeDatoer = getDatoerUtenforPeriode(månedISO, periode);
                    const dagerMedTid = dagerIMåned.reduce<DateDurationMap>((result, dag) => {
                        result[dag.dato] = ISODurationToDuration(dag.tid);
                        return result;
                    }, {});

                    return (
                        <Accordion.Item key={måned}>
                            <Accordion.Header>
                                <AppText
                                    id="oppsummeringSteg.dagerMedTidAccordion.header"
                                    values={{
                                        måned: dateFormatter.MonthFullYear(dagerIMåned[0].dato, locale),
                                        antallDager: dagerIMåned.length,
                                    }}
                                />
                            </Accordion.Header>
                            <Accordion.Content>
                                <TidsbrukKalender
                                    måned={månedDateRange}
                                    dagerMedTid={dagerMedTid}
                                    skjulTommeDagerIListe={true}
                                    skjulUkerMedKunUtilgjengeligeDager={true}
                                    utilgjengeligeDatoer={utilgjengeligeDatoer}
                                />
                            </Accordion.Content>
                        </Accordion.Item>
                    );
                })}
            </Accordion>
        </VStack>
    );
};

export const OmsorgstilbudOppsummering = ({ dto }: { dto: Dto }) => {
    const omsorgstilbud = dto.omsorgstilbud;
    const periode = { fraOgMed: dto.fraOgMed, tilOgMed: dto.tilOgMed };
    const periodeType = getOmsorgstilbudPeriodeType(periode, getDagensDatoIOslo());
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
                                <TidEnkeltdager
                                    dager={omsorgstilbud.enkeltdager}
                                    periode={{ from: periode.fraOgMed, to: periode.tilOgMed }}
                                />
                            </Box>
                        </Answer>
                    )}
                </>
            )}
        </Summary>
    );
};
