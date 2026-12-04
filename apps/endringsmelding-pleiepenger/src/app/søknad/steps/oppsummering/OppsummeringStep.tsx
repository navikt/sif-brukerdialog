import { useSendSøknad, useSøknadContext, useSøknadsdataStatus } from '@app/hooks';
import { useEndreFraOppsummering } from '@app/hooks/useEndreFraOppsummering';
import { useStepConfig } from '@app/hooks/useStepConfig';
import { AppText, useAppIntl } from '@app/i18n';
import { getSøknadStepRoute } from '@app/søknad/config/SøknadRoutes';
import { getStegMedManglendeSvar } from '@app/søknad/config/søknadStepConfig';
import { EndringStepId, StepId } from '@app/søknad/config/StepId';
import actionsCreator from '@app/søknad/context/action/actionCreator';
import SøknadStep from '@app/søknad/SøknadStep';
import { Søknadsdata } from '@app/types';
import { getApiDataFromSøknadsdata, harUkjentArbeidsforholdMenHarIkkeBesvartArbeidstid } from '@app/utils';
import { BodyLong, ErrorSummary, Link, VStack } from '@navikt/ds-react';
import { ErrorSummaryItem } from '@navikt/ds-react/ErrorSummary';
import { getIntlFormErrorHandler, getTypedFormComponents } from '@navikt/sif-common-formik-ds';
import { usePrevious } from '@sif/hooks';
import { SifAlert, SifInfoCard } from '@sif/soknad-ui/components';
import { useSkyraReloader } from '@sif/surveys';
import { getCheckedValidator } from '@sif/validation';
import { useEffect, useRef } from 'react';
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom';

import ArbeidstidOppsummering from './arbeidstid/ArbeidstidOppsummering';
import EndreLenke from './components/EndreLenke';
import EndringerTekstoppsummering from './components/EndringerTekstoppsummering';
import FlereEndringer from './components/FlereEndringer';
import OppsummeringSeksjon from './components/OppsummeringSeksjon';
import LovbestemtFerieOppsummering from './lovbestemt-ferie/LovbestemtFerieOppsummering';
import NyttArbeidsforholdOppsummering from './nytt-arbeidsforhold/NyttArbeidsforholdOppsummering';
import { oppsummeringStepUtils } from './oppsummeringStepUtils';
import TilsynsordningOppsummering from './tilsynsordning/TilsynsordningOppsummering';

enum OppsummeringFormFields {
    harBekreftetOpplysninger = 'harBekreftetOpplysninger',
}

export interface OppsummeringFormValues {
    [OppsummeringFormFields.harBekreftetOpplysninger]: boolean;
}

const { FormikWrapper, Form, ConfirmationCheckbox } = getTypedFormComponents<
    OppsummeringFormFields,
    OppsummeringFormValues
>();

const getInitialValues = (søknadsdata: Søknadsdata): OppsummeringFormValues => ({
    harBekreftetOpplysninger: søknadsdata.oppsummering?.harBekreftetOpplysninger || false,
});

