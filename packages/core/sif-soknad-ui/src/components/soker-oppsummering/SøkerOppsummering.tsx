import { FormSummary } from '@navikt/ds-react';
import type { Søker } from '@sif/api/k9-brukerdialog-prosessering';
import { formatName } from '@sif/utils';

import { SifSoknadUiText } from '../../i18n';
import { FødselsnummerSvar } from '../oppsummering-svar/FødselsnummerSvar';

interface Props {
    søker: Søker;
}

export const SøkerOppsummering = ({ søker }: Props) => (
    <FormSummary>
        <FormSummary.Header>
            <FormSummary.Heading level="2">
                <SifSoknadUiText id="@sifSoknadUi.søkerOppsummering.header" />
            </FormSummary.Heading>
        </FormSummary.Header>
        <FormSummary.Answers>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadUiText id="@sifSoknadUi.søkerOppsummering.navn" />
                </FormSummary.Label>
                <FormSummary.Value>{formatName(søker)}</FormSummary.Value>
            </FormSummary.Answer>
            <FormSummary.Answer>
                <FormSummary.Label>
                    <SifSoknadUiText id="@sifSoknadUi.søkerOppsummering.fnr" />
                </FormSummary.Label>
                <FormSummary.Value>
                    <FødselsnummerSvar fødselsnummer={søker.fødselsnummer} />
                </FormSummary.Value>
            </FormSummary.Answer>
        </FormSummary.Answers>
    </FormSummary>
);
