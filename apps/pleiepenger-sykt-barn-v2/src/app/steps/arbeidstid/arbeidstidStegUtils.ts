import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import type {
    ArbeidIPeriodeSøknadsdata,
    ArbeidstidSøknadsdata,
    ArbeidsukeSøknadsdata,
} from '@app/types/ArbeidstidSoknadsdata';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import type { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { YesOrNo } from '@sif/rhf';
import {
    durationToISODuration,
    getDatesInDateRange,
    getISOWeekNumber,
    getWeeksInDateRange,
    type ISODate,
    ISODurationToDuration,
} from '@sif/utils';

import {
    ArbeiderIPeriodenSvar,
    type ArbeidIPeriodeFormValues,
    type ArbeidstidAktivitet,
    type ArbeidstidFormValues,
    type ArbeidsukeInfo,
    type Periode,
} from './types';

const avgrensPeriode = (søknadsperiode: SøknadsperiodeSøknadsdata, start?: ISODate, slutt?: ISODate): Periode | undefined => {
    const fraOgMed = start && start > søknadsperiode.fraOgMed ? start : søknadsperiode.fraOgMed;
    const tilOgMed = slutt && slutt < søknadsperiode.tilOgMed ? slutt : søknadsperiode.tilOgMed;
    return fraOgMed <= tilOgMed ? { fraOgMed, tilOgMed } : undefined;
};

const getAnsattPeriode = (
    forhold: ArbeidssituasjonSøknadsdata['arbeidsgivere'][number],
    søknadsperiode: SøknadsperiodeSøknadsdata,
): Periode | undefined => {
    if (!forhold.ansettelsesperioder?.length) {
        return avgrensPeriode(søknadsperiode);
    }
    const perioder = forhold.ansettelsesperioder
        .filter(({ ansattTom }) => !ansattTom || ansattTom >= søknadsperiode.fraOgMed)
        .map(({ ansattFom }) => avgrensPeriode(søknadsperiode, ansattFom))
        .filter((periode): periode is NonNullable<typeof periode> => periode !== undefined);
    if (!perioder.length) {
        return undefined;
    }
    return {
        fraOgMed: perioder.map(({ fraOgMed }) => fraOgMed).sort()[0],
        tilOgMed: perioder
            .map(({ tilOgMed }) => tilOgMed)
            .sort()
            .at(-1)!,
    };
};

export const getArbeidstidAktiviteter = (
    arbeidssituasjon: ArbeidssituasjonSøknadsdata,
    søknadsperiode: SøknadsperiodeSøknadsdata,
): ArbeidstidAktivitet[] => {
    const aktiviteter: ArbeidstidAktivitet[] = [];

    for (const forhold of arbeidssituasjon.arbeidsgivere) {
        if (
            forhold.timerPerUke === undefined ||
            (forhold.erAnsatt === false && forhold.sluttetFørSøknadsperiode === true)
        ) {
            continue;
        }
        const periode = getAnsattPeriode(forhold, søknadsperiode);
        if (periode) {
            aktiviteter.push({
                id: forhold.id,
                type: 'ANSATT',
                fieldPrefix: `ansatt_arbeidsforhold.${aktiviteter.length}`,
                periode,
                normalarbeidstid: ISODurationToDuration(forhold.timerPerUke),
                arbeidsgiverNavn: forhold.navn,
            });
        }
    }

    const { frilans, selvstendig } = arbeidssituasjon;
    if (
        frilans.harInntektSomFrilanser &&
        frilans.timerPerUke !== undefined &&
        !(frilans.type === 'HONORAR' && frilans.misterHonorar === false)
    ) {
        const periode = avgrensPeriode(søknadsperiode, frilans.startdato, frilans.sluttdato);
        if (periode) {
            aktiviteter.push({
                id: 'frilans',
                type: 'FRILANSER',
                fieldPrefix: 'frilans',
                periode,
                normalarbeidstid: ISODurationToDuration(frilans.timerPerUke),
                frilanstype: frilans.type,
            });
        }
    }

    if (selvstendig.harInntektSomSelvstendig && selvstendig.timerPerUke !== undefined) {
        const periode =
            selvstendig.virksomhet?.tom && selvstendig.virksomhet.tom < søknadsperiode.fraOgMed
                ? undefined
                : avgrensPeriode(søknadsperiode, selvstendig.virksomhet?.fom);
        if (periode) {
            aktiviteter.push({
                id: 'selvstendig',
                type: 'SELVSTENDIG',
                fieldPrefix: 'selvstendig',
                periode,
                normalarbeidstid: ISODurationToDuration(selvstendig.timerPerUke),
            });
        }
    }

    return aktiviteter;
};

/**
 * Gjenskaper aktivitetene fra perioden som er lagret i skjemaverdiene.
 * Brukes av konsistenssjekken, som ikke har tilgang til søknadsdata.
 * Normalarbeidstid trengs ikke for mappingen og settes derfor til 0.
 */
export const getArbeidstidAktiviteterFraFormValues = (values: ArbeidstidFormValues): ArbeidstidAktivitet[] => [
    ...(values.ansatt_arbeidsforhold ?? []).flatMap(({ arbeidsgiverId, periode }, index) =>
        periode
            ? [
                  {
                      id: arbeidsgiverId,
                      type: 'ANSATT' as const,
                      fieldPrefix: `ansatt_arbeidsforhold.${index}` as const,
                      periode,
                      normalarbeidstid: { hours: '0', minutes: '0' },
                  },
              ]
            : [],
    ),
    ...(values.frilans?.periode
        ? [
              {
                  id: 'frilans',
                  type: 'FRILANSER' as const,
                  fieldPrefix: 'frilans' as const,
                  periode: values.frilans.periode,
                  normalarbeidstid: { hours: '0', minutes: '0' },
              },
          ]
        : []),
    ...(values.selvstendig?.periode
        ? [
              {
                  id: 'selvstendig',
                  type: 'SELVSTENDIG' as const,
                  fieldPrefix: 'selvstendig' as const,
                  periode: values.selvstendig.periode,
                  normalarbeidstid: { hours: '0', minutes: '0' },
              },
          ]
        : []),
];

export const skalViseArbeidstid = (søknadsdata: Søknadsdata): boolean => {
    const arbeidssituasjon = søknadsdata[SøknadStepId.ARBEIDSSITUASJON];
    const søknadsperiode = søknadsdata[SøknadStepId.SOKNADSPERIODE];
    return !!arbeidssituasjon && !!søknadsperiode && getArbeidstidAktiviteter(arbeidssituasjon, søknadsperiode).length > 0;
};

export const getArbeidsukerIPerioden = (periode: Periode): ArbeidsukeInfo[] =>
    getWeeksInDateRange({ from: periode.fraOgMed, to: periode.tilOgMed }).flatMap(({ from, to }) => {
        const arbeidsdager = getDatesInDateRange({ from, to }, true);
        if (arbeidsdager.length === 0) {
            return [];
        }
        return {
            key: `${from}/${to}` as const,
            ukenummer: getISOWeekNumber(from),
            fraOgMed: from,
            tilOgMed: to,
            arbeidsdagerTilOgMed: arbeidsdager.at(-1)!,
            antallArbeidsdager: arbeidsdager.length,
        };
    });

export const periodeHarMinstToHeleArbeidsuker = (periode: Periode): boolean =>
    getArbeidsukerIPerioden(periode).filter(({ antallArbeidsdager }) => antallArbeidsdager === 5).length >= 2;

const getLagretArbeidIPeriode = (
    data: ArbeidstidSøknadsdata | undefined,
    aktivitet: ArbeidstidAktivitet,
): ArbeidIPeriodeSøknadsdata | undefined => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return data?.arbeidsgivere.find(({ arbeidsgiverId }) => arbeidsgiverId === aktivitet.id)?.arbeidIPeriode;
        case 'FRILANSER':
            return data?.frilans;
        case 'SELVSTENDIG':
            return data?.selvstendig;
    }
};

