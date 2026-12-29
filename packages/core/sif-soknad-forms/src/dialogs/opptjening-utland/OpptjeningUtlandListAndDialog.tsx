import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';

import { ModalFormAndList } from '../../components';
import { OpptjeningUtlandFormDialog } from './OpptjeningUtlandDialog';
import { OpptjeningUtlandList } from './OpptjeningUtlandList';
import { OpptjeningUtland } from './types';

interface Props {
    opptjeninger?: OpptjeningUtland[];
    minDate: ISODate;
    maxDate: ISODate;
    addButtonLabel: ReactNode;
    addButtonId?: string;
    /** Overstyrer standardtittelen i dialogen */
    dialogTitle?: ReactNode;
    onChange: (opptjeninger: OpptjeningUtland[]) => void;
}

export const OpptjeningUtlandListAndDialog = ({
    opptjeninger,
    minDate,
    maxDate,
    addButtonLabel,
    addButtonId,
    dialogTitle,
    onChange,
}: Props) => {
    return (
        <ModalFormAndList
            items={opptjeninger}
            getItemId={(o) => o.id}
            addButtonLabel={addButtonLabel}
            addButtonId={addButtonId}
            onChange={onChange}
            listRenderer={({ items, onEdit, onDelete }) => (
                <OpptjeningUtlandList opptjeninger={items} onEdit={onEdit} onDelete={onDelete} />
            )}
            dialogRenderer={({ item, isOpen, onSubmit, onCancel }) => (
                <OpptjeningUtlandFormDialog
                    minDate={minDate}
                    maxDate={maxDate}
                    opptjening={item}
                    title={dialogTitle}
                    isOpen={isOpen}
                    onValidSubmit={onSubmit}
                    onCancel={onCancel}
                />
            )}
        />
    );
};
