import { useAppIntl } from '@app/i18n';
import ArbeidstidUker from '@app/modules/arbeidstid-uker/ArbeidstidUker';
import { Arbeidsaktivitet, ArbeidstidPeriodeApiDataMap } from '@app/types';
import { Heading, VStack } from '@navikt/ds-react';

import { getArbeidsukerIArbeidsaktivitet } from '../../arbeidstid/arbeidstidStepUtils';
import { oppsummeringStepUtils } from '../oppsummeringStepUtils';

interface Props {
    tittel: string;
    perioder: ArbeidstidPeriodeApiDataMap;
    arbeidsaktivitet?: Arbeidsaktivitet;
    visEndringSomOpprinnelig?: boolean;
}

const ArbeidstidAktivitetOppsummering = ({ tittel, perioder, arbeidsaktivitet, visEndringSomOpprinnelig }: Props) => {
    const { text } = useAppIntl();
    const arbeidsukerFraSak = arbeidsaktivitet ? getArbeidsukerIArbeidsaktivitet(arbeidsaktivitet) : undefined;
    return (
        <VStack gap="space-8">
            <Heading level="3" size="small">
                {tittel}
            </Heading>
            <ArbeidstidUker
                listItems={oppsummeringStepUtils.getArbeidstidUkerItems(perioder, arbeidsukerFraSak)}
                arbeidstidKolonneTittel={text('oppsummeringStep.arbeidstid.kolonne.endretArbeidstid')}
                visEndringSomOpprinnelig={visEndringSomOpprinnelig}
                visNormalarbeidstid={false}
            />
        </VStack>
    );
};

export default ArbeidstidAktivitetOppsummering;
