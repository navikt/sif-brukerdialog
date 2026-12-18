import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, Box, List } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { getStringValidator, getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { Textarea, YesOrNoQuestion } from '../nattevåkOgBeredskapFormComponents';
import type { NattevåkOgBeredskapFormValues } from '../types';

export const NattevåkSeksjon = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('nattevåkOgBeredskapForm');
    const harNattevåk = useFormContext<NattevåkOgBeredskapFormValues>().watch('harNattevåk');

    return (
        <FormLayout.Section title={text('steg.nattevåkOgBeredskap.nattevåk.sectionTittel')}>
            <FormLayout.Questions>
                <BodyLong>
                    <AppText id="steg.nattevåkOgBeredskap.nattevåk.veileder" />
                </BodyLong>
                <YesOrNoQuestion
                    name="harNattevåk"
                    legend={text('steg.nattevåkOgBeredskap.nattevåk.spm')}
                    validate={validateField('harNattevåk', getYesOrNoValidator())}
                />
                {harNattevåk === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop>
                        <Textarea
                            name="harNattevåk_ekstrainfo"
                            label={text('steg.nattevåkOgBeredskap.nattevåk.tilleggsinfo.spm')}
                            description={
                                <Box paddingBlock="space-8">
                                    <BodyLong as="div">
                                        <p>
                                            <AppText id="steg.nattevåkOgBeredskap.nattevåk.tilleggsinfo.liste.tittel" />
                                        </p>
                                        <List>
                                            <List.Item>
                                                <AppText id="steg.nattevåkOgBeredskap.nattevåk.tilleggsinfo.liste.1" />
                                            </List.Item>
                                            <List.Item>
                                                <AppText id="steg.nattevåkOgBeredskap.nattevåk.tilleggsinfo.liste.2" />
                                            </List.Item>
                                            <List.Item>
                                                <AppText id="steg.nattevåkOgBeredskap.nattevåk.tilleggsinfo.liste.3" />
                                            </List.Item>
                                            <List.Item>
                                                <AppText id="steg.nattevåkOgBeredskap.nattevåk.tilleggsinfo.liste.4" />
                                            </List.Item>
                                        </List>
                                    </BodyLong>
                                </Box>
                            }
                            validate={validateField(
                                'harNattevåk_ekstrainfo',
                                getStringValidator({
                                    required: true,
                                    maxLength: 1000,
                                    disallowInvalidBackendCharacters: true,
                                }),
                            )}
                            maxLength={1000}
                        />
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};
