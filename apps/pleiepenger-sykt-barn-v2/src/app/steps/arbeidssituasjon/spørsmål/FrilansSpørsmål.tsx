import { useAppIntl } from '@app/i18n';
import { BodyLong, BodyShort, ReadMore } from '@navikt/ds-react';
import { datePickerUtils, useSifValidate, YesOrNo } from '@sif/rhf';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, dateToISODate, getDateToday, ISODate, ISODateToDate } from '@sif/utils';
import { getCheckedValidator, getYesOrNoValidator } from '@sif/validation';
import { useFormContext } from 'react-hook-form';

import { Datepicker, RadioGroup, YesOrNoQuestion } from '../arbeidssituasjonFormComponents';
import { getStartdatoForNySomFrilanser } from '../arbeidssituasjonStegUtils';
import { getFrilansSluttdatoValidator, getFrilansStartdatoValidator } from '../arbeidssituasjonValidation';
import { ArbeidssituasjonFormValues, Frilanstype } from '../types';
import { FrilansNormalarbeidstidSpørsmål } from './FrilansNormalarbeidstidSpørsmål';

type Props = { fraOgMed: ISODate; tilOgMed: ISODate; normalarbeidstidForIkkeFrilanser: boolean };

export const FrilansSpørsmål = ({ fraOgMed, tilOgMed, normalarbeidstidForIkkeFrilanser }: Props) => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');
    const { watch } = useFormContext<ArbeidssituasjonFormValues>();
    const [frilans, omsorgsstønad, frilansoppdrag] = watch(['frilans', 'omsorgsstønad', 'frilansoppdrag']);
    const harFrilansoppdrag = (frilansoppdrag?.length ?? 0) > 0;
    const visNormalarbeidstidForIkkeFrilanser =
        normalarbeidstidForIkkeFrilanser &&
        harFrilansoppdrag &&
        omsorgsstønad?.mottarOmsorgsstønad === YesOrNo.NO &&
        frilans?.harHattInntektSomFrilanser === YesOrNo.NO;
    const visFrilansDetaljer =
        frilans?.frilanstype === Frilanstype.FRILANS ||
        frilans?.frilanstype === Frilanstype.FRILANS_HONORAR ||
        (frilans?.frilanstype === Frilanstype.HONORAR && frilans.misterHonorar === YesOrNo.YES);
    const minStartdato = getStartdatoForNySomFrilanser(fraOgMed);
    const dato = dateFormatter.dateShortMonthYear(minStartdato);
    const søknadsdato = getDateToday();
    const åttiÅrSiden = ISODateToDate(søknadsdato);
    åttiÅrSiden.setFullYear(åttiÅrSiden.getFullYear() - 80);

    return (
        <FormLayout.Questions>
            <YesOrNoQuestion
                name="frilans.harHattInntektSomFrilanser"
                legend={text('frilanser.harDuHattInntekt.spm')}
                description={
                    <>
                        {omsorgsstønad?.mottarOmsorgsstønad === YesOrNo.YES && (
                            <BodyShort spacing>{text('frilanser.harDuHattInntekt.omsorgsstønad')}</BodyShort>
                        )}
                        <ReadMore
                            header={text(
                                harFrilansoppdrag
                                    ? 'frilanser.harDuHattInntekt.hvaBetyr.spm'
                                    : 'frilanser.hjelpetekst.spm',
                            )}>
                            {harFrilansoppdrag ? (
                                <>
                                    <BodyLong spacing>{text('frilanser.harDuHattInntekt.hvaBetyr.info.1')}</BodyLong>
                                    <BodyLong>{text('frilanser.harDuHattInntekt.hvaBetyr.info.2')}</BodyLong>
                                </>
                            ) : (
                                <BodyLong>{text('frilanser.hjelpetekst.1')}</BodyLong>
                            )}
                        </ReadMore>
                    </>
                }
                validate={validateField('frilans.harHattInntektSomFrilanser', getYesOrNoValidator())}
            />
            {frilans?.harHattInntektSomFrilanser === YesOrNo.YES && (
                <FormLayout.Panel bleedTop>
                    <FormLayout.Questions>
                        <RadioGroup
                            name="frilans.frilanstype"
                            legend={text('frilanser.frilanstype.spm')}
                            radios={[
                                { value: Frilanstype.FRILANS, label: text('frilanser.frilanstype.FRILANS') },
                                {
                                    value: Frilanstype.FRILANS_HONORAR,
                                    label: text('frilanser.frilanstype.FRILANS_HONORAR'),
                                },
                                { value: Frilanstype.HONORAR, label: text('frilanser.frilanstype.HONORAR') },
                            ]}
                            validate={validateField('frilans.frilanstype', getCheckedValidator())}
                        />
                        {frilans.frilanstype === Frilanstype.HONORAR && (
                            <YesOrNoQuestion
                                name="frilans.misterHonorar"
                                legend={text('frilanser.misterHonorar.tittle')}
                                description={
                                    <ReadMore header={text('frilanser.misterHonorar.description.tittel')}>
                                        {text('frilanser.misterHonorar.description')}
                                    </ReadMore>
                                }
                                validate={validateField('frilans.misterHonorar', getYesOrNoValidator())}
                            />
                        )}
                        {frilans.frilanstype === Frilanstype.FRILANS_HONORAR && (
                            <SifInfoCard>{text('frilanser.frilanstype.FRILANS_HONORAR.info')}</SifInfoCard>
                        )}
                        {frilans.frilanstype === Frilanstype.HONORAR && frilans.misterHonorar === YesOrNo.YES && (
                            <SifInfoCard>{text('frilanser.misterHonorar.info')}</SifInfoCard>
                        )}
                        {visFrilansDetaljer && (
                            <>
                                <YesOrNoQuestion
                                    name="frilans.startetFørSisteTreHeleMåneder"
                                    legend={text('frilanser.startetFørSisteTreHeleMåneder.spm', { dato })}
                                    validate={validateField(
                                        'frilans.startetFørSisteTreHeleMåneder',
                                        getYesOrNoValidator(),
                                        { dato },
                                    )}
                                />
                                {frilans.startetFørSisteTreHeleMåneder === YesOrNo.NO && (
                                    <Datepicker
                                        name="frilans.startdato"
                                        label={text('frilanser.startdato.spm')}
                                        minDate={minStartdato}
                                        maxDate={tilOgMed}
                                        defaultMonth={ISODateToDate(tilOgMed)}
                                        validate={validateField(
                                            'frilans.startdato',
                                            getFrilansStartdatoValidator(fraOgMed, tilOgMed),
                                            { minDato: dato },
                                        )}
                                    />
                                )}
                                <YesOrNoQuestion
                                    name="frilans.erFortsattFrilanser"
                                    legend={text('frilanser.erFortsattFrilanser.spm')}
                                    validate={validateField('frilans.erFortsattFrilanser', getYesOrNoValidator())}
                                />
                                {frilans.erFortsattFrilanser === YesOrNo.NO && (
                                    <Datepicker
                                        name="frilans.sluttdato"
                                        label={text('frilanser.sluttdato.spm')}
                                        minDate={
                                            datePickerUtils.parseDatePickerValueToISODate(frilans.startdato) ??
                                            dateToISODate(åttiÅrSiden)
                                        }
                                        maxDate={søknadsdato}
                                        defaultMonth={ISODateToDate(tilOgMed)}
                                        validate={validateField(
                                            'frilans.sluttdato',
                                            getFrilansSluttdatoValidator(fraOgMed, søknadsdato, frilans.startdato),
                                        )}
                                    />
                                )}
                                <FrilansNormalarbeidstidSpørsmål />
                            </>
                        )}
                    </FormLayout.Questions>
                </FormLayout.Panel>
            )}
            {visNormalarbeidstidForIkkeFrilanser && (
                <>
                    <SifInfoCard>{text('arbeidsforhold.frilanser.normalarbeidstidIkkeFrilanser.intro')}</SifInfoCard>
                    <FrilansNormalarbeidstidSpørsmål avsluttet />
                </>
            )}
        </FormLayout.Questions>
    );
};
