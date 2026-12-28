import { Button, Dialog } from '@navikt/ds-react';
import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';

import { SifSoknadFormsText } from '../../i18n';
import { Utenlandsopphold } from './types';
import { UtenlandsoppholdDialogForm, UtenlandsoppholdDialogFormConfig } from './UtenlandsoppholdDialogForm';

interface Props extends UtenlandsoppholdDialogFormConfig {
    opphold?: Utenlandsopphold;
    alleOpphold?: Utenlandsopphold[];
    minDate: ISODate;
    maxDate: ISODate;
    /** Overstyrer standardtittelen */
    title?: ReactNode;
    isOpen?: boolean;
    onCancel: () => void;
    onValidSubmit: (opphold: Utenlandsopphold) => void;
}

export const UtenlandsoppholdFormDialog = ({
    isOpen,
    title,
    opphold,
    alleOpphold,
    variant = 'enkel',
    minDate,
    maxDate,
    disabledDateRanges,
    onValidSubmit,
    onCancel,
}: Props) => {
    if (!isOpen) return null;

    const formId = 'utenlandsoppholdForm';

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(open) => {
                if (!open) onCancel();
            }}
            size="small">
            <Dialog.Popup closeOnOutsideClick={false}>
                <Dialog.Header>
                    <Dialog.Title>
                        {title ?? <SifSoknadFormsText id="@sifSoknadForms.utenlandsopphold.dialog.tittel" />}
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <UtenlandsoppholdDialogForm
                        formId={formId}
                        opphold={opphold}
                        alleOpphold={alleOpphold}
                        variant={variant}
                        minDate={minDate}
                        maxDate={maxDate}
                        disabledDateRanges={disabledDateRanges}
                        onValidSubmit={onValidSubmit}
                    />
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            <SifSoknadFormsText id="@sifSoknadForms.utenlandsopphold.dialog.avbrytKnapp" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        {opphold ? (
                            <SifSoknadFormsText id="@sifSoknadForms.utenlandsopphold.dialog.oppdaterKnapp" />
                        ) : (
                            <SifSoknadFormsText id="@sifSoknadForms.utenlandsopphold.dialog.leggTilKnapp" />
                        )}
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};
