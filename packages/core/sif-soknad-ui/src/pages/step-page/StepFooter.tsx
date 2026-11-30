import { FloppydiskIcon, TrashIcon } from '@navikt/aksel-icons';
import { BodyLong, Box, Button, Dialog, HStack } from '@navikt/ds-react';

import { SifSoknadUiText } from '../../i18n';

interface StepFooterProps {
    onDelete?: () => void;
    onResumeLater?: () => void;
    disabled?: boolean;
}

export const StepFooter = ({ onDelete, onResumeLater, disabled }: StepFooterProps) => {
    if (!onDelete && !onResumeLater) {
        return null;
    }
    return (
        <Box
            paddingBlock="space-24 space-0"
            borderColor="neutral-subtle"
            borderWidth="1 0 0 0"
            style={{ borderStyle: 'dashed' }}>
            <HStack gap="space-16">
                <ResumeLagerDialogAndTrigger onResumeLater={onResumeLater} disabled={disabled} />
                <DeleteDialogAndTrigger onDelete={onDelete} disabled={disabled} />
            </HStack>
        </Box>
    );
};

const ResumeLagerDialogAndTrigger = ({ onResumeLater, disabled }: Pick<StepFooterProps, 'onResumeLater' | 'disabled'>) =>
    onResumeLater ? (
        <Dialog>
            <Dialog.Trigger>
                <Button
                    type="button"
                    variant="tertiary"
                    disabled={disabled}
                    icon={<FloppydiskIcon aria-hidden={true} />}>
                    <SifSoknadUiText id="@sifSoknadUi.stepFooter.fortsettSenere.trigger.label" />
                </Button>
            </Dialog.Trigger>
            <Dialog.Popup width="small">
                <Dialog.Header>
                    <Dialog.Title>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.fortsettSenere.dialog.title" />
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <BodyLong spacing>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.fortsettSenere.dialog.text.1" />
                    </BodyLong>
                    <BodyLong>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.fortsettSenere.dialog.text.2" />
                    </BodyLong>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button variant="secondary">
                            <SifSoknadUiText id="@sifSoknadUi.stepFooter.fortsettSenere.dialog.avbryt.label" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button onClick={onResumeLater}>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.fortsettSenere.dialog.confirm.label" />
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    ) : null;

const DeleteDialogAndTrigger = ({ onDelete, disabled }: Pick<StepFooterProps, 'onDelete' | 'disabled'>) =>
    onDelete ? (
        <Dialog>
            <Dialog.Trigger>
                <Button
                    type="button"
                    variant="tertiary"
                    disabled={disabled}
                    icon={<TrashIcon aria-hidden={true} />}>
                    <SifSoknadUiText id="@sifSoknadUi.stepFooter.slettSøknad.trigger.label" />
                </Button>
            </Dialog.Trigger>
            <Dialog.Popup width="small">
                <Dialog.Header>
                    <Dialog.Title>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.slettSøknad.dialog.title" />
                    </Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                    <BodyLong spacing>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.slettSøknad.dialog.text.1" />
                    </BodyLong>
                    <BodyLong>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.slettSøknad.dialog.text.2" />
                    </BodyLong>
                </Dialog.Body>
                <Dialog.Footer>
                    <Dialog.CloseTrigger>
                        <Button variant="secondary">
                            <SifSoknadUiText id="@sifSoknadUi.stepFooter.slettSøknad.dialog.avbryt.label" />
                        </Button>
                    </Dialog.CloseTrigger>
                    <Button onClick={onDelete}>
                        <SifSoknadUiText id="@sifSoknadUi.stepFooter.slettSøknad.dialog.confirm.label" />
                    </Button>
                </Dialog.Footer>
            </Dialog.Popup>
        </Dialog>
    ) : null;
