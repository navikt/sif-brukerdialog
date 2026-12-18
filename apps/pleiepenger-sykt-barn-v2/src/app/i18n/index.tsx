import { IntlMessageObjectFormat } from '@sif/soknad-app';
import { sifSoknadFormsMessages } from '@sif/soknad-forms';
import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import { typedIntlHelper } from '@sif/utils';
import { ComponentProps } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';

import { appMessages_nb } from './nb';
import { appMessages_nn } from './nn';

const libMessages = {
    nb: {
        ...sifSoknadUiMessages.nb,
        ...sifSoknadFormsMessages.nb,
    },
    nn: {
        ...sifSoknadUiMessages.nn,
        ...sifSoknadFormsMessages.nn,
    },
};

const nb = {
    ...libMessages.nb,
    ...appMessages_nb,
};

const nn: Record<keyof typeof nb, string> = {
    ...libMessages.nn,
    ...appMessages_nn,
};

export type AppMessageKeys = keyof typeof nb;

export const useAppIntl = () => typedIntlHelper<AppMessageKeys>(useIntl());
export type AppIntlShape = ReturnType<typeof useAppIntl>;

interface AppTextProps {
    id: AppMessageKeys;
    values?: ComponentProps<typeof FormattedMessage>['values'];
}

export const AppText = (props: AppTextProps) => <FormattedMessage {...props} />;

export const applicationIntlMessages: IntlMessageObjectFormat = {
    nb,
    nn,
};
