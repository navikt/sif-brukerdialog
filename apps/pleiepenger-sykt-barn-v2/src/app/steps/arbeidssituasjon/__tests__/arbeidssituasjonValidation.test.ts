import { YesOrNo } from '@sif/rhf';
import { Næringstype, Virksomhet } from '@sif/soknad-forms';
import { dateToISODate } from '@sif/utils';

import {
    getFrilansSluttdatoValidator,
    getFrilansStartdatoValidator,
    getStønadsdatoValidator,
    getVirksomhetIPeriodeValidator,
    validateNormalarbeidstid,
    validateOmsorgsstønadTimer,
    validateSlutterUnderveis,
} from '../arbeidssituasjonValidation';

const fra = dateToISODate('2026-06-01');
const til = dateToISODate('2026-06-10');

describe('validering av arbeidssituasjon som i v1', () => {
    it('krever minst ett minutt normalarbeidstid', () => {
        expect(validateNormalarbeidstid({ hours: '0', minutes: '0' })).toBe('durationIsTooShort');
        expect(validateNormalarbeidstid({ hours: '0', minutes: '1' })).toBeUndefined();
    });

    it('tillater normalarbeidstid i timer og minutter opp til 99 timer, også samlet med omsorgsstønad', () => {
        expect(validateNormalarbeidstid({ hours: '99', minutes: '0' })).toBeUndefined();
        expect(validateNormalarbeidstid({ hours: '99', minutes: '1' })).toBe('durationIsTooLong');
        expect(
            validateNormalarbeidstid({ hours: '37', minutes: '30' }, { hours: '61', minutes: '30' }),
        ).toBeUndefined();
        expect(validateNormalarbeidstid({ hours: '37', minutes: '30' }, { hours: '62', minutes: '0' })).toBe(
            'frilansOgOmsorgsstønad.durationIsTooLong',
        );
    });

    it('returnerer tidsfeil for manglende, ugyldig og negativ normalarbeidstid', () => {
        expect(validateNormalarbeidstid(undefined)).toBe('timeHasNoValue');
        expect(validateNormalarbeidstid({ hours: 'a', minutes: '0' })).toBe('hoursAreInvalid');
        expect(validateNormalarbeidstid({ hours: '1', minutes: '60' })).toBe('tooManyMinutes');
        expect(validateNormalarbeidstid({ hours: '-1', minutes: '0' })).toBe('hoursAreNegative');
    });

    it('krever minst én time og høyst 99 timer med omsorgsstønad', () => {
        expect(validateOmsorgsstønadTimer({ hours: '0', minutes: '30' })).toBe('durationIsTooShort');
        expect(validateOmsorgsstønadTimer({ hours: '1', minutes: '0' })).toBeUndefined();
        expect(validateOmsorgsstønadTimer({ hours: '99', minutes: '0' })).toBeUndefined();
        expect(validateOmsorgsstønadTimer({ hours: '99', minutes: '1' })).toBe('durationIsTooLong');
        expect(validateOmsorgsstønadTimer({ hours: '1', minutes: '60' })).toBe('tooManyMinutes');
    });

    it('validerer frilansstart mot tre hele måneder og søknadsperiodens slutt', () => {
        const validate = getFrilansStartdatoValidator(fra, til);
        expect(validate('2026-03-01')).toBeUndefined();
        expect(validate('2026-02-28')).toBe('dateIsBeforeMin');
        expect(validate('2026-06-11')).toBe('dateIsAfterMax');
        expect(validate('2026-04-31')).toBe('dateHasInvalidFormat');
    });

    it('tillater frilansslutt etter søknadsperioden, men ikke før start eller etter søknadsdato', () => {
        const validate = getFrilansSluttdatoValidator(fra, dateToISODate('2026-06-30'), dateToISODate('2026-03-01'));
        expect(validate('2026-06-20')).toBeUndefined();
        expect(validate('2026-02-28')).toBe('dateIsBeforeMin');
        expect(validate('2026-05-31')).toBe('sluttetFørSøknadsperiode');
        expect(validate('2026-07-01')).toBe('dateIsAfterMax');
    });

    it('krever ordnede stønadsdatoer innenfor søknadsperioden', () => {
        expect(getStønadsdatoValidator(fra, til, 'startdato', dateToISODate('2026-06-05'))('2026-06-06')).toBe(
            'startetEtterSluttDato',
        );
        expect(getStønadsdatoValidator(fra, til, 'sluttdato', dateToISODate('2026-06-06'))('2026-06-05')).toBe(
            'sluttetFørStartDato',
        );
        expect(getStønadsdatoValidator(fra, til, 'startdato')('2026-05-31')).toBe('dateIsBeforeMin');
        expect(getStønadsdatoValidator(fra, til, 'sluttdato')('2026-06-11')).toBe('dateIsAfterMax');
        expect(validateSlutterUnderveis(YesOrNo.NO, YesOrNo.NO)).toBe('starter_slutter_undeveis_nei');
    });

    it('krever en virksomhet som overlapper søknadsperioden', () => {
        const virksomhet: Virksomhet = {
            id: 'virksomhet',
            næringstype: Næringstype.ANNEN,
            navnPåVirksomheten: 'Virksomhet',
            registrertINorge: YesOrNo.YES,
            harRegnskapsfører: YesOrNo.NO,
            fom: fra,
        };
        const validate = getVirksomhetIPeriodeValidator(fra, til);
        expect(validate(undefined)).toBe('noValue');
        expect(validate({ ...virksomhet, tom: dateToISODate('2026-05-31') })).toBe('sluttetFørSøknadsperiode');
        expect(validate({ ...virksomhet, fom: dateToISODate('2026-06-11') })).toBe('startetEtterSøknadsperiode');
        expect(validate({ ...virksomhet, fom: til })).toBeUndefined();
    });
});
