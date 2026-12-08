import type { MedlemskapSøknadsdata } from '@app/types/MedlemskapSoknadsdata';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';

type MedlemskapDTO = Pick<pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknad, 'medlemskap'>;

export const medlemskapToSoknadDTO = (data: MedlemskapSøknadsdata) =>
    ({
        medlemskap: {
            harBoddIUtlandetSiste12Mnd: data.harBoddIUtlandetSiste12Mnd,
            skalBoIUtlandetNeste12Mnd: data.skalBoIUtlandetNeste12Mnd,
            utenlandsoppholdSiste12Mnd: data.utenlandsoppholdSiste12Mnd.map(({ periode, landkode, landnavn }) => ({
                fraOgMed: periode.from,
                tilOgMed: periode.to,
                landkode,
                landnavn,
            })),
            utenlandsoppholdNeste12Mnd: data.utenlandsoppholdNeste12Mnd.map(({ periode, landkode, landnavn }) => ({
                fraOgMed: periode.from,
                tilOgMed: periode.to,
                landkode,
                landnavn,
            })),
        },
    }) satisfies MedlemskapDTO;
