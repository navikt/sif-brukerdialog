import { SifAlert } from '@sif/soknad-ui/components';
import { type ReactNode, useEffect, useRef } from 'react';

interface Props {
    error: { message: string };
    children?: ReactNode;
}

export const SøknadSubmitErrorAlert = ({ error, children }: Readonly<Props>) => {
    const alertRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        alertRef.current?.focus();
    }, [error]);

    return (
        <SifAlert variant="error" ref={alertRef} tabIndex={-1}>
            {children ?? error.message}
        </SifAlert>
    );
};
