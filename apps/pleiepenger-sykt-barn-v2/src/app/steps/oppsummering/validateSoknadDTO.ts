import type { AppMessageKeys } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { durationToDecimalDuration, type ISODate, ISODurationToDuration, summarizeDurations } from '@sif/utils';

import { søkerKunHelgedager } from '../søknadsperiode/søknadsperiodeValidation';

export interface ApiValidationError {
    stepId: SøknadStepId;
    messageKey: AppMessageKeys;
}

type ValidationData = Omit<
    Pick<
        pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknadWritable,
        'fraOgMed' | 'tilOgMed' | 'omsorgstilbud' | 'nattevåk' | 'beredskap' | 'selvstendigNæringsdrivende'
    >,
    'fraOgMed' | 'tilOgMed'
> & {
    fraOgMed: ISODate;
    tilOgMed: ISODate;
};

const isOmsorgstilbudValid = (omsorgstilbud: pleiepengerSyktBarnSoknad.Omsorgstilbud): boolean => {
    if (omsorgstilbud.erLiktHverUke) {
        const timer = durationToDecimalDuration(
            summarizeDurations(
                Object.values(omsorgstilbud.ukedager ?? {}).map((tid) =>
                    tid ? ISODurationToDuration(tid) : undefined,
                ),
            ),
        );
        return timer > 0 && timer <= 37.5;
    }
    return omsorgstilbud.erLiktHverUke !== false || (omsorgstilbud.enkeltdager?.length ?? 0) > 0;
};

export const validateSøknadDTO = (dto: ValidationData): ApiValidationError[] => {
    const errors: ApiValidationError[] = [];

    if (søkerKunHelgedager(dto.fraOgMed, dto.tilOgMed)) {
        errors.push({
            stepId: SøknadStepId.SOKNADSPERIODE,
            messageKey: 'oppsummeringSteg.validering.søknadsperiodeKunHelg',
        });
    }
    if (dto.omsorgstilbud && !isOmsorgstilbudValid(dto.omsorgstilbud)) {
        errors.push({
            stepId: SøknadStepId.OMSORGSTILBUD,
            messageKey: 'oppsummeringSteg.validering.omsorgstilbud.ugyldig',
        });
    }
    if ((dto.nattevåk?.tilleggsinformasjon?.length ?? 0) > 1000) {
        errors.push({
            stepId: SøknadStepId.NATTEVÅK_OG_BEREDSKAP,
            messageKey: 'oppsummeringSteg.validering.omsorgstilbud.nattevåkBeskrivelseForLang',
        });
    }
    if ((dto.beredskap?.tilleggsinformasjon?.length ?? 0) > 1000) {
        errors.push({
            stepId: SøknadStepId.NATTEVÅK_OG_BEREDSKAP,
            messageKey: 'oppsummeringSteg.validering.omsorgstilbud.beredskapBeskrivelseForLang',
        });
    }

    const { harInntektSomSelvstendig, virksomhet } = dto.selvstendigNæringsdrivende;
    if (harInntektSomSelvstendig) {
        [virksomhet?.næringsinntekt, virksomhet?.varigEndring?.inntektEtterEndring]
            .filter((inntekt) => (inntekt ?? 0) > 10_000_000)
            .forEach(() =>
                errors.push({
                    stepId: SøknadStepId.ARBEIDSSITUASJON,
                    messageKey: 'oppsummeringSteg.validering.arbeidssituasjon.sn.forHøyInntekt',
                }),
            );
    }

    return errors;
};
