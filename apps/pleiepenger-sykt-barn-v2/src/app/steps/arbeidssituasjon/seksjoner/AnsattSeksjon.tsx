import { AppText, useAppIntl } from '@app/i18n';
import { Buildings3Icon } from '@navikt/aksel-icons';
import { BodyLong, Box, Heading, HGrid, ReadMore, Show, VStack } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, ISODate } from '@sif/utils';
import { getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { TimeInput, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { MAKS_TIMER_PER_UKE, validateNormalarbeidstid } from '../arbeidssituasjonValidation';
import { AnsettelsesperioderInfo } from '../info/AnsettelsesperioderInfo';
import { HentArbeidsforholdFeiletInfo } from '../info/HentArbeidsforholdFeiletInfo';
import { InfoArbeiderNormaltTimerAnsatt } from '../info/InfoArbeiderNormaltTimerIUken';
import { ArbeidssituasjonFormValues } from '../types';

type Props = { fraOgMed: ISODate; visSluttetISøknadsperioden: boolean; hentArbeidsgivereFeilet: boolean };

export const AnsattSeksjon = ({ fraOgMed, visSluttetISøknadsperioden, hentArbeidsgivereFeilet }: Props) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const arbeidsgivere = watch('ansatt_arbeidsforhold') ?? [];

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.tittel')}>
            <VStack gap="space-24">
                {hentArbeidsgivereFeilet ? (
                    <HentArbeidsforholdFeiletInfo visFortsettInfo />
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
                        <ReadMore header={text('steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver.tittel')}>
                            <BodyLong>
                                <AppText id="steg.arbeidssituasjon.veileder.manglerDetArbeidsgiver" />
                            </BodyLong>
                        </ReadMore>
                    </VStack>
                )}
                {arbeidsgivere.length > 0 && (
                    <VStack gap="space-16">
                        {arbeidsgivere.map((forhold, index) => {
                            const visNormalarbeidstid =
                                !visSluttetISøknadsperioden ||
                                forhold.erAnsatt === YesOrNo.YES ||
                                (forhold.erAnsatt === YesOrNo.NO && forhold.sluttetFørSøknadsperiode === YesOrNo.NO);
                            const intlValues = {
                                jobber: text(
                                    forhold.erAnsatt === YesOrNo.YES
                                        ? 'arbeidsforhold.arbeidsforholdIntlValues.jobber'
                                        : 'arbeidsforhold.arbeidsforholdIntlValues.jobbet',
                                ),
                                hvor: text('arbeidsforhold.arbeidsforholdIntlValues.somAnsatt', {
                                    arbeidsgiverNavn: forhold.navn,
                                }),
                            };
                            return (
                                <FormLayout.Panel key={forhold.id} padding="space-16" paddingBlock="space-16 space-28">
                                    <HGrid columns="auto 1fr" gap="space-8">
                                        <Show above="md">
                                            <Buildings3Icon fontSize="1.75rem" aria-hidden />
                                        </Show>
                                        <Box>
                                            <Heading size="small" level="3">
                                                {forhold.navn}
                                            </Heading>
                                            {forhold.ansettelsesperioder && (
                                                <BodyLong as="div">
                                                    <AnsettelsesperioderInfo perioder={forhold.ansettelsesperioder} />
                                                </BodyLong>
                                            )}
                                            <Box marginBlock="space-24 space-0">
                                                <FormLayout.Questions>
                                                    <YesOrNoQuestion
                                                        name={`ansatt_arbeidsforhold.${index}.erAnsatt`}
                                                        legend={text('arbeidsforhold.erAnsatt.spm', {
                                                            navn: forhold.navn,
                                                        })}
                                                        validate={validateField(
                                                            'arbeidsforhold.erAnsatt',
                                                            getYesOrNoValidator(),
                                                            {
                                                                navn: forhold.navn,
                                                            },
                                                        )}
                                                    />
                                                    {forhold.erAnsatt === YesOrNo.NO && (
                                                        <FormLayout.QuestionBleedTop>
                                                            <SifInfoCard>
                                                                {text('arbeidsforhold.ikkeAnsatt.info')}
                                                            </SifInfoCard>
                                                            {visSluttetISøknadsperioden && (
                                                                <YesOrNoQuestion
                                                                    name={`ansatt_arbeidsforhold.${index}.sluttetFørSøknadsperiode`}
                                                                    legend={text(
                                                                        'arbeidsforhold.sluttetFørSøknadsperiode.spm',
                                                                        {
                                                                            navn: forhold.navn,
                                                                            fraDato: dateFormatter.full(fraOgMed),
                                                                        },
                                                                    )}
                                                                    validate={validateField(
                                                                        'arbeidsforhold.sluttetFørSøknadsperiode',
                                                                        getYesOrNoValidator(),
                                                                        {
                                                                            navn: forhold.navn,
                                                                            fraDato: dateFormatter.full(fraOgMed),
                                                                        },
                                                                    )}
                                                                />
                                                            )}
                                                        </FormLayout.QuestionBleedTop>
                                                    )}
                                                    {forhold.erAnsatt && visNormalarbeidstid && (
                                                        <TimeInput
                                                            timeInputLayout={{ justifyContent: 'left', compact: true }}
                                                            name={`ansatt_arbeidsforhold.${index}.timerPerUke`}
                                                            label={text(
                                                                'arbeidsforhold.arbeiderNormaltTimerPerUke.snitt.spm',
                                                                intlValues,
                                                            )}
                                                            description={<InfoArbeiderNormaltTimerAnsatt />}
                                                            validate={validateField(
                                                                'arbeidsforhold.arbeiderNormaltTimerPerUke',
                                                                validateNormalarbeidstid,
                                                                {
                                                                    ...intlValues,
                                                                    min: text('arbeidstid.timer', { timer: 0 }),
                                                                    max: text('arbeidstid.timer', {
                                                                        timer: MAKS_TIMER_PER_UKE,
                                                                    }),
                                                                },
                                                            )}
                                                        />
                                                    )}
                                                </FormLayout.Questions>
                                            </Box>
                                        </Box>
                                    </HGrid>
                                </FormLayout.Panel>
                            );
                        })}
                    </VStack>
                )}
            </VStack>
        </FormLayout.Section>
    );
};
