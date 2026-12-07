import { AppText } from '@app/i18n';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyShort, Heading, List } from '@navikt/ds-react';
import { VirksomhetSummary } from '@sif/soknad-forms';
import { ISODurationToDecimalDuration } from '@sif/utils';

import { Answer, type Dto, formatDato, formatVarighet, JaEllerNei, Summary } from './common';

const Arbeidsgivere = ({ dto }: { dto: Dto }) => (
    <Answer
        label={
            <Heading level="3" size="small">
                <AppText id="oppsummeringSteg.arbeidssituasjon.arbeidsgivere" />
            </Heading>
        }>
        {dto.arbeidsgivere.length === 0 ? (
            <AppText id="oppsummeringSteg.arbeidssituasjon.ingenArbeidsgivere" />
        ) : (
            dto.arbeidsgivere.map((arbeidsgiver) => (
                <div key={arbeidsgiver.organisasjonsnummer}>
                    <BodyShort weight="semibold">
                        {arbeidsgiver.navn} ({arbeidsgiver.organisasjonsnummer})
                    </BodyShort>
                    <List>
                        <List.Item>
                            <AppText
                                id={
                                    arbeidsgiver.erAnsatt
                                        ? 'oppsummeringSteg.arbeidssituasjon.ansatt'
                                        : 'oppsummeringSteg.arbeidssituasjon.ikkeAnsatt'
                                }
                            />
                        </List.Item>
                        {arbeidsgiver.arbeidsforhold && (
                            <List.Item>
                                <AppText
                                    id="oppsummeringSteg.arbeidssituasjon.normalarbeidstid"
                                    values={{
                                        timer: ISODurationToDecimalDuration(
                                            arbeidsgiver.arbeidsforhold.normalarbeidstid.timerPerUkeISnitt,
                                        ),
                                    }}
                                />
                            </List.Item>
                        )}
                        {!arbeidsgiver.erAnsatt && (
                            <List.Item>
                                <AppText
                                    id={
                                        arbeidsgiver.sluttetFørSøknadsperiode
                                            ? 'oppsummeringSteg.arbeidssituasjon.sluttetFør'
                                            : 'oppsummeringSteg.arbeidssituasjon.sluttetI'
                                    }
                                    values={{ dato: formatDato(dto.fraOgMed) }}
                                />
                            </List.Item>
                        )}
                    </List>
                </div>
            ))
        )}
    </Answer>
);

const Frilans = ({ dto }: { dto: Dto }) => (
    <Answer
        label={
            <Heading level="3" size="small">
                <AppText id="oppsummeringSteg.arbeidssituasjon.frilans.header" />
            </Heading>
        }>
        <List>
            {!dto.frilans.harInntektSomFrilanser ? (
                <List.Item>
                    <AppText id="oppsummeringSteg.arbeidssituasjon.frilans.ikke" />
                </List.Item>
            ) : (
                <>
                    {dto.frilans.type && (
                        <List.Item>
                            <AppText id={`oppsummeringSteg.arbeidssituasjon.frilans.${dto.frilans.type}`} />
                        </List.Item>
                    )}
                    {dto.frilans.type === 'HONORAR' && (
                        <List.Item>
                            <AppText
                                id={
                                    dto.frilans.misterHonorar
                                        ? 'oppsummeringSteg.arbeidssituasjon.frilans.misterHonorar'
                                        : 'oppsummeringSteg.arbeidssituasjon.frilans.misterIkkeHonorar'
                                }
                            />
                        </List.Item>
                    )}
                    {dto.frilans.arbeidsforhold && (
                        <List.Item>
                            <AppText
                                id="oppsummeringSteg.arbeidssituasjon.normalarbeidstid"
                                values={{
                                    timer: ISODurationToDecimalDuration(
                                        dto.frilans.arbeidsforhold.normalarbeidstid.timerPerUkeISnitt,
                                    ),
                                }}
                            />
                        </List.Item>
                    )}
                </>
            )}
        </List>
    </Answer>
);

const Omsorgsstønad = ({ omsorgsstønad }: { omsorgsstønad: Dto['omsorgsstønad'] }) => (
    <Answer
        label={
            <Heading level="3" size="small">
                <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad" />
            </Heading>
        }>
        {!omsorgsstønad || omsorgsstønad.type === 'OmsorgsstønadMottarIkke' ? (
            <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottarIkke" />
        ) : (
            <List>
                <List.Item>
                    <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottar" />
                </List.Item>
                <List.Item>
                    <AppText
                        id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.timer"
                        values={{ timer: formatVarighet(omsorgsstønad.antallTimerIUken) }}
                    />
                </List.Item>
                <List.Item>
                    <AppText
                        id={
                            omsorgsstønad.type === 'OmsorgsstønadMottarHelePerioden'
                                ? 'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.hele'
                                : 'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.deler'
                        }
                    />
                </List.Item>
            </List>
        )}
    </Answer>
);

