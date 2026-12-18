import { useAppIntl } from '@app/i18n';
import type { AnnetBarn } from '@app/types/Soknadsdata';
import { isDevMode } from '@sif/env';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { getFødselsnummerValidator } from '@sif/validation';
import { FormProvider, useForm } from 'react-hook-form';

import { barnNavnValidator, toAnnetBarn, toBarnFormValues } from './barnDialogUtils';
import type { BarnFormValues } from './types';

const { TextField } = createSifFormComponents<BarnFormValues>();

interface Props {
    formId: string;
    barn?: Partial<AnnetBarn>;
    disallowedFødselsnumre?: string[];
    onValidSubmit: (barn: AnnetBarn) => void;
}

export const BarnDialogForm = ({ formId, barn, disallowedFødselsnumre, onValidSubmit }: Props) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('barnDialogForm');
    const methods = useForm<BarnFormValues>({ defaultValues: toBarnFormValues(barn) });
    const tilgjengeligeFødselsnumre =
        barn?.fnr && disallowedFødselsnumre
            ? disallowedFødselsnumre.filter((fnr) => fnr !== barn.fnr)
            : disallowedFødselsnumre;

    return (
        <FormProvider {...methods}>
            <form
                id={formId}
                noValidate
                onSubmit={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    methods.handleSubmit((values) => onValidSubmit(toAnnetBarn(values, barn?.id)))();
                }}>
                <FormLayout.Questions>
                    <TextField
                        name="navn"
                        label={text('barn.form.navn')}
                        maxLength={50}
                        validate={validateField('navn', barnNavnValidator, (errorCode) => {
                            if (errorCode === 'stringIsTooShort') {
                                return { min: 2 };
                            }
                            if (errorCode === 'stringIsTooLong') {
                                return { maks: 50 };
                            }
                        })}
                    />
                    <TextField
                        name="fnr"
                        label={text('barn.form.fnr')}
                        inputMode="numeric"
                        maxLength={11}
                        width="s"
                        validate={validateField(
                            'fnr',
                            getFødselsnummerValidator({
                                required: true,
                                allowHnr: isDevMode(),
                                disallowedValues: tilgjengeligeFødselsnumre,
                            }),
                        )}
                    />
                </FormLayout.Questions>
            </form>
        </FormProvider>
    );
};
