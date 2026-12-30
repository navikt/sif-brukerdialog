import { useAppIntl } from '@app/i18n';
import { Fieldset, Heading, HStack } from '@navikt/ds-react';
import { useSifValidate } from '@sif/rhf';
import { capsFirstCharacter, dateFormatter, getISOWeekNumber, type ISODate } from '@sif/utils';
import { getTimeValidator } from '@sif/validation';

import { TimeInput } from './arbeidstidFormComponents';
import type { Arbeidsuke } from './arbeidstidStegUtils';
import type { ArbeidstidAktivitet } from './types';

/** Samme format som v1, for eksempel «man. 5. 1.» */
const getDagLabel = (dato: ISODate, locale: string) => {
    const [, måned, dag] = dato.split('-').map(Number);
    return `${dateFormatter.day(dato, locale).substring(0, 3)}. ${dag}. ${måned}.`;
};

interface Props {
    uke: Arbeidsuke;
    fieldPrefix: ArbeidstidAktivitet['fieldPrefix'];
    hvor: string;
}

export const ArbeidIPeriodeUke = ({ uke: { mandag, dager }, fieldPrefix, hvor }: Props) => {
    const { text, locale } = useAppIntl();
    const { validateField } = useSifValidate('arbeidstidForm');

    return (
        <Fieldset
            legend={
                <Heading size="xsmall" level="3">
                    {capsFirstCharacter(
                        text('fraværIPeriode.arbeidIPeriodeSpørsmål.weekHeader', {
                            månedOgÅr: dateFormatter.monthFullYear(mandag, locale),
                            ukenummer: getISOWeekNumber(mandag),
                        }),
                    )}
                </Heading>
            }>
            <HStack gap="space-4" wrap>
                {dager.map(({ dato, erSøktFor }) => {
                    const label = (
                        <span className={erSøktFor ? 'font-normal' : 'font-normal line-through'}>
                            <span aria-hidden>{getDagLabel(dato, locale)}</span>
                            <span className="aksel-sr-only">{dateFormatter.dayDateMonth(dato, locale)}</span>
                        </span>
                    );
                    // Som v1: dager det ikke er søkt for, vises gjennomstreket og skjules på smale skjermer.
                    if (!erSøktFor) {
                        return (
                            <div key={dato} className="hidden w-28 sm:block">
                                {label}
                            </div>
                        );
                    }
                    return (
                        <div key={dato} className="w-28">
                            <TimeInput
                                name={`${fieldPrefix}.arbeidIPeriode.enkeltdager.${dato}`}
                                label={label}
                                timeInputLayout={{ direction: 'vertical', compact: true }}
                                timeInputLabels={{
                                    hours: text('fraværIPeriode.arbeidIPeriodeSpørsmål.timer'),
                                    minutes: text('fraværIPeriode.arbeidIPeriodeSpørsmål.minutter'),
                                }}
                                validate={validateField(
                                    'arbeidIPeriode.enkeltdag',
                                    getTimeValidator({ required: true, min: { hours: 0, minutes: 0 } }),
                                    { dato: dateFormatter.compact(dato, locale), hvor },
                                )}
                            />
                        </div>
                    );
                })}
            </HStack>
        </Fieldset>
    );
};
