import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';

import { ModalFormAndList } from '../../components';
import { FerieuttakFormDialog } from './FerieuttakDialog';
import { FerieuttakDialogFormConfig } from './FerieuttakDialogForm';
import { FerieuttakList } from './FerieuttakList';
import { Ferieuttak } from './types';

interface Props extends FerieuttakDialogFormConfig {
    ferieuttak?: Ferieuttak[];
    minDate: ISODate;
    maxDate: ISODate;
    addButtonLabel: ReactNode;
    addButtonId?: string;
    /** Overstyrer standardtittelen i dialogen */
    dialogTitle?: ReactNode;
    /** Vises over skjemaet i dialogen */
    dialogDescription?: ReactNode;
    onChange: (ferieuttak: Ferieuttak[]) => void;
}

export const FerieuttakListAndDialog = ({
    ferieuttak,
    minDate,
    maxDate,
    addButtonLabel,
    addButtonId,
    dialogTitle,
    dialogDescription,
    disableWeekends,
    disabledDateRanges,
    onChange,
}: Props) => {
    return (
        <ModalFormAndList
            items={ferieuttak}
            getItemId={(f) => f.id}
            addButtonLabel={addButtonLabel}
            addButtonId={addButtonId}
            onChange={onChange}
            listRenderer={({ items, onEdit, onDelete }) => (
                <FerieuttakList ferieuttak={items} onEdit={onEdit} onDelete={onDelete} />
            )}
            dialogRenderer={({ item, allItems, isOpen, onSubmit, onCancel }) => (
                <FerieuttakFormDialog
                    minDate={minDate}
                    maxDate={maxDate}
                    ferieuttak={item}
                    alleFerieuttak={allItems}
                    disableWeekends={disableWeekends}
                    disabledDateRanges={disabledDateRanges}
                    description={dialogDescription}
                    title={dialogTitle}
                    isOpen={isOpen}
                    onValidSubmit={onSubmit}
                    onCancel={onCancel}
                />
            )}
        />
    );
};
