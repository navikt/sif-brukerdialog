import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, List, ReadMore, VStack } from '@navikt/ds-react';
import { ApiError, ApiErrorType, getInvalidParametersFromApiError, InvalidParameterViolation } from '@sif/api';
import { SøknadSubmitErrorAlert } from '@sif/soknad-app';

enum HåndterteFeilFelter {
    REGNSKAPSFØRER_TLF = 'regnskapsførerTlf',
    REGNSKAPSFØRER_NAVN = 'regnskapsførerNavn',
    ENDRING_BEGRUNNELSE = 'endringBegrunnelse',
}

const getFeltFraValideringsfeil = (feil: InvalidParameterViolation): HåndterteFeilFelter | undefined => {
    if (!feil.parameterName.includes('selvstendigNæringsdrivende')) {
        return undefined;
    }
    return Object.values(HåndterteFeilFelter).find((felt) => feil.parameterName.includes(felt));
};

const FeltFeil = ({ felt, tegn }: { felt: HåndterteFeilFelter; tegn: string }) => (
    <>
        <List>
            <List.Item>
                <AppText id={`oppsummeringSteg.innsendingFeilet.${felt}.feil`} />
            </List.Item>
            <List.Item>
                <AppText id="oppsummeringSteg.innsendingFeilet.ugyldigeTegn" values={{ tegn }} />
            </List.Item>
        </List>
        <p>
            <AppText id={`oppsummeringSteg.innsendingFeilet.${felt}.årsak`} />
        </p>
        <p>
            <AppText id={`oppsummeringSteg.innsendingFeilet.${felt}.løsning`} />
        </p>
    </>
);

const Feilmelding = ({ invalidParameter }: { invalidParameter: InvalidParameterViolation }) => {
    const { text } = useAppIntl();
    const { reason, parameterName } = invalidParameter;
    const felt = reason.includes('tillatt pattern') ? getFeltFraValideringsfeil(invalidParameter) : undefined;

    if (felt) {
        return <FeltFeil felt={felt} tegn={reason.split('matcher')[0]} />;
    }
    return (
        <>
            <p>
                <AppText id="oppsummeringSteg.innsendingFeilet.ugyldig.intro" />
            </p>
            <List>
                <List.Item>
                    <AppText id="oppsummeringSteg.innsendingFeilet.ugyldig.tegn" />
                </List.Item>
                <List.Item>
                    <AppText id="oppsummeringSteg.innsendingFeilet.ugyldig.tilbakeknapp" />
                </List.Item>
            </List>
            <p>
                <AppText
                    id="oppsummeringSteg.innsendingFeilet.ugyldig.kontakt"
                    values={{ telefon: <span style={{ whiteSpace: 'nowrap' }}>55 55 33 33</span> }}
                />
            </p>
            <ReadMore header={text('oppsummeringSteg.innsendingFeilet.teknisk.tittel')}>
                <p style={{ wordBreak: 'break-word' }}>{parameterName}</p>
                <p style={{ wordBreak: 'break-word' }}>{reason}</p>
            </ReadMore>
        </>
    );
};

export const InnsendingFeiletAlert = ({ error }: { error: ApiError }) => {
    const invalidParameters =
        error.type === ApiErrorType.ZodValidationError ? undefined : getInvalidParametersFromApiError(error);
    const førsteFeil = invalidParameters?.[0];

    return (
        <SøknadSubmitErrorAlert error={error}>
            <VStack gap="space-16">
                <BodyLong spacing={false}>
                    <AppText id="oppsummeringSteg.innsendingFeilet.generell" />
                </BodyLong>
                {førsteFeil && <Feilmelding invalidParameter={førsteFeil} />}
            </VStack>
        </SøknadSubmitErrorAlert>
    );
};
