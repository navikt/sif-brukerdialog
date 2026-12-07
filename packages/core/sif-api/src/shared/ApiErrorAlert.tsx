import { BodyShort, LocalAlert, ReadMore, VStack } from '@navikt/ds-react';
import { isDevMode } from '@sif/env';

import { ApiError, isApiAxiosError } from './errorHandlers';

interface Props {
    error: ApiError;
    detaljert?: boolean;
}

export const ApiErrorAlert = ({ error, detaljert }: Props) => {
    const visDetaljerHvisSattEllerDev = detaljert === true || (detaljert === undefined && isDevMode());
    return (
        <LocalAlert status="error">
            <LocalAlert.Header>
                <LocalAlert.Title>Det oppstod en feil</LocalAlert.Title>
            </LocalAlert.Header>
            <LocalAlert.Content>
                {isApiAxiosError(error) ? (
                    <VStack gap="space-16">
                        <BodyShort>{error.message}</BodyShort>
                        {visDetaljerHvisSattEllerDev && (
                            <ReadMore header="Vis flere detaljer (kun i dev)">
                                <VStack gap="space-8">
                                    <BodyShort>Type: {error.type}</BodyShort>
                                    <BodyShort>Context: {error.context}</BodyShort>
                                    <BodyShort>Message: {error.message}</BodyShort>
                                    <BodyShort>
                                        Original error: {JSON.stringify(error.originalError.response?.data, null, 2)}
                                    </BodyShort>
                                </VStack>
                            </ReadMore>
                        )}
                    </VStack>
                ) : (
                    <>{error.message}</>
                )}
            </LocalAlert.Content>
        </LocalAlert>
    );
};
