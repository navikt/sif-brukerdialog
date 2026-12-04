import { AppIntlShape, AppText, useAppIntl } from '@app/i18n';
import { BodyLong, BodyShort, Heading, ReadMore, VStack } from '@navikt/ds-react';
import { SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { dateFormatter, decimalDurationToDuration } from '@sif/utils';
import { getRequiredFieldValidator } from '@sif/validation';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

import { NumberInput, RadioGroup, YesOrNoQuestion } from './arbeidstidFormComponents';
import { getArbeidsukerIPerioden, periodeHarMinstToHeleArbeidsuker } from './arbeidstidStegUtils';
import { validateArbeidstidForUke, validateArbeidstidTimer } from './arbeidstidValidation';
import { ArbeiderIPeriodenSvar, ArbeidstidAktivitet, ArbeidstidFormValues, ArbeidsukeInfo } from './types';

type Props = {
    aktivitet: ArbeidstidAktivitet;
    mottarOmsorgsstønad: boolean;
    søkerFremITid: boolean;
};

const getHvor = ({ text }: AppIntlShape, aktivitet: ArbeidstidAktivitet): string => {
    switch (aktivitet.type) {
        case 'ANSATT':
            return text('arbeidsforhold.arbeidsforholdIntlValues.somAnsatt', {
                arbeidsgiverNavn: aktivitet.arbeidsgiverNavn,
            });
        case 'FRILANSER':
            return text('arbeidsforhold.arbeidsforholdIntlValues.somFrilanser');
        case 'SELVSTENDIG':
            return text('arbeidsforhold.arbeidsforholdIntlValues.somSN');
    }
};

const formatTimer = ({ text }: AppIntlShape, desimaltimer: number): string => {
    const { hours, minutes } = decimalDurationToDuration(desimaltimer);
    const timer = Number(hours);
    const minutter = Number(minutes);
    if (minutter === 0) {
        return text('arbeidstid.timer', { timer });
    }
    if (timer === 0) {
        return text('arbeidstid.minutter', { minutter });
    }
    return text('arbeidstid.timerOgMinutter', { timer, minutter });
};

/** Hel uke (120 timer) trenger ingen tekst: normalarbeidstid er maks 100 timer og stopper valideringen først. */
const getDagInfo = ({ text, locale }: AppIntlShape, uke: ArbeidsukeInfo): string => {
    const fraDag = dateFormatter.day(uke.fraOgMed, locale);
    const tilDag = dateFormatter.day(uke.arbeidsdagerTilOgMed, locale);
    switch (uke.antallArbeidsdager) {
        case 1:
            return text('arbeidIPeriode.uke.dagInfo.enDag', { fraDag });
        case 2:
            return text('arbeidIPeriode.uke.dagInfo.toDager', { fraDag, tilDag });
        default:
            return text('arbeidIPeriode.uke.dagInfo.flereDager', { fraDag, tilDag });
    }
};

const ArbeidstidInfo = ({ aktivitet, mottarOmsorgsstønad, søkerFremITid }: Props) => {
    const { text, locale } = useAppIntl();
    const endringTekst =
        aktivitet.type === 'SELVSTENDIG'
            ? 'arbeidIPeriode.redusert.endring.sn.tekst'
            : 'arbeidIPeriode.redusert.endring.arb_frilans.tekst';

    return (
        <VStack gap="space-16">
            {aktivitet.type === 'ANSATT' && (
                <Heading level="3" size="small">
                    {text('arbeidIPeriode.info.ansatt.tittel', { arbeidsgiverNavn: aktivitet.arbeidsgiverNavn })}
                </Heading>
            )}
            {aktivitet.type === 'SELVSTENDIG' && (
                <Heading level="3" size="small">
                    <AppText id="arbeidIPeriode.info.selvstendig.tittel" />
                </Heading>
            )}
            {aktivitet.type === 'FRILANSER' && (
                <>
                    <Heading level="3" size="small">
                        <AppText id="arbeidIPeriode.info.frilanser.tittel" />
                    </Heading>
                    {aktivitet.frilanstype && (
                        <BodyLong>
                            <AppText id={`arbeidIPeriode.info.frilanser.tekst.${aktivitet.frilanstype}`} />
                        </BodyLong>
                    )}
                    {mottarOmsorgsstønad && (
                        <BodyLong>
                            <AppText id="arbeidIPeriode.redusert.info.tekst.mottarOmsorgsstønad" />
                        </BodyLong>
                    )}
                </>
            )}
            {søkerFremITid && (
                <BodyLong>
                    <AppText id="arbeidIPeriode.redusert.info.tekst" />
                </BodyLong>
            )}
            <ReadMore header={text('arbeidIPeriode.redusert.endring.tittel')}>
                <AppText id={endringTekst} values={{ locale }} />
            </ReadMore>
        </VStack>
    );
};

export const ArbeidIPeriodeSpørsmål = (props: Props) => {
    const { aktivitet } = props;
    const appIntl = useAppIntl();
    const { text, locale } = appIntl;
    const { validateField } = useSifValidate('arbeidstidForm');
    const { watch, clearErrors } = useFormContext<ArbeidstidFormValues>();
    const prefix = `${aktivitet.fieldPrefix}.arbeidIPeriode` as const;
    const value = watch(prefix);

    const hvor = getHvor(appIntl, aktivitet);
    const maksTimer = formatTimer(appIntl, aktivitet.normalarbeidstid);
    const spørsmål = (key: 'arbeiderIPerioden' | 'erLiktHverUke' | 'snittTimerPerUke' | 'arbeidsuker') =>
        text(`arbeidIPeriode.spørsmål.${aktivitet.type}.${key}`, { hvor });

    const visErLiktSpørsmål = periodeHarMinstToHeleArbeidsuker(aktivitet.periode);
    const erRedusert = value?.arbeiderIPerioden === ArbeiderIPeriodenSvar.redusert;
    const visArbeidsuker = erRedusert && (!visErLiktSpørsmål || value.erLiktHverUke === YesOrNo.NO);
    const visSnittTimerPerUke = erRedusert && visErLiktSpørsmål && value.erLiktHverUke === YesOrNo.YES;

    useEffect(() => {
        if (!erRedusert || !visErLiktSpørsmål) {
            clearErrors(`${prefix}.erLiktHverUke`);
        }
        if (!visSnittTimerPerUke) {
            clearErrors(`${prefix}.snittTimerPerUke`);
        }
        if (!visArbeidsuker) {
            clearErrors(`${prefix}.arbeidsuker`);
        }
    }, [clearErrors, prefix, erRedusert, visErLiktSpørsmål, visSnittTimerPerUke, visArbeidsuker]);

    return (
        <FormLayout.Questions>
            <RadioGroup
                name={`${prefix}.arbeiderIPerioden`}
                legend={spørsmål('arbeiderIPerioden')}
                description={
                    aktivitet.frilanstype === 'FRILANS_HONORAR'
                        ? text('arbeidIPeriode.arbeiderIPerioden.description')
                        : undefined
                }
                radios={[
                    {
                        label: text('arbeidIPeriode.arbeiderIPerioden.svar.jobberIkke'),
                        value: ArbeiderIPeriodenSvar.heltFravær,
                    },
                    {
                        label: text('arbeidIPeriode.arbeiderIPerioden.svar.jobberRedusert'),
                        value: ArbeiderIPeriodenSvar.redusert,
                    },
                    {
                        label: text('arbeidIPeriode.arbeiderIPerioden.svar.jobberVanlig'),
                        value: ArbeiderIPeriodenSvar.somVanlig,
                    },
                ]}
                validate={validateField('arbeidIPeriode.arbeiderIPerioden', getRequiredFieldValidator(), { hvor })}
            />
            {erRedusert && (
                <FormLayout.Panel bleedTop>
                    <FormLayout.Questions>
                        <ArbeidstidInfo {...props} />
                        {visErLiktSpørsmål && (
                            <YesOrNoQuestion
                                name={`${prefix}.erLiktHverUke`}
                                legend={spørsmål('erLiktHverUke')}
                                labels={{
                                    yes: text('arbeidIPeriode.erLiktHverUke.ja'),
                                    no: text('arbeidIPeriode.erLiktHverUke.nei'),
                                }}
                                validate={validateField('arbeidIPeriode.erLiktHverUke', getRequiredFieldValidator(), {
                                    hvor,
                                })}
                            />
                        )}
                        {visSnittTimerPerUke && (
                            <NumberInput
                                name={`${prefix}.snittTimerPerUke`}
                                label={spørsmål('snittTimerPerUke')}
                                width="xs"
                                maxLength={5}
                                validate={validateField(
                                    'arbeidIPeriode.snittTimerPerUke',
                                    validateArbeidstidTimer(aktivitet.normalarbeidstid),
                                    { hvor, min: 1, max: maksTimer },
                                )}
                            />
                        )}
                        {visArbeidsuker && (
                            <SifInputGroup name={`${prefix}.arbeidsuker`} legend={spørsmål('arbeidsuker')}>
                                <VStack gap="space-24" paddingBlock="space-16 space-0">
                                    {getArbeidsukerIPerioden(aktivitet.periode).map((uke) => (
                                        <NumberInput
                                            key={uke.key}
                                            name={`${prefix}.arbeidsuker.${uke.key}.snittTimerPerUke`}
                                            label={
                                                <>
                                                    <AppText
                                                        id="arbeidIPeriode.uke.ukenummer"
                                                        values={{ ukenummer: uke.ukenummer }}
                                                    />
                                                    <br />
                                                    <BodyShort as="div">
                                                        {dateFormatter.compact(uke.fraOgMed, locale)} -{' '}
                                                        {dateFormatter.compact(uke.tilOgMed, locale)}
                                                    </BodyShort>
                                                </>
                                            }
                                            width="xs"
                                            maxLength={5}
                                            validate={validateField(
                                                'arbeidIPeriode.arbeidsuke',
                                                validateArbeidstidForUke(
                                                    aktivitet.normalarbeidstid,
                                                    uke.antallArbeidsdager,
                                                ),
                                                {
                                                    hvor,
                                                    ukenummer: uke.ukenummer,
                                                    min: 0,
                                                    max: maksTimer,
                                                    dagInfo: getDagInfo(appIntl, uke),
                                                },
                                            )}
                                        />
                                    ))}
                                </VStack>
                            </SifInputGroup>
                        )}
                    </FormLayout.Questions>
                </FormLayout.Panel>
            )}
        </FormLayout.Questions>
    );
};
