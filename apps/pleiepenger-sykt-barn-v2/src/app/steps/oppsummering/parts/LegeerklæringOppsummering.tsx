import { AppText } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import type { PersistedVedlegg } from '@sif/soknad-forms';
import { VedleggSummaryList } from '@sif/soknad-ui/components';

import { Answer, Summary } from './common';

interface Props {
    vedlegg: PersistedVedlegg[];
    manglendeVedleggIder: string[];
}

export const LegeerklæringOppsummering = ({ vedlegg, manglendeVedleggIder }: Props) => (
    <Summary title={<AppText id="oppsummeringSteg.legeerklæring.header" />} editStep={SøknadStepId.LEGEERKLÆRING}>
        <Answer label={<AppText id="oppsummeringSteg.vedlegg.lastetOpp" />}>
            <VedleggSummaryList vedlegg={vedlegg} manglendeVedleggIder={manglendeVedleggIder} />
        </Answer>
    </Summary>
);
