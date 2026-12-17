import { appLogger } from '@sif/apm';
import { FallbackErrorPage } from '@sif/soknad-ui';
import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import React, { ReactNode } from 'react';
import { IntlProvider } from 'react-intl';

import { decoratorLocaleUtils } from '../utils/decoratorLocaleUtils';
interface State {
    hasError: boolean;
}

export class AppErrorBoundary extends React.Component<{ children: ReactNode }, State> {
    constructor(props: { children: ReactNode }) {
        super(props);
        this.state = { hasError: false };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
        appLogger.logException(error, { componentStack: errorInfo?.componentStack });
    }

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    render() {
        if (this.state.hasError) {
            const locale = decoratorLocaleUtils.getLocaleFromSessionStorage();
            return (
                <IntlProvider locale={locale} messages={sifSoknadUiMessages[locale]}>
                    <FallbackErrorPage />
                </IntlProvider>
            );
        }
        return this.props.children;
    }
}
