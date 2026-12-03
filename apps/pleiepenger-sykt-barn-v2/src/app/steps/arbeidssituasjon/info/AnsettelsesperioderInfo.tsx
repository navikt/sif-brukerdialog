import { AppText, useAppIntl } from '@app/i18n';
import { Box, List, ReadMore } from '@navikt/ds-react';
import { dateFormatter, type ISODate, sortMaybeDateRange } from '@sif/utils';

interface Ansettelsesperiode {
    ansattFom?: ISODate;
    ansattTom?: ISODate;
}

interface Props {
    perioder: Ansettelsesperiode[];
}

const PeriodeTekst = ({ periode }: { periode: Ansettelsesperiode }) => {
    if (periode.ansattFom === undefined && periode.ansattTom === undefined) {
        return null;
    }

    if (periode.ansattFom && periode.ansattTom) {
        return (
            <AppText
                id="arbeidsaktivitetBlockHeader.arbeidsgiver.ansattFomTom"
                values={{
                    fom: dateFormatter.compact(periode.ansattFom),
                    tom: dateFormatter.compact(periode.ansattTom),
                }}
            />
        );
    }

    if (periode.ansattFom) {
        return (
            <AppText
                id="arbeidsaktivitetBlockHeader.arbeidsgiver.ansattFom"
                values={{ dato: dateFormatter.compact(periode.ansattFom) }}
            />
        );
    }

    if (periode.ansattTom) {
        return (
            <AppText
                id="arbeidsaktivitetBlockHeader.arbeidsgiver.ansattTom"
                values={{ dato: dateFormatter.compact(periode.ansattTom) }}
            />
        );
    }

    return null;
};

export const AnsettelsesperioderInfo = ({ perioder }: Props) => {
    const { text } = useAppIntl();

    return perioder.length === 1 ? (
        <PeriodeTekst periode={perioder[0]} />
    ) : (
        <ReadMore header={text('arbeidsaktivitetBlockHeader.arbeidsgiver.ansettelsesperioder')}>
            <Box marginBlock="space-0 space-24">
                <List>
                    {[...perioder]
                        .sort((a, b) =>
                            sortMaybeDateRange(
                                { from: a.ansattFom, to: a.ansattTom },
                                { from: b.ansattFom, to: b.ansattTom },
                            ),
                        )
                        .reverse()
                        .map((periode, index) => (
                            <List.Item key={index}>
                                <PeriodeTekst periode={periode} />
                            </List.Item>
                        ))}
                </List>
            </Box>
        </ReadMore>
    );
};
