import { AppText, useAppIntl } from '@app/i18n';
import type { ArbeidssituasjonSøknadsdata, KursSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, Box, Loader } from '@navikt/ds-react';
import { useArbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { FormLayout, SifGuidePanel } from '@sif/soknad-ui/components';
import { createISODate } from '@sif/utils';
import { useEffect, useRef } from 'react';
import { useWatch } from 'react-hook-form';

import {
    cleanupArbeidssituasjonFormValues,
    skalViseVerneplikt,
    syncArbeidsgivere,
    toArbeidssituasjonFormValues,
    toArbeidssituasjonSøknadsdata,
} from './arbeidssituasjonStegUtils';
import { AnsattSeksjon } from './seksjoner/AnsattSeksjon';
import { FrilansSeksjon } from './seksjoner/FrilansSeksjon';
import { SelvstendigSeksjon } from './seksjoner/SelvstendigSeksjon';
import { UtlandSeksjon } from './seksjoner/UtlandSeksjon';
import { VernepliktSeksjon } from './seksjoner/VernepliktSeksjon';
import type { ArbeidssituasjonFormValues } from './types';

const stepId = SøknadStepId.ARBEIDSSITUASJON;

export const ArbeidssituasjonSteg = () => {
    const { lagretData: kurs } = useStepData<KursSøknadsdata>(SøknadStepId.KURS);
    return kurs ? <ArbeidssituasjonStegContent kurs={kurs} /> : null;
};

const ArbeidssituasjonStegContent = ({ kurs }: { kurs: KursSøknadsdata }) => {
    const { locale } = useAppIntl();
    const { fraOgMed, tilOgMed } = kurs.søknadsperiode;
    const arbeidsgivereQuery = useArbeidsgivere(createISODate(fraOgMed), createISODate(tilOgMed), {
        inkluderAlleAnsettelsesperioder: false,
        frilansoppdrag: true,
    });
    const { methods, onSubmit } = useSøknadStepForm<ArbeidssituasjonSøknadsdata, ArbeidssituasjonFormValues>({
        stepId,
        toFormValues: (data) => ({
            ...toArbeidssituasjonFormValues(data),
            context: { periode: { fraOgMed, tilOgMed }, locale },
        }),
        fromDraft: (values) =>
            cleanupArbeidssituasjonFormValues(
                { ...values, context: { periode: { fraOgMed, tilOgMed }, locale } },
                { fraOgMed, tilOgMed },
            ),
        toSøknadsdata: (values) => toArbeidssituasjonSøknadsdata(values, { fraOgMed, tilOgMed }, locale),
    });

    useEffect(() => {
        methods.register('context');
    }, [methods]);

    const harSynkronisert = useRef(false);
    useEffect(() => {
        if (harSynkronisert.current || arbeidsgivereQuery.isPending) {
            return;
        }
        // Ved feil tømmes listene, men et senere vellykket oppslag skal fortsatt synkroniseres.
        harSynkronisert.current = arbeidsgivereQuery.isSuccess;
        const synkronisert = arbeidsgivereQuery.isSuccess
            ? syncArbeidsgivere(arbeidsgivereQuery.data, methods.getValues('ansatt_arbeidsforhold'))
            : { ansatt: [], frilansoppdrag: [] };
        methods.setValue('ansatt_arbeidsforhold', synkronisert.ansatt);
        methods.setValue('frilansoppdrag', synkronisert.frilansoppdrag);
    }, [arbeidsgivereQuery.data, arbeidsgivereQuery.isPending, arbeidsgivereQuery.isSuccess, methods]);

    const values = useWatch({ control: methods.control });
    const visVerneplikt = skalViseVerneplikt(values as ArbeidssituasjonFormValues, { fraOgMed, tilOgMed });

    useEffect(() => {
        if (!visVerneplikt) {
            methods.unregister('harVærtEllerErVernepliktig', {
                keepDefaultValue: true,
                keepError: false,
                keepValue: true,
            });
        }
    }, [methods, visVerneplikt]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                submitDisabled={arbeidsgivereQuery.isPending}>
                {arbeidsgivereQuery.isPending ? (
                    <Box paddingBlock="space-32">
                        <Loader size="3xlarge" />
                    </Box>
                ) : (
                    <FormLayout.Content>
                        <SifGuidePanel>
                            <BodyLong>
                                <AppText id="steg.arbeidssituasjon.veileder.1" />
                            </BodyLong>
                        </SifGuidePanel>
                        <AnsattSeksjon feilet={arbeidsgivereQuery.isError} />
                        <FrilansSeksjon fraOgMed={fraOgMed} tilOgMed={tilOgMed} />
                        <SelvstendigSeksjon fraOgMed={fraOgMed} tilOgMed={tilOgMed} />
                        <UtlandSeksjon />
                        {visVerneplikt && <VernepliktSeksjon />}
                    </FormLayout.Content>
                )}
            </SøknadStepForm>
        </SøknadStep>
    );
};
