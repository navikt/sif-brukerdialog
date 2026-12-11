import { AppText } from '@app/i18n';
import { getAppEnv } from '@app/setup/appEnv';
import type { ArbeidssituasjonSøknadsdata } from '@app/types/ArbeidssituasjonSoknadsdata';
import type { SøknadsperiodeSøknadsdata } from '@app/types/SøknadsperiodeSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, Box, InlineMessage, Loader } from '@navikt/ds-react';
import { useArbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { SifGuidePanel } from '@sif/soknad-ui';
import { FormLayout } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import { useEffect, useRef } from 'react';

import {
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
import { ArbeidssituasjonFormValues } from './types';
const stepId = SøknadStepId.ARBEIDSSITUASJON;

export const ArbeidssituasjonSteg = () => {
    const { lagretData: søknadsperiode } = useStepData<SøknadsperiodeSøknadsdata>(SøknadStepId.SOKNADSPERIODE);
    return søknadsperiode ? <ArbeidssituasjonStegContent fraOgMed={søknadsperiode.fraOgMed} tilOgMed={søknadsperiode.tilOgMed} /> : null;
};

const ArbeidssituasjonStegContent = ({ fraOgMed, tilOgMed }: { fraOgMed: ISODate; tilOgMed: ISODate }) => {
    const arbeidsgivereQuery = useArbeidsgivere(fraOgMed, tilOgMed, {
        inkluderAlleAnsettelsesperioder: true,
        frilansoppdrag: true,
    });
    const env = getAppEnv();
    const visSluttetISøknadsperioden = env.SIF_PUBLIC_FEATURE_VIS_SPM_SLUTTET_I_PERIODE === 'on';
    const visNormalarbeidstidForIkkeFrilanser = env.SIF_PUBLIC_FEATURE_NORMALARBEIDST_IKKE_FRILANSER === 'on';

    const harSynkronisert = useRef(false);
    const { methods, onSubmit } = useSøknadStepForm<ArbeidssituasjonSøknadsdata, ArbeidssituasjonFormValues>({
        stepId,
        toFormValues: toArbeidssituasjonFormValues,
        toSøknadsdata: (values) => toArbeidssituasjonSøknadsdata(values, visNormalarbeidstidForIkkeFrilanser),
    });

    useEffect(() => {
        if (harSynkronisert.current || arbeidsgivereQuery.isPending) {
            return;
        }
        harSynkronisert.current = true;
        // Som i v1: feiler hentingen, fjernes arbeidsforhold vi ikke lenger kan bekrefte.
        const synced = arbeidsgivereQuery.isSuccess
            ? syncArbeidsgivere(arbeidsgivereQuery.data, methods.getValues('ansatt_arbeidsforhold'))
            : { ansatt: [], frilansoppdrag: [] };
        methods.setValue('ansatt_arbeidsforhold', synced.ansatt);
        methods.setValue('frilansoppdrag', synced.frilansoppdrag);
    }, [arbeidsgivereQuery.data, arbeidsgivereQuery.isPending, arbeidsgivereQuery.isSuccess, methods]);

    const values = methods.watch();
    const visVerneplikt = skalViseVerneplikt(values);

    useEffect(() => {
        if (!visVerneplikt) {
            methods.setValue('harVærtEllerErVernepliktig', undefined);
            methods.clearErrors('harVærtEllerErVernepliktig');
        }
    }, [visVerneplikt, methods]);

    const isLoading = arbeidsgivereQuery.isPending;

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} submitDisabled={isLoading}>
                {isLoading ? (
                    <Box paddingBlock="space-32">
                        <Loader size="3xlarge" />
                    </Box>
                ) : (
                    <FormLayout.Content>
                        <SifGuidePanel>
                            <BodyLong>
                                <AppText id="steg.arbeidssituasjon.veileder.1" />
                            </BodyLong>
                            <BodyLong>
                                <AppText id="steg.arbeidssituasjon.veileder.2" />
                            </BodyLong>
                            <InlineMessage status="info">
                                <AppText id="steg.arbeidssituasjon.veileder.3" />
                            </InlineMessage>
                        </SifGuidePanel>
                        <AnsattSeksjon
                            fraOgMed={fraOgMed}
                            visSluttetISøknadsperioden={visSluttetISøknadsperioden}
                            hentArbeidsgivereFeilet={arbeidsgivereQuery.isError}
                        />
                        <FrilansSeksjon
                            fraOgMed={fraOgMed}
                            tilOgMed={tilOgMed}
                            normalarbeidstidForIkkeFrilanser={visNormalarbeidstidForIkkeFrilanser}
                        />
                        <SelvstendigSeksjon fraOgMed={fraOgMed} tilOgMed={tilOgMed} />
                        <UtlandSeksjon />
                        {visVerneplikt && <VernepliktSeksjon />}
                    </FormLayout.Content>
                )}
            </SøknadStepForm>
        </SøknadStep>
    );
};
