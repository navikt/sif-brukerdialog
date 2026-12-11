import { Box } from '@navikt/ds-react';
import type { Decorator } from '@storybook/react-vite';
import { FormProvider, useForm } from 'react-hook-form';
import { IntlProvider } from 'react-intl';

type RhfParameters = {
    rhf?: {
        defaultValues?: Record<string, unknown>;
    };
};

type RhfFormDecoratorProps = {
    Story: Parameters<Decorator>[0];
    context: Parameters<Decorator>[1];
};

function RhfFormDecorator({ Story, context }: RhfFormDecoratorProps) {
    const parameters = context.parameters as RhfParameters;
    const methods = useForm({ defaultValues: parameters.rhf?.defaultValues });

    return (
        <IntlProvider locale="nb" messages={{}}>
            <FormProvider {...methods}>
                <Box maxWidth="704px" marginInline="auto">
                    <Story />
                </Box>
            </FormProvider>
        </IntlProvider>
    );
}

export const withRhfForm: Decorator = (Story, context) => <RhfFormDecorator Story={Story} context={context} />;
