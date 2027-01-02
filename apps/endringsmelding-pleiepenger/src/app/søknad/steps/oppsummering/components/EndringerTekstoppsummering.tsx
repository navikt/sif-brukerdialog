import { useAppIntl } from '@app/i18n';
import { BodyLong } from '@navikt/ds-react';

import { OppsummeringEndringer } from '../oppsummeringStepUtils';

interface Props {
    endringer: OppsummeringEndringer;
}

const getFerieType = ({ harLagtTil, harFjernet }: OppsummeringEndringer['ferie']) => {
    if (harLagtTil && harFjernet) {
        return 'begge';
    }
    return harLagtTil ? 'lagtTil' : 'fjernet';
};

const medStorForbokstav = (tekst: string) => tekst.charAt(0).toUpperCase() + tekst.slice(1);

const EndringerTekstoppsummering = ({ endringer }: Props) => {
    const { text, intl } = useAppIntl();

    if (endringer.harIngenEndringer) {
        return null;
    }

    const { arbeidstid, ferie, tilsynsordning } = endringer;
    const deler = [
        {
            erEndret: arbeidstid.erEndret,
            endret: text('endringerTekstoppsummering.endret.arbeidstid'),
            uendret: text('endringerTekstoppsummering.uendret.arbeidstid'),
        },
        {
            erEndret: ferie.erEndret,
            endret: text('endringerTekstoppsummering.endret.ferie', { type: getFerieType(ferie) }),
            uendret: text('endringerTekstoppsummering.uendret.ferie'),
        },
        {
            erEndret: tilsynsordning.erEndret,
            endret: text('endringerTekstoppsummering.endret.tilsynsordning'),
            uendret: text('endringerTekstoppsummering.uendret.tilsynsordning'),
        },
    ];
    const endret = deler.filter((d) => d.erEndret).map((d) => d.endret);
    const uendret = deler.filter((d) => !d.erEndret).map((d) => d.uendret);

    return (
        <BodyLong size="large" as="div">
            {text('endringerTekstoppsummering.endret', { endringer: intl.formatList(endret) })}
            {uendret.length > 0 &&
                ` ${medStorForbokstav(text('endringerTekstoppsummering.uendret', { uendret: intl.formatList(uendret) }))}`}
        </BodyLong>
    );
};

export default EndringerTekstoppsummering;
