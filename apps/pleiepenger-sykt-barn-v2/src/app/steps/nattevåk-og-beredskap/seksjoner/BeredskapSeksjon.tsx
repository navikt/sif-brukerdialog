import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, Box, List } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { getStringValidator, getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { Textarea, YesOrNoQuestion } from '../nattevåkOgBeredskapFormComponents';
import type { NattevåkOgBeredskapFormValues } from '../types';

export const BeredskapSeksjon = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('nattevåkOgBeredskapForm');
    const harBeredskap = useFormContext<NattevåkOgBeredskapFormValues>().watch('harBeredskap');

    return (
        <FormLayout.Section title={text('steg.nattevåkOgBeredskap.beredskap.sectionTittel')}>
            <FormLayout.Questions>
                <BodyLong>
                    <AppText id="steg.nattevåkOgBeredskap.beredskap.veileder" />
                </BodyLong>
                <YesOrNoQuestion
                    name="harBeredskap"
                    legend={text('steg.nattevåkOgBeredskap.beredskap.spm')}
                    validate={validateField('harBeredskap', getYesOrNoValidator())}
                />
                {harBeredskap === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop>
                        <Textarea
                            name="harBeredskap_ekstrainfo"
                            label={text('steg.nattevåkOgBeredskap.beredskap.tilleggsinfo.spm')}
                            description={
                                <Box paddingBlock="space-8">
                                    <BodyLong as="div">
                                        <p>
                                            <AppText id="steg.nattevåkOgBeredskap.beredskap.tilleggsinfo.liste.tittel" />
                                        </p>
                                        <List>
                                            <List.Item>
                                                <AppText id="steg.nattevåkOgBeredskap.beredskap.tilleggsinfo.liste.1" />
                                            </List.Item>
                                            <List.Item>
                                                <AppText id="steg.nattevåkOgBeredskap.beredskap.tilleggsinfo.liste.2" />
                                            </List.Item>
                                            <List.Item>
                                                <AppText id="steg.nattevåkOgBeredskap.beredskap.tilleggsinfo.liste.3" />
                                            </List.Item>
                                        </List>
                                    </BodyLong>
                                </Box>
                            }
                            validate={validateField(
                                'harBeredskap_ekstrainfo',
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
