import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, Heading, VStack } from '@navikt/ds-react';
import { useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import {
    SøknadStep,
    SøknadStepForm,
    useSendSøknad,
    useSøknadInnsendingPågår,
    useSøknadsdata,
    useStepNavigation,
} from '@sif/soknad-app';
import { MedlemskapSummary, type MedlemskapSummaryData } from '@sif/soknad-forms';
import { AriaLiveRegion, FormLayout, SifAlert, SifInfoCard } from '@sif/soknad-ui/components';
import { useSkyraReloader } from '@sif/surveys';
import { dateToISODate } from '@sif/utils';
import { getCheckedValidator } from '@sif/validation';
import { useForm } from 'react-hook-form';

import { sendSøknad } from '../api/sendSoknad';
import { søknadsdataToSøknadDTO } from '../utils/soknadsdataToSoknadDTO';
import { ApiValidationSummary } from './oppsummering/parts/ApiValidationSummary';
import { ArbeidssituasjonOppsummering } from './oppsummering/parts/ArbeidssituasjonOppsummering';
import { ArbeidstidOppsummering } from './oppsummering/parts/ArbeidstidOppsummering';
import { BarnOppsummering } from './oppsummering/parts/BarnOppsummering';
import type { Dto } from './oppsummering/parts/common';
import { InnsendingFeiletAlert } from './oppsummering/parts/InnsendingFeiletAlert';
import { LegeerklæringOppsummering } from './oppsummering/parts/LegeerklæringOppsummering';
import { NattevåkOgBeredskapOppsummering } from './oppsummering/parts/NattevåkOgBeredskapOppsummering';
import { OmsorgstilbudOppsummering } from './oppsummering/parts/OmsorgstilbudOppsummering';
import { SøkerOppsummering } from './oppsummering/parts/SøkerOppsummering';
import { TidsromOppsummering } from './oppsummering/parts/TidsromOppsummering';
import { validateSøknadDTO } from './oppsummering/validateSoknadDTO';
enum FormFields {
    bekrefterOpplysninger = 'bekrefterOpplysninger',
}

interface FormValues {
    [FormFields.bekrefterOpplysninger]: boolean;
}

const { Checkbox } = createSifFormComponents<FormValues>();

const toMedlemskapSummaryData = (medlemskap: Dto['medlemskap']): MedlemskapSummaryData => ({
    ...medlemskap,
    utenlandsoppholdSiste12Mnd: medlemskap.utenlandsoppholdSiste12Mnd.map(
        ({ fraOgMed, tilOgMed, ...opphold }) => ({
            ...opphold,
            fraOgMed: dateToISODate(fraOgMed),
            tilOgMed: dateToISODate(tilOgMed),
        }),
    ),
    utenlandsoppholdNeste12Mnd: medlemskap.utenlandsoppholdNeste12Mnd.map(
        ({ fraOgMed, tilOgMed, ...opphold }) => ({
            ...opphold,
            fraOgMed: dateToISODate(fraOgMed),
            tilOgMed: dateToISODate(tilOgMed),
        }),
    ),
});

export const OppsummeringSteg = () => {
    useSkyraReloader();
    const stepId = SøknadStepId.OPPSUMMERING;
    const { søker } = useAppContext();
    const søknadsdata = useSøknadsdata<Søknadsdata>();
    const { locale } = useAppIntl();
    const { navigateToStep } = useStepNavigation();
    const { validateField } = useSifValidate('oppsummeringForm');

    const dto = søknadsdataToSøknadDTO({ søker, søknadsdata, språk: locale });
    const apiValidationErrors = dto ? validateSøknadDTO(dto) : [];
    const harApiValidationErrors = apiValidationErrors.length > 0;
    const omBarnet = søknadsdata[SøknadStepId.OPPLYSNINGER_OM_BARNET];
    const fødselsattester = omBarnet?.type === 'annetBarnUtenFnr' ? omBarnet.fødselsattest : [];
    const legeerklæring = søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg ?? [];
    const vedleggIder = [...fødselsattester, ...legeerklæring].map((vedlegg) => vedlegg.id);
    const { data: manglendeVedleggIder = [], isFetching: sjekkerVedlegg } = useManglendeVedlegg(vedleggIder);
    const harManglendeVedlegg = manglendeVedleggIder.length > 0;
    const kanSendeInn =
        dto !== undefined &&
        omBarnet !== undefined &&
        !harApiValidationErrors &&
        !sjekkerVedlegg &&
        !harManglendeVedlegg;

    const methods = useForm<FormValues>();
    const { sendSøknad: send, sendSøknadError } = useSendSøknad(sendSøknad);
    const innsendingPågår = useSøknadInnsendingPågår();

    const onSubmit = (values: FormValues) => {
        if (kanSendeInn) {
            send({ ...dto, harBekreftetOpplysninger: values.bekrefterOpplysninger });
        }
    };

    return (
        <SøknadStep stepId={stepId}>
            <FormLayout.Guide>
                <AppText id="oppsummeringSteg.info" />
            </FormLayout.Guide>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                isFinalSubmit={true}
                submitDisabled={!kanSendeInn}>
                <FormLayout.Content>
                    {(!dto || !omBarnet) && (
                        <SifInfoCard variant="error">
                            <VStack gap="space-8">
                                <Heading level="2" size="small">
                                    <AppText id="oppsummeringSteg.feil.tittel" />
                                </Heading>
                                <BodyLong>
                                    <AppText id="oppsummeringSteg.feil.innhold" />
                                </BodyLong>
                            </VStack>
                        </SifInfoCard>
                    )}
                    {dto && omBarnet && (
                        <>
                            <ApiValidationSummary errors={apiValidationErrors} />
                            <FormLayout.Summary>
                                <SøkerOppsummering søker={søker} />
                                <BarnOppsummering
                                    dto={dto}
                                    omBarnet={omBarnet}
                                    manglendeVedleggIder={manglendeVedleggIder}
                                />
                                <TidsromOppsummering dto={dto} />
                                <ArbeidssituasjonOppsummering dto={dto} søknadsdata={søknadsdata} />
                                <ArbeidstidOppsummering dto={dto} />
                                <OmsorgstilbudOppsummering dto={dto} />
                                <NattevåkOgBeredskapOppsummering søknadsdata={søknadsdata} />
                                <MedlemskapSummary
                                    medlemskap={toMedlemskapSummaryData(dto.medlemskap)}
                                    onEdit={() => navigateToStep(SøknadStepId.MEDLEMSKAP)}
                                />
                                <LegeerklæringOppsummering
                                    vedlegg={legeerklæring}
                                    manglendeVedleggIder={manglendeVedleggIder}
                                />
                            </FormLayout.Summary>
                        </>
                    )}
                    <VStack gap="space-4">
                        <Checkbox
                            name={FormFields.bekrefterOpplysninger}
                            disabled={innsendingPågår}
                            validate={validateField(FormFields.bekrefterOpplysninger, getCheckedValidator())}>
                            <AppText id="oppsummeringSteg.bekrefterOpplysninger.label" />
                        </Checkbox>
                    </VStack>
                    <AriaLiveRegion visible={!harApiValidationErrors && harManglendeVedlegg} politeness="polite">
                        <SifAlert variant="error">
                            <AppText
                                id="oppsummeringSteg.vedlegg.feil"
                                values={{ antall: manglendeVedleggIder.length }}
                            />
                        </SifAlert>
                    </AriaLiveRegion>
                    {sendSøknadError && <InnsendingFeiletAlert error={sendSøknadError} />}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
