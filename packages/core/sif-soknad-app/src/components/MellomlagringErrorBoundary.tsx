import { appLogger } from '@sif/apm';
import { MellomlagringErrorPage } from '@sif/soknad-ui';
import { Component, ErrorInfo, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

import { useSøknadStepFormContext } from '../consistency/SøknadStepFormContext';
import { useSøknadAppContext } from '../context/SøknadAppContext';

interface Props {
    applicationTitle: string;
    /** Avgjør om brukeren har mellomlagring som kan slettes. Ellers sendes feilen videre. */
    harMellomlagring: () => boolean;
    slettMellomlagring: () => Promise<void>;
    onStartetPåNytt: () => void;
    children: ReactNode;
}

interface State {
    error: unknown;
    hasError: boolean;
}

/**
 * Fanger renderfeil i søknaden når brukeren har mellomlagring, og lar brukeren
 * starte på nytt med tomt skjema. Uten mellomlagring kastes feilen videre til AppErrorBoundary.
 */
export class MellomlagringErrorBoundary extends Component<Props, State> {
    state: State = { error: undefined, hasError: false };

    static getDerivedStateFromError(error: unknown): State {
        return { error, hasError: true };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        if (this.props.harMellomlagring()) {
            appLogger.logException(error, { componentStack: errorInfo?.componentStack });
        }
    }

    private reset = () => {
        this.props.onStartetPåNytt();
        this.setState({ error: undefined, hasError: false });
    };

    render() {
        if (!this.state.hasError) {
            return this.props.children;
        }
        if (!this.props.harMellomlagring()) {
            throw this.state.error;
        }
        return (
            <StartPåNytt
                applicationTitle={this.props.applicationTitle}
                slettMellomlagring={this.props.slettMellomlagring}
                onReset={this.reset}
            />
        );
    }
}

const StartPåNytt = ({
    applicationTitle,
    slettMellomlagring,
    onReset,
}: Pick<Props, 'applicationTitle' | 'slettMellomlagring'> & { onReset: () => void }) => {
    const { store } = useSøknadAppContext();
    const { clearAllFormValues } = useSøknadStepFormContext();
    const navigate = useNavigate();

    const startPåNytt = async () => {
        await slettMellomlagring();
        store.getState().reset();
        clearAllFormValues();
        navigate('/', { replace: true });
        onReset();
    };

    return <MellomlagringErrorPage applicationTitle={applicationTitle} onStartPåNytt={startPåNytt} />;
};
