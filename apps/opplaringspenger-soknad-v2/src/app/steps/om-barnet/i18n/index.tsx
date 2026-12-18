import { typedIntlHelper } from '@sif/utils';
import type { ComponentProps } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { omBarnetStegMessages_nb } from './nb';

type OmBarnetMessageKeys = keyof typeof omBarnetStegMessages_nb;

export const useOmBarnetIntl = () => typedIntlHelper<OmBarnetMessageKeys>(useIntl());

export const OmBarnetText = ({
    id,
    values,
}: {
    id: OmBarnetMessageKeys;
    values?: ComponentProps<typeof FormattedMessage>['values'];
}) => <FormattedMessage id={id} values={values} />;
