import { sifApiQueryKeys } from '@sif/api';
import type { Arbeidsgivere, RegistrertBarn } from '@sif/api/k9-brukerdialog-prosessering';
import { mockRegistrertBarn, mockRegistrerteBarn, mockSøker } from '@sif/api/mock-data';
import { OpplæringspengerApp } from '@sif/app-register';
import { SøknadAppProvider, SøknadProvider, useSøknadAppContext } from '@sif/soknad-app';
import { createISODate, createISODuration } from '@sif/utils';
import { useQueryClient } from '@tanstack/react-query';
import { type ReactElement, useEffect, useState } from 'react';
import { MemoryRouter } from 'react-router-dom';

import { institusjoner } from '../../mock/scenarios/institusjoner';
import { AppContextProvider } from '../app/context/AppContext';
import { applicationIntlMessages } from '../app/i18n';
import { APP_YTELSE, MELLOMLAGRING_VERSJON } from '../app/setup/constants';
import { søknadStepConfig, søknadStepOrder } from '../app/setup/soknadStepConfig';
import { ArbeidsgiverType, JobberIPeriodeSvar, type Søknadsdata, VedleggType } from '../app/types/Soknadsdata';
import { SøknadStepId } from '../app/types/SoknadStepId';

export const storyFraOgMed = createISODate('2026-12-01');
export const storyTilOgMed = createISODate('2026-12-03');

export const storyArbeidsgivere: Arbeidsgivere = {
    organisasjoner: [
        {
            navn: 'SNODIG FISKER',
            organisasjonsnummer: '123451234',
            ansattFom: createISODate('2019-09-25'),
        },
    ],
    privateArbeidsgivere: [],
    frilansoppdrag: [],
};

export const storySøknadsdata: Søknadsdata = {
    harForståttRettigheterOgPlikter: true,
    [SøknadStepId.OM_BARNET]: {
        type: 'registrerteBarn',
        registrertBarn: mockRegistrertBarn,
    },
    [SøknadStepId.KURS]: {
        søknadsperiode: { fraOgMed: storyFraOgMed, tilOgMed: storyTilOgMed },
        søknadsdatoer: [storyFraOgMed, createISODate('2026-12-02'), storyTilOgMed],
        kursholder: institusjoner[0].navn,
        institusjonUuid: institusjoner[0].uuid,
        enkeltdagEllerPeriode: 'PERIODE',
        kursperioder: [{ id: 'kursperiode', fraOgMed: storyFraOgMed, tilOgMed: storyTilOgMed }],
        kursdager: [],
        reisedager: { reiserUtenforKursdager: false },
        ferieuttakIPerioden: { skalTaUtFerieIPerioden: false },
        utenlandsoppholdIPerioden: { skalOppholdeSegIUtlandetIPerioden: false },
    },
    [SøknadStepId.ARBEIDSSITUASJON]: {
        arbeidsgivere: {
            '123451234': {
                erAnsattISøknadsperiode: true,
                jobberNormaltTimer: createISODuration('PT37H30M'),
                arbeidsgiver: {
                    id: '123451234',
                    type: ArbeidsgiverType.ORGANISASJON,
                    navn: 'SNODIG FISKER',
                    organisasjonsnummer: '123451234',
                    ansattFom: '2019-09-25',
                },
            },
        },
        frilans: { type: 'erIkkeFrilanser' },
        selvstendig: { type: 'erIkkeSN' },
        opptjeningUtland: { type: 'harIkkeOpptjeningUtland' },
        utenlandskNæring: { type: 'harIkkeUtenlandskNæring' },
    },
    [SøknadStepId.ARBEIDSTID]: {
        arbeidsgivere: {
            '123451234': {
                navn: 'SNODIG FISKER',
                arbeidIPeriode: { jobberIPerioden: JobberIPeriodeSvar.heltFravær },
            },
        },
    },
    [SøknadStepId.MEDLEMSKAP]: {
        harBoddIUtlandetSiste12Mnd: false,
        utenlandsoppholdSiste12Mnd: [],
        skalBoIUtlandetNeste12Mnd: false,
        utenlandsoppholdNeste12Mnd: [],
    },
    [SøknadStepId.LEGEERKLÆRING]: {
        vedlegg: [],
        skalEttersendeVedlegg: true,
        vedleggSomSkalEttersendes: [VedleggType.LEGEERKLÆRING],
    },
};

interface SøknadStepStoryOptions {
    arbeidsgivere?: Arbeidsgivere;
    registrerteBarn?: RegistrertBarn[];
    søknadsdata?: Søknadsdata;
    utfylt?: boolean;
}

interface SeedSøknadsdataProps {
    Story: () => ReactElement;
    stepId: SøknadStepId;
    options: SøknadStepStoryOptions;
}

const SeedSøknadsdata = ({ Story, stepId, options }: SeedSøknadsdataProps) => {
    const { store } = useSøknadAppContext();
    const queryClient = useQueryClient();
    const [initialized, setInitialized] = useState(false);
    const { arbeidsgivere = storyArbeidsgivere, søknadsdata = storySøknadsdata, utfylt } = options;

    useEffect(() => {
        const periode = søknadsdata[SøknadStepId.KURS]?.søknadsperiode;
        if (periode) {
            queryClient.setQueryData(
                [
                    ...sifApiQueryKeys.arbeidsgivere,
                    periode.fraOgMed,
                    periode.tilOgMed,
                    { inkluderAlleAnsettelsesperioder: false, frilansoppdrag: true },
                ],
                arbeidsgivere,
            );
        }

        const storyData = { ...structuredClone(søknadsdata) };
        if (!utfylt) {
            delete storyData[stepId];
        }
        store.getState().init({
            versjon: MELLOMLAGRING_VERSJON,
            resumeStepId: stepId,
            søknadsdata: storyData,
        });
        setInitialized(true);
    }, [arbeidsgivere, queryClient, stepId, store, søknadsdata, utfylt]);

    return initialized ? <Story /> : null;
};

export const withSøknadStepStory = (
    Story: () => ReactElement,
    stepId: SøknadStepId,
    options: SøknadStepStoryOptions = {},
) => (
    <SøknadAppProvider applicationKey={OpplæringspengerApp.key} intlConfig={{ intlMessages: applicationIntlMessages }}>
        <MemoryRouter initialEntries={[`/soknad/${søknadStepConfig[stepId].route}`]}>
            <AppContextProvider
                value={{
                    søker: mockSøker,
                    registrerteBarn: options.registrerteBarn ?? mockRegistrerteBarn,
                    institusjoner,
                }}>
                <SøknadProvider
                    config={søknadStepConfig}
                    stepOrder={søknadStepOrder}
                    ytelse={APP_YTELSE}
                    versjon={MELLOMLAGRING_VERSJON}
                    applicationTitle={OpplæringspengerApp.tittel.nb}
                    kvitteringElement={null}>
                    <SeedSøknadsdata Story={Story} stepId={stepId} options={options} />
                </SøknadProvider>
            </AppContextProvider>
        </MemoryRouter>
    </SøknadAppProvider>
);
