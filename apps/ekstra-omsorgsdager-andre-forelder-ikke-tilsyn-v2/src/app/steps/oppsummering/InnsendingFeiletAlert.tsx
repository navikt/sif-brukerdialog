import { AppText } from '@app/i18n';
import { Heading, List, VStack } from '@navikt/ds-react';
import { ApiError, getInvalidParametersFromApiError } from '@sif/api';
import { SøknadSubmitErrorAlert } from '@sif/soknad-app';
import type { ReactNode } from 'react';

interface Props {
    error: ApiError;
}

export const InnsendingFeiletAlert = ({ error }: Props) => {
    const invalidParameters = getInvalidParametersFromApiError(error);

    if (!invalidParameters?.length) {
        return <SøknadSubmitErrorAlert error={error} />;
    }

    const beskrivelseErUgyldig = invalidParameters.some((parameter) =>
        parameter.parameterName.includes('annenForelder.situasjonBeskrivelse'),
    );

    return (
        <SøknadSubmitErrorAlert error={error}>
            <VStack gap="space-16">
                <Heading level="2" size="small">
                    <AppText id="innsendingFeilet.tittel" />
                </Heading>
                {beskrivelseErUgyldig ? (
                    <List>
                        <List.Item>
                            <AppText id="innsendingFeilet.tekst.situasjonBeskrivelse" />
                        </List.Item>
                    </List>
                ) : (
                    <p>
                        <AppText id="innsendingFeilet.tekst.generell.1" />
                    </p>
                )}
                <p>
                    <AppText id="innsendingFeilet.tekst.generell.2" />
                </p>
                <p>
                    <AppText id="innsendingFeilet.tekst.generell.3" />
                </p>
                <p>
                    <AppText
                        id="innsendingFeilet.tekst.generell.4"
                        values={{
                            Telefon: (children: ReactNode) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>,
                        }}
                    />
                </p>
            </VStack>
        </SøknadSubmitErrorAlert>
    );
};
