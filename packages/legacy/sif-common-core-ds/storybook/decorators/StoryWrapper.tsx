import * as React from 'react';
import { IntlProvider } from 'react-intl';
import { commonMessages } from '../../src/i18n/common.messages';
import '../../src/styles/sif-ds-theme.css';
import '../storybook.css';

export interface IntlProviderProps {
    children: React.ReactNode;
}

const StoryWrapper = ({ children }: IntlProviderProps) => {
    React.useEffect(() => {
        window.document.body.className = window.document.body.className + ' sif-ds-theme';
    });

    return (
        <IntlProvider messages={commonMessages.nb} locale="nb">
            <div id="story-wrapper" style={{ maxWidth: '600px', fontSize: '1rem' }}>
                <div style={{ fontSize: '1rem' }}>{children}</div>
            </div>
        </IntlProvider>
    );
};

export default StoryWrapper;
