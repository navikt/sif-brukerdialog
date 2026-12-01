import { hentYtelseMellomlagring } from '@sif/api/k9-brukerdialog-prosessering';
import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useSøknadSendt } from '../../hooks/useSøknadSendt';
import { KVITTERING_PATH } from '../../utils/routeUtils';
import { SøknadProvider } from '../SoknadProvider';
import { SøknadStepGuard } from '../SøknadStepGuard';

vi.mock('@sif/api/k9-brukerdialog-prosessering', () => ({
    hentYtelseMellomlagring: vi.fn(),
    oppdaterYtelseMellomlagring: vi.fn().mockResolvedValue(undefined),
    slettYtelseMellomlagring: vi.fn().mockResolvedValue(undefined),
}));

const Location = () => <div data-testid="location">{useLocation().pathname}</div>;

/** Simulerer at bruker havner tilbake på et steg etter innsending (browser back). */
const TilbakeTilSteg = () => {
    const navigate = useNavigate();
    return (
        <button type="button" onClick={() => navigate('/soknad/start')}>
            Tilbake til steg
        </button>
    );
};

const OppsummeringMock = () => {
    const { onSøknadSendt } = useSøknadSendt();
    return (
        <>
            <Location />
            <button type="button" onClick={() => onSøknadSendt()}>
                Send inn
            </button>
        </>
    );
};

const renderApp = (initialPath: string) =>
    render(
        <IntlProvider locale="nb" messages={sifSoknadUiMessages.nb}>
            <MemoryRouter initialEntries={[initialPath]}>
                <SøknadProvider
                    config={{ start: { route: 'start' } }}
                    stepOrder={['start']}
                    ytelse="PLEIEPENGER_SYKT_BARN"
                    versjon={1}
                    applicationTitle="Test"
                    kvitteringElement={
                        <>
                            <Location />
                            <div>Søknaden er sendt</div>
                            <TilbakeTilSteg />
                        </>
                    }>
                    <Routes>
                        <Route path="/" element={<Location />} />
                        <Route path="/soknad" element={<SøknadStepGuard basePath="/soknad" />}>
                            <Route path="start" element={<OppsummeringMock />} />
                        </Route>
                    </Routes>
                </SøknadProvider>
            </MemoryRouter>
        </IntlProvider>,
    );

describe('Kvitteringsrute', () => {
    beforeEach(() => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({
            versjon: 1,
            resumeStepId: 'start',
            søknadsdata: {},
        });
    });

    it('viser kvitteringen på KVITTERING_PATH etter innsending', async () => {
        renderApp('/soknad/start');

        await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/soknad/start'));

        fireEvent.click(screen.getByRole('button', { name: 'Send inn' }));

        await waitFor(() => expect(screen.getByText('Søknaden er sendt')).toBeTruthy());
        expect(screen.getByTestId('location').textContent).toBe(KVITTERING_PATH);
    });

    it('sender bruker tilbake til kvitteringen ved navigering til et steg etter innsending', async () => {
        renderApp('/soknad/start');

        await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/soknad/start'));
        fireEvent.click(screen.getByRole('button', { name: 'Send inn' }));
        await waitFor(() => expect(screen.getByText('Søknaden er sendt')).toBeTruthy());

        fireEvent.click(screen.getByRole('button', { name: 'Tilbake til steg' }));

        await waitFor(() => expect(screen.getByTestId('location').textContent).toBe(KVITTERING_PATH));
        expect(screen.getByText('Søknaden er sendt')).toBeTruthy();
    });

    it('viser ikke kvitteringen ved direkte URL når søknaden ikke er sendt', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({});

        renderApp(KVITTERING_PATH);

        await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/'));
        expect(screen.queryByText('Søknaden er sendt')).toBeNull();
    });
});