const getArbeidIPeriodeFormValues = (
    values: ArbeidstidFormValues,
    aktivitet: ArbeidstidAktivitet,
): ArbeidIPeriodeFormValues | undefined => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return values.ansatt_arbeidsforhold?.find(({ arbeidsgiverId }) => arbeidsgiverId === aktivitet.id)
                ?.arbeidIPeriode;
        case 'FRILANSER':
            return values.frilans?.arbeidIPeriode;
        case 'SELVSTENDIG':
            return values.selvstendig?.arbeidIPeriode;
    }
};

const toArbeidIPeriodeFormValues = (data?: ArbeidIPeriodeSøknadsdata): ArbeidIPeriodeFormValues => {
    if (data?.type === 'ARBEIDER_IKKE') {
        return { arbeiderIPerioden: ArbeiderIPeriodenSvar.heltFravær };
    }
    if (data?.type === 'ARBEIDER_VANLIG') {
        return { arbeiderIPerioden: ArbeiderIPeriodenSvar.somVanlig };
    }
    if (data?.type !== 'ARBEIDER_REDUSERT') {
        return {};
    }
    if (data.redusertArbeid.type === 'TIMER_I_SNITT_PER_UKE') {
        return {
            arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
            erLiktHverUke: YesOrNo.YES,
            snittTimerPerUke: ISODurationToDuration(data.redusertArbeid.timerISnittPerUke),
        };
    }
    return {
        arbeiderIPerioden: ArbeiderIPeriodenSvar.redusert,
        erLiktHverUke: YesOrNo.NO,
        arbeidsuker: Object.fromEntries(
            data.redusertArbeid.arbeidsuker.map(({ fraOgMed, tilOgMed, timer }) => [
                `${fraOgMed}/${tilOgMed}`,
                { snittTimerPerUke: ISODurationToDuration(timer) },
            ]),
        ),
    };
};

