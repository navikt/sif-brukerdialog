import { AppText } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { List } from '@navikt/ds-react';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { JaNeiSvar } from '@sif/soknad-ui/components';
import { dateFormatter, type ISODate } from '@sif/utils';

import { Answer, type Dto, Summary } from './common';

const BostedListe = ({ bosteder }: { bosteder: pleiepengerSyktBarnSoknad.Bosted[] }) => (
    <List>
        {bosteder.map((bosted) => (
            <List.Item key={`${bosted.fraOgMed}-${bosted.tilOgMed}-${bosted.landkode}`}>
                <AppText
                    id="oppsummeringSteg.medlemskap.tidsperiode"
                    values={{
                        fraOgMed: dateFormatter.compact(bosted.fraOgMed as ISODate),
                        tilOgMed: dateFormatter.compact(bosted.tilOgMed as ISODate),
                        landnavn: bosted.landnavn,
                    }}
                />
            </List.Item>
        ))}
    </List>
);

export const MedlemskapOppsummering = ({ dto }: { dto: Dto }) => {
    const {
        harBoddIUtlandetSiste12Mnd,
        utenlandsoppholdSiste12Mnd,
        skalBoIUtlandetNeste12Mnd,
        utenlandsoppholdNeste12Mnd,
    } = dto.medlemskap;
    return (
        <Summary title={<AppText id="oppsummeringSteg.medlemskap.header" />} editStep={SøknadStepId.MEDLEMSKAP}>
            <Answer label={<AppText id="oppsummeringSteg.medlemskap.utlandetSiste12.header" />}>
                <JaNeiSvar harSvartJa={harBoddIUtlandetSiste12Mnd === true} />
            </Answer>
            {harBoddIUtlandetSiste12Mnd === true && utenlandsoppholdSiste12Mnd.length > 0 && (
                <Answer label={<AppText id="oppsummeringSteg.medlemskap.utlandetSiste12.liste.header" />}>
                    <BostedListe bosteder={utenlandsoppholdSiste12Mnd} />
                </Answer>
            )}
            <Answer label={<AppText id="oppsummeringSteg.medlemskap.utlandetNeste12.header" />}>
                <JaNeiSvar harSvartJa={skalBoIUtlandetNeste12Mnd === true} />
            </Answer>
            {skalBoIUtlandetNeste12Mnd === true && utenlandsoppholdNeste12Mnd.length > 0 && (
                <Answer label={<AppText id="oppsummeringSteg.medlemskap.utlandetNeste12.liste.header" />}>
                    <BostedListe bosteder={utenlandsoppholdNeste12Mnd} />
                </Answer>
            )}
        </Summary>
    );
};
