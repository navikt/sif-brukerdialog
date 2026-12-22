import { YesOrNo } from '@navikt/sif-common-formik-ds';

import { FosterhjemsgodtgjørelseType } from '../../../types/søknadsdata/FosterhjemsgodtgjørelseSøknadsdata';
import { getFosterhjemsgodtgjørelseApiDataFromSøknadsdata } from '../getFosterhjemsgodtgjørelseApiDataFromSøknadsdata';

// Feltnavn og type-verdier må samsvare med backend (PleiepengerSyktBarnSøknad.fosterhjemgodtgjørelse)
describe('getFosterhjemsgodtgjørelseApiDataFromSøknadsdata', () => {
    it('mottar ikke', () => {
        expect(
            getFosterhjemsgodtgjørelseApiDataFromSøknadsdata({
                type: FosterhjemsgodtgjørelseType.mottarIkke,
                mottarFosterhjemsgodtgjørelse: YesOrNo.NO,
            }),
        ).toEqual({
            fosterhjemgodtgjørelse: {
                type: 'MOTTAR_IKKE',
                mottarFosterhjemsgodtgjørelse: false,
            },
        });
    });

    it('mottar - frikjøpt', () => {
        expect(
            getFosterhjemsgodtgjørelseApiDataFromSøknadsdata({
                type: FosterhjemsgodtgjørelseType.mottarFrikjøpt,
                mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
                erFrikjøptFraJobb: YesOrNo.YES,
                frikjøptBeskrivelse: 'beskrivelse',
            }),
        ).toEqual({
            fosterhjemgodtgjørelse: {
                type: 'MOTTAR_FRIKJØPT',
                mottarFosterhjemsgodtgjørelse: true,
                erFrikjøptFraJobb: true,
                frikjøptBeskrivelse: 'beskrivelse',
            },
        });
    });

    it('mottar i hele perioden', () => {
        expect(
            getFosterhjemsgodtgjørelseApiDataFromSøknadsdata({
                type: FosterhjemsgodtgjørelseType.mottarIHelePerioden,
                mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
                erFrikjøptFraJobb: YesOrNo.NO,
                mottarFosterhjemsgodtgjørelseIHelePerioden: YesOrNo.YES,
            }),
        ).toEqual({
            fosterhjemgodtgjørelse: {
                type: 'MOTTAR_I_HELE_PERIODEN',
                mottarFosterhjemsgodtgjørelse: true,
                erFrikjøptFraJobb: false,
                _mottarFosterhjemsgodtgjørelseIHelePerioden: true,
            },
        });
    });

    it('mottar i deler av perioden', () => {
        expect(
            getFosterhjemsgodtgjørelseApiDataFromSøknadsdata({
                type: FosterhjemsgodtgjørelseType.mottarIDelerAvPerioden,
                mottarFosterhjemsgodtgjørelse: YesOrNo.YES,
                erFrikjøptFraJobb: YesOrNo.NO,
                mottarFosterhjemsgodtgjørelseIHelePerioden: YesOrNo.NO,
                starterUndeveis: YesOrNo.YES,
                startdato: '2026-01-05',
                slutterUnderveis: YesOrNo.NO,
            }),
        ).toEqual({
            fosterhjemgodtgjørelse: {
                type: 'MOTTAR_I_DELER_AV_PERIODEN',
                mottarFosterhjemsgodtgjørelse: true,
                erFrikjøptFraJobb: false,
                _mottarFosterhjemsgodtgjørelseIHelePerioden: false,
                _starterUndeveis: true,
                startdato: '2026-01-05',
                _slutterUnderveis: false,
                sluttdato: undefined,
            },
        });
    });
});
