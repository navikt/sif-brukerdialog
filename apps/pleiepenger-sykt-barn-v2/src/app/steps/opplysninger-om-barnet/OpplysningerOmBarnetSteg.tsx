import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import { OmBarnetSøknadsdata } from '@app/types/OmBarnetSoknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong } from '@navikt/ds-react';
import { useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { ANNET_BARN, VelgRegistrertBarnPanel } from '@sif/soknad-forms';
import { FormLayout } from '@sif/soknad-ui/components';
import { getRequiredFieldValidator } from '@sif/validation';
import { useEffect } from 'react';

import { FødselsattestPart } from './FødselsattestPart';
import { InfoForFarVedNyttBarn } from './InfoForFarVedNyttBarn';
import { toOmBarnetFormValues, toOmBarnetSøknadsdata } from './omBarnetStegUtils';
import { BarnetsFødselsdatoSpørsmål } from './spørsmål/BarnetsFødselsdatoSpørsmål';
import { BarnetsFødselsnummerSpørsmål } from './spørsmål/BarnetsFødselsnummerSpørsmål';
import { BarnetsNavnSpørsmål } from './spørsmål/BarnetsNavnSpørsmål';
import { BarnUtenIdentitetsnummerSpørsmål } from './spørsmål/BarnUtenIdentitetsnummerSpørsmål';
import { RelasjonTilBarnetBeskrivelseSpørsmål } from './spørsmål/RelasjonTilBarnetBeskrivelseSpørsmål';
import { RelasjonTilBarnetSpørsmål } from './spørsmål/RelasjonTilBarnetSpørsmål';
import { OmBarnetFormValues } from './types';

const stepId = SøknadStepId.OPPLYSNINGER_OM_BARNET;

export const OpplysningerOmBarnetSteg = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');
    const { barn } = useAppContext();
    const { methods, onSubmit } = useSøknadStepForm<OmBarnetSøknadsdata, OmBarnetFormValues>({
        stepId,
        toFormValues: toOmBarnetFormValues,
        toSøknadsdata: (values) => toOmBarnetSøknadsdata(values, barn),
    });

    const barnetSøknadenGjelder = methods.watch('barnetSøknadenGjelder');
    const barnetHarIkkeFnr = methods.watch('barnetHarIkkeFnr');
    const årsakManglerIdentitetsnummer = methods.watch('årsakManglerIdentitetsnummer');
    const relasjonTilBarnet = methods.watch('relasjonTilBarnet');
    const fødselsattest = methods.watch('fødselsattest') ?? [];
    const harRegistrerteBarn = barn.length > 0;
    const visAnnetBarn = !harRegistrerteBarn || barnetSøknadenGjelder === ANNET_BARN;
    const visFødselsattest =
        visAnnetBarn && barnetHarIkkeFnr && årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET';
    const hasPendingUploads = visFødselsattest && fødselsattest.some((file) => file.pending);

    useEffect(() => {
        if (!visAnnetBarn) {
            const felter = [
                'barnetsFødselsnummer',
                'barnetsFødselsdato',
                'barnetsNavn',
                'barnetHarIkkeFnr',
                'årsakManglerIdentitetsnummer',
                'relasjonTilBarnet',
                'relasjonTilBarnetBeskrivelse',
                'fødselsattest',
            ] as const;
            felter.forEach((field) => methods.setValue(field, undefined));
            methods.clearErrors([...felter]);
        }
    }, [visAnnetBarn, methods]);

    useEffect(() => {
        if (barnetHarIkkeFnr) {
            methods.setValue('barnetsFødselsnummer', undefined);
            methods.clearErrors('barnetsFødselsnummer');
        } else {
            methods.setValue('årsakManglerIdentitetsnummer', undefined);
            methods.setValue('barnetsFødselsdato', undefined);
            methods.clearErrors(['årsakManglerIdentitetsnummer', 'barnetsFødselsdato']);
        }
    }, [barnetHarIkkeFnr, methods]);

    useEffect(() => {
        if (relasjonTilBarnet !== 'ANNET') {
            methods.clearErrors('relasjonTilBarnetBeskrivelse');
        }
        if (!visFødselsattest) {
            methods.clearErrors('fødselsattest');
        }
    }, [relasjonTilBarnet, visFødselsattest, methods]);

    const annetBarnSpørsmål = (
        <FormLayout.Questions>
            <BarnetsFødselsnummerSpørsmål disabled={barnetHarIkkeFnr} />
            {barnetHarIkkeFnr && <BarnUtenIdentitetsnummerSpørsmål />}
            <BarnetsNavnSpørsmål />
            {barnetHarIkkeFnr && <BarnetsFødselsdatoSpørsmål />}
            <RelasjonTilBarnetSpørsmål />
            {relasjonTilBarnet === 'FAR' && (
                <FormLayout.QuestionRelatedMessage>
                    <InfoForFarVedNyttBarn />
                </FormLayout.QuestionRelatedMessage>
            )}
            {relasjonTilBarnet === 'ANNET' && <RelasjonTilBarnetBeskrivelseSpørsmål />}
            {visFødselsattest && (
                <FormLayout.Section
                    title={text('steg.omBarnet.fødselsattest.tittel')}
                    titleLevel={harRegistrerteBarn ? '3' : '2'}>
                    <BodyLong spacing>
                        <AppText id="steg.omBarnet.fødselsattest.info" />
                    </BodyLong>
                    <FødselsattestPart headingLevel={harRegistrerteBarn ? '4' : '3'} />
                </FormLayout.Section>
            )}
        </FormLayout.Questions>
    );

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit} submitDisabled={hasPendingUploads}>
                <FormLayout.Content>
                    {harRegistrerteBarn && (
                        <VelgRegistrertBarnPanel<OmBarnetFormValues>
                            name="barnetSøknadenGjelder"
                            registrerteBarn={barn}
                            label={text('steg.omBarnet.hvilketBarn.spm')}
                            headingProps={{ level: '2', size: 'small' }}
                            inkluderAnnetBarn
                            annetBarnLabel={text('steg.omBarnet.gjelderAnnetBarn')}
                            validate={validateField('barnetSøknadenGjelder', getRequiredFieldValidator())}
                        />
                    )}
                    {visAnnetBarn &&
                        (harRegistrerteBarn ? (
                            <FormLayout.Section
                                title={text('steg.omBarnet.annetBarn.tittel')}
                                titleLevel="2"
                                titleSize="small">
                                {annetBarnSpørsmål}
                            </FormLayout.Section>
                        ) : (
                            annetBarnSpørsmål
                        ))}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
