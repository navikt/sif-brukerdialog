import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';

import { ModalFormAndList } from '../../components';
import { EnkeltdatoFormDialog } from './EnkeltdatoDialog';
import { EnkeltdatoDialogFormConfig } from './EnkeltdatoDialogForm';
import { EnkeltdatoList } from './EnkeltdatoList';
import { Enkeltdato } from './types';

interface Props extends EnkeltdatoDialogFormConfig {
    enkeltdatoer?: Enkeltdato[];
    minDate: ISODate;
    maxDate: ISODate;
    addButtonLabel: ReactNode;
    addButtonId?: string;
    /** Overstyrer standardtittelen i dialogen */
    dialogTitle?: ReactNode;
    /** Vises over skjemaet i dialogen */
    dialogDescription?: ReactNode;
    onChange: (enkeltdatoer: Enkeltdato[]) => void;
}

export const EnkeltdatoerListAndDialog = ({
    enkeltdatoer,
    minDate,
    maxDate,
    addButtonLabel,
    addButtonId,
    dialogTitle,
    dialogDescription,
    disabledDateRanges,
    disableWeekends,
    onChange,
}: Props) => {
    return (
        <ModalFormAndList
            items={enkeltdatoer}
            getItemId={(d) => d.id}
            addButtonLabel={addButtonLabel}
            addButtonId={addButtonId}
            onChange={onChange}
            listRenderer={({ items, onEdit, onDelete }) => (
                <EnkeltdatoList enkeltdatoer={items} onEdit={onEdit} onDelete={onDelete} />
            )}
            dialogRenderer={({ item, allItems, isOpen, onSubmit, onCancel }) => (
                <EnkeltdatoFormDialog
                    title={dialogTitle}
                    description={dialogDescription}
                    minDate={minDate}
                    maxDate={maxDate}
                    enkeltdato={item}
                    alleEnkeltdatoer={allItems}
                    disabledDateRanges={disabledDateRanges}
                    disableWeekends={disableWeekends}
                    isOpen={isOpen}
                    onValidSubmit={onSubmit}
                    onCancel={onCancel}
                />
            )}
        />
    );
};
