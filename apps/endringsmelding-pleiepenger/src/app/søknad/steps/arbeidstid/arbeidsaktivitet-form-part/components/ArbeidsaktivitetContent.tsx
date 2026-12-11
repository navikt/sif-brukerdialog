import './arbeidsaktivitetContent.scss';

import DateRangeExpansionCards from '@app/components/date-range-expansion-cards/DateRangeExpansionCards';
import EndretTag from '@app/components/tags/EndretTag';
import FerieTag from '@app/components/tags/FerieTag';
import TagsContainer from '@app/components/tags/tags-container/TagsContainer';
import { AppText, useAppIntl } from '@app/i18n';
import ArbeidstidUker from '@app/modules/arbeidstid-uker/ArbeidstidUker';
import { ArbeidstidUkerItem } from '@app/modules/arbeidstid-uker/types/ArbeidstidUkerItem';
import EndreArbeidstidForm from '@app/modules/endre-arbeidstid-form/EndreArbeidstidForm';
import EndreArbeidstidModal from '@app/modules/endre-arbeidstid-modal/EndreArbeidstidModal';
import {
    ArbeiderIPeriodenSvar,
    Arbeidsaktivitet,
    ArbeidsaktivitetType,
    ArbeidstidEndringMap,
    Arbeidsuke,
    LovbestemtFerieSøknadsdata,
    PeriodeMedArbeidstid,
} from '@app/types';
import { getArbeidsukeUtenFerie, harFjernetFerieIPeriode } from '@app/utils';
import { Alert, BodyShort, Heading, VStack } from '@navikt/ds-react';
import { YesOrNo } from '@navikt/sif-common-core-ds/src/types';
import { FormikInputGroup, FormikYesOrNoQuestion } from '@navikt/sif-common-formik-ds';
import {
    dateFormatter,
    DateRange,
    dateRangeToISODateRange,
    isDateInDateRange,
    ISODateRangeToDateRange,
} from '@navikt/sif-common-utils';
import { useState } from 'react';

import { ArbeidsaktivitetFormValues } from '../../ArbeidstidForm';
import {
    cleanupArbeidsaktivitetEndringer,
    getUkjentArbeidsaktivitetArbeidstidValidator,
} from '../../arbeidstidStepUtils';
import { arbeidsaktivitetUtils, getEndringerForArbeidsukeForm } from '../arbeidsaktivitetUtils';
import ArbeiderIPeriodenSpørsmål from './ArbeiderIPeriodenSpørsmål';
import ArbeidsaktivitetUtenforPeriodeInfo from './ArbeidsaktivitetUtenforPeriodeInfo';

interface Props {
    perioder: PeriodeMedArbeidstid[];
    endringer: ArbeidstidEndringMap | undefined;
    lovbestemtFerie?: LovbestemtFerieSøknadsdata;
    arbeidsaktivitet: Arbeidsaktivitet;
    parentFieldName: string;
    formValues: ArbeidsaktivitetFormValues;
    tillattEndringsperiode: DateRange;
    onArbeidstidAktivitetChange: (arbeidstidEndringer: ArbeidstidEndringMap) => void;
}

