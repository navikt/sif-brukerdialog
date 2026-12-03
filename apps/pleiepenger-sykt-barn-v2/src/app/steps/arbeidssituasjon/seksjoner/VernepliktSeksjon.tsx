import { useAppIntl } from '@app/i18n';
import { ReadMore } from '@navikt/ds-react';
import { useSifValidate } from '@sif/rhf';
import { FormLayout } from '@sif/soknad-ui/components';
import { getYesOrNoValidator } from '@sif/validation';

import { YesOrNoQuestion } from '../arbeidssituasjonFormComponents';

export const VernepliktSeksjon = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('arbeidssituasjonForm');

    return (
        <FormLayout.Section title={text('steg.arbeidssituasjon.verneplikt.tittel')}>
            <YesOrNoQuestion
                name="harVærtEllerErVernepliktig"
                legend={text('steg.arbeidssituasjon.verneplikt.spm')}
                description={
                    <ReadMore header={text('steg.arbeidssituasjon.verneplikt.info.tittel')}>
                        {text('steg.arbeidssituasjon.verneplikt.info.tekst')}
                    </ReadMore>
                }
                validate={validateField('harVærtEllerErVernepliktig', getYesOrNoValidator())}
            />
        </FormLayout.Section>
    );
};
