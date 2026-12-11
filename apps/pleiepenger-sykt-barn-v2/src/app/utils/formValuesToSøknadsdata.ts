import { RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { FormValuesToSøknadsdata } from '@sif/soknad-app';

import { toArbeidssituasjonSøknadsdata } from '../steps/arbeidssituasjon/arbeidssituasjonStegUtils';
import { ArbeidssituasjonFormValues } from '../steps/arbeidssituasjon/types';
import {
    getArbeidstidAktiviteterFraFormValues,
    toArbeidstidSøknadsdata,
} from '../steps/arbeidstid/arbeidstidStegUtils';
import { ArbeidstidFormValues } from '../steps/arbeidstid/types';
import { toLegeerklæringSøknadsdata } from '../steps/legeerklæring/legeerklæringStegUtils';
import { LegeerklæringFormValues } from '../steps/legeerklæring/types';
import { toMedlemskapSøknadsdata } from '../steps/medlemskap/medlemskapStegUtils';
import { MedlemskapFormValues } from '../steps/medlemskap/types';
import { toNattevåkOgBeredskapSøknadsdata } from '../steps/nattevåk-og-beredskap/nattevåkOgBeredskapStegUtils';
import { NattevåkOgBeredskapFormValues } from '../steps/nattevåk-og-beredskap/types';
import { toOmsorgstilbudSøknadsdata } from '../steps/omsorgstilbud/omsorgstilbudStegUtils';
import { OmsorgstilbudFormValues } from '../steps/omsorgstilbud/types';
import { toOmBarnetSøknadsdata } from '../steps/opplysninger-om-barnet/omBarnetStegUtils';
import { OmBarnetFormValues } from '../steps/opplysninger-om-barnet/types';
import { toSøknadsperiodeSøknadsdata } from '../steps/søknadsperiode/søknadsperiodeStegUtils';
import { SøknadsperiodeFormValues } from '../steps/søknadsperiode/types';
import { SøknadStepId } from '../types/SoknadStepId';

export const createFormValuesToSøknadsdata =
    (
        barn: RegistrertBarn[],
        options: { visNormalarbeidstidForIkkeFrilanser?: boolean } = {},
    ): FormValuesToSøknadsdata =>
    (stepId, values) => {
        switch (stepId) {
            case SøknadStepId.OPPLYSNINGER_OM_BARNET:
                return toOmBarnetSøknadsdata(values as OmBarnetFormValues, barn);
            case SøknadStepId.SOKNADSPERIODE:
                return toSøknadsperiodeSøknadsdata(values as SøknadsperiodeFormValues);
            case SøknadStepId.ARBEIDSSITUASJON:
                return toArbeidssituasjonSøknadsdata(
                    values as ArbeidssituasjonFormValues,
                    options.visNormalarbeidstidForIkkeFrilanser,
                );
            case SøknadStepId.ARBEIDSTID:
                return toArbeidstidSøknadsdata(
                    values as ArbeidstidFormValues,
                    getArbeidstidAktiviteterFraFormValues(values as ArbeidstidFormValues),
                );
            case SøknadStepId.OMSORGSTILBUD:
                return toOmsorgstilbudSøknadsdata(values as OmsorgstilbudFormValues);
            case SøknadStepId.NATTEVÅK_OG_BEREDSKAP:
                return toNattevåkOgBeredskapSøknadsdata(values as NattevåkOgBeredskapFormValues);
            case SøknadStepId.MEDLEMSKAP:
                return toMedlemskapSøknadsdata(values as MedlemskapFormValues);
            case SøknadStepId.LEGEERKLÆRING:
                return toLegeerklæringSøknadsdata(values as LegeerklæringFormValues);
            default:
                return undefined;
        }
    };
