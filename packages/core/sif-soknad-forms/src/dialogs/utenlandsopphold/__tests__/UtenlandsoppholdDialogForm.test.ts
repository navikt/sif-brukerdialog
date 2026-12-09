import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import { UtenlandsoppholdÅrsak, UtenlandsoppholdUtvidet } from '../types';
import { formValuesToUtenlandsopphold, oppholdToFormValues } from '../UtenlandsoppholdDialogForm';

const baseValues = {
    fom: '01.06.2026',
    tom: '03.06.2026',
    landkode: 'USA',
    erSammenMedBarnet: YesOrNo.YES,
    erBarnetInnlagt: YesOrNo.UNANSWERED,
    barnInnlagtPerioder: [],
    årsak: '',
};

describe('UtenlandsoppholdDialogForm', () => {
    it('gjenoppretter innleggelsesspørsmålet som ubesvart når barnet ikke var med', () => {
        const opphold: UtenlandsoppholdUtvidet = {
            type: 'utenfor_eøs',
            id: 'opphold-1',
            fom: dateToISODate('2026-06-01'),
            tom: dateToISODate('2026-06-03'),
            landkode: 'USA',
            erUtenforEØS: true,
            erSammenMedBarnet: false,
            erBarnetInnlagt: false,
        };

        expect(oppholdToFormValues(opphold, 'utvidet').erBarnetInnlagt).toBe(YesOrNo.UNANSWERED);
    });

    it('beholder et eksplisitt nei-svar når barnet var med', () => {
        const opphold: UtenlandsoppholdUtvidet = {
            type: 'utenfor_eøs',
            id: 'opphold-1',
            fom: dateToISODate('2026-06-01'),
            tom: dateToISODate('2026-06-03'),
            landkode: 'USA',
            erUtenforEØS: true,
            erSammenMedBarnet: true,
            erBarnetInnlagt: false,
        };

        expect(oppholdToFormValues(opphold, 'utvidet').erBarnetInnlagt).toBe(YesOrNo.NO);
    });

    it('lagrer ikke skjulte innleggelsesdata når barnet ikke var med', () => {
        const opphold = formValuesToUtenlandsopphold(
            {
                ...baseValues,
                erSammenMedBarnet: YesOrNo.NO,
                erBarnetInnlagt: YesOrNo.YES,
                barnInnlagtPerioder: [
                    {
                        id: 'periode-1',
                        fom: dateToISODate('2026-06-02'),
                        tom: dateToISODate('2026-06-02'),
                    },
                ],
                årsak: UtenlandsoppholdÅrsak.ANNET,
            },
            'utvidet',
        );

        expect(opphold).toMatchObject({
            erSammenMedBarnet: false,
            erBarnetInnlagt: undefined,
            barnInnlagtPerioder: undefined,
            årsak: undefined,
        });
    });
});
