import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import { BodyLong, Heading, Link, List, ReadMore } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import type { ArbeidssituasjonFormValues } from '../types';

export const VernepliktSeksjon = () => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const svar = watch('harVærtEllerErVernepliktig');

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.verneplikt.tittel')}>
            <YesOrNoQuestion
                name="harVærtEllerErVernepliktig"
                legend={text('steg.arbeidssituasjon.verneplikt.spm')}
                description={
                    <ReadMore header={text('steg.arbeidssituasjon.verneplikt.info.tittel')}>
                        <AppText id="steg.arbeidssituasjon.verneplikt.info.tekst" />
                    </ReadMore>
                }
                validate={validateField('harVærtEllerErVernepliktig', getYesOrNoValidator())}
            />
            {svar === YesOrNo.NO && (
                <FormLayout.QuestionRelatedMessage>
                    <SifInfoCard variant="warning">
                        <Heading level="3" size="small" spacing>
                            <AppText id="steg.arbeidssituasjon.jobbInfo.tittel" />
                        </Heading>
                        <BodyLong spacing>
                            <AppText id="steg.arbeidssituasjon.jobbInfo.1" />
                        </BodyLong>
                        <BodyLong spacing>
                            <AppText id="steg.arbeidssituasjon.jobbInfo.2" />
                        </BodyLong>
                        <BodyLong spacing>
                            <AppText id="steg.arbeidssituasjon.jobbInfo.3" />
                        </BodyLong>
                        <List>
                            <List.Item>
                                <AppText id="steg.arbeidssituasjon.jobbInfo.3.1" />
                            </List.Item>
                            <List.Item>
                                <AppText id="steg.arbeidssituasjon.jobbInfo.3.2" />
                            </List.Item>
                            <List.Item>
                                <AppText id="steg.arbeidssituasjon.jobbInfo.3.3" />
                            </List.Item>
                            <List.Item>
                                <AppText id="steg.arbeidssituasjon.jobbInfo.3.4" />
                            </List.Item>
                        </List>
                        <Link href={getLenker(locale).opplæringspengerNavNo} target="_blank" rel="noopener noreferrer">
                            <AppText id="steg.arbeidssituasjon.jobbInfo.4" />
                        </Link>
                    </SifInfoCard>
                </FormLayout.QuestionRelatedMessage>
            )}
        </FormLayout.Section>
    );
};