const OppsummeringStep = () => {
    useSkyraReloader();
    const stepId = StepId.OPPSUMMERING;
    const navigate = useNavigate();
    const { text, intl, locale } = useAppIntl();
    const {
        state: { søknadsdata, sak, arbeidsgivere, valgteEndringer, søker, tillattEndringsperiode },
        dispatch,
    } = useSøknadContext();
    const { endre } = useEndreFraOppsummering();

    useEffect(() => {
        dispatch(actionsCreator.setOppsummeringVist());
    }, [dispatch]);

    const { includeBackLink, stepConfig } = useStepConfig(stepId);
    const { hasInvalidSteps } = useSøknadsdataStatus(stepId, stepConfig, arbeidsgivere);
    const { sendSøknad, isSubmitting, sendSøknadError } = useSendSøknad();

    const previousSøknadError = usePrevious(sendSøknadError);
    const sendSøknadErrorSummary = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (previousSøknadError === undefined && sendSøknadError !== undefined) {
            sendSøknadErrorSummary.current?.focus();
        }
    }, [previousSøknadError, sendSøknadError]);

    /** Mellomlagring eller direkte navigasjon kan gi oppsummering med ufullstendig arbeidstid */
    const [stegMedManglendeSvar] = getStegMedManglendeSvar({ søknadsdata, sak, tillattEndringsperiode });
    if (stegMedManglendeSvar) {
        return <Navigate to={getSøknadStepRoute(stegMedManglendeSvar)} replace={true} />;
    }

    const apiData = getApiDataFromSøknadsdata(
        søker.fødselsnummer,
        søknadsdata,
        sak,
        valgteEndringer,
        arbeidsgivere,
        locale,
        tillattEndringsperiode,
    );

    if (!apiData) {
        return <SifAlert variant="error">ApiData er undefined</SifAlert>;
    }

    const {
        arbeidstid,
        lovbestemtFerie,
        tilsynsordning,
        dataBruktTilUtledning: { ukjenteArbeidsforhold },
    } = apiData.ytelse;

    const endringer = oppsummeringStepUtils.getOppsummeringEndringer(apiData.ytelse);
    const { harIngenEndringer } = endringer;
    const harGyldigArbeidstid = oppsummeringStepUtils.erArbeidstidEndringerGyldig(arbeidstid);
    const harFeilPgaManglendeArbeidstidInfo = harUkjentArbeidsforholdMenHarIkkeBesvartArbeidstid(sak, apiData);
    const nyeArbeidsforholdMedBareFerie = oppsummeringStepUtils.getNyeArbeidsforholdMedBareFerie(
        arbeidstid,
        søknadsdata.lovbestemtFerie?.feriedager,
    );
    const harFeilSomHindrerInnsending = harFeilPgaManglendeArbeidstidInfo || nyeArbeidsforholdMedBareFerie.length > 0;
    const nyeArbeidsforhold = oppsummeringStepUtils.getNyeArbeidsforhold(
        sak.arbeidsgivereIkkeISak,
        ukjenteArbeidsforhold,
    );

    const onEndre = (endringStepId: EndringStepId) => {
        if (!isSubmitting) {
            endre(endringStepId);
        }
    };

    return (
        <SøknadStep stepId={stepId} stepConfig={stepConfig} includeBackLink={includeBackLink}>
            <VStack gap="space-24">
                {harIngenEndringer && (
                    <SifInfoCard variant="info">
                        <AppText id="oppsummeringStep.ingenEndringer" />
                    </SifInfoCard>
                )}

                <EndringerTekstoppsummering endringer={endringer} />

                <VStack gap="space-16">
                    {nyeArbeidsforhold.length > 0 && (
                        <OppsummeringSeksjon
                            tittel={text('oppsummeringStep.nyttArbeidsforhold.tittel')}
                            harEndring={true}
                            endreLabel={text('oppsummeringStep.endre.ukjentArbeidsforhold')}
                            onEndre={() =>
                                isSubmitting ? null : navigate(getSøknadStepRoute(StepId.UKJENT_ARBEIDSFOHOLD))
                            }>
                            <NyttArbeidsforholdOppsummering nyeArbeidsforhold={nyeArbeidsforhold} />
                        </OppsummeringSeksjon>
                    )}

                    <OppsummeringSeksjon
                        tittel={text('oppsummeringStep.seksjon.ferie.tittel')}
                        harEndring={endringer.ferie.erEndret}
                        endreLabel={text('oppsummeringStep.seksjon.ferie.endre')}
                        onEndre={() => onEndre(StepId.LOVBESTEMT_FERIE)}>
                        {lovbestemtFerie && <LovbestemtFerieOppsummering lovbestemtFerie={lovbestemtFerie} />}
                    </OppsummeringSeksjon>

                    <OppsummeringSeksjon
                        tittel={text('oppsummeringStep.seksjon.arbeidstid.tittel')}
                        harEndring={endringer.arbeidstid.erEndret}
                        endreLabel={text('oppsummeringStep.seksjon.arbeidstid.endre')}
                        onEndre={() => onEndre(StepId.ARBEIDSTID)}>
                        {arbeidstid && (
                            <ArbeidstidOppsummering
                                arbeidstid={arbeidstid}
                                arbeidsgivere={[...arbeidsgivere, ...sak.arbeidsgivereIkkeISak]}
                                harGyldigArbeidstid={harGyldigArbeidstid}
                            />
                        )}
                    </OppsummeringSeksjon>

                    <OppsummeringSeksjon
                        tittel={text('oppsummeringStep.seksjon.tilsynsordning.tittel')}
                        harEndring={endringer.tilsynsordning.erEndret}
                        endreLabel={text('oppsummeringStep.seksjon.tilsynsordning.endre')}
                        onEndre={() => onEndre(StepId.TILSYNSORDNING)}>
                        {tilsynsordning && (
                            <TilsynsordningOppsummering
                                tilsynsordning={tilsynsordning}
                                søknadsperioder={sak.søknadsperioder}
                            />
                        )}
                    </OppsummeringSeksjon>

                    <FlereEndringer endringer={endringer} onEndre={onEndre} />
                </VStack>

                {harFeilPgaManglendeArbeidstidInfo && (
                    <SifInfoCard variant="error">
                        <BodyLong spacing={false} as="div">
                            <AppText
                                id="oppsummeringStep.manglerArbeidstid"
                                values={{
                                    steg: text('step.ukjentArbeidsforhold.stepTitle'),
                                    Lenke: (txt: string) => (
                                        <Link as={RouterLink} to={getSøknadStepRoute(StepId.UKJENT_ARBEIDSFOHOLD)}>
                                            {txt}
                                        </Link>
                                    ),
                                }}
                            />
                        </BodyLong>
                    </SifInfoCard>
                )}

                {nyeArbeidsforholdMedBareFerie.map((arbeidsforhold) => (
                    <SifInfoCard variant="error" key={arbeidsforhold.organisasjonsnummer}>
                        <BodyLong spacing>{arbeidsforhold.organisasjonsnavn}</BodyLong>
                        <BodyLong spacing>
                            <AppText id="oppsummeringStep.nyttArbeidsforhold.bareFerie" />
                        </BodyLong>
                        <EndreLenke
                            label={text('oppsummeringStep.seksjon.ferie.endre')}
                            onClick={() => onEndre(StepId.LOVBESTEMT_FERIE)}
                        />
                    </SifInfoCard>
                ))}

                {harIngenEndringer || harFeilSomHindrerInnsending ? null : (
                    <FormikWrapper
                        initialValues={getInitialValues(søknadsdata)}
                        onSubmit={(values) => {
                            sendSøknad({
                                ...apiData,
                                harBekreftetOpplysninger:
                                    values[OppsummeringFormFields.harBekreftetOpplysninger] === true,
                            });
                        }}
                        renderForm={() => (
                            <VStack gap="space-32">
                                <Form
                                    formErrorHandler={getIntlFormErrorHandler(intl, 'oppsummeringForm')}
                                    submitDisabled={isSubmitting || hasInvalidSteps || !harGyldigArbeidstid}
                                    includeValidationSummary={true}
                                    submitButtonLabel={text('oppsummeringStep.submit.label')}
                                    isFinalSubmit={true}
                                    submitPending={isSubmitting}
                                    backButtonDisabled={isSubmitting}>
                                    <ConfirmationCheckbox
                                        disabled={isSubmitting || !harGyldigArbeidstid}
                                        label={text('oppsummeringStep.bekrefter.tekst')}
                                        validate={getCheckedValidator()}
                                        name={OppsummeringFormFields.harBekreftetOpplysninger}
                                    />
                                </Form>

                                {sendSøknadError && (
                                    <ErrorSummary ref={sendSøknadErrorSummary}>
                                        <ErrorSummaryItem>{sendSøknadError.message}</ErrorSummaryItem>
                                    </ErrorSummary>
                                )}
                            </VStack>
                        )}
                    />
                )}
            </VStack>
        </SøknadStep>
    );
};

export default OppsummeringStep;
