import { BodyShort, Link } from '@navikt/ds-react';

import { SifInfoCard } from '../../../components/sif-info-card/SifInfoCard';
import { SifSoknadUiText } from '../../../i18n';
import { sifLenkerBokmal } from '../../../lenker';

export type IngenTilgangVeiledning =
    | { variant: 'papirsøknad'; papirsøknadUrl: string }
    | { variant: 'kontaktOss' };

interface Props {
    veiledningForSøkereUnder18År?: IngenTilgangVeiledning;
}

export const IngenTilgangInnhold = ({ veiledningForSøkereUnder18År }: Props) => {
    return (
        <SifInfoCard variant="warning">
            <BodyShort weight="semibold" spacing={true}>
                <SifSoknadUiText id="@sifSoknadUi.ingenTilgang.tittel" />
            </BodyShort>
            {!veiledningForSøkereUnder18År && (
                <BodyShort>
                    <SifSoknadUiText id="@sifSoknadUi.ingenTilgang.beskrivelse" />
                </BodyShort>
            )}
            {veiledningForSøkereUnder18År?.variant === 'papirsøknad' && (
                <>
                    <BodyShort spacing={true}>
                        <SifSoknadUiText id="@sifSoknadUi.ingenTilgang.under18.papirsøknadBeskrivelse" />
                    </BodyShort>
                    <Link
                        href={veiledningForSøkereUnder18År.papirsøknadUrl}
                        target="_blank"
                        rel="noopener noreferrer">
                        <SifSoknadUiText id="@sifSoknadUi.ingenTilgang.under18.papirsøknadLenke" />
                    </Link>
                </>
            )}
            {veiledningForSøkereUnder18År?.variant === 'kontaktOss' && (
                <BodyShort>
                    <SifSoknadUiText
                        id="@sifSoknadUi.ingenTilgang.under18.kontaktBeskrivelse"
                        values={{
                            KontaktOssLink: (content: React.ReactNode) => (
                                <Link href={sifLenkerBokmal.navKontaktOss}>{content}</Link>
                            ),
                        }}
                    />
                </BodyShort>
            )}
        </SifInfoCard>
    );
};
