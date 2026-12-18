import { AppText, useAppIntl } from '@app/i18n';
import { BriefcaseIcon } from '@navikt/aksel-icons';
import { BodyLong, BodyShort, Box, Heading, HGrid, List, ReadMore, Show, VStack } from '@navikt/ds-react';
import { FormLayout } from '@sif/soknad-ui/components';
import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';
import { useFormContext } from 'react-hook-form';

import { AnsettelsesperioderInfo } from '../info/AnsettelsesperioderInfo';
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
                        <FormLayout.Panel padding="space-16" paddingBlock="space-16 space-28">
                            <HGrid columns="auto 1fr" gap="space-8">
                                <Show above="md">
                                    <BriefcaseIcon fontSize="1.75rem" aria-hidden />
                                </Show>
                                <Box>
                                    <Heading size="small" level="3" spacing>
                                        {text('steg.arbeidssituasjon.frilansoppdragListe.tittel')}
                                    </Heading>
                                    <List>
                                        {frilansoppdrag.map((oppdrag) => (
                                            <List.Item key={oppdrag.id} title={oppdrag.navn}>
                                                <BodyShort>
                                                    <AnsettelsesperioderInfo
                                                        perioder={[
                                                            {
                                                                ansattFom: oppdrag.ansattFom,
                                                                ansattTom: oppdrag.ansattTom,
                                                            },
                                                        ]}
                                                    />
                                                </BodyShort>
                                            </List.Item>
                                        ))}
                                    </List>
                                </Box>
                            </HGrid>
                        </FormLayout.Panel>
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
