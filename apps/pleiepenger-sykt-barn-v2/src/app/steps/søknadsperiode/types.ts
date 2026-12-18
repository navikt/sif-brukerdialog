import { UtvidetUtenlandsopphold } from '@app/types/SøknadsperiodeSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import { Ferieuttak } from '@sif/soknad-forms';

export interface SøknadsperiodeFormValues {
    periodeFra?: string;
    periodeTil?: string;
    skalOppholdeSegIUtlandetIPerioden?: YesOrNo;
    utenlandsoppholdIPerioden?: UtvidetUtenlandsopphold[];
    skalTaUtFerieIPerioden?: YesOrNo;
    ferieuttakIPerioden?: Ferieuttak[];
}
