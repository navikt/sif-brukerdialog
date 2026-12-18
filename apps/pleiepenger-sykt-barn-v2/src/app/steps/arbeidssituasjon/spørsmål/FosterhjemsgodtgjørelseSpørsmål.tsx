import { useAppIntl } from '@app/i18n';
import { List, ReadMore } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import { getRequiredFieldValidator, getStringValidator, getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { Textarea, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { ArbeidssituasjonFormValues } from '../types';
import { PeriodeSpørsmål } from './PeriodeSpørsmål';

type Props = { fraOgMed: ISODate; tilOgMed: ISODate };

export const FosterhjemsgodtgjørelseSpørsmål = ({ fraOgMed, tilOgMed }: Props) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const fosterhjem = watch('fosterhjemsgodtgjørelse');

    return (
        <FormLayout.Questions>
            <YesOrNoQuestion
                name="fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse"
                legend={text('steg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse.spm')}
                description={
                    <ReadMore
                        header={text(
                            'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse.spm.description.tittel',
                        )}>
                        {text(
                            'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse.spm.description',
                        )}
                    </ReadMore>
                }
                validate={validateField('fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelse', getYesOrNoValidator())}
            />
            {fosterhjem?.mottarFosterhjemsgodtgjørelse === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    <FormLayout.Questions>
                        <YesOrNoQuestion
                            name="fosterhjemsgodtgjørelse.erFrikjøptFraJobb"
                            legend={text('steg.arbeidssituasjon.fosterhjemsgodtgjørelse.erFrikjøptFraJobb.spm')}
                            validate={validateField(
                                'fosterhjemsgodtgjørelse.erFrikjøptFraJobb',
                                getRequiredFieldValidator(),
                            )}
                        />
                        {fosterhjem.erFrikjøptFraJobb === YesOrNo.YES && (
                            <Textarea
                                name="fosterhjemsgodtgjørelse.frikjøptBeskrivelse"
                                label={text(
                                    'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.erFrikjøptFraJobb.beskrivelse.label',
                                )}
                                description={
                                    <List>
                                        <List.Item>
                                            {text(
                                                'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.erFrikjøptFraJobb.info.1',
                                            )}
                                        </List.Item>
                                        <List.Item>
                                            {text(
                                                'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.erFrikjøptFraJobb.info.2',
                                            )}
                                        </List.Item>
                                        <List.Item>
                                            {text(
                                                'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.erFrikjøptFraJobb.info.3',
                                            )}
                                        </List.Item>
                                        <List.Item>
                                            {text(
                                                'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.erFrikjøptFraJobb.info.4',
                                            )}
                                        </List.Item>
                                    </List>
                                }
                                maxLength={1000}
                                validate={validateField(
                                    'fosterhjemsgodtgjørelse.frikjøptBeskrivelse',
                                    getStringValidator({
                                        required: true,
                                        maxLength: 1000,
                                        disallowInvalidBackendCharacters: true,
                                    }),
                                    { maks: 1000 },
                                )}
                            />
                        )}
                        {fosterhjem.erFrikjøptFraJobb === YesOrNo.NO && (
                            <>
                                <YesOrNoQuestion
                                    name="fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelseIHelePerioden"
                                    legend={text(
                                        'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelseIHelePerioden.spm',
                                    )}
                                    validate={validateField(
                                        'fosterhjemsgodtgjørelse.mottarFosterhjemsgodtgjørelseIHelePerioden',
                                        getRequiredFieldValidator(),
                                    )}
                                />
                                {fosterhjem.mottarFosterhjemsgodtgjørelseIHelePerioden === YesOrNo.NO && (
                                    <PeriodeSpørsmål
                                        prefix="fosterhjemsgodtgjørelse"
                                        fraOgMed={fraOgMed}
                                        tilOgMed={tilOgMed}
                                        values={fosterhjem}
                                        starterLabel={text(
                                            'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.starterUndeveis.spm',
                                        )}
                                        slutterLabel={text(
                                            'steg.arbeidssituasjon.fosterhjemsgodtgjørelse.slutterUndeveis.spm',
                                        )}
                                    />
                                )}
                            </>
                        )}
                    </FormLayout.Questions>
                </FormLayout.Panel>
            )}
        </FormLayout.Questions>
    );
};
