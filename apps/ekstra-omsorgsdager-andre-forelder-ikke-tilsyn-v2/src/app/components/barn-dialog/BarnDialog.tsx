import { AppText } from '@app/i18n';
import type { AnnetBarn } from '@app/types/Soknadsdata';
import { Button, Dialog } from '@navikt/ds-react';

import { BarnDialogForm } from './BarnDialogForm';

interface Props {
    barn?: Partial<AnnetBarn>;
    isOpen: boolean;
    disallowedFødselsnumre?: string[];
    onCancel: () => void;
    onValidSubmit: (barn: AnnetBarn) => void;
}

export const BarnDialog = ({ barn, isOpen, disallowedFødselsnumre, onCancel, onValidSubmit }: Props) => {
    const formId = 'barnDialogForm';
    if (!isOpen) {
        return null;
    }

    return (
        <Dialog
            open={isOpen}
            size="small"
            onOpenChange={(open) => {
                if (!open) {
                    onCancel();
                }
            }}>
            <Dialog.Popup closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>
                        <AppText id="barn.form.title" />
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <BarnDialogForm
                        formId={formId}
                        barn={barn}
                        disallowedFødselsnumre={disallowedFødselsnumre}
                        onValidSubmit={onValidSubmit}
                    />
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            <AppText id="barn.form.cancelButton" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        <AppText id="barn.form.okButton" />
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};
