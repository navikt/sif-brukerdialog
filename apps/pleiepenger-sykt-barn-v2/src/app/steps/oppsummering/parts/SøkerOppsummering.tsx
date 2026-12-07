import { AppText } from '@app/i18n';
import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import { formatName } from '@sif/utils';

import { Answer, FødselsnummerSvar, Summary } from './common';

export const SøkerOppsummering = ({ søker }: { søker: Søker }) => (
    <Summary title={<AppText id="oppsummeringSteg.søker.header" />}>
        <Answer label={<AppText id="oppsummeringSteg.søker.navn" />}>{formatName(søker)}</Answer>
        <Answer label={<AppText id="oppsummeringSteg.søker.fnr" />}>
            <FødselsnummerSvar fødselsnummer={søker.fødselsnummer} />
        </Answer>
    </Summary>
);
