import { ReactNode } from 'react';

import { ModalFormAndList } from '../../components';
import { UtenlandskNæring } from './types';
import { UtenlandskNæringFormDialog } from './UtenlandskNæringDialog';
import { UtenlandskNæringList } from './UtenlandskNæringList';

interface Props {
    næringer?: UtenlandskNæring[];
    addButtonLabel: ReactNode;
    addButtonId?: string;
    /** Overstyrer standardtittelen i dialogen */
    dialogTitle?: ReactNode;
    onChange: (næringer: UtenlandskNæring[]) => void;
}

export const UtenlandskNæringListAndDialog = ({ næringer, addButtonLabel, addButtonId, dialogTitle, onChange }: Props) => {
    return (
        <ModalFormAndList
            items={næringer}
            getItemId={(n) => n.id}
            addButtonLabel={addButtonLabel}
            addButtonId={addButtonId}
            onChange={onChange}
            listRenderer={({ items, onEdit, onDelete }) => (
                <UtenlandskNæringList næringer={items} onEdit={onEdit} onDelete={onDelete} />
            )}
            dialogRenderer={({ item, isOpen, onSubmit, onCancel }) => (
                <UtenlandskNæringFormDialog
                    næring={item}
                    title={dialogTitle}
                    isOpen={isOpen}
                    onValidSubmit={onSubmit}
                    onCancel={onCancel}
                />
            )}
        />
    );
};
