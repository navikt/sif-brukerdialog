import { AppText, useAppIntl } from '@app/i18n';
import { EndringStepId, StepId } from '@app/søknad/config/StepId';
import { BodyLong, Heading, VStack } from '@navikt/ds-react';

import { OppsummeringEndringer } from '../oppsummeringStepUtils';
import EndreLenke from './EndreLenke';

interface Props {
    endringer: OppsummeringEndringer;
    onEndre: (stepId: EndringStepId) => void;
}

const FlereEndringer = ({ endringer, onEndre }: Props) => {
    const { text } = useAppIntl();
    const { harIngenEndringer } = endringer;
    if (endringer.harEndretAlt) {
        return null;
    }
    return (
        <VStack gap="space-12" marginBlock="space-24 space-12">
            <VStack gap="space-4">
                <Heading level="2" size="small">
                    <AppText
                        id={harIngenEndringer ? 'flereEndringer.ingenEndringer.tittel' : 'flereEndringer.tittel'}
                    />
                </Heading>
                {!harIngenEndringer && (
                    <BodyLong className="noPadding">
                        <AppText id="flereEndringer.tekst" />
                    </BodyLong>
                )}
            </VStack>

            {!endringer.ferie.erEndret && (
                <EndreLenke
                    label={text('flereEndringer.endreFerie')}
                    onClick={() => onEndre(StepId.LOVBESTEMT_FERIE)}
                />
            )}
            {!endringer.arbeidstid.erEndret && (
                <EndreLenke label={text('flereEndringer.endreArbeidstid')} onClick={() => onEndre(StepId.ARBEIDSTID)} />
            )}
            {!endringer.tilsynsordning.erEndret && (
                <EndreLenke
                    label={text('flereEndringer.endreTilsynsordning')}
                    onClick={() => onEndre(StepId.TILSYNSORDNING)}
                />
            )}
        </VStack>
    );
};

export default FlereEndringer;
