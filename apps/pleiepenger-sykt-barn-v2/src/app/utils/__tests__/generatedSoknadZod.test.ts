import { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { describe, expect, it } from 'vitest';

describe('genererte skjemaer for pleiepenger sykt barn', () => {
    it('godtar gyldige omsorgsstønadvarianter', () => {
        const resultat = pleiepengerSyktBarnSoknad.zOmsorgsstønadMottarHelePerioden.safeParse({
            antallTimerIUken: 'PT10H',
            mottarOmsorgsstønad: true,
            type: 'OmsorgsstønadMottarHelePerioden',
        });

        expect(resultat.success).toBe(true);
    });

    it('godtar gyldige fosterhjemsgodtgjørelsesvarianter', () => {
        const resultat = pleiepengerSyktBarnSoknad.zFosterhjemsgodtgjørelseFrikjøpt.safeParse({
            erFrikjøptFraJobb: true,
            frikjøptBeskrivelse: 'Frikjøpt fra arbeid hele perioden.',
            mottarFosterhjemsgodtgjørelse: true,
            type: 'FosterhjemsgodtgjørelseFrikjøpt',
        });

        expect(resultat.success).toBe(true);
    });

    it('avviser feil type', () => {
        const resultat = pleiepengerSyktBarnSoknad.zOmsorgsstønadMottarIkke.safeParse({
            mottarOmsorgsstønad: false,
            type: 'MOTTAR_IKKE',
        });

        expect(resultat.success).toBe(false);
    });

    it('krever feltene som hører til omsorgsvarianter', () => {
        const helePerioden = pleiepengerSyktBarnSoknad.zOmsorgsstønadMottarHelePerioden.safeParse({
            mottarOmsorgsstønad: true,
            type: 'OmsorgsstønadMottarHelePerioden',
        });
        const frikjøpt = pleiepengerSyktBarnSoknad.zFosterhjemsgodtgjørelseFrikjøpt.safeParse({
            erFrikjøptFraJobb: true,
            mottarFosterhjemsgodtgjørelse: true,
            type: 'FosterhjemsgodtgjørelseFrikjøpt',
        });

        expect(helePerioden.success).toBe(false);
        expect(frikjøpt.success).toBe(false);
    });
});
