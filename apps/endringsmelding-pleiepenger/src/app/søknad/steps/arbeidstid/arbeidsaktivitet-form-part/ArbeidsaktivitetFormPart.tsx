import ArbeidsaktivitetBlock from '@app/components/arbeidsaktivitet-block/ArbeidsaktivitetBlock';
import { useAppIntl } from '@app/i18n';
import {
    ArbeiderIPeriodenSvar,
    Arbeidsaktivitet,
    ArbeidsaktivitetType,
    Arbeidsforhold,
    ArbeidstidEndringMap,
    LovbestemtFerieSøknadsdata,
} from '@app/types';
import { DateRange } from '@navikt/sif-common-utils';

import { ArbeidsaktivitetFormValues, ArbeidstidFormFields } from '../ArbeidstidForm';
import { harEndretArbeidstidIPeriode } from './arbeidsaktivitetUtils';
import ArbeidsaktivitetContent from './components/ArbeidsaktivitetContent';

interface Props {
    arbeidsaktivitet: Arbeidsaktivitet;
    arbeidsforhold?: Arbeidsforhold;
    lovbestemtFerie?: LovbestemtFerieSøknadsdata;
    renderAsExpansionCard?: boolean;
    expansionCardDefaultOpen?: boolean;
    aktivitetFormValues: ArbeidsaktivitetFormValues;
    arbeiderIPerioden?: ArbeiderIPeriodenSvar;
    tillattEndringsperiode: DateRange;
    onArbeidstidChange: (arbeidstidEndringer: ArbeidstidEndringMap) => void;
}

const ArbeidsaktivitetFormPart = ({
    arbeidsaktivitet,
    lovbestemtFerie,
    renderAsExpansionCard,
    expansionCardDefaultOpen,
    aktivitetFormValues,
    tillattEndringsperiode,
    onArbeidstidChange,
}: Props) => {
    const { text } = useAppIntl();
    const aktivitetFieldName = `${ArbeidstidFormFields.arbeidsaktivitet}.${arbeidsaktivitet.key}`;
    const endringer = aktivitetFormValues?.endringer;
    const perioder = arbeidsaktivitet.perioderMedArbeidstid;
    const erUkjent =
        arbeidsaktivitet.type === ArbeidsaktivitetType.arbeidstaker && arbeidsaktivitet.erUkjentArbeidsforhold;

    const harEndringer = perioder.some((periode) => harEndretArbeidstidIPeriode(periode, endringer, erUkjent));

    return (
        <div data-testid={`aktivitet_${arbeidsaktivitet.key}`}>
            <ArbeidsaktivitetBlock
                type={arbeidsaktivitet.type}
                navn={arbeidsaktivitet.navn}
                arbeidsgiver={
                    arbeidsaktivitet.type === ArbeidsaktivitetType.arbeidstaker
                        ? arbeidsaktivitet.arbeidsgiver
                        : undefined
                }
                endret={harEndringer ? { tekst: text('arbeidsaktivitetFormPart.aktivitet.erEndret') } : undefined}
                erUkjent={erUkjent}
                renderAsExpansionCard={renderAsExpansionCard}
                expansionCardDefaultOpen={expansionCardDefaultOpen}>
                <ArbeidsaktivitetContent
                    perioder={perioder}
                    arbeidsaktivitet={arbeidsaktivitet}
                    lovbestemtFerie={lovbestemtFerie}
                    endringer={endringer}
                    parentFieldName={aktivitetFieldName}
                    formValues={aktivitetFormValues}
                    tillattEndringsperiode={tillattEndringsperiode}
                    onArbeidstidAktivitetChange={onArbeidstidChange}
                />
            </ArbeidsaktivitetBlock>
        </div>
    );
};

export default ArbeidsaktivitetFormPart;
