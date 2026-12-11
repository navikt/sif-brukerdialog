import { useAppIntl } from '@app/i18n';
import { SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { useMellomlagring } from '@sif/soknad-app';
import { OpptjeningUtlandListAndDialog, UtenlandskNæringListAndDialog } from '@sif/soknad-forms';
import { FormLayout } from '@sif/soknad-ui/components';
import { getDate1YearAgo, getDate1YearFromNow } from '@sif/utils';
import { getListValidator, getYesOrNoValidator } from '@sif/validation';
import { Controller, useFormContext } from 'react-hook-form';

import { YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { ArbeidssituasjonFormValues } from '../types';

export const UtlandSeksjon = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { lagre } = useMellomlagring();
    const { watch, control } = useFormContext<ArbeidssituasjonFormValues>();
    const [harOpptjeningUtland, harUtenlandskNæring] = watch(['harOpptjeningUtland', 'harUtenlandskNæring']);

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.opptjeningUtland.tittel')}>
            <FormLayout.Questions>
                <YesOrNoQuestion
                    name="harOpptjeningUtland"
                    legend={text('steg.arbeidssituasjon.opptjeningUtland.spm')}
                    validate={validateField('harOpptjeningUtland', getYesOrNoValidator())}
                />
                {harOpptjeningUtland === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop>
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
                                    legend={text('steg.arbeidssituasjon.opptjeningUtland.listAndDialog.listTitle')}>
                                    <OpptjeningUtlandListAndDialog
                                        opptjeninger={field.value}
                                        minDate={getDate1YearAgo()}
                                        maxDate={getDate1YearFromNow()}
                                        addButtonLabel={text(
                                            'steg.arbeidssituasjon.opptjeningUtland.listAndDialog.addLabel',
                                        )}
                                        onChange={(opptjeninger) => {
                                            field.onChange(opptjeninger);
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
                    <FormLayout.Panel bleedTop>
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
                                    legend={text('arbeidssituasjon.utenlandskNæring.listTitle')}>
                                    <UtenlandskNæringListAndDialog
                                        næringer={field.value}
                                        addButtonLabel={text('arbeidssituasjon.utenlandskNæring.addLabel')}
                                        onChange={(næringer) => {
                                            field.onChange(næringer);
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
