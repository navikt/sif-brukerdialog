import { AppText } from '@app/i18n';
import { BodyLong, Button, VStack } from '@navikt/ds-react';
import { AriaLiveRegion, SifAlert } from '@sif/soknad-ui/components';

interface Props {
    kontrollFeilet: boolean;
    antallManglendeVedlegg: number;
    kontrollererVedlegg: boolean;
    onPrøvIgjen: () => void;
}

export const VedleggskontrollVarsel = ({
    kontrollFeilet,
    antallManglendeVedlegg,
    kontrollererVedlegg,
    onPrøvIgjen,
}: Props) => (
    <AriaLiveRegion visible={kontrollFeilet || antallManglendeVedlegg > 0} politeness="polite">
        <SifAlert variant="error">
            {kontrollFeilet ? (
                <VStack gap="space-8" align="start">
                    <BodyLong>
                        <AppText id="oppsummeringSteg.dokumentasjon.sjekkFeilet" />
                    </BodyLong>
                    <Button
                        type="button"
                        variant="secondary"
                        size="small"
                        loading={kontrollererVedlegg}
                        onClick={onPrøvIgjen}>
                        <AppText id="oppsummeringSteg.dokumentasjon.prøvIgjen" />
                    </Button>
                </VStack>
            ) : (
                <AppText id="oppsummeringSteg.dokumentasjon.mangler" values={{ antall: antallManglendeVedlegg }} />
            )}
        </SifAlert>
    </AriaLiveRegion>
);
