import { useAppIntl } from '@app/i18n';
import { SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { useMellomlagring } from '@sif/soknad-app';
import { OpptjeningUtlandListAndDialog, UtenlandskNæringListAndDialog } from '@sif/soknad-forms';
import { FormLayout } from '@sif/soknad-ui/components';
import { createISODate, getDate1YearAgo, getDate1YearFromNow } from '@sif/utils';
import { getListValidator, getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';
import { Controller, useFormContext } from 'react-hook-form';

import { YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import type { ArbeidssituasjonFormValues } from '../types';

export const UtlandSeksjon = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { lagre } = useMellomlagring();
    const { control, unregister, watch } = useFormContext<ArbeidssituasjonFormValues>();
    const [harOpptjeningUtland, harUtenlandskNæring] = watch(['harOpptjeningUtland', 'harUtenlandskNæring']);

    useEffect(() => {
        if (harOpptjeningUtland !== YesOrNo.YES) {
            unregister('opptjeningUtland', { keepDefaultValue: true, keepError: false, keepValue: true });
        }
        if (harUtenlandskNæring !== YesOrNo.YES) {
            unregister('utenlandskNæring', { keepDefaultValue: true, keepError: false, keepValue: true });
        }
    }, [harOpptjeningUtland, harUtenlandskNæring, unregister]);

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.opptjeningUtland.tittel')}>
            <FormLayout.Questions>
                <YesOrNoQuestion
                    name="harOpptjeningUtland"
                    legend={text('steg.arbeidssituasjon.opptjeningUtland.spm')}
                    validate={validateField('harOpptjeningUtland', getYesOrNoValidator())}
                />
                {harOpptjeningUtland === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop={true}>
                        <Controller
                            name="opptjeningUtland"
                            control={control}
                            defaultValue={[]}
                            rules={{
                                validate: validateField('opptjeningUtland', getListValidator({ required: true })),
                            }}
                            render={({ field }) => (
                                <SifInputGroup
                                    name="opptjeningUtland"
                                    legend={text('steg.arbeidssituasjon.opptjeningUtland.listTitle')}>
                                    <OpptjeningUtlandListAndDialog
                                        opptjeninger={field.value}
                                        minDate={createISODate(getDate1YearAgo())}
                                        maxDate={createISODate(getDate1YearFromNow())}
                                        addButtonLabel={text('steg.arbeidssituasjon.opptjeningUtland.addLabel')}
                                        dialogTitle={text('steg.arbeidssituasjon.opptjeningUtland.modalTitle')}
                                        onChange={(items) => {
                                            field.onChange(items);
                                            void lagre();
                                        }}
                                    />
                                </SifInputGroup>
                            )}
                        />
                    </FormLayout.Panel>
                )}
                <YesOrNoQuestion
                    name="harUtenlandskNæring"
                    legend={text('steg.arbeidssituasjon.utenlandskNæring.spm')}
                    validate={validateField('harUtenlandskNæring', getYesOrNoValidator())}
                />
                {harUtenlandskNæring === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop={true}>
                        <Controller
                            name="utenlandskNæring"
                            control={control}
                            defaultValue={[]}
                            rules={{
                                validate: validateField('utenlandskNæring', getListValidator({ required: true })),
                            }}
                            render={({ field }) => (
                                <SifInputGroup
                                    name="utenlandskNæring"
                                    legend={text('steg.arbeidssituasjon.utenlandskNæring.listTitle')}>
                                    <UtenlandskNæringListAndDialog
                                        næringer={field.value}
                                        addButtonLabel={text('steg.arbeidssituasjon.utenlandskNæring.addLabel')}
                                        dialogTitle={text('steg.arbeidssituasjon.utenlandskNæring.modalTitle')}
                                        onChange={(items) => {
                                            field.onChange(items);
                                            void lagre();
                                        }}
                                    />
                                </SifInputGroup>
                            )}
                        />
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};
