import type { søknadsdataToSøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { BodyShort, Box, VStack } from '@navikt/ds-react';
import type { ReactNode } from 'react';

export type Dto = NonNullable<ReturnType<typeof søknadsdataToSøknadDTO>>;

/** Tilsvarer v1 SummaryList variant="blocks" */
export const Blokker = ({ children }: { children: ReactNode }) => (
    <VStack gap="space-8" marginBlock="space-8 space-0">
        {children}
    </VStack>
);

export const Blokk = ({ tittel, children }: { tittel?: ReactNode; children: ReactNode }) => (
    <Box background="neutral-soft" borderRadius="8" paddingBlock="space-8" paddingInline="space-12">
        {tittel && <BodyShort weight="semibold">{tittel}</BodyShort>}
        <BodyShort as="div">{children}</BodyShort>
    </Box>
);
