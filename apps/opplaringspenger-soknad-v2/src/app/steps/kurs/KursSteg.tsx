import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { KursSøknadsdata, OmBarnetSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { FormLayout, SifGuidePanel } from '@sif/soknad-ui/components';
import type { ISODate } from '@sif/utils';
import { getStringValidator } from '@sif/validation';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { KursinstitusjonInfo } from './info/KursInfo';
import { KursperioderSeksjon } from './seksjoner/KursperioderSeksjon';
import { KursdagerSpørsmål } from './spørsmål/KursdagerSpørsmål';
import type { KursFormValues } from './types';
import { cleanupKursFormValues, fromKursDraft, getKursDatoLimits, toKursFormValues, toKursSøknadsdata } from './utils';

const stepId = SøknadStepId.KURS;

const getBarnetsFødselsdato = (omBarnet?: OmBarnetSøknadsdata): ISODate | undefined => {
    switch (omBarnet?.type) {
        case 'registrerteBarn':
            return omBarnet.registrertBarn.fødselsdato;
        case 'annetBarnUtenFnr':
            return omBarnet.barnetsFødselsdato;
        case 'annetBarn':
        case undefined:
            return undefined;
    }
};

const { Combobox, RadioGroup } = createSifFormComponents<KursFormValues>();

export const KursSteg = () => {
    const { institusjoner } = useAppContext();

    const { methods, onSubmit } = useSøknadStepForm<KursSøknadsdata, KursFormValues>({
        stepId,
        toFormValues: toKursFormValues,
        toSøknadsdata: (values) => toKursSøknadsdata(values, institusjoner),
        fromDraft: fromKursDraft,
        formOptions: {
            mode: 'onSubmit',
            reValidateMode: 'onChange',
        },
    });

    return (
        <KursStegForm
            methods={methods}
            onSubmit={onSubmit}
            institusjoner={institusjoner.map((institusjon) => institusjon.navn)}
        />
    );
};

interface Props {
    methods: ReturnType<typeof useForm<KursFormValues>>;
    onSubmit: (values: KursFormValues) => void | Promise<void>;
    institusjoner: string[];
}

const KursStegForm = ({ methods, onSubmit, institusjoner }: Props) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('steg.kurs');

    const { lagretData: omBarnet } = useStepData<OmBarnetSøknadsdata>(SøknadStepId.OM_BARNET);
    const dateLimits = getKursDatoLimits(getBarnetsFødselsdato(omBarnet));

    const [enkeltdagEllerPeriode, travelAnswer, vacationAnswer, foreignAnswer] = useWatch({
        control: methods.control,
        name: [
            'enkeltdagEllerPeriode',
            'reiserUtenforKursdager',
            'skalTaUtFerieIPerioden',
            'skalOppholdeSegIUtlandetIPerioden',
        ],
    });

    // Skjulte felt nullstilles, slik at verdier og feil fra et tidligere valg ikke blir liggende igjen.
    useEffect(() => {
        const values = methods.getValues();
        const cleaned = cleanupKursFormValues(values);
        (Object.keys(cleaned) as Array<keyof KursFormValues>).forEach((name) => {
            if (cleaned[name] !== values[name]) {
                methods.setValue(name, cleaned[name]);
                methods.clearErrors(name);
            }
        });
    }, [enkeltdagEllerPeriode, foreignAnswer, methods, travelAnswer, vacationAnswer]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong>
                            <AppText id="steg.kurs.veileder.avsnitt.1" />
                        </BodyLong>
                        <BodyLong>
                            <AppText id="steg.kurs.veileder.avsnitt.2" />
                        </BodyLong>
                        <KursinstitusjonInfo />
                    </SifGuidePanel>
                    <FormLayout.Questions>
                        <Combobox
                            name="kursholder"
                            label={text('steg.kurs.opplæringsinstitusjon.label')}
                            options={institusjoner}
                            allowNewValues
                            shouldAutocomplete={false}
                            maxLength={100}
                            minLength={2}
                            validate={validateField(
                                'opplæringsinstitusjon',
                                getStringValidator({ required: true, minLength: 2, maxLength: 100 }),
                                { maks: 100 },
                            )}
                            description={
                                <ReadMore header={text('steg.kurs.opplæringsinstitusjon.readMore.header')}>
                                    <AppText id="steg.kurs.opplæringsinstitusjon.readMore.content" />
                                </ReadMore>
                            }
                        />
                        <RadioGroup
                            name="enkeltdagEllerPeriode"
                            legend={text('steg.kurs.enkeltdagEllerPeriode.spm')}
                            description={text('steg.kurs.enkeltdagEllerPeriode.description')}
                            radios={[
                                { label: text('steg.kurs.enkeltdagEllerPeriode.enkeltdag'), value: 'ENKELTDAG' },
                                { label: text('steg.kurs.enkeltdagEllerPeriode.periode'), value: 'PERIODE' },
                            ]}
                            validate={validateField('enkeltdagEllerPeriode', (value) =>
                                value ? undefined : 'noValue',
                            )}
                        />
                        {enkeltdagEllerPeriode === 'PERIODE' && (
                            <KursperioderSeksjon
                                methods={methods}
                                minDate={dateLimits.minDate}
                                maxDate={dateLimits.maxDate}
                            />
                        )}
                        {enkeltdagEllerPeriode === 'ENKELTDAG' && (
                            <KursdagerSpørsmål
                                methods={methods}
                                minDate={dateLimits.minDate}
                                maxDate={dateLimits.maxDate}
                            />
                        )}
                    </FormLayout.Questions>
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};
