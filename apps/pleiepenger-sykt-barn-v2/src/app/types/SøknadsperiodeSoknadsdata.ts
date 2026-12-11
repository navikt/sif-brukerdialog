import type { Ferieuttak, Utenlandsopphold } from '@sif/soknad-forms';
import { ISODate } from '@sif/utils';

export type UtvidetUtenlandsopphold = Exclude<Utenlandsopphold, { type: 'enkel' }>;

export type SøknadsperiodeSøknadsdata = {
    fraOgMed: ISODate;
    tilOgMed: ISODate;
    utenlandsoppholdIPerioden: {
        skalOppholdeSegIUtlandetIPerioden: boolean;
        opphold: UtvidetUtenlandsopphold[];
    };
    ferieuttakIPerioden: {
        skalTaUtFerieIPerioden: boolean;
        ferieuttak: Ferieuttak[];
    };
};
