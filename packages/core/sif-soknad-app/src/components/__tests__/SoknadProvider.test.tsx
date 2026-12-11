import { Button } from '@navikt/ds-react';
import {
    hentYtelseMellomlagring,
    oppdaterYtelseMellomlagring,
    slettYtelseMellomlagring,
} from '@sif/api/k9-brukerdialog-prosessering';
import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import { createGrunnlagHash } from '@sif/utils';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Component, ReactNode, useState } from 'react';
import { IntlProvider } from 'react-intl';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAvbryt } from '../../hooks/useAvbryt';
import { useMellomlagring } from '../../hooks/useMellomlagring';
import { StepDefinition } from '../../types';
import { SøknadProvider } from '../SoknadProvider';
import { SøknadStepContext } from '../SøknadStepContext';

vi.mock('@sif/apm', () => ({ appLogger: { logException: vi.fn() } }));

vi.mock('@sif/api/k9-brukerdialog-prosessering', () => ({
    hentYtelseMellomlagring: vi.fn(),
    oppdaterYtelseMellomlagring: vi.fn(),
    slettYtelseMellomlagring: vi.fn(),
}));

const LocationDisplay = () => {
    const { pathname } = useLocation();
    return <div data-testid="location">{pathname}</div>;
};

const MellomlagreSteg = ({ stepId }: { stepId?: string }) => {
    const { lagre } = useMellomlagring(stepId);
    return <Button onClick={lagre}>Mellomlagre</Button>;
};

const StartSteg = () => (
    <SøknadStepContext.Provider value={{ stepId: 'start', inconsistentStepId: undefined }}>
        <LocationDisplay />
        <MellomlagreSteg />
    </SøknadStepContext.Provider>
);

const renderRouter = (initialPath: string, startSteg: ReactNode = <StartSteg />) =>
    render(
        <IntlProvider locale="nb" messages={sifSoknadUiMessages.nb}>
            <MemoryRouter initialEntries={[initialPath]}>
                <SøknadProvider
                    config={{ start: { route: 'start' }, oppsummering: { route: 'oppsummering' } }}
                    stepOrder={['start', 'oppsummering']}
                    ytelse="PLEIEPENGER_SYKT_BARN"
                    versjon={1}
                    applicationTitle="Test"
                    kvitteringElement={<div>Kvittering</div>}>
                    <Routes>
                        <Route path="/" element={<LocationDisplay />} />
                        <Route path="/soknad/start" element={startSteg} />
                        <Route path="/soknad/oppsummering" element={<Link to="/soknad/start">Endre start</Link>} />
                    </Routes>
                </SøknadProvider>
            </MemoryRouter>
        </IntlProvider>,
    );

describe('SøknadProvider', () => {
    beforeEach(() => {
        vi.mocked(oppdaterYtelseMellomlagring).mockReset();
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({
            versjon: 1,
            resumeStepId: 'start',
            søknadsdata: {},
        });
    });

    it('viser lastesiden mens mellomlagring hentes', () => {
        vi.mocked(hentYtelseMellomlagring).mockReturnValue(new Promise(() => {}));

        renderRouter('/');

        expect(screen.getByTitle('Henter informasjon...')).toBeTruthy();
    });

    it('redirecter fra velkommensiden til mellomlagret steg etter browser-back', async () => {
        renderRouter('/');

        await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/soknad/start'));
    });

    it.each([
        ['fra kontekst', StartSteg],
        ['som eksplisitt argument utenfor kontekst', () => <MellomlagreSteg stepId="start" />],
    ])('gjenopptar steget som ble mellomlagret med steg-ID %s', async (_beskrivelse, TestSteg) => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({
            versjon: 1,
            resumeStepId: 'oppsummering',
            søknadsdata: { start: {} },
        });
        vi.mocked(oppdaterYtelseMellomlagring).mockImplementation(async (_ytelse, blob) => {
            vi.mocked(hentYtelseMellomlagring).mockResolvedValue(blob);
            return undefined;
        });
        const { unmount } = renderRouter('/', <TestSteg />);
        fireEvent.click(await screen.findByRole('link', { name: 'Endre start' }));
        fireEvent.click(screen.getByRole('button', { name: 'Mellomlagre' }));
        await waitFor(() =>
            expect(oppdaterYtelseMellomlagring).toHaveBeenCalledWith(
                'PLEIEPENGER_SYKT_BARN',
                expect.objectContaining({ resumeStepId: 'start' }),
            ),
        );

        unmount();
        renderRouter('/', <TestSteg />);

        expect(await screen.findByRole('button', { name: 'Mellomlagre' })).toBeTruthy();
    });
});

class TestErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
    state = { hasError: false };
    static getDerivedStateFromError() {
        return { hasError: true };
    }
    render() {
        return this.state.hasError ? <div>Feil fanget</div> : this.props.children;
    }
}

const Krasj = (): never => {
    throw new Error('Renderfeil');
};

const VelkomstMedKrasjknapp = () => {
    const [skalKrasje, setSkalKrasje] = useState(false);
    return skalKrasje ? <Krasj /> : <Button onClick={() => setSkalKrasje(true)}>Utløs renderfeil</Button>;
};

const SlettSøknad = () => {
    const { avbryt } = useAvbryt();
    return <Button onClick={avbryt}>Slett søknad</Button>;
};

const renderMedFeil = ({
    config,
    steg,
    velkomst = <LocationDisplay />,
}: {
    config?: Record<string, StepDefinition>;
    steg: ReactNode;
    velkomst?: ReactNode;
}) =>
    render(
        <IntlProvider locale="nb" messages={sifSoknadUiMessages.nb}>
            <TestErrorBoundary>
                <MemoryRouter initialEntries={['/']}>
                    <SøknadProvider
                        config={config ?? { start: { route: 'start' } }}
                        stepOrder={['start']}
                        ytelse="PLEIEPENGER_SYKT_BARN"
                        versjon={1}
                        applicationTitle="Test"
                        kvitteringElement={<div>Kvittering</div>}>
                        <Routes>
                            <Route path="/" element={velkomst} />
                            <Route path="/soknad/start" element={steg} />
                        </Routes>
                    </SøknadProvider>
                </MemoryRouter>
            </TestErrorBoundary>
        </IntlProvider>,
    );

describe('SøknadProvider — feil med mellomlagring', () => {
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.mocked(slettYtelseMellomlagring)
            .mockReset()
            .mockResolvedValue(undefined as never);
    });

    it('blir på feilsiden ved mislykket sletting og lar brukeren prøve igjen', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({
            versjon: 1,
            resumeStepId: 'start',
            søknadsdata: { ødelagt: true },
        });
        vi.mocked(slettYtelseMellomlagring).mockRejectedValueOnce(new Error('Sletting feilet'));
        const config: Record<string, StepDefinition> = {
            start: {
                route: 'start',
                isIncluded: (søknadsdata) => {
                    if ('ødelagt' in søknadsdata) throw new Error('Ugyldig søknadsdata');
                    return true;
                },
            },
        };
        renderMedFeil({ config, steg: <LocationDisplay /> });

        const startPåNytt = await screen.findByRole('button', { name: 'Start på nytt' });
        fireEvent.click(startPåNytt);
        expect((await screen.findByRole('alert')).textContent).toContain('prøv igjen litt senere');
        expect(screen.queryByTestId('location')).toBeNull();

        fireEvent.click(startPåNytt);
        expect((await screen.findByTestId('location')).textContent).toBe('/');
    });

    it('lar bruker starte på nytt når et steg krasjer med mellomlagret data', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({ versjon: 1, resumeStepId: 'start', søknadsdata: {} });
        renderMedFeil({ steg: <Krasj /> });

        expect(await screen.findByRole('button', { name: 'Start på nytt' })).toBeTruthy();
    });

    it('sender feilen på velkomstsiden videre etter at en gjenopptatt søknad er slettet', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({ versjon: 1, resumeStepId: 'start', søknadsdata: {} });
        renderMedFeil({ steg: <SlettSøknad />, velkomst: <VelkomstMedKrasjknapp /> });

        fireEvent.click(await screen.findByRole('button', { name: 'Slett søknad' }));
        fireEvent.click(await screen.findByRole('button', { name: 'Utløs renderfeil' }));

        expect(await screen.findByText('Feil fanget')).toBeTruthy();
    });

    it('sender feilen videre når bruker ikke har mellomlagring', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({});
        render(
            <IntlProvider locale="nb" messages={sifSoknadUiMessages.nb}>
                <TestErrorBoundary>
                    <MemoryRouter initialEntries={['/']}>
                        <SøknadProvider
                            config={{ start: { route: 'start' } }}
                            stepOrder={['start']}
                            ytelse="PLEIEPENGER_SYKT_BARN"
                            versjon={1}
                            applicationTitle="Test"
                            kvitteringElement={<div>Kvittering</div>}>
                            <Krasj />
                        </SøknadProvider>
                    </MemoryRouter>
                </TestErrorBoundary>
            </IntlProvider>,
        );

        expect(await screen.findByText('Feil fanget')).toBeTruthy();
    });
});

