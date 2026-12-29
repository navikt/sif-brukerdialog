import { Button, Dialog, VStack } from '@navikt/ds-react';
import { ISODate } from '@sif/utils';
import { ReactNode } from 'react';

import { SifSoknadFormsText } from '../../i18n';
import { EnkeltdatoDialogForm, EnkeltdatoDialogFormConfig } from './EnkeltdatoDialogForm';
import { Enkeltdato } from './types';

interface Props extends EnkeltdatoDialogFormConfig {
    enkeltdato?: Enkeltdato;
    minDate: ISODate;
    maxDate: ISODate;
    alleEnkeltdatoer?: Enkeltdato[];
    /** Vises over skjemaet i dialogen */
    description?: ReactNode;
    /** Overstyrer standardtittelen */
    title?: ReactNode;
    isOpen?: boolean;
    onCancel: () => void;
    onValidSubmit: (enkeltdato: Enkeltdato) => void;
}

export const EnkeltdatoFormDialog = ({
    isOpen,
    title,
    description,
    enkeltdato,
    minDate,
    maxDate,
    alleEnkeltdatoer,
    disabledDateRanges,
    disableWeekends,
    onValidSubmit,
    onCancel,
}: Props) => {
    if (!isOpen) return null;

    const formId = 'enkeltdatoForm';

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
                        {title ?? <SifSoknadFormsText id="@sifSoknadForms.enkeltdato.dialog.tittel" />}
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <VStack gap="space-16">
                        {description}
                        <EnkeltdatoDialogForm
                            formId={formId}
                            enkeltdato={enkeltdato}
                            minDate={minDate}
                            maxDate={maxDate}
                            alleEnkeltdatoer={alleEnkeltdatoer}
                            disabledDateRanges={disabledDateRanges}
                            disableWeekends={disableWeekends}
                            onValidSubmit={onValidSubmit}
                        />
                    </VStack>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button type="button" variant="secondary">
                            <SifSoknadFormsText id="@sifSoknadForms.enkeltdato.dialog.avbrytKnapp" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button form={formId} type="submit">
                        {enkeltdato ? (
                            <SifSoknadFormsText id="@sifSoknadForms.enkeltdato.dialog.oppdaterKnapp" />
                        ) : (
                            <SifSoknadFormsText id="@sifSoknadForms.enkeltdato.dialog.leggTilKnapp" />
                        )}
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    );
};
