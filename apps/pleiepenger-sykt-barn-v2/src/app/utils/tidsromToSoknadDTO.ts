import { TidsromSøknadsdata } from '@app/types/TidsromSoknadsdata';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { getCountryName } from '@sif/utils';

type TidsromDTO = Pick<
    pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknad,
    'fraOgMed' | 'tilOgMed' | 'utenlandsoppholdIPerioden' | 'ferieuttakIPerioden'
>;

export const tidsromToSoknadDTO = (data: TidsromSøknadsdata, locale: 'nb' | 'nn') =>
    ({
        fraOgMed: data.fraOgMed,
        tilOgMed: data.tilOgMed,
        utenlandsoppholdIPerioden: {
            skalOppholdeSegIUtlandetIPerioden: data.utenlandsoppholdIPerioden.skalOppholdeSegIUtlandetIPerioden,
            opphold: data.utenlandsoppholdIPerioden.opphold.map((opphold) => {
                const felles = {
                    landnavn: getCountryName(opphold.landkode, locale),
                    landkode: opphold.landkode,
                    fraOgMed: opphold.fom,
                    tilOgMed: opphold.tom,
                    erSammenMedBarnet: opphold.erSammenMedBarnet,
                    perioderBarnetErInnlagt: [],
                };

                return opphold.type === 'utenfor_eøs'
                    ? {
                          ...felles,
                          erUtenforEøs: true as const,
                          erBarnetInnlagt: opphold.erBarnetInnlagt,
                          perioderBarnetErInnlagt: [...(opphold.barnInnlagtPerioder ?? [])]
                              .sort((a, b) => a.fom.localeCompare(b.fom))
                              .map(({ fom, tom }) => ({ fraOgMed: fom, tilOgMed: tom })),
                          årsak: opphold.årsak,
                      }
                    : { ...felles, erUtenforEøs: false as const };
            }),
        },
        ferieuttakIPerioden: {
            skalTaUtFerieIPerioden: data.ferieuttakIPerioden.skalTaUtFerieIPerioden,
            ferieuttak: data.ferieuttakIPerioden.ferieuttak.map(({ from, to }) => ({
                fraOgMed: from,
                tilOgMed: to,
            })),
        },
    }) satisfies TidsromDTO;
