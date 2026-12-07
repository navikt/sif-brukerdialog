import { AppText, useAppIntl } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { List } from '@navikt/ds-react';

import { Answer, type Dto, formatDato, formatVarighet, Summary } from './common';

const ukedager = {
    mandag: '2024-01-01',
    tirsdag: '2024-01-02',
    onsdag: '2024-01-03',
    torsdag: '2024-01-04',
    fredag: '2024-01-05',
};

const ukedag = (dag: keyof typeof ukedager, locale: string) =>
    new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(`${ukedager[dag]}T12:00:00`));

export const OmsorgstilbudOppsummering = ({ dto, søknadsdata }: { dto: Dto; søknadsdata: Søknadsdata }) => {
    const { locale } = useAppIntl();
    const omsorg = dto.omsorgstilbud;
    const data = søknadsdata[SøknadStepId.OMSORGSTILBUD];
    return (
        <Summary title={<AppText id="oppsummeringSteg.omsorgstilbud.header" />} editStep={SøknadStepId.OMSORGSTILBUD}>
            {data?.svarFortid && (
                <Answer label={<AppText id="oppsummeringSteg.omsorgstilbud.fortid" />}>
                    <AppText id={`oppsummeringSteg.omsorgstilbud.svar.${data.svarFortid}`} />
                </Answer>
            )}
            {data?.svarFremtid && (
                <Answer label={<AppText id="oppsummeringSteg.omsorgstilbud.fremtid" />}>
                    <AppText id={`oppsummeringSteg.omsorgstilbud.svar.${data.svarFremtid}`} />
                </Answer>
            )}
            {omsorg?.ukedager && (
                <Answer label={<AppText id="oppsummeringSteg.omsorgstilbud.fast.header" />}>
                    <List>
                        {Object.entries(omsorg.ukedager).map(([dag, varighet]) =>
                            varighet ? (
                                <List.Item key={dag}>
                                    {ukedag(dag as keyof typeof ukedager, locale)}: {formatVarighet(varighet)}
                                </List.Item>
                            ) : null,
                        )}
                    </List>
                </Answer>
            )}
            {omsorg?.enkeltdager && (
                <Answer label={<AppText id="oppsummeringSteg.omsorgstilbud.enkeltdager.header" />}>
                    <List>
                        {omsorg.enkeltdager.map((dag) => (
                            <List.Item key={dag.dato}>
                                {formatDato(dag.dato)}: {formatVarighet(dag.tid)}
                            </List.Item>
                        ))}
                    </List>
                </Answer>
            )}
        </Summary>
    );
};
