import type { IngenTilgangVeiledning } from '@sif/soknad-ui';
import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { describe, expect, it } from 'vitest';

import { SøknadInitialDataLoader } from '../SøknadInitialDataLoader';

const renderForbidden = (veiledningForSøkereUnder18År?: IngenTilgangVeiledning) =>
    render(
        <IntlProvider locale="nb" messages={sifSoknadUiMessages.nb}>
            <SøknadInitialDataLoader
                applicationTitle="Søknad"
                result={{ status: 'forbidden' }}
                veiledningForSøkereUnder18År={veiledningForSøkereUnder18År}>
                {() => <div>Skjema</div>}
            </SøknadInitialDataLoader>
        </IntlProvider>,
    );

describe('SøknadInitialDataLoader', () => {
    it('viser standard tilgangsside uten veiledningslenker', () => {
        renderForbidden();

        expect(screen.getByText('Du har ikke tilgang til denne siden.')).toBeTruthy();
        expect(screen.queryAllByRole('link')).toHaveLength(0);
    });

    it('viser papirsøknadslenke for søkere under 18 år', () => {
        renderForbidden({
            variant: 'papirsøknad',
            papirsøknadUrl: 'https://www.nav.no/start/soknad-pleiepenger',
        });

        expect(
            screen.getByText(
                'Du har ikke tilgang til denne siden. Hvis du er under 18 år, må en av foreldrene dine eller en foresatt skrive under på søknaden sammen med deg. Du må derfor fylle ut søknaden på papir og sende den i posten.',
            ),
        ).toBeTruthy();
        const link = screen.getByRole('link', { name: 'Her kan du laste ned papirsøknaden' });
        expect(link.getAttribute('href')).toBe('https://www.nav.no/start/soknad-pleiepenger');
        expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it('viser kontaktlenke for søkere under 18 år', () => {
        renderForbidden({ variant: 'kontaktOss' });

        expect(screen.getByText(/må en av foreldrene dine eller en foresatt skrive under på søknaden/)).toBeTruthy();
        expect(screen.getByRole('link', { name: 'kontakt med oss' }).getAttribute('href')).toBe(
            'https://www.nav.no/kontaktoss',
        );
    });
});
