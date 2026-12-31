import { useAppContext } from '@app/context/AppContext';
import { useAppIntl } from '@app/i18n';
import type { OmBarnetSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm } from '@sif/soknad-app';
import { VelgRegistrertBarnPanel } from '@sif/soknad-forms';
import { FormLayout } from '@sif/soknad-ui/components';
import { getRequiredFieldValidator } from '@sif/validation';
import { useEffect, useRef } from 'react';

import { toOmBarnetFormValues, toOmBarnetSøknadsdata } from './omBarnetStegUtils';
import { AnnetBarnSeksjon } from './seksjoner/AnnetBarnSeksjon';
import { ANNET_BARN, type OmBarnetFormValues } from './types';

const stepId = SøknadStepId.OM_BARNET;

export const OmBarnetSteg = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');
    const { registrerteBarn } = useAppContext();

    const { methods, onSubmit, defaultValues } = useSøknadStepForm<OmBarnetSøknadsdata, OmBarnetFormValues>({
        stepId,
        toFormValues: toOmBarnetFormValues,
        toSøknadsdata: (values) => toOmBarnetSøknadsdata(values, registrerteBarn),
    });

    const barnetSøknadenGjelder = methods.watch('barnetSøknadenGjelder');
    const barnetHarIkkeFnr = methods.watch('barnetHarIkkeFnr');
    const årsakManglerIdentitetsnummer = methods.watch('årsakManglerIdentitetsnummer');
    const barnetsFødselsdato = methods.watch('barnetsFødselsdato');
    const relasjonTilBarnet = methods.watch('relasjonTilBarnet');
    const fødselsattest = methods.watch('fødselsattest') ?? [];

    const harRegistrerteBarn = registrerteBarn.length > 0;
    const visAnnetBarn = !harRegistrerteBarn || barnetSøknadenGjelder === ANNET_BARN;
    const visFødselsattest =
        visAnnetBarn && barnetHarIkkeFnr && årsakManglerIdentitetsnummer === 'BARNET_BOR_I_UTLANDET';
    const harVentendeOpplasting = visFødselsattest && fødselsattest.some((file) => file.pending);

    // Fjerner valideringsfeil for felt som ikke vises.
    useEffect(() => {
        if (!visAnnetBarn) {
            methods.clearErrors([
                'barnetsFødselsdato',
                'barnetsFødselsnummer',
                'barnetHarIkkeFnr',
                'årsakManglerIdentitetsnummer',
                'barnetsNavn',
                'relasjonTilBarnet',
                'relasjonTilBarnetBeskrivelse',
                'fødselsattest',
            ]);
            return;
        }
        if (relasjonTilBarnet !== 'ANNET') {
            methods.clearErrors('relasjonTilBarnetBeskrivelse');
        }
        if (!visFødselsattest) {
            methods.clearErrors('fødselsattest');
        }
    }, [methods, relasjonTilBarnet, visAnnetBarn, visFødselsattest]);

    const tidligereBarnetHarIkkeFnr = useRef(barnetHarIkkeFnr);
    // Tilbakestiller felt når valget «Barnet har ikke fødselsnummer/D-nummer» endres.
    useEffect(() => {
        if (tidligereBarnetHarIkkeFnr.current === barnetHarIkkeFnr) {
            return;
        }
        if (barnetHarIkkeFnr) {
            methods.resetField('barnetsFødselsnummer');
        } else {
            methods.resetField('årsakManglerIdentitetsnummer');
            methods.resetField('barnetsFødselsdato');
        }
        tidligereBarnetHarIkkeFnr.current = barnetHarIkkeFnr;
    }, [barnetHarIkkeFnr, methods]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                submitDisabled={harVentendeOpplasting}>
                <FormLayout.Content>
                    {harRegistrerteBarn && (
                        <VelgRegistrertBarnPanel<OmBarnetFormValues>
                            name="barnetSøknadenGjelder"
                            registrerteBarn={registrerteBarn}
                            label={text('omBarnetSteg.spørsmål.barnetSøknadenGjelder')}
                            headingProps={{ level: '2', size: 'medium' }}
                            inkluderAnnetBarn
                            annetBarnLabel={text('omBarnetSteg.valgAnnetBarn')}
                            validate={validateField('barnetSøknadenGjelder', getRequiredFieldValidator())}
                        />
                    )}

                    {visAnnetBarn && (
                        <AnnetBarnSeksjon
                            harRegistrerteBarn={harRegistrerteBarn}
                            barnetsFødselsdato={barnetsFødselsdato}
                            barnetHarIkkeFnr={barnetHarIkkeFnr}
                            relasjonTilBarnet={relasjonTilBarnet}
                            visFødselsattest={visFødselsattest}
                            lagretFødselsattest={defaultValues.fødselsattest}
                            validateField={validateField}
                        />
                    )}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
