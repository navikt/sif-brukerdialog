import { TidsromSøknadsdata } from '@app/types/TidsromSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import { UtenlandsoppholdÅrsak } from '@sif/soknad-forms';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { SøknadStepId } from '../../../types/SoknadStepId';
import { createFormValuesToSøknadsdata } from '../../../utils/formValuesToSøknadsdata';
import { tidsromToSoknadDTO } from '../../../utils/tidsromToSoknadDTO';
import { cleanupTidsromFormValues, toTidsromFormValues, toTidsromSøknadsdata } from '../tidsromStegUtils';

const tidsrom: TidsromSøknadsdata = {
    fraOgMed: dateToISODate('2026-06-01'),
    tilOgMed: dateToISODate('2026-06-10'),
    utenlandsoppholdIPerioden: {
        skalOppholdeSegIUtlandetIPerioden: true,
        opphold: [
            {
                type: 'utenfor_eøs',
                id: 'opphold-1',
                fom: dateToISODate('2026-06-03'),
                tom: dateToISODate('2026-06-05'),
                landkode: 'USA',
                erUtenforEØS: true,
                erSammenMedBarnet: true,
                erBarnetInnlagt: true,
                barnInnlagtPerioder: [
                    {
                        id: 'innlagt-1',
                        fom: dateToISODate('2026-06-04'),
                        tom: dateToISODate('2026-06-04'),
                    },
                ],
                årsak: UtenlandsoppholdÅrsak.INNLAGT_DEKKET_NORGE,
            },
        ],
    },
    ferieuttakIPerioden: {
        skalTaUtFerieIPerioden: true,
        ferieuttak: [
            {
                id: 'ferie-1',
                from: dateToISODate('2026-06-08'),
                to: dateToISODate('2026-06-09'),
            },
        ],
    },
};

describe('Tidsrom', () => {
    it('mapper skjema, søknadsdata og mellomlagringskonvertering likt', () => {
        const values = toTidsromFormValues(tidsrom);

        expect(values).toEqual({
            periodeFra: '2026-06-01',
            periodeTil: '2026-06-10',
            skalOppholdeSegIUtlandetIPerioden: YesOrNo.YES,
            utenlandsoppholdIPerioden: tidsrom.utenlandsoppholdIPerioden.opphold,
            skalTaUtFerieIPerioden: YesOrNo.YES,
            ferieuttakIPerioden: tidsrom.ferieuttakIPerioden.ferieuttak,
        });
        expect(toTidsromSøknadsdata(values)).toEqual(tidsrom);
        expect(createFormValuesToSøknadsdata([])(SøknadStepId.TIDSROM, { ...values })).toEqual(tidsrom);
    });

    it('rydder lister når spørsmålet er besvart med nei', () => {
        expect(
            toTidsromSøknadsdata({
                periodeFra: '2026-06-01',
                periodeTil: '2026-06-10',
                skalOppholdeSegIUtlandetIPerioden: YesOrNo.NO,
                utenlandsoppholdIPerioden: tidsrom.utenlandsoppholdIPerioden.opphold,
                skalTaUtFerieIPerioden: YesOrNo.NO,
                ferieuttakIPerioden: tidsrom.ferieuttakIPerioden.ferieuttak,
            }),
        ).toEqual({
            fraOgMed: '2026-06-01',
            tilOgMed: '2026-06-10',
            utenlandsoppholdIPerioden: {
                skalOppholdeSegIUtlandetIPerioden: false,
                opphold: [],
            },
            ferieuttakIPerioden: {
                skalTaUtFerieIPerioden: false,
                ferieuttak: [],
            },
        });
    });

    it('rydder skjulte periodedata når ja-nei-svarene endres', () => {
        const values = toTidsromFormValues(tidsrom);
        values.skalOppholdeSegIUtlandetIPerioden = YesOrNo.NO;
        values.skalTaUtFerieIPerioden = YesOrNo.NO;

        expect(cleanupTidsromFormValues(values)).toEqual({
            ...values,
            utenlandsoppholdIPerioden: [],
            ferieuttakIPerioden: [],
        });
    });

    it('avviser mapping før perioden og ja-nei-svarene er gyldige', () => {
        expect(toTidsromSøknadsdata({})).toBeUndefined();
        expect(
            toTidsromSøknadsdata({
                periodeFra: '2026-06-01',
                periodeTil: '2026-06-10',
                skalOppholdeSegIUtlandetIPerioden: YesOrNo.UNANSWERED,
                skalTaUtFerieIPerioden: YesOrNo.NO,
            }),
        ).toBeUndefined();
    });

    it('mapper alle periodedata til generert DTO-format', () => {
        expect(tidsromToSoknadDTO(tidsrom, 'nb')).toEqual({
            fraOgMed: '2026-06-01',
            tilOgMed: '2026-06-10',
            utenlandsoppholdIPerioden: {
                skalOppholdeSegIUtlandetIPerioden: true,
                opphold: [
                    {
                        landnavn: 'USA',
                        landkode: 'USA',
                        fraOgMed: '2026-06-03',
                        tilOgMed: '2026-06-05',
                        erUtenforEøs: true,
                        erSammenMedBarnet: true,
                        erBarnetInnlagt: true,
                        perioderBarnetErInnlagt: [{ fraOgMed: '2026-06-04', tilOgMed: '2026-06-04' }],
                        årsak: 'BARNET_INNLAGT_I_HELSEINSTITUSJON_FOR_NORSK_OFFENTLIG_REGNING',
                    },
                ],
            },
            ferieuttakIPerioden: {
                skalTaUtFerieIPerioden: true,
                ferieuttak: [{ fraOgMed: '2026-06-08', tilOgMed: '2026-06-09' }],
            },
        });
    });
});
