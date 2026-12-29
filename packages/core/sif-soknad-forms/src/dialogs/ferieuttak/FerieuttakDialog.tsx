import { Button, Dialog, VStack } from '@navikt/ds-react';
import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';

import { SifSoknadFormsText } from '../../i18n';
import { FerieuttakDialogForm, FerieuttakDialogFormConfig } from './FerieuttakDialogForm';
import { Ferieuttak } from './types';

interface Props extends FerieuttakDialogFormConfig {
    ferieuttak?: Ferieuttak;
    alleFerieuttak?: Ferieuttak[];
    minDate: ISODate;
    maxDate: ISODate;
    /** Vises over skjemaet i dialogen */
    description?: ReactNode;
    /** Overstyrer standardtittelen */
    title?: ReactNode;
    isOpen?: boolean;
    onCancel: () => void;
    onValidSubmit: (ferieuttak: Ferieuttak) => void;
}

export const FerieuttakFormDialog = ({
    isOpen,
    title,
    description,
    ferieuttak,
    alleFerieuttak,
    minDate,
    maxDate,
    disableWeekends,
    disabledDateRanges,
    onValidSubmit,
    onCancel,
}: Props) => {
    if (!isOpen) return null;

    const formId = 'ferieuttakForm';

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
                        {title ?? <SifSoknadFormsText id="@sifSoknadForms.ferieuttak.dialog.tittel" />}
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <VStack gap="space-16">
                        {description}
                        <FerieuttakDialogForm
                            formId={formId}
                            ferieuttak={ferieuttak}
                            alleFerieuttak={alleFerieuttak}
                            minDate={minDate}
                            maxDate={maxDate}
                            disableWeekends={disableWeekends}
                            disabledDateRanges={disabledDateRanges}
                            onValidSubmit={onValidSubmit}
                        />
                    </VStack>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            <SifSoknadFormsText id="@sifSoknadForms.ferieuttak.dialog.avbrytKnapp" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        {ferieuttak ? (
                            <SifSoknadFormsText id="@sifSoknadForms.ferieuttak.dialog.oppdaterKnapp" />
                        ) : (
                            <SifSoknadFormsText id="@sifSoknadForms.ferieuttak.dialog.leggTilKnapp" />
                        )}
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};
