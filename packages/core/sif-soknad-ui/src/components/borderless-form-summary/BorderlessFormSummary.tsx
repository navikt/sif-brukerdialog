import './borderlessFormSummary.css';

import { FormSummary } from '@navikt/ds-react';
import { type ComponentProps } from 'react';

export const BorderlessFormSummary = ({ className, ...props }: ComponentProps<typeof FormSummary>) => (
    <FormSummary
        {...props}
        className={['sif-borderless-form-summary', className].filter(Boolean).join(' ')}
    />
);