const Fosterhjem = ({ fosterhjem }: { fosterhjem: Dto['fosterhjemgodtgjørelse'] }) => (
    <Answer
        label={
            <Heading level="3" size="small">
                <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjem" />
            </Heading>
        }>
        {!fosterhjem || fosterhjem.type === 'FosterhjemsgodtgjørelseMottarIkke' ? (
            <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjem.mottarIkke" />
        ) : (
            <List>
                <List.Item>
                    <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjem.mottar" />
                </List.Item>
                <List.Item>
                    <AppText
                        id={
                            fosterhjem.erFrikjøptFraJobb
                                ? 'oppsummeringSteg.arbeidssituasjon.fosterhjem.frikjøpt'
                                : 'oppsummeringSteg.arbeidssituasjon.fosterhjem.ikkeFrikjøpt'
                        }
                    />
                </List.Item>
                {fosterhjem.type === 'FosterhjemsgodtgjørelseFrikjøpt' && (
                    <List.Item>{fosterhjem.frikjøptBeskrivelse}</List.Item>
                )}
            </List>
        )}
    </Answer>
);

export const ArbeidssituasjonOppsummering = ({ dto, søknadsdata }: { dto: Dto; søknadsdata: Søknadsdata }) => {
    const virksomhet = søknadsdata[SøknadStepId.ARBEIDSSITUASJON]?.selvstendig.virksomhet;
    return (
        <Summary
            title={<AppText id="oppsummeringSteg.arbeidssituasjon.header" />}
            editStep={SøknadStepId.ARBEIDSSITUASJON}>
            <Arbeidsgivere dto={dto} />
            <Fosterhjem fosterhjem={dto.fosterhjemgodtgjørelse} />
            <Omsorgsstønad omsorgsstønad={dto.omsorgsstønad} />
            <Frilans dto={dto} />
            <Answer
                label={
                    <Heading level="3" size="small">
                        <AppText id="oppsummeringSteg.arbeidssituasjon.selvstendig.header" />
                    </Heading>
                }>
                {dto.selvstendigNæringsdrivende.harInntektSomSelvstendig && virksomhet ? (
                    <>
                        <AppText id="oppsummeringSteg.arbeidssituasjon.selvstendig.er" />
                        <VirksomhetSummary virksomhet={virksomhet} />
                    </>
                ) : (
                    <AppText id="oppsummeringSteg.arbeidssituasjon.selvstendig.ikke" />
                )}
            </Answer>
            <Answer label={<AppText id="oppsummeringSteg.arbeidssituasjon.utenlandskArbeid" />}>
                {dto.opptjeningIUtlandet.length === 0 ? (
                    <JaEllerNei verdi={false} />
                ) : (
                    <List>
                        {dto.opptjeningIUtlandet.map((opptjening) => (
                            <List.Item key={`${opptjening.land.landkode}-${opptjening.fraOgMed}-${opptjening.navn}`}>
                                {opptjening.navn}, {opptjening.land.landnavn}, {formatDato(opptjening.fraOgMed)} -{' '}
                                {formatDato(opptjening.tilOgMed)}
                            </List.Item>
                        ))}
                    </List>
                )}
            </Answer>
            <Answer label={<AppText id="oppsummeringSteg.arbeidssituasjon.utenlandskNæring" />}>
                {dto.utenlandskNæring.length === 0 ? (
                    <JaEllerNei verdi={false} />
                ) : (
                    <List>
                        {dto.utenlandskNæring.map((næring) => (
                            <List.Item key={`${næring.land.landkode}-${næring.fraOgMed}-${næring.navnPåVirksomheten}`}>
                                {næring.navnPåVirksomheten}, {næring.land.landnavn}, {formatDato(næring.fraOgMed)}
                                {næring.tilOgMed ? ` - ${formatDato(næring.tilOgMed)}` : ''}
                            </List.Item>
                        ))}
                    </List>
                )}
            </Answer>
            {dto.harVærtEllerErVernepliktig !== undefined && (
                <Answer label={<AppText id="oppsummeringSteg.arbeidssituasjon.verneplikt" />}>
                    <JaEllerNei verdi={dto.harVærtEllerErVernepliktig} />
                </Answer>
            )}
        </Summary>
    );
};