const ArbeidsaktivitetContent = ({
    perioder,
    endringer,
    lovbestemtFerie,
    arbeidsaktivitet,
    formValues,
    parentFieldName,
    tillattEndringsperiode,
    onArbeidstidAktivitetChange,
}: Props) => {
    const { text } = useAppIntl();
    const [arbeidsukerForEndring, setArbeidsukerForEndring] = useState<Arbeidsuke[] | undefined>();
    const [dialogErÅpen, setDialogErÅpen] = useState(false);
    const [resetUkerTabellCounter, setResetUkerTabellCounter] = useState(0);

    const erNyArbeidsgiver =
        arbeidsaktivitet.type === ArbeidsaktivitetType.arbeidstaker && arbeidsaktivitet.erUkjentArbeidsforhold;
    const feriedagerForArbeidstid = erNyArbeidsgiver ? undefined : lovbestemtFerie?.feriedager;
    const arbeiderIPerioden = formValues?.arbeiderIPerioden;
    const mottarOmsorgsstønad = formValues?.mottarOmsorgsstønad;

    const spørOmOmsorgsstønad = arbeidsaktivitet.type === ArbeidsaktivitetType.frilanser;

    const renderArbeidstidUker = (periode: PeriodeMedArbeidstid) => {
        return (
            <ArbeidstidUker
                listItems={arbeidsaktivitetUtils.getArbeidstidUkerItemFromArbeidsuker(
                    periode.arbeidsuker,
                    endringer,
                    lovbestemtFerie,
                    erNyArbeidsgiver,
                )}
                visEndringSomOpprinnelig={erNyArbeidsgiver}
                triggerResetValgCounter={resetUkerTabellCounter}
                arbeidstidKolonneTittel={text('arbeidstidUkeTabell.header.arbeidstid.title')}
                onEndreUker={(uker: ArbeidstidUkerItem[]) => {
                    setArbeidsukerForEndring(
                        uker.map((uke) =>
                            getArbeidsukeUtenFerie(periode.arbeidsuker[uke.isoDateRange], feriedagerForArbeidstid),
                        ),
                    );
                    setDialogErÅpen(true);
                }}
            />
        );
    };

    const renderAccordionHeader = (periode: PeriodeMedArbeidstid) => {
        const harEndringer =
            endringer !== undefined &&
            Object.keys(endringer)
                .map(ISODateRangeToDateRange)
                .some((dr) => isDateInDateRange(dr.from, periode));

        const harFjernetFerie =
            lovbestemtFerie !== undefined ? harFjernetFerieIPeriode(lovbestemtFerie, periode) : false;

        return (
            <div className="arbeidsaktivitetContentHeader">
                <div className="arbeidsaktivitetContentHeader__title">
                    {dateFormatter.full(periode.from)} - {dateFormatter.full(periode.to)}
                </div>
                <TagsContainer>
                    {harEndringer && (
                        <EndretTag>
                            <AppText id="arbeidsaktivitetContent.tags.endretArbeid" />
                        </EndretTag>
                    )}
                    {harFjernetFerie && (
                        <FerieTag type="fjernet">
                            <AppText id="arbeidsaktivitetContent.tags.ferieFjernet" />
                        </FerieTag>
                    )}
                </TagsContainer>
            </div>
        );
    };

    const visPerioder = spørOmOmsorgsstønad === false || (spørOmOmsorgsstønad && mottarOmsorgsstønad !== undefined);

    return (
        <VStack gap="space-32">
            {erNyArbeidsgiver && (
                <ArbeiderIPeriodenSpørsmål arbeidsaktivitet={arbeidsaktivitet} parentFieldName={parentFieldName} />
            )}
            {(erNyArbeidsgiver === false || arbeiderIPerioden === ArbeiderIPeriodenSvar.redusert) && (
                <>
                    {spørOmOmsorgsstønad && (
                        <VStack gap="space-8">
                            <FormikYesOrNoQuestion
                                name={`${parentFieldName}.mottarOmsorgsstønad`}
                                legend={text('arbeidsaktivitetContent.omsorgsstønad.legend')}
                            />
                            {mottarOmsorgsstønad === YesOrNo.YES && (
                                <Alert variant="info">
                                    <BodyShort spacing={true}>
                                        <AppText id="arbeidsaktivitetContent.omsorgsstønad.1" />
                                    </BodyShort>
                                    <BodyShort>
                                        <AppText id="arbeidsaktivitetContent.omsorgsstønad.2" />
                                    </BodyShort>
                                </Alert>
                            )}
                        </VStack>
                    )}
                    {visPerioder && (
                        <div>
                            {perioder.length > 0 ? (
                                <>
                                    <Heading level="3" size="small" spacing={true}>
                                        <AppText
                                            id="arbeidsaktivitetContent.heading.perioder"
                                            values={{ antallPerioder: perioder.length }}
                                        />
                                    </Heading>
                                    <VStack gap="space-24">
                                        <ArbeidsaktivitetUtenforPeriodeInfo
                                            arbeidsaktivitet={arbeidsaktivitet}
                                            tillattEndringsperiode={tillattEndringsperiode}
                                        />
                                        <FormikInputGroup
                                            legend={arbeidsaktivitet.navn}
                                            hideLegend={true}
                                            errorPropagation={false}
                                            name={`arbeidsgiver_${arbeidsaktivitet.key}`}
                                            validate={getUkjentArbeidsaktivitetArbeidstidValidator(
                                                arbeidsaktivitet,
                                                endringer,
                                                arbeiderIPerioden,
                                            )}>
                                            {perioder.length === 1 ? (
                                                renderArbeidstidUker(perioder[0])
                                            ) : (
                                                <DateRangeExpansionCards
                                                    dateRanges={perioder}
                                                    renderContent={(periode) => renderArbeidstidUker(periode)}
                                                    renderHeader={(periode) => renderAccordionHeader(periode)}
                                                />
                                            )}
                                        </FormikInputGroup>
                                    </VStack>
                                </>
                            ) : (
                                <>
                                    <Heading level="3" size="small" spacing={true}>
                                        <AppText id="arbeidsaktivitetContent.heading.ingenPerioder" />
                                    </Heading>
                                    <ArbeidsaktivitetUtenforPeriodeInfo
                                        arbeidsaktivitet={arbeidsaktivitet}
                                        tillattEndringsperiode={tillattEndringsperiode}
                                    />
                                </>
                            )}
                        </div>
                    )}
                </>
            )}
            <EndreArbeidstidModal
                title={arbeidsaktivitet.navn}
                open={dialogErÅpen}
                onClose={() => setDialogErÅpen(false)}
                onClosed={() => setArbeidsukerForEndring(undefined)}>
                {arbeidsukerForEndring && (
                    <EndreArbeidstidForm
                        arbeidsuker={arbeidsukerForEndring}
                        lovbestemtFerie={lovbestemtFerie}
                        endring={
                            endringer ? getEndringerForArbeidsukeForm(arbeidsukerForEndring, endringer) : undefined
                        }
                        onCancel={() => setDialogErÅpen(false)}
                        onSubmit={(data) => {
                            setDialogErÅpen(false);
                            const nyeEndringer: ArbeidstidEndringMap = {};
                            data.perioder.forEach((periode) => {
                                nyeEndringer[dateRangeToISODateRange(periode)] = data.endring;
                            });
                            onArbeidstidAktivitetChange(
                                cleanupArbeidsaktivitetEndringer(
                                    {
                                        ...endringer,
                                        ...nyeEndringer,
                                    },
                                    arbeidsaktivitet,
                                    feriedagerForArbeidstid,
                                ),
                            );
                            setResetUkerTabellCounter(resetUkerTabellCounter + 1);
                        }}
                    />
                )}
            </EndreArbeidstidModal>
        </VStack>
    );
};

export default ArbeidsaktivitetContent;
