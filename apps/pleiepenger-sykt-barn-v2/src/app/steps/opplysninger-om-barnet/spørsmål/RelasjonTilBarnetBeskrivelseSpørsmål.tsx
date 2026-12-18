import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import { getStringValidator } from '@sif/validation';

import { OmBarnetFormValues } from '../types';

const { Textarea } = createSifFormComponents<OmBarnetFormValues>();

export const RelasjonTilBarnetBeskrivelseSpørsmål = () => {
    const { text } = useAppIntl();
    const { validateField } = useSifValidate('omBarnetForm');

    return (
        <Textarea
            name="relasjonTilBarnetBeskrivelse"
            label={text('steg.omBarnet.relasjonAnnet.spm')}
            description={
                <>
                    <BodyLong>
                        <AppText id="steg.omBarnet.relasjonAnnet.spm.tekst" />
                    </BodyLong>
                    <ReadMore header={text('steg.omBarnet.relasjonAnnet.info.tittel')}>
                        <BodyLong spacing>
                            <AppText id="steg.omBarnet.relasjonAnnet.info.hjelpetekst.1" />
                        </BodyLong>
                        <BodyLong spacing>
                            <AppText id="steg.omBarnet.relasjonAnnet.info.hjelpetekst.2" />
                        </BodyLong>
                        <BodyLong>
                            <AppText id="steg.omBarnet.relasjonAnnet.info.hjelpetekst.3" />
                        </BodyLong>
                    </ReadMore>
                </>
            }
            validate={validateField(
                'relasjonTilBarnetBeskrivelse',
                getStringValidator({
                    required: true,
                    maxLength: 2000,
                    disallowInvalidBackendCharacters: true,
                }),
                { maks: 2000 },
            )}
        />
    );
};
