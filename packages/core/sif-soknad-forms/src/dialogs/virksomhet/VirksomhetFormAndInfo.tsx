import { ReactNode } from 'react';

import { ModalFormAndInfo, ModalFormAndInfoLabels } from '../../components';
import { Virksomhet } from './types';
import { VirksomhetFormDialog } from './VirksomhetDialog';
import { VirksomhetSummary } from './VirksomhetSummary';

interface Props {
    virksomhet?: Virksomhet;
    harFlereVirksomheter?: boolean;
    skipOrgNumValidation?: boolean;
    labels: ModalFormAndInfoLabels;
    addButtonId?: string;
    /** Overstyrer standardtittelen i dialogen */
    dialogTitle?: ReactNode;
    onChange: (virksomhet: Virksomhet | undefined) => void;
}

export const VirksomhetFormAndInfo = ({
    virksomhet,
    harFlereVirksomheter,
    skipOrgNumValidation,
    labels,
    addButtonId,
    dialogTitle,
    onChange,
}: Props) => {
    return (
        <ModalFormAndInfo
            data={virksomhet}
            labels={labels}
            addButtonId={addButtonId}
            renderEditButtons={true}
            wrapInfoInPanel={false}
            onChange={onChange}
            infoRenderer={({ data }) => (
                <VirksomhetSummary
                    virksomhet={data}
                    harFlereVirksomheter={harFlereVirksomheter}
                    variant="expansion-card"
                    labelStyle="short"
                />
            )}
            dialogRenderer={({ data, isOpen, onSubmit, onCancel }) => (
                <VirksomhetFormDialog
                    virksomhet={data}
                    harFlereVirksomheter={harFlereVirksomheter}
                    skipOrgNumValidation={skipOrgNumValidation}
                    title={dialogTitle}
                    isOpen={isOpen}
                    onValidSubmit={onSubmit}
                    onCancel={onCancel}
                />
            )}
        />
    );
};
