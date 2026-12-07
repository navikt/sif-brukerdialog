import { AppText } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { List } from '@navikt/ds-react';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';

import { Answer, type Dto, formatDato, JaEllerNei, Summary } from './common';

const BostedListe = ({ bosteder }: { bosteder: pleiepengerSyktBarnSoknad.Bosted[] }) => (
    <List>
        {bosteder.map((bosted) => (
            <List.Item key={`${bosted.fraOgMed}-${bosted.tilOgMed}-${bosted.landkode}`}>
                {bosted.landnavn}, {formatDato(bosted.fraOgMed)} - {formatDato(bosted.tilOgMed)}
            </List.Item>
        ))}
    </List>
);

export const MedlemskapOppsummering = ({ dto }: { dto: Dto }) => (
    <Summary title={<AppText id="oppsummeringSteg.medlemskap.header" />} editStep={SøknadStepId.MEDLEMSKAP}>
        <Answer label={<AppText id="oppsummeringSteg.medlemskap.siste12" />}>
            <JaEllerNei verdi={dto.medlemskap.harBoddIUtlandetSiste12Mnd === true} />
        </Answer>
        {dto.medlemskap.utenlandsoppholdSiste12Mnd.length > 0 && (
            <Answer label={<AppText id="oppsummeringSteg.medlemskap.siste12Liste" />}>
                <BostedListe bosteder={dto.medlemskap.utenlandsoppholdSiste12Mnd} />
            </Answer>
        )}
        <Answer label={<AppText id="oppsummeringSteg.medlemskap.neste12" />}>
            <JaEllerNei verdi={dto.medlemskap.skalBoIUtlandetNeste12Mnd === true} />
        </Answer>
        {dto.medlemskap.utenlandsoppholdNeste12Mnd.length > 0 && (
            <Answer label={<AppText id="oppsummeringSteg.medlemskap.neste12Liste" />}>
                <BostedListe bosteder={dto.medlemskap.utenlandsoppholdNeste12Mnd} />
            </Answer>
        )}
    </Summary>
);
