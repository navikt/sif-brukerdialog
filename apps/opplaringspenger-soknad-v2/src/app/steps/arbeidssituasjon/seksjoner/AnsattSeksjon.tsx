import { AppText, useAppIntl } from '@app/i18n';
import { Buildings3Icon } from '@navikt/aksel-icons';
import { BodyLong, Box, Heading, HGrid, ReadMore, Show, VStack } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { yesOrNoIsAnswered } from '@sif/utils';
import { getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { TimeInput, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { normalarbeidstidGrenseverdier, normalTimerValidator } from '../arbeidssituasjonValidation';
import { HentArbeidsforholdFeilet } from '../info/HentArbeidsforholdFeilet';
import { NormalTimerHjelp } from '../info/NormalTimerHjelp';
import type { ArbeidssituasjonFormValues } from '../types';

export const AnsattSeksjon = ({ hentingAvArbeidsgivereFeilet }: { hentingAvArbeidsgivereFeilet: boolean }) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const arbeidsgivere = watch('ansatt_arbeidsforhold') ?? [];

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.arbeidsgivere.tittel')}>
            <VStack gap="space-24">
                {hentingAvArbeidsgivereFeilet ? (
                    <HentArbeidsforholdFeilet />
                ) : (
                    <VStack gap="space-8">
                        <BodyLong>
                            {arbeidsgivere.length > 0 ? (
                                <AppText
                                    id="steg.arbeidssituasjon.veileder.medArbeidsgiver"
                                    values={{ antall: arbeidsgivere.length }}
                                />
                            ) : (
                                <AppText id="steg.arbeidssituasjon.veileder.ingenArbeidsgiverFunnet" />
                            )}
                        </BodyLong>
                        <ReadMore header={text('steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver.header')}>
                            <BodyLong>
                                <AppText id="steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver" />
                            </BodyLong>
                        </ReadMore>
                    </VStack>
                )}
                {arbeidsgivere.map((forhold, index) => {
                    const navn = forhold.arbeidsgiver.navn;
                    const avsluttet = forhold.erAnsatt === YesOrNo.NO;
                    return (
                        <FormLayout.Panel key={forhold.arbeidsgiver.id} padding="space-16">
                            <HGrid columns="auto 1fr" gap="space-12">
                                <Show above="md">
                                    <Buildings3Icon fontSize="1.75rem" aria-hidden />
                                </Show>
                                <Box>
                                    <Heading level="3" size="small" spacing>
                                        {navn}
                                    </Heading>
                                    <FormLayout.Questions>
                                        <YesOrNoQuestion
                                            name={`ansatt_arbeidsforhold.${index}.erAnsatt`}
                                            legend={text('arbeidsforhold.erAnsatt.spm', { navn })}
                                            validate={validateField('arbeidsforhold.erAnsatt', getYesOrNoValidator(), {
                                                navn,
                                            })}
                                        />
                                        {avsluttet && (
                                            <FormLayout.QuestionRelatedMessage>
                                                <SifInfoCard>
                                                    <AppText id="arbeidsforhold.ikkeAnsatt.info" />
                                                </SifInfoCard>
                                            </FormLayout.QuestionRelatedMessage>
                                        )}
                                        {yesOrNoIsAnswered(forhold.erAnsatt) && (
                                            <TimeInput
                                                name={`ansatt_arbeidsforhold.${index}.jobberNormaltTimer`}
                                                label={text(
                                                    avsluttet
                                                        ? 'arbeidsforhold.jobberNormaltTimer.avsluttet.spm'
                                                        : 'arbeidsforhold.jobberNormaltTimer.spm',
                                                    { navn },
                                                )}
                                                description={<NormalTimerHjelp type="arbeidsforhold.ansatt" />}
                                                timeInputLayout={{ justifyContent: 'left', compact: true }}
                                                validate={validateField(
                                                    'arbeidsforhold.jobberNormaltTimer',
                                                    normalTimerValidator,
                                                    {
                                                        navn,
                                                        jobber: text(
                                                            avsluttet
                                                                ? 'arbeidsforhold.part.jobbet'
                                                                : 'arbeidsforhold.part.jobber',
                                                        ),
                                                        hvor: text('arbeidsforhold.part.hosArbeidsgiver', { navn }),
                                                        ...normalarbeidstidGrenseverdier,
                                                    },
                                                )}
                                            />
                                        )}
                                    </FormLayout.Questions>
                                </Box>
                            </HGrid>
                        </FormLayout.Panel>
                    );
                })}
            </VStack>
        </FormLayout.Section>
    );
};
