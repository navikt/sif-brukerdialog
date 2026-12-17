import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import { render, screen } from '@testing-library/react';
import { ReactNode } from 'react';
import { IntlProvider } from 'react-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SøknadAppProvider } from '../SøknadAppProvider';

vi.mock('@sif/appstatus-react-ds', () => ({
    AppStatusWrapper: ({ unavailableContentRenderer }: { unavailableContentRenderer: () => ReactNode }) =>
        unavailableContentRenderer(),
}));

const renderUtilgjengeligSøknad = (unavailableContent?: ReactNode) =>
    render(
        <IntlProvider locale="nn" messages={{ ...sifSoknadUiMessages.nn, 'application.title': 'Søknad om pleiepengar' }}>
            <SøknadAppProvider
                applicationKey="test"
                appStatusConfig={{ sanityConfig: { projectId: 'test', dataset: 'test' }, unavailableContent }}>
                <div>Skjema</div>
            </SøknadAppProvider>
        </IntlProvider>,
    );

describe('Når søknaden er utilgjengelig', () => {
    beforeEach(() => {
        vi.stubGlobal('appSettings', { APP_VERSION: 'prod' });
    });
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it('viser appens tittel og melding med papirlenke i stedet for standardmeldingen', () => {
        const url = 'https://www.nav.no/start/soknad-pleiepenger';
        renderUtilgjengeligSøknad(<a href={url}>Papirskjema</a>);

        expect(screen.getByRole('heading', { name: 'Søknad om pleiepengar' })).toBeTruthy();
        expect(screen.getByRole('link', { name: 'Papirskjema' }).getAttribute('href')).toBe(url);
        expect(screen.queryByText('Søknaden er dessverre ikkje tilgjengeleg')).toBeNull();
    });

    it('viser standardmeldingen uten papirlenke når ingen lenke er konfigurert', () => {
        renderUtilgjengeligSøknad();

        expect(screen.getByText('Søknaden er dessverre ikkje tilgjengeleg')).toBeTruthy();
        expect(screen.queryByRole('link', { name: 'Papirskjema' })).toBeNull();
    });
});
