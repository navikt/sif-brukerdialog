import { useIntl } from 'react-intl';

import { oppsummeringStegMessages_nb } from './nb';
import { oppsummeringStegMessages_nn } from './nn';

export type OppsummeringMessageKey = keyof typeof oppsummeringStegMessages_nb;

export const useOppsummeringIntl = () => {
    const intl = useIntl();
    const messages = intl.locale === 'nn' ? oppsummeringStegMessages_nn : oppsummeringStegMessages_nb;
    return {
        locale: intl.locale,
        text: (id: OppsummeringMessageKey, values?: Record<string, any>) =>
            intl.formatMessage({ id, defaultMessage: messages[id] }, values),
    };
};

export const OppsummeringText = ({ id, values }: { id: OppsummeringMessageKey; values?: Record<string, any> }) =>
    useOppsummeringIntl().text(id, values);
