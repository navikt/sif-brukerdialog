import { AppText } from '@app/i18n';
import { YesOrNo } from '@sif/rhf';
import { SifInfoCard } from '@sif/soknad-ui/components';
import type { ISODate } from '@sif/utils';
import { useForm, useWatch } from 'react-hook-form';

import { FerieOgUtenlandsoppholdSpørsmål } from '../spørsmål/FerieOgUtenlandsoppholdSpørsmål';
import { KursperioderSpørsmål } from '../spørsmål/KursperioderSpørsmål';
import { ReisedagerSpørsmål } from '../spørsmål/ReisedagerSpørsmål';
import type { KursFormValues } from '../types';
import { isWeekendOnlyPeriod, type KursperiodeFormValue } from '../utils';

interface Props {
    methods: ReturnType<typeof useForm<KursFormValues>>;
    minDate: ISODate;
    maxDate: ISODate;
}

export const KursperioderSeksjon = ({ methods, minDate, maxDate }: Props) => {
    const periods = useWatch({ control: methods.control, name: 'kursperioder' }) ?? [];
    const completePeriods = periods
        .filter((period): period is KursperiodeFormValue => Boolean(period.fraOgMed && period.tilOgMed))
        .sort((a, b) => a.fraOgMed.localeCompare(b.fraOgMed));
    const travelAnswer = useWatch({ control: methods.control, name: 'reiserUtenforKursdager' });
    const vacationAnswer = useWatch({ control: methods.control, name: 'skalTaUtFerieIPerioden' });
    const foreignAnswer = useWatch({ control: methods.control, name: 'skalOppholdeSegIUtlandetIPerioden' });

    return (
        <>
            <KursperioderSpørsmål methods={methods} minDate={minDate} maxDate={maxDate} />
            {completePeriods.some(isWeekendOnlyPeriod) && (
                <SifInfoCard variant="warning">
                    <AppText id="steg.kurs.kursperioder.validation.startOgSluttErSammeHelg.info" />
                </SifInfoCard>
            )}
            <ReisedagerSpørsmål
                methods={methods}
                periods={completePeriods}
                answer={travelAnswer ?? YesOrNo.UNANSWERED}
            />
            <FerieOgUtenlandsoppholdSpørsmål
                methods={methods}
                periods={completePeriods}
                fallbackMinDate={minDate}
                fallbackMaxDate={maxDate}
                vacationAnswer={vacationAnswer ?? YesOrNo.UNANSWERED}
                foreignAnswer={foreignAnswer ?? YesOrNo.UNANSWERED}
            />
        </>
    );
};
