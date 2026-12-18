import { AppText, useAppIntl } from '@app/i18n';
import type { NattevåkOgBeredskapSøknadsdata } from '@app/types/NattevåkOgBeredskapSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, ReadMore } from '@navikt/ds-react';
import { YesOrNo } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { SifGuidePanel } from '@sif/soknad-ui';
import { FormLayout } from '@sif/soknad-ui/components';
import { useEffect } from 'react';

import {
    cleanupNattevåkOgBeredskapFormValues,
    toNattevåkOgBeredskapFormValues,
    toNattevåkOgBeredskapSøknadsdata,
} from './nattevåkOgBeredskapStegUtils';
import { BeredskapSeksjon } from './seksjoner/BeredskapSeksjon';
import { NattevåkSeksjon } from './seksjoner/NattevåkSeksjon';
import type { NattevåkOgBeredskapFormValues } from './types';

const stepId = SøknadStepId.NATTEVÅK_OG_BEREDSKAP;

export const NattevåkOgBeredskapSteg = () => {
    const { text } = useAppIntl();
    const { methods, onSubmit } = useSøknadStepForm<NattevåkOgBeredskapSøknadsdata, NattevåkOgBeredskapFormValues>({
        stepId,
        toFormValues: toNattevåkOgBeredskapFormValues,
        fromDraft: cleanupNattevåkOgBeredskapFormValues,
        toSøknadsdata: toNattevåkOgBeredskapSøknadsdata,
    });
    const values = methods.watch();

    useEffect(() => {
        if (values.harNattevåk !== YesOrNo.YES && values.harNattevåk_ekstrainfo) {
            methods.setValue('harNattevåk_ekstrainfo', '');
        }
        if (values.harNattevåk !== YesOrNo.YES) {
            methods.clearErrors('harNattevåk_ekstrainfo');
        }
        if (values.harBeredskap !== YesOrNo.YES && values.harBeredskap_ekstrainfo) {
            methods.setValue('harBeredskap_ekstrainfo', '');
        }
        if (values.harBeredskap !== YesOrNo.YES) {
            methods.clearErrors('harBeredskap_ekstrainfo');
        }
    }, [
        methods,
        values.harBeredskap,
        values.harBeredskap_ekstrainfo,
        values.harNattevåk,
        values.harNattevåk_ekstrainfo,
    ]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong>
                            <AppText id="steg.nattevåkOgBeredskap.veileder" />
                        </BodyLong>
                        <ReadMore header={text('steg.nattevåkOgBeredskap.nattevåk.spm.description.flereBarn.tittel')}>
                            <AppText id="steg.nattevåkOgBeredskap.nattevåk.spm.description.flereBarn" />
                        </ReadMore>
                    </SifGuidePanel>
                    <NattevåkSeksjon />
                    <BeredskapSeksjon />
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