const cleanupArbeidIPeriode = (
    values: ArbeidIPeriodeFormValues | undefined,
    periode: Periode,
): ArbeidIPeriodeFormValues => {
    if (!values) {
        return {};
    }
    if (values.arbeiderIPerioden !== ArbeiderIPeriodenSvar.redusert) {
        return { arbeiderIPerioden: values.arbeiderIPerioden };
    }
    const harErLiktSpørsmål = periodeHarMinstToHeleArbeidsuker(periode);
    if (harErLiktSpørsmål && values.erLiktHverUke === YesOrNo.YES) {
        return {
            arbeiderIPerioden: values.arbeiderIPerioden,
            erLiktHverUke: values.erLiktHverUke,
            snittTimerPerUke: values.snittTimerPerUke,
        };
    }
    const arbeidsuker = Object.fromEntries(
        getArbeidsukerIPerioden(periode)
            .filter(({ key }) => values.arbeidsuker?.[key] !== undefined)
            .map(({ key }) => [key, { snittTimerPerUke: values.arbeidsuker?.[key]?.snittTimerPerUke }]),
    );
    return {
        arbeiderIPerioden: values.arbeiderIPerioden,
        erLiktHverUke: harErLiktSpørsmål ? values.erLiktHverUke : undefined,
        arbeidsuker,
    };
};

export const cleanupArbeidstidFormValues = (
    values: Partial<ArbeidstidFormValues>,
    aktiviteter: ArbeidstidAktivitet[],
): ArbeidstidFormValues => {
    const toFormValue = (aktivitet: ArbeidstidAktivitet) => ({
        periode: aktivitet.periode,
        arbeidIPeriode: cleanupArbeidIPeriode(getArbeidIPeriodeFormValues(values, aktivitet), aktivitet.periode),
    });
    const frilans = aktiviteter.find(({ type }) => type === 'FRILANSER');
    const selvstendig = aktiviteter.find(({ type }) => type === 'SELVSTENDIG');
    return {
        ansatt_arbeidsforhold: aktiviteter
            .filter(({ type }) => type === 'ANSATT')
            .map((aktivitet) => ({ arbeidsgiverId: aktivitet.id, ...toFormValue(aktivitet) })),
        frilans: frilans ? toFormValue(frilans) : undefined,
        selvstendig: selvstendig ? toFormValue(selvstendig) : undefined,
    };
};

