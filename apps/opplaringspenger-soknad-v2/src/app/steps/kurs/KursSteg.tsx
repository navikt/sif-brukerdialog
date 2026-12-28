import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { KursSøknadsdata, OmBarnetSøknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents } from '@sif/rhf';
import { SøknadStep, SøknadStepForm, useSøknadStepForm, useStepData } from '@sif/soknad-app';
import { FormLayout, SifGuidePanel } from '@sif/soknad-ui/components';
import { getStringValidator } from '@sif/validation';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { KursinstitusjonInfo } from './info/KursInfo';
import { KursperioderSeksjon } from './seksjoner/KursperioderSeksjon';
import { KursdagerSpørsmål } from './spørsmål/KursdagerSpørsmål';
import type { KursFormValues } from './types';
import { cleanupKursFormValues, fromKursDraft, getKursDatoLimits, toKursFormValues, toKursSøknadsdata } from './utils';

const stepId = SøknadStepId.KURS;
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
    const [mode, travelAnswer, vacationAnswer, foreignAnswer] = useWatch({
        control: methods.control,
        name: ['modus', 'reiserUtenforKursdager', 'skalTaUtFerieIPerioden', 'skalOppholdeSegIUtlandetIPerioden'],
    });
    const { lagretData: omBarnet } = useStepData<OmBarnetSøknadsdata>(SøknadStepId.OM_BARNET);
    const barnetsFødselsdato =
        omBarnet?.type === 'registrerteBarn'
            ? omBarnet.registrertBarn.fødselsdato
            : omBarnet?.type === 'annetBarnUtenFnr'
              ? omBarnet.barnetsFødselsdato
              : undefined;
    const dateLimits = getKursDatoLimits(barnetsFødselsdato);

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
    }, [foreignAnswer, methods, mode, travelAnswer, vacationAnswer]);

    return (
        <SøknadStep stepId={stepId}>
            <SøknadStepForm stepId={stepId} methods={methods} onSubmit={onSubmit}>
                <FormLayout.Content>
                    <SifGuidePanel>
                        <BodyLong>
                            <AppText id="steg.kurs.counsellorPanel.avsnitt.1" />
                        </BodyLong>
                        <BodyLong>
                            <AppText id="steg.kurs.counsellorPanel.avsnitt.2" />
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
                            validate={(value) => {
                                const error = getStringValidator({
                                    required: true,
                                    minLength: 2,
                                    maxLength: 100,
                                })(value);
                                if (error === 'stringHasNoValue') {
                                    return text('steg.kurs.validation.opplæringsinstitusjon.stringHasNoValue');
                                }
                                if (error === 'stringIsTooShort') {
                                    return text('steg.kurs.validation.opplæringsinstitusjon.stringIsTooShort');
                                }
                                if (error === 'stringIsTooLong') {
                                    return text('steg.kurs.validation.opplæringsinstitusjon.stringIsTooLong', {
                                        maks: 100,
                                    });
                                }
                                return undefined;
                            }}
                            description={
                                <ReadMore header={text('steg.kurs.opplæringsinstitusjon.readMore.header')}>
                                    <AppText id="steg.kurs.opplæringsinstitusjon.readMore.content" />
                                </ReadMore>
                            }
                        />
                        <RadioGroup
                            name="modus"
                            legend={text('steg.kurs.enkeltdagEllerPeriode.spm')}
                            description={text('steg.kurs.enkeltdagEllerPeriode.description')}
                            radios={[
                                { label: text('steg.kurs.enkeltdagEllerPeriode.enkeltdag'), value: 'ENKELTDAG' },
                                { label: text('steg.kurs.enkeltdagEllerPeriode.periode'), value: 'PERIODE' },
                            ]}
                            validate={(value) =>
                                value ? undefined : text('steg.kurs.validation.enkeltdagEllerPeriode.noValue')
                            }
                        />
                        {mode === 'PERIODE' && (
                            <KursperioderSeksjon
                                methods={methods}
                                minDate={dateLimits.minDate}
                                maxDate={dateLimits.maxDate}
                            />
                        )}
                        {mode === 'ENKELTDAG' && (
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
