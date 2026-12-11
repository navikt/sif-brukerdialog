import { Box } from '@navikt/ds-react';
import type { ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

/** Fritekst fra bruker vises som sitat og beholder linjeskift */
export const FritekstSvar = ({ children }: Props) => (
    <Box
        as="blockquote"
        marginBlock="space-8"
        paddingInline="space-12 space-0"
        borderWidth="0 0 0 2"
        borderColor="neutral"
        style={{ marginInline: 0, fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>
        {children}
    </Box>
);
