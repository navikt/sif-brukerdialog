import { Button, Dialog } from '@navikt/ds-react';

import { SifSoknadFormsText } from '../../i18n';
import { TidEnkeltdagForm, TidEnkeltdagFormProps } from './TidEnkeltdagForm';

export interface TidEnkeltdagDialogProps {
    open?: boolean;
    dialogTitle: string;
    formProps: TidEnkeltdagFormProps & { onCancel: () => void };
}

export const TidEnkeltdagDialog = ({ open = false, dialogTitle, formProps }: TidEnkeltdagDialogProps) => {
    if (!open) {
        return null;
    }
    const { onCancel, ...rest } = formProps;
    const formId = 'tidEnkeltdagForm';

    return (
        <Dialog
            open={true}
            onOpenChange={(isOpen) => {
                if (!isOpen) onCancel();
            }}
            size="medium">
            <Dialog.Popup closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>{dialogTitle}</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <TidEnkeltdagForm formId={formId} {...rest} />
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            <SifSoknadFormsText id="@sifSoknadForms.tidEnkeltdag.dialog.avbrytKnapp" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        <SifSoknadFormsText id="@sifSoknadForms.tidEnkeltdag.dialog.lagreKnapp" />
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};
