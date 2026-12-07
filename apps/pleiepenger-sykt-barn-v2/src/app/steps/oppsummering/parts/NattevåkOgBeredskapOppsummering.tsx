import { AppText } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { JaNeiSvar } from '@sif/soknad-ui/components';

import { Answer, Sitat, Summary } from './common';

export const NattevåkOgBeredskapOppsummering = ({ søknadsdata }: { søknadsdata: Søknadsdata }) => {
    const data = søknadsdata[SøknadStepId.NATTEVÅK_OG_BEREDSKAP];
    if (!data?.nattevåk || !data.beredskap) {
        return null;
    }
    const { nattevåk, beredskap } = data;
    return (
        <Summary
            title={<AppText id="oppsummeringSteg.nattevåk.header" />}
            editStep={SøknadStepId.NATTEVÅK_OG_BEREDSKAP}>
            <Answer label={<AppText id="steg.nattevåkOgBeredskap.nattevåk.spm" />}>
                <JaNeiSvar harSvartJa={nattevåk.harNattevåk} />
            </Answer>
            {nattevåk.harNattevåk && nattevåk.tilleggsinformasjon && (
                <Answer label={<AppText id="oppsummeringSteg.nattevåk.beskrivelse" />}>
                    <Sitat>
                        <div data-testid="oppsummering-nattevåk-tilleggsinformasjon">
                            {nattevåk.tilleggsinformasjon}
                        </div>
                    </Sitat>
                </Answer>
            )}
            <Answer label={<AppText id="steg.nattevåkOgBeredskap.beredskap.spm" />}>
                <JaNeiSvar harSvartJa={beredskap.beredskap} />
            </Answer>
            {beredskap.beredskap && beredskap.tilleggsinformasjon && (
                <Answer label={<AppText id="oppsummeringSteg.beredskap.beskrivelse" />}>
                    <Sitat>
                        <div data-testid="oppsummering-beredskap-tilleggsinformasjon">
                            {beredskap.tilleggsinformasjon}
                        </div>
                    </Sitat>
                </Answer>
            )}
        </Summary>
    );
};
