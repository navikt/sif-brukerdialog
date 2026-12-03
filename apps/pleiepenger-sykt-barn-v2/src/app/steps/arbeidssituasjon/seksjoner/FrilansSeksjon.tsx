import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, List, ReadMore, VStack } from '@navikt/ds-react';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';

import { FosterhjemsgodtgjørelseSpørsmål } from '../spørsmål/FosterhjemsgodtgjørelseSpørsmål';
import { FrilansSpørsmål } from '../spørsmål/FrilansSpørsmål';
import { OmsorgsstønadSpørsmål } from '../spørsmål/OmsorgsstønadSpørsmål';
import { ArbeidssituasjonFormValues } from '../types';

type Props = { fraOgMed: ISODate; tilOgMed: ISODate; normalarbeidstidForIkkeFrilanser: boolean };

const strong = { strong: (content: ReactNode) => <strong>{content}</strong> };

export const FrilansSeksjon = ({ fraOgMed, tilOgMed, normalarbeidstidForIkkeFrilanser }: Props) => {
    const { text } = useAppIntl();
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const frilansoppdrag = watch('frilansoppdrag') ?? [];

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.frilanser.tittel')}>
            <VStack gap="space-24">
                <VStack gap="space-8">
                    <BodyLong>
                        <AppText id="steg.arbeidssituasjon.arbeidssituasjonFrilanser.intro" />
                    </BodyLong>
                    <ReadMore header={text('steg.arbeidssituasjon.arbeidssituasjonFrilanser.intro.info.tittel')}>
                        <BodyLong spacing>
                            <AppText
                                id="steg.arbeidssituasjon.arbeidssituasjonFrilanser.intro.info.tekst.1"
                                values={strong}
                            />
                        </BodyLong>
                        <BodyLong spacing>
                            <AppText
                                id="steg.arbeidssituasjon.arbeidssituasjonFrilanser.intro.info.tekst.2"
                                values={strong}
                            />
                        </BodyLong>
                        <BodyLong spacing>
                            <AppText
                                id="steg.arbeidssituasjon.arbeidssituasjonFrilanser.intro.info.tekst.3"
                                values={strong}
                            />
                        </BodyLong>
                    </ReadMore>
                </VStack>
                <FormLayout.Questions>
                    {frilansoppdrag.length > 0 && (
                        <SifInfoCard>
                            <strong>{text('steg.arbeidssituasjon.frilansoppdragListe.tittel')}</strong>
                            <List>
                                {frilansoppdrag.map((oppdrag) => (
                                    <List.Item key={oppdrag.id}>{oppdrag.navn}</List.Item>
                                ))}
                            </List>
                        </SifInfoCard>
                    )}
                    <FosterhjemsgodtgjørelseSpørsmål fraOgMed={fraOgMed} tilOgMed={tilOgMed} />
                    <OmsorgsstønadSpørsmål fraOgMed={fraOgMed} tilOgMed={tilOgMed} />
                    <FrilansSpørsmål
                        fraOgMed={fraOgMed}
                        tilOgMed={tilOgMed}
                        normalarbeidstidForIkkeFrilanser={normalarbeidstidForIkkeFrilanser}
                    />
                </FormLayout.Questions>
            </VStack>
        </FormLayout.Section>
    );
};
