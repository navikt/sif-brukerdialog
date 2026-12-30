import { AppText, useAppIntl } from '@app/i18n';
import { getLenker } from '@app/lenker';
import type { Arbeidsgiver } from '@app/types/Soknadsdata';
import { BriefcaseIcon } from '@navikt/aksel-icons';
import { BodyLong, Box, Heading, HGrid, Link, List, ReadMore, Show, VStack } from '@navikt/ds-react';
import { useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { dateFormatter, getDateToday, isISODate, prettifyDateExtended } from '@sif/utils';
import { getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

import { Datepicker, TimeInput, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { erFrilanserISøknadsperiode, harFrilansoppdrag } from '../arbeidssituasjonStegUtils';
import {
    getDate50YearsAgo,
    getFrilansSluttdatoValidator,
    getFrilansStartdatoValidator,
    normalarbeidstidGrenseverdier,
    normalTimerValidator,
} from '../arbeidssituasjonValidation';
import { NormalTimerHjelp } from '../info/NormalTimerHjelp';
import type { ArbeidssituasjonFormValues } from '../types';

const FrilansoppdragPeriode = ({ oppdrag }: { oppdrag: Arbeidsgiver }) => {
    const { locale } = useAppIntl();
    if (!isISODate(oppdrag.ansattFom)) {
        return null;
    }
    const fra = prettifyDateExtended(oppdrag.ansattFom, locale);
    if (isISODate(oppdrag.ansattTom)) {
        return (
            <AppText
                id="frilansoppdragListe.oppdrag"
                values={{
                    kurs: (
                        <AppText
                            id="frilansoppdragListe.kurs.avsluttet"
                            values={{ fra, til: prettifyDateExtended(oppdrag.ansattTom, locale) }}
                        />
                    ),
                }}
            />
        );
    }
    return (
        <AppText
            id="frilansoppdragListe.oppdrag"
            values={{ kurs: <AppText id="frilansoppdragListe.kurs.pågående" values={{ fra }} /> }}
        />
    );
};

export const FrilansSeksjon = ({ fraOgMed, tilOgMed }: { fraOgMed: string; tilOgMed: string }) => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { unregister, watch } = useFormContext<ArbeidssituasjonFormValues>();
    const frilans = watch('frilans');
    const frilansoppdrag = watch('frilansoppdrag') ?? [];
    const harOppdrag = harFrilansoppdrag(frilansoppdrag);
    const avsluttet = frilans?.jobberFortsattSomFrilans === YesOrNo.NO;
    const aktiv = frilans && erFrilanserISøknadsperiode({ fraOgMed, tilOgMed }, frilans, frilansoppdrag);
    const visDetaljer = frilans?.harHattInntektSomFrilanser === YesOrNo.YES || harOppdrag;

    useEffect(() => {
        const options = { keepDefaultValue: true, keepError: false, keepValue: true };
        if (!visDetaljer) {
            unregister(['frilans.startdato', 'frilans.jobberFortsattSomFrilans'], options);
        }
        if (!visDetaljer || !avsluttet) {
            unregister('frilans.sluttdato', options);
        }
        if (!visDetaljer || !aktiv) {
            unregister('frilans.jobberNormaltTimer', options);
        }
    }, [aktiv, avsluttet, unregister, visDetaljer]);

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.frilanser.tittel')}>
            <FormLayout.Questions>
                {harOppdrag ? (
                    <FormLayout.Panel padding="space-16">
                        <HGrid columns="auto 1fr" gap="space-12">
                            <Show above="md">
                                <BriefcaseIcon fontSize="1.75rem" aria-hidden />
                            </Show>
                            <Box>
                                <Heading level="3" size="small" spacing>
                                    <AppText id="frilansoppdragInfo.tittel" />
                                </Heading>
                                <VStack gap="space-16">
                                    <List>
                                        {frilansoppdrag.map((oppdrag) => (
                                            <List.Item key={oppdrag.id}>
                                                <BodyLong as="div" weight="semibold">
                                                    {oppdrag.navn}
                                                </BodyLong>
                                                <FrilansoppdragPeriode oppdrag={oppdrag} />
                                            </List.Item>
                                        ))}
                                    </List>
                                    <BodyLong>
                                        <AppText id="frilansoppdragInfo.tekst" />
                                    </BodyLong>
                                </VStack>
                            </Box>
                        </HGrid>
                    </FormLayout.Panel>
                ) : (
                    <YesOrNoQuestion
                        name="frilans.harHattInntektSomFrilanser"
                        legend={text('frilanser.harDuHattInntekt.spm')}
                        description={
                            <ReadMore header={text('frilanser.hjelpetekst.spm')}>
                                <BodyLong>
                                    <AppText id="frilanser.hjelpetekst" />{' '}
                                    <Link
                                        href={getLenker(locale).skattArbeid}
                                        target="_blank"
                                        rel="noopener noreferrer">
                                        <AppText id="frilanser.hjelpetekst.skatteetatenLenke" />
                                    </Link>
                                </BodyLong>
                                <Heading level="3" size="xsmall" spacing>
                                    <AppText id="frilanser.hjelpetekst.2.heading" />
                                </Heading>
                                <BodyLong>
                                    <AppText id="frilanser.hjelpetekst.2" />
                                </BodyLong>
                            </ReadMore>
                        }
                        validate={validateField('frilans.harHattInntektSomFrilanser', getYesOrNoValidator())}
                    />
                )}
                {visDetaljer && (
                    <FormLayout.Panel bleedTop>
                        {harOppdrag && (
                            <Heading level="3" size="small" spacing>
                                <AppText id="arbeidssituasjonFrilanser.frilanserPart.tittel" />
                            </Heading>
                        )}
                        <FormLayout.Questions>
                            <Datepicker
                                name="frilans.startdato"
                                label={text('frilanser.nårStartet.spm')}
                                minDate={getDate50YearsAgo()}
                                maxDate={getDateToday()}
                                validate={validateField('frilans.startdato', getFrilansStartdatoValidator(tilOgMed), {
                                    dato: dateFormatter.compact(getDate50YearsAgo(), locale),
                                })}
                            />
                            <YesOrNoQuestion
                                name="frilans.jobberFortsattSomFrilans"
                                legend={text('frilanser.jobberFortsatt.spm')}
                                validate={validateField('frilans.jobberFortsattSomFrilans', getYesOrNoValidator())}
                            />
                            {avsluttet && (
                                <Datepicker
                                    name="frilans.sluttdato"
                                    label={text('frilanser.nårSluttet.spm')}
                                    minDate={isISODate(frilans?.startdato) ? frilans.startdato : undefined}
                                    maxDate={getDateToday()}
                                    validate={validateField(
                                        'frilans.sluttdato',
                                        getFrilansSluttdatoValidator(fraOgMed, harOppdrag, frilans?.startdato),
                                    )}
                                />
                            )}
                            {aktiv && (
                                <TimeInput
                                    name="frilans.jobberNormaltTimer"
                                    label={text(
                                        avsluttet
                                            ? 'frilanser.jobberNormaltTimer.avsluttet.spm'
                                            : 'frilanser.jobberNormaltTimer.spm',
                                    )}
                                    description={<NormalTimerHjelp type="arbeidsforhold.frilanser" />}
                                    timeInputLayout={{ justifyContent: 'left', compact: true }}
                                    validate={validateField('arbeidsforhold.jobberNormaltTimer', normalTimerValidator, {
                                        jobber: text(
                                            avsluttet ? 'arbeidsforhold.part.jobbet' : 'arbeidsforhold.part.jobber',
                                        ),
                                        hvor: text('arbeidsforhold.part.som.FRILANSER'),
                                        ...normalarbeidstidGrenseverdier,
                                    })}
                                />
                            )}
                        </FormLayout.Questions>
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Section>
    );
};
