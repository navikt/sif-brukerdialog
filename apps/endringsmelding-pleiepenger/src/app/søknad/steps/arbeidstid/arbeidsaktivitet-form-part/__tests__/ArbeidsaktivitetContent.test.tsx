import { ArbeidstidUkerItem } from '@app/modules/arbeidstid-uker/types/ArbeidstidUkerItem';
import { EndreArbeidstidFormProps } from '@app/modules/endre-arbeidstid-form/EndreArbeidstidForm';
import { ArbeidsaktivitetArbeidstaker, ArbeidsaktivitetType } from '@app/types';
import { getFeriedagerMapFromPerioder } from '@app/utils/ferieUtils';
import { getFeriedagerMeta } from '@app/utils/lovbestemtFerieUtils';
import { ISODateRangeToDateRange } from '@navikt/sif-common-utils';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Formik } from 'formik';
import { ReactNode } from 'react';
import { vi } from 'vitest';

import { arbeidsukerMockData } from '../../../../../../../mock/data/app/arbeidsukerMockData';
import { getArbeidstidSøknadsdataFromFormValues } from '../../arbeidstidStepUtils';
import ArbeidsaktivitetContent from '../components/ArbeidsaktivitetContent';

vi.mock('@sif/env', () => ({
    getRequiredEnv: () => '',
    getMaybeEnv: () => '',
    getCommonEnv: () => ({}),
    getSifInnsynBrowserEnv: () => ({}),
    getK9SakInnsynEnv: () => ({}),
}));

vi.mock('@app/i18n', () => ({
    AppText: ({ id }: { id: string }) => id,
    useAppIntl: () => ({ text: (id: string) => id }),
}));

vi.mock('@app/modules/arbeidstid-uker/ArbeidstidUker', () => ({
    default: ({
        listItems,
        onEndreUker,
    }: {
        listItems: ArbeidstidUkerItem[];
        onEndreUker: (uker: ArbeidstidUkerItem[]) => void;
    }) => <button onClick={() => onEndreUker(listItems)}>Endre uke</button>,
}));

vi.mock('@app/modules/endre-arbeidstid-modal/EndreArbeidstidModal', () => ({
    default: ({ children, open }: { children: ReactNode; open: boolean }) => (open ? children : null),
}));

vi.mock('@app/modules/endre-arbeidstid-form/EndreArbeidstidForm', () => ({
    default: ({ arbeidsuker, onSubmit }: EndreArbeidstidFormProps) => (
        <button
            onClick={() =>
                onSubmit({ perioder: arbeidsuker.map((uke) => uke.periode), endring: { timer: 7.5 } })
            }>
            Lagre arbeidstid
        </button>
    ),
}));

afterEach(cleanup);

describe('lagring av arbeidstid med ferie', () => {
    it('beholder 7,5 timer når to feriedager gjør at arbeidstiden øker fra 1,5 til 2,5 timer per dag', () => {
        const uke = arbeidsukerMockData.getMockArbeidsuke(
            '2026-12-21/2026-12-27',
            { hours: '7', minutes: '30' },
            { hours: '1', minutes: '30' },
        );
        const periode = { ...uke.periode, arbeidsuker: { [uke.isoDateRange]: uke } };
        const arbeidsaktivitet: ArbeidsaktivitetArbeidstaker = {
            key: 'arbeidsgiver',
            navn: 'Arbeidsgiver',
            type: ArbeidsaktivitetType.arbeidstaker,
            erUkjentArbeidsforhold: false,
            arbeidsgiver: {
                key: 'arbeidsgiver',
                navn: 'Arbeidsgiver',
                organisasjonsnummer: '123456789',
                ansettelsesperioder: [uke.periode],
            },
            perioderMedArbeidstid: [periode],
            ansettelsesperioderInnenforEndringsperiode: [uke.periode],
            harPerioderFørTillattEndringsperiode: false,
            harPerioderEtterTillattEndringsperiode: false,
        };
        const feriedager = getFeriedagerMapFromPerioder(
            [ISODateRangeToDateRange('2026-12-21/2026-12-22')],
            true,
            true,
        );
        const onArbeidstidAktivitetChange = vi.fn();

        render(
            <Formik initialValues={{ arbeidsaktivitet: {} }} onSubmit={vi.fn()}>
                <ArbeidsaktivitetContent
                    perioder={[periode]}
                    endringer={{}}
                    lovbestemtFerie={{ feriedager, feriedagerMeta: getFeriedagerMeta(feriedager) }}
                    arbeidsaktivitet={arbeidsaktivitet}
                    parentFieldName="arbeidsaktivitet.arbeidsgiver"
                    formValues={{ endringer: {} }}
                    tillattEndringsperiode={uke.periode}
                    onArbeidstidAktivitetChange={onArbeidstidAktivitetChange}
                />
            </Formik>,
        );
        fireEvent.click(screen.getByRole('button', { name: 'Endre uke' }));
        fireEvent.click(screen.getByRole('button', { name: 'Lagre arbeidstid' }));

        expect(onArbeidstidAktivitetChange).toHaveBeenCalledExactlyOnceWith({
            [uke.isoDateRange]: { timer: 7.5 },
        });
        const søknadsdata = getArbeidstidSøknadsdataFromFormValues({
            arbeidsaktivitet: {
                [arbeidsaktivitet.key]: { endringer: onArbeidstidAktivitetChange.mock.calls[0][0] },
            },
        });
        expect(søknadsdata.arbeidsaktivitet[arbeidsaktivitet.key].endringer).toEqual({
            [uke.isoDateRange]: { timer: 7.5 },
        });
    });
});
