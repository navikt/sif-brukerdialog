import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useSaveSøknadFormValues } from '../useSaveSøknadFormValues';
import { useSøknadStepForm } from '../useSøknadStepForm';
import { useStepData } from '../useStepData';

vi.mock('../useStepData');
vi.mock('../useSaveSøknadFormValues');

type FormValues = { navn: string };
type Søknadsdata = { navn: string };

const commit = vi.fn();

const mockStepData = (lagretData?: Søknadsdata, draftFormValues?: Partial<FormValues>) =>
    vi.mocked(useStepData).mockReturnValue({ lagretData, draftFormValues, commit });

const render = (toSøknadsdata: (values: FormValues) => Søknadsdata | undefined = (values) => values) =>
    renderHook(() =>
        useSøknadStepForm<Søknadsdata, FormValues>({
            stepId: 'steg',
            toFormValues: (data) => ({ navn: data?.navn ?? '' }),
            toSøknadsdata,
        }),
    );

describe('useSøknadStepForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('bruker utkast foran lagrede søknadsdata og registrerer getValues for steget', () => {
        mockStepData({ navn: 'lagret' }, { navn: 'utkast' });

        const { result } = render();

        expect(result.current.defaultValues).toEqual({ navn: 'utkast' });
        expect(useSaveSøknadFormValues).toHaveBeenCalledWith('steg', result.current.methods.getValues);
    });

    it('tilpasser utkastet med fromDraft', () => {
        mockStepData(undefined, { navn: 'utkast' });

        const { result } = renderHook(() =>
            useSøknadStepForm<Søknadsdata, FormValues>({
                stepId: 'steg',
                toFormValues: () => ({ navn: '' }),
                toSøknadsdata: (values) => values,
                fromDraft: (draft) => ({ navn: `${draft.navn}-tilpasset` }),
            }),
        );

        expect(result.current.defaultValues).toEqual({ navn: 'utkast-tilpasset' });
    });

    it('mapper verdiene og committer ved submit', async () => {
        mockStepData();

        const { result } = render((values) => ({ navn: values.navn.toUpperCase() }));
        await result.current.onSubmit({ navn: 'ola' });

        expect(commit).toHaveBeenCalledWith({ navn: 'OLA' });
    });

    it('kaster når mappingen ikke gir søknadsdata', () => {
        mockStepData();

        const { result } = render(() => undefined);

        expect(() => result.current.onSubmit({ navn: 'ola' })).toThrow('steg');
        expect(commit).not.toHaveBeenCalled();
    });
});
