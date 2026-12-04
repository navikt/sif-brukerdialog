import { TidsromSøknadsdata } from '@app/types/TidsromSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import { dateToISODate } from '@sif/utils';
import { describe, expect, it } from 'vitest';

import {
    cleanupOmsorgstilbudFormValues,
    getErLiktHverUkeTekstVariant,
    getOmsorgstilbudPeriodeType,
    skalViseErLiktHverUke,
    skalViseNattevåkOgBeredskap,
    toOmsorgstilbudFormValues,
    toOmsorgstilbudSøknadsdata,
} from '../omsorgstilbudStegUtils';
import { OmsorgstilbudFremtidSvar } from '../types';

const tidsrom = (fraOgMed: string, tilOgMed: string): TidsromSøknadsdata => ({
    fraOgMed: dateToISODate(fraOgMed),
    tilOgMed: dateToISODate(tilOgMed),
    utenlandsoppholdIPerioden: { skalOppholdeSegIUtlandetIPerioden: false, opphold: [] },
    ferieuttakIPerioden: { skalTaUtFerieIPerioden: false, ferieuttak: [] },
});

describe('omsorgstilbudStegUtils', () => {
    it('finner spørsmålene som gjelder for perioden', () => {
        expect(getOmsorgstilbudPeriodeType(tidsrom('2026-11-01', '2026-11-30'), '2026-12-01')).toBe('fortid');
        expect(getOmsorgstilbudPeriodeType(tidsrom('2026-12-01', '2026-12-31'), '2026-12-01')).toBe('fremtid');
        expect(
            getOmsorgstilbudPeriodeType(tidsrom('2026-11-15', '2026-12-15'), '2026-12-01'),
        ).toBe('fortidOgFremtid');
    });

    it('rydder svar som ikke gjelder for perioden eller omsorgstilbudet', () => {
        expect(
            cleanupOmsorgstilbudFormValues(
                {
                    erIOmsorgstilbudFortid: YesOrNo.YES,
                    erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
                    erLiktHverUke: YesOrNo.YES,
                },
                'fremtid',
            ),
        ).toEqual({
            erIOmsorgstilbudFortid: undefined,
            erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
            erLiktHverUke: undefined,
        });
    });

    it('velger tekst som beskriver riktig del av perioden', () => {
        expect(
            getErLiktHverUkeTekstVariant({
                erIOmsorgstilbudFortid: YesOrNo.YES,
                erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
            }),
        ).toBe('fortidFremtidUsikker');
        expect(
            getErLiktHverUkeTekstVariant({
                erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.YES,
            }),
        ).toBe('kunFremtid');
    });

    it('viser valg for ukeplan bare når alle relevante spørsmål er besvart', () => {
        expect(
            skalViseErLiktHverUke(
                {
                    erIOmsorgstilbudFortid: YesOrNo.YES,
                },
                'fortidOgFremtid',
            ),
        ).toBe(false);
        expect(
            skalViseErLiktHverUke(
                {
                    erIOmsorgstilbudFortid: YesOrNo.NO,
                    erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
                },
                'fortidOgFremtid',
            ),
        ).toBe(false);
        expect(
            skalViseErLiktHverUke(
                {
                    erIOmsorgstilbudFortid: YesOrNo.YES,
                    erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
                },
                'fortidOgFremtid',
            ),
        ).toBe(true);
    });

    it('mapper svar mellom skjemaverdier og søknadsdata', () => {
        const søknadsdata = toOmsorgstilbudSøknadsdata({
            erIOmsorgstilbudFortid: YesOrNo.YES,
            erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
            erLiktHverUke: YesOrNo.NO,
        });

        expect(søknadsdata).toEqual({
            svarFortid: 'JA',
            svarFremtid: 'USIKKER',
            erLiktHverUke: false,
        });
        expect(toOmsorgstilbudFormValues(søknadsdata)).toEqual({
            erIOmsorgstilbudFortid: YesOrNo.YES,
            erIOmsorgstilbudFremtid: OmsorgstilbudFremtidSvar.DO_NOT_KNOW,
            erLiktHverUke: YesOrNo.NO,
        });
    });

    it('inkluderer nattevåk og beredskap når omsorgstilbud er svart ja i fortid eller fremtid', () => {
        expect(
            skalViseNattevåkOgBeredskap({
                omsorgstilbud: { svarFortid: 'JA' },
            }),
        ).toBe(true);
        expect(
            skalViseNattevåkOgBeredskap({
                omsorgstilbud: { svarFortid: 'NEI', svarFremtid: 'USIKKER' },
            }),
        ).toBe(false);
    });
});
