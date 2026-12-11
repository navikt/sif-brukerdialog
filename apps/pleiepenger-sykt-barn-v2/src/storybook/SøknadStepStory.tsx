import { sifApiQueryKeys } from '@sif/api';
import type { Arbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { mockRegistrertBarn, mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { PleiepengerSyktBarnApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadProvider, useSøknadAppContext } from '@sif/soknad-app';
import { createISODate, createISODuration } from '@sif/utils';
import { useQueryClient } from '@tanstack/react-query';
import { ReactElement, useEffect, useRef } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { getDevAppSettings } from '../../mock/devAppSettings';
import { AppContextProvider } from '../app/context/AppContext';
import { applicationIntlMessages } from '../app/i18n';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '../app/setup/constants';
import { søknadStepConfig, søknadStepOrder } from '../app/setup/soknadStepConfig';
import type { Søknadsdata } from '../app/types/Soknadsdata';
import { SøknadStepId } from '../app/types/SoknadStepId';

export const storyFraOgMed = createISODate('2026-12-01');
export const storyTilOgMed = createISODate('2026-12-08');

export const storySøknadsdata: Søknadsdata = {
    harForståttRettigheterOgPlikter: true,
    [SøknadStepId.OPPLYSNINGER_OM_BARNET]: {
        type: 'registrertBarn',
        registrertBarn: mockRegistrertBarn,
    },
    [SøknadStepId.SOKNADSPERIODE]: {
        fraOgMed: storyFraOgMed,
        tilOgMed: storyTilOgMed,
        utenlandsoppholdIPerioden: {
            skalOppholdeSegIUtlandetIPerioden: false,
            opphold: [],
        },
        ferieuttakIPerioden: {
            skalTaUtFerieIPerioden: false,
            ferieuttak: [],
        },
    },
    [SøknadStepId.ARBEIDSSITUASJON]: {
        arbeidsgivere: [
            {
                id: 'story-arbeidsgiver',
                navn: 'Arbeidsgivansen AS',
                organisasjonsnummer: '999999999',
                erAnsatt: true,
                timerPerUke: createISODuration('PT37H30M'),
                ansettelsesperioder: [{ ansattFom: createISODate('2026-01-01') }],
            },
        ],
        frilans: { harInntektSomFrilanser: false },
        selvstendig: { harInntektSomSelvstendig: false },
        omsorgsstønad: { mottarOmsorgsstønad: false },
        fosterhjemsgodtgjørelse: { mottarFosterhjemsgodtgjørelse: false },
        opptjeningIUtlandet: [],
        utenlandskNæring: [],
    },
    [SøknadStepId.ARBEIDSTID]: {
        arbeidsgivere: [
            {
                arbeidsgiverId: 'story-arbeidsgiver',
                arbeidIPeriode: { type: 'ARBEIDER_VANLIG' },
            },
        ],
    },
    [SøknadStepId.OMSORGSTILBUD]: {
        svarFortid: 'NEI',
    },
    [SøknadStepId.NATTEVÅK_OG_BEREDSKAP]: {
        nattevåk: { harNattevåk: false },
        beredskap: { beredskap: false },
    },
    [SøknadStepId.MEDLEMSKAP]: {
        harBoddIUtlandetSiste12Mnd: false,
        utenlandsoppholdSiste12Mnd: [],
        skalBoIUtlandetNeste12Mnd: false,
        utenlandsoppholdNeste12Mnd: [],
    },
    [SøknadStepId.LEGEERKLÆRING]: {
        vedlegg: [],
    },
};

interface SeedSøknadsdataProps {
    Story: () => ReactElement;
    stepId: SøknadStepId;
    arbeidsgivere?: Arbeidsgivere;
    søknadsdata: Søknadsdata;
}

const SeedSøknadsdata = ({ Story, stepId, arbeidsgivere, søknadsdata }: SeedSøknadsdataProps) => {
    const { store } = useSøknadAppContext();
    const queryClient = useQueryClient();
    const initialized = useRef(false);

    if (arbeidsgivere && !initialized.current) {
        queryClient.setQueryData(
            [
                ...sifApiQueryKeys.arbeidsgivere,
                storyFraOgMed,
                storyTilOgMed,
                {
                    inkluderAlleAnsettelsesperioder: true,
                    frilansoppdrag: true,
                },
            ],
            arbeidsgivere,
        );
    }

    useEffect(() => {
        if (!initialized.current) {
            initialized.current = true;
            const storyData = { ...søknadsdata };
            delete storyData[stepId];
            store.getState().init({
                versjon: MELLOMLAGRING_VERSJON,
                resumeStepId: stepId,
                søknadsdata: storyData,
            });
        }
    }, [stepId, store, søknadsdata]);

    return <Story />;
};

interface SøknadStepStoryOptions {
    arbeidsgivere?: Arbeidsgivere;
    søknadsdata?: Søknadsdata;
}

export const withSøknadStepStory = (
    Story: () => ReactElement,
    stepId: SøknadStepId,
    options: SøknadStepStoryOptions = {},
) => {
    if (!document.getElementById('nav:appSettings')) {
        const script = document.createElement('script');
        script.type = 'text/json';
        script.id = 'nav:appSettings';
        script.textContent = JSON.stringify(getDevAppSettings());
        document.head.appendChild(script);
    }

    return (
        <SøknadAppProvider
            applicationKey={PleiepengerSyktBarnApp.key}
            intlConfig={{ intlMessages: applicationIntlMessages }}>
            <MemoryRouter initialEntries={[`/soknad/${søknadStepConfig[stepId].route}`]}>
                <AppContextProvider value={{ søker: mockSøker, barn: mockRegistrerteBarn }}>
                    <SøknadProvider
                        config={søknadStepConfig}
                        stepOrder={søknadStepOrder}
                        ytelse={APP_YTELSE}
                        versjon={MELLOMLAGRING_VERSJON}
                        applicationTitle={PleiepengerSyktBarnApp.tittel.nb}
                        kvitteringElement={null}>
                        <SeedSøknadsdata
                            Story={Story}
                            stepId={stepId}
                            arbeidsgivere={options.arbeidsgivere}
                            søknadsdata={options.søknadsdata ?? storySøknadsdata}
                        />
                    </SøknadProvider>
                </AppContextProvider>
            </MemoryRouter>
        </SøknadAppProvider>
    );
};