export const toArbeidstidFormValues = (
    data: ArbeidstidSøknadsdata | undefined,
    aktiviteter: ArbeidstidAktivitet[],
): ArbeidstidFormValues =>
    cleanupArbeidstidFormValues(
        {
            ansatt_arbeidsforhold: aktiviteter
                .filter(({ type }) => type === 'ANSATT')
                .map((aktivitet) => ({
                    arbeidsgiverId: aktivitet.id,
                    arbeidIPeriode: toArbeidIPeriodeFormValues(getLagretArbeidIPeriode(data, aktivitet)),
                })),
            frilans: { arbeidIPeriode: toArbeidIPeriodeFormValues(data?.frilans) },
            selvstendig: { arbeidIPeriode: toArbeidIPeriodeFormValues(data?.selvstendig) },
        },
        aktiviteter,
    );

const toArbeidIPeriodeSøknadsdata = (
    values: ArbeidIPeriodeFormValues | undefined,
    periode: Periode,
): ArbeidIPeriodeSøknadsdata | undefined => {
    if (values?.arbeiderIPerioden === ArbeiderIPeriodenSvar.heltFravær) {
        return { type: 'ARBEIDER_IKKE' };
    }
    if (values?.arbeiderIPerioden === ArbeiderIPeriodenSvar.somVanlig) {
        return { type: 'ARBEIDER_VANLIG' };
    }
    if (values?.arbeiderIPerioden !== ArbeiderIPeriodenSvar.redusert) {
        return undefined;
    }

    const harErLiktSpørsmål = periodeHarMinstToHeleArbeidsuker(periode);
    if (harErLiktSpørsmål && values.erLiktHverUke === YesOrNo.YES) {
        const timerISnittPerUke = values.snittTimerPerUke;
        return timerISnittPerUke === undefined
            ? undefined
            : {
                  type: 'ARBEIDER_REDUSERT',
                  redusertArbeid: {
                      type: 'TIMER_I_SNITT_PER_UKE',
                      timerISnittPerUke: durationToISODuration(timerISnittPerUke),
                  },
              };
    }
    if (harErLiktSpørsmål && values.erLiktHverUke === undefined) {
        return undefined;
    }

    const arbeidsuker: ArbeidsukeSøknadsdata[] = [];
    for (const { key, fraOgMed, tilOgMed } of getArbeidsukerIPerioden(periode)) {
        const { snittTimerPerUke } = values.arbeidsuker?.[key] || {};
        if (!snittTimerPerUke) {
            return undefined;
        }
        arbeidsuker.push({ fraOgMed, tilOgMed, timer: durationToISODuration(snittTimerPerUke) });
    }
    return {
        type: 'ARBEIDER_REDUSERT',
        redusertArbeid: { type: 'ULIKE_UKER_TIMER', arbeidsuker },
    };
};

export const toArbeidstidSøknadsdata = (
    values: ArbeidstidFormValues,
    aktiviteter: ArbeidstidAktivitet[],
): ArbeidstidSøknadsdata | undefined => {
    const data: ArbeidstidSøknadsdata = { arbeidsgivere: [] };

    for (const aktivitet of aktiviteter) {
        const arbeidIPeriode = toArbeidIPeriodeSøknadsdata(
            getArbeidIPeriodeFormValues(values, aktivitet),
            aktivitet.periode,
        );
        if (!arbeidIPeriode) {
            return undefined;
        }
        if (aktivitet.type === 'ANSATT') {
            data.arbeidsgivere.push({ arbeidsgiverId: aktivitet.id, arbeidIPeriode });
        } else if (aktivitet.type === 'FRILANSER') {
            data.frilans = arbeidIPeriode;
        } else {
            data.selvstendig = arbeidIPeriode;
        }
    }
    return data;
};

export const harFraværFraJobb = (data: ArbeidstidSøknadsdata): boolean =>
    [...data.arbeidsgivere.map(({ arbeidIPeriode }) => arbeidIPeriode), data.frilans, data.selvstendig].some(
        (arbeid) => arbeid && arbeid.type !== 'ARBEIDER_VANLIG',
    );
