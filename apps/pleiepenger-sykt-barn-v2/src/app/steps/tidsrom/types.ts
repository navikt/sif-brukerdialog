import { UtvidetUtenlandsopphold } from '@app/types/TidsromSoknadsdata';
import { YesOrNo } from '@sif/rhf';
import { Ferieuttak } from '@sif/soknad-forms';

export interface TidsromFormValues {
    periodeFra?: string;
    periodeTil?: string;
    skalOppholdeSegIUtlandetIPerioden?: YesOrNo;
    utenlandsoppholdIPerioden?: UtvidetUtenlandsopphold[];
    skalTaUtFerieIPerioden?: YesOrNo;
    ferieuttakIPerioden?: Ferieuttak[];
}
