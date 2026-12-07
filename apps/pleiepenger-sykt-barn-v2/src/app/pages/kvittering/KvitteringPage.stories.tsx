import type { Meta, StoryObj } from '@storybook/react-vite';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../../../mock/devAppSettings';
import { applicationIntlMessages } from '../../i18n';
import { KvitteringPageContent } from './KvitteringPage';

const meta: Meta<typeof KvitteringPageContent> = {
    title: 'Pages/KvitteringPage',
    component: KvitteringPageContent,
    decorators: [
        (Story) => {
            if (!document.getElementById('nav:appSettings')) {
                const script = document.createElement('script');
                script.type = 'text/json';
                script.id = 'nav:appSettings';
                script.textContent = JSON.stringify(getDevAppSettings());
                document.head.appendChild(script);
            }
            return (
                <IntlProvider locale="nb" messages={applicationIntlMessages.nb}>
                    <MemoryRouter>
                        <Story />
                    </MemoryRouter>
                </IntlProvider>
            );
        },
    ],
};

export default meta;

export const MedArbeidsgivere: StoryObj<typeof KvitteringPageContent> = {
    args: { visArbeidsgiverinfo: true },
};

export const UtenArbeidsgivere: StoryObj<typeof KvitteringPageContent> = {
    args: { visArbeidsgiverinfo: false },
};