describe('SøknadProvider — mellomlagringGrunnlag', () => {
    const renderMedGrunnlag = (grunnlag?: Record<string, unknown>) =>
        render(
            <IntlProvider locale="nb" messages={sifSoknadUiMessages.nb}>
                <MemoryRouter initialEntries={['/']}>
                    <SøknadProvider
                        config={{ start: { route: 'start' } }}
                        stepOrder={['start']}
                        ytelse="PLEIEPENGER_SYKT_BARN"
                        versjon={1}
                        applicationTitle="Test"
                        mellomlagringGrunnlag={grunnlag}
                        kvitteringElement={<div>Kvittering</div>}>
                        <Routes>
                            <Route path="/" element={<LocationDisplay />} />
                            <Route path="/soknad/start" element={<LocationDisplay />} />
                        </Routes>
                    </SøknadProvider>
                </MemoryRouter>
            </IntlProvider>,
        );

    beforeEach(() => {
        vi.mocked(slettYtelseMellomlagring)
            .mockReset()
            .mockResolvedValue(undefined as never);
    });

    it('gjenopptar når grunnlaget er uendret', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({
            versjon: 1,
            resumeStepId: 'start',
            søknadsdata: {},
            grunnlagHash: await createGrunnlagHash({ antallBarn: 1 }),
        });
        renderMedGrunnlag({ antallBarn: 1 });

        await waitFor(() => expect(screen.getByTestId('location').textContent).toBe('/soknad/start'));
        expect(slettYtelseMellomlagring).not.toHaveBeenCalled();
    });

    it('forkaster og sletter mellomlagring når grunnlaget er endret', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({
            versjon: 1,
            resumeStepId: 'start',
            søknadsdata: {},
            grunnlagHash: await createGrunnlagHash({ antallBarn: 0 }),
        });
        renderMedGrunnlag({ antallBarn: 1 });

        await waitFor(() => expect(slettYtelseMellomlagring).toHaveBeenCalled());
        expect(screen.getByTestId('location').textContent).toBe('/');
    });

    it('forkaster og sletter mellomlagring med hash når appen ikke lenger sender grunnlag', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({
            versjon: 1,
            resumeStepId: 'start',
            søknadsdata: {},
            grunnlagHash: await createGrunnlagHash({ antallBarn: 1 }),
        });
        renderMedGrunnlag();

        await waitFor(() => expect(slettYtelseMellomlagring).toHaveBeenCalled());
        expect(screen.getByTestId('location').textContent).toBe('/');
    });

    it('forkaster mellomlagring uten hash når appen sender grunnlag', async () => {
        vi.mocked(hentYtelseMellomlagring).mockResolvedValue({ versjon: 1, resumeStepId: 'start', søknadsdata: {} });
        renderMedGrunnlag({ antallBarn: 1 });

        await waitFor(() => expect(slettYtelseMellomlagring).toHaveBeenCalled());
        expect(screen.getByTestId('location').textContent).toBe('/');
    });
});
