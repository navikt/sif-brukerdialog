import { BodyLong, List, ReadMore, VStack } from '@navikt/ds-react';
import { ApiError, ApiErrorType, getInvalidParametersFromApiError, InvalidParameterViolation } from '@sif/api';
import { SøknadSubmitErrorAlert } from '@sif/soknad-app';

/** Tekstene er hentet ordrett fra v1, som bare hadde bokmål */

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

const Feilmelding = ({ invalidParameter }: { invalidParameter: InvalidParameterViolation }) => {
    const { reason, parameterName } = invalidParameter;

    if (reason.includes('tillatt pattern')) {
        const tegn = reason.split('matcher')[0];
        switch (getFeltFraValideringsfeil(invalidParameter)) {
            case HåndterteFeilFelter.REGNSKAPSFØRER_TLF:
                return (
                    <>
                        <List>
                            <List.Item>Telefonnummeret til regnskapsføreren din inneholder ugyldige tegn.</List.Item>
                            <List.Item>Tekst med ugyldige tegn: {tegn}</List.Item>
                        </List>
                        <p>
                            Dette kan skje hvis du kopierer telefonnummeret fra et annet sted og limer det inn i
                            søknaden, da kan det komme med tegn som ikke er den del av telefonnummeret.
                        </p>
                        <p>
                            Gå tilbake til steg 3 i søknaden, og skriv inn telefonnummeret uten å kopiere det fra et
                            annet sted.
                        </p>
                    </>
                );
            case HåndterteFeilFelter.REGNSKAPSFØRER_NAVN:
                return (
                    <>
                        <List>
                            <List.Item>Navnet til regnskapsføreren din inneholder ugyldige tegn.</List.Item>
                            <List.Item>Tekst med ugyldige tegn: {tegn}</List.Item>
                        </List>
                        <p>
                            Dette kan skje hvis du kopierer teksten fra et annet sted og limer det inn i søknaden, da
                            kan det komme med tegn som ikke er den del av navnet.
                        </p>
                        <p>
                            Gå tilbake til steg 3 i søknaden, og skriv inn navnet uten å kopiere det fra et annet sted.
                        </p>
                    </>
                );
            case HåndterteFeilFelter.ENDRING_BEGRUNNELSE:
                return (
                    <>
                        <List>
                            <List.Item>
                                Informasjonen for hva som har endret seg i din virksomhet inneholder ugyldige tegn.
                            </List.Item>
                            <List.Item>Tekst med ugyldige tegn: {tegn}</List.Item>
                        </List>
                        <p>
                            Dette kan skje hvis du kopierer teksten fra et annet sted og limer det inn i søknaden, da
                            kan det komme med tegn som ikke er gyldige.
                        </p>
                        <p>
                            Gå tilbake til steg 3 i søknaden, og kontroller feltet, eventuelt skriv inn informasjonen på
                            nytt.
                        </p>
                    </>
                );
            case undefined:
                break;
        }
    }
    return (
        <>
            <p>Søknaden din inneholder ugyldig informasjon.</p>
            <List>
                <List.Item>
                    Når du selv skriver inn tekst i et felt i søknaden, kan noen tegn være ugyldige ut fra informasjonen
                    vi ber om. Dette skjer vanligvis hvis du kopierer og limer inn tekst fra andre steder, da kan det
                    komme med tegn som ikke hører til teksten. Du fikser dette ved å skrive inn teksten på ny, uten å
                    kopiere den fra et annet sted.
                </List.Item>
                <List.Item>
                    Hvis du har brukt tilbakeknappen i nettleseren, kan du ha gitt svar som ikke lar seg kombinere. Du
                    fikser dette ved å gå tilbake i søknaden og bruke den blå &quot;fortsett&quot;-knappen gjennom de
                    ulike stegene i søknaden. Da vil du få en feilmelding hvis svarene dine ikke lar seg kombinere, og
                    kan rette opp feilen.
                </List.Item>
            </List>
            <p>
                Hvis du har sjekket dette, og fortsatt ikke kommer videre, ber vi deg kontakte oss på{' '}
                <span style={{ whiteSpace: 'nowrap' }}>55 55 33 33</span> for videre veiledning.
            </p>
            <ReadMore header="Detaljert info (teknisk)">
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
                    Oops, noe gikk galt - vennligst prøv på nytt. Hvis feilen fortsetter kan du prøve på nytt om litt.
                </BodyLong>
                {førsteFeil && <Feilmelding invalidParameter={førsteFeil} />}
            </VStack>
        </SøknadSubmitErrorAlert>
    );
};
