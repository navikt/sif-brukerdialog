import type { AnnetBarn } from '@app/types/Soknadsdata';
import { ModalFormAndList } from '@sif/soknad-forms';
import type { ReactNode } from 'react';

import { BarnDialog } from './BarnDialog';
import { BarnList } from './BarnList';

interface Props {
    barn: AnnetBarn[];
    addButtonLabel: ReactNode;
    disallowedFødselsnumre: string[];
    onChange: (barn: AnnetBarn[]) => void;
}

export const BarnListAndDialog = ({ barn, addButtonLabel, disallowedFødselsnumre, onChange }: Props) => (
    <ModalFormAndList
        items={barn}
        getItemId={(item) => item.id}
        addButtonLabel={addButtonLabel}
        onChange={onChange}
        listRenderer={({ items, onEdit, onDelete }) => <BarnList barn={items} onEdit={onEdit} onDelete={onDelete} />}
        dialogRenderer={({ item, isOpen, onSubmit, onCancel }) => (
            <BarnDialog
                barn={item}
                isOpen={isOpen}
                disallowedFødselsnumre={disallowedFødselsnumre}
                onCancel={onCancel}
                onValidSubmit={onSubmit}
            />
        )}
    />
);
