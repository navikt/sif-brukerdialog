import { ArbeidsgivereDto, zBarnOppslag, zSøker } from '@sif/k9-brukerdialog-prosessering-api';
import { z } from 'zod';

export enum ScenarioType {
    default = 'default',
    defaultMedFrilansoppdrag = 'defaultMedFrilansoppdrag',
    ferdigUtfylt = 'ferdigUtfylt',
    arbeidsgivereFeiler = 'arbeidsgivereFeiler',
    ingenRegistrerteBarn = 'ingenRegistrerteBarn',
    innsendingFeilerFørsteGang = 'innsendingFeilerFørsteGang',
    vedleggEksistererIkke = 'vedleggEksistererIkke',
}

export interface ScenarioData {
    søker: z.infer<typeof zSøker>;
    barn: { barn: Array<z.infer<typeof zBarnOppslag>> };
    arbeidsgivere?: ArbeidsgivereDto;
    mellomlagring?: Record<string, unknown>;
    feilVedFørsteInnsending?: boolean;
    vedleggEksistererIkke?: boolean;
    feilVedHentingAvArbeidsgivere?: boolean;
}
