import { LegeerklæringSøknadsdata } from '@app/types/LegeerklæringSoknadsdata';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';

type LegeerklæringDTO = Pick<pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknad, 'vedlegg'>;

export const legeerklæringToSoknadDTO = (data: LegeerklæringSøknadsdata): LegeerklæringDTO => ({
    vedlegg: data.vedlegg.map((vedlegg) => vedlegg.backendUrl),
});
