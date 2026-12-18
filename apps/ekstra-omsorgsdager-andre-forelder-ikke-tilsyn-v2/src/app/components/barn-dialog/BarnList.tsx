import { AppText } from '@app/i18n';
import type { AnnetBarn } from '@app/types/Soknadsdata';
import { BodyShort, VStack } from '@navikt/ds-react';
import { ActionLink, ItemListDarkside } from '@sif/soknad-ui/components';

interface Props {
    barn: AnnetBarn[];
    onEdit: (barn: AnnetBarn) => void;
    onDelete: (barn: AnnetBarn) => void;
}

export const BarnList = ({ barn, onEdit, onDelete }: Props) => (
    <ItemListDarkside<AnnetBarn>
        getItemId={(item) => item.id}
        getItemTitle={(item) => item.navn}
        items={barn}
        onDelete={onDelete}
        labelRenderer={(item) => (
            <VStack gap="space-2">
                <BodyShort as="div">
                    <ActionLink onClick={() => onEdit(item)}>{item.navn}</ActionLink>
                </BodyShort>
                <BodyShort textColor="subtle" as="div">
                    <AppText id="barn.list.fnr" values={{ fnr: item.fnr }} />
                </BodyShort>
            </VStack>
        )}
    />
);
