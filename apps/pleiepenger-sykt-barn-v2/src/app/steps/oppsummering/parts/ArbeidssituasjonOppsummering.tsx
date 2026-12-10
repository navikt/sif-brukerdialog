import { AppText, useAppIntl } from '@app/i18n';
import { getAppEnv } from '@app/setup/appEnv';
import {
    getStartdatoForNySomFrilanser,
    syncArbeidsgivere,
} from '@app/steps/arbeidssituasjon/arbeidssituasjonStegUtils';
import type { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import type { SøknadDTO } from '@app/utils/soknadsdataToSoknadDTO';
import { BodyShort, FormSummary, Heading, List, VStack } from '@navikt/ds-react';
import { useArbeidsgivere } from '@sif/api/k9-brukerdialog-prosessering';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { useStepNavigation } from '@sif/soknad-app';
import {
    OpptjeningUtlandFormSummaryAnswers,
    UtenlandskNæringFormSummaryAnswers,
    VirksomhetFormSummaryAnswers,
} from '@sif/soknad-forms';
import { FritekstSvar } from '@sif/soknad-ui/components';
import { dateFormatter } from '@sif/utils';
import type { ReactNode } from 'react';

import { formatTimerOgMinutter } from '../oppsummeringStepUtils';

type Arbeidsforhold = pleiepengerSyktBarnSoknad.Arbeidsforhold;

const Tittel = ({ children }: { children: ReactNode }) => (
    <Heading level="3" size="small">
        {children}
    </Heading>
);

const Normalarbeidstid = ({
    arbeidsforhold,
    erAnsatt = true,
}: {
    arbeidsforhold: Arbeidsforhold;
    erAnsatt?: boolean;
}) => {
    const appIntl = useAppIntl();
    const timer = formatTimerOgMinutter(appIntl, arbeidsforhold.normalarbeidstid.timerPerUkeISnitt);
    return (
        <AppText
            id={erAnsatt ? 'oppsummeringSteg.arbeidssituasjon.tid' : 'oppsummeringSteg.arbeidssituasjon.avsluttet.tid'}
            values={{ timer }}
        />
    );
};

const Arbeidsgivere = ({ dto }: { dto: SøknadDTO }) => {
    const spørOmSluttetISøknadsperiode = getAppEnv().SIF_PUBLIC_FEATURE_VIS_SPM_SLUTTET_I_PERIODE === 'on';

    if (dto.arbeidsgivere.length === 0) {
        return (
            <FormSummary.Answer>
                <FormSummary.Label>
                    <Tittel>
                        <AppText id="oppsummeringSteg.arbeidssituasjon.arbeidsgivere.ingenIPeriode.header" />
                    </Tittel>
                </FormSummary.Label>
                <FormSummary.Value>
                    <List>
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.arbeidsgivere.ingenIPeriode.tekst" />
                        </List.Item>
                    </List>
                </FormSummary.Value>
            </FormSummary.Answer>
        );
    }

    return dto.arbeidsgivere.map(
        ({ navn, organisasjonsnummer, erAnsatt, arbeidsforhold, sluttetFørSøknadsperiode }) => (
            <FormSummary.Answer key={organisasjonsnummer}>
                <FormSummary.Label>
                    <Tittel>
                        <AppText
                            id="oppsummeringSteg.arbeidssituasjon.arbeidsgiver.tittel"
                            values={{ navn, organisasjonsnummer }}
                        />
                    </Tittel>
                </FormSummary.Label>
                <FormSummary.Value>
                    <List>
                        <List.Item>
                            <AppText
                                id={
                                    erAnsatt
                                        ? 'oppsummeringSteg.arbeidssituasjon.arbeidsgiver.ansatt'
                                        : 'oppsummeringSteg.arbeidssituasjon.avsluttet.arbeidsgiver.ansatt'
                                }
                            />
                        </List.Item>
                        {arbeidsforhold && (
                            <List.Item>
                                <Normalarbeidstid arbeidsforhold={arbeidsforhold} erAnsatt={erAnsatt} />
                            </List.Item>
                        )}
                        {spørOmSluttetISøknadsperiode && erAnsatt === false && (
                            <List.Item>
                                <AppText
                                    id={
                                        sluttetFørSøknadsperiode
                                            ? 'oppsummeringSteg.arbeidssituasjon.avsluttet.sluttetFørSøknadsperiode'
                                            : 'oppsummeringSteg.arbeidssituasjon.avsluttet.sluttetISøknadsperiode'
                                    }
                                    values={{ periodeFra: dateFormatter.full(dto.fraOgMed) }}
                                />
                            </List.Item>
                        )}
                    </List>
                </FormSummary.Value>
            </FormSummary.Answer>
        ),
    );
};

const Fosterhjemsgodtgjørelse = ({ dto, søknadsdata }: { dto: SøknadDTO; søknadsdata: Søknadsdata }) => {
    const fosterhjem = dto.fosterhjemgodtgjørelse;
    const mottarHelePerioden = søknadsdata[SøknadStepId.ARBEIDSSITUASJON]?.fosterhjemsgodtgjørelse.mottarHelePerioden;
    return (
        <FormSummary.Answer>
            <FormSummary.Label>
                <Tittel>
                    <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.title" />
                </Tittel>
            </FormSummary.Label>
            <FormSummary.Value>
                <List>
                    {!fosterhjem || fosterhjem.type === 'MOTTAR_IKKE' ? (
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarIkke" />
                        </List.Item>
                    ) : (
                        <>
                            <List.Item>
                                <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottar" />
                            </List.Item>
                            {fosterhjem.type === 'MOTTAR_FRIKJØPT' ? (
                                <>
                                    <List.Item>
                                        <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.frikjøpt" />
                                    </List.Item>
                                    <List.Item>
                                        <BodyShort>
                                            <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.frikjøptBeskrivelse.tittel" />
                                        </BodyShort>
                                        <FritekstSvar>{fosterhjem.frikjøptBeskrivelse}</FritekstSvar>
                                    </List.Item>
                                </>
                            ) : (
                                <>
                                    <List.Item>
                                        <AppText id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.ikkeFrikjøpt" />
                                    </List.Item>
                                    <List.Item>
                                        <AppText
                                            id={
                                                mottarHelePerioden
                                                    ? 'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarHelePerioden'
                                                    : 'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarDelerAvPerioden'
                                            }
                                        />
                                    </List.Item>
                                    {!mottarHelePerioden && fosterhjem.startdato && (
                                        <List.Item>
                                            <AppText
                                                id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.startet"
                                                values={{ startdato: dateFormatter.full(fosterhjem.startdato) }}
                                            />
                                        </List.Item>
                                    )}
                                    {!mottarHelePerioden && fosterhjem.sluttdato && (
                                        <List.Item>
                                            <AppText
                                                id="oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.sluttet"
                                                values={{ sluttdato: dateFormatter.full(fosterhjem.sluttdato) }}
                                            />
                                        </List.Item>
                                    )}
                                </>
                            )}
                        </>
                    )}
                </List>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

const Omsorgsstønad = ({ omsorgsstønad }: { omsorgsstønad: SøknadDTO['omsorgsstønad'] }) => {
    const appIntl = useAppIntl();
    return (
        <FormSummary.Answer>
            <FormSummary.Label>
                <Tittel>
                    <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.title" />
                </Tittel>
            </FormSummary.Label>
            <FormSummary.Value>
                <List>
                    {!omsorgsstønad || omsorgsstønad.type === 'MOTTAR_IKKE' ? (
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottarIkke" />
                        </List.Item>
                    ) : (
                        <>
                            <List.Item>
                                <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottar" />
                            </List.Item>
                            <List.Item>
                                <AppText
                                    id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.antallTimer"
                                    values={{ timer: formatTimerOgMinutter(appIntl, omsorgsstønad.antallTimerIUken) }}
                                />
                            </List.Item>
                            {omsorgsstønad.type === 'MOTTAR_I_HELE_PERIODEN' ? (
                                <List.Item>
                                    <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottarHelePerioden" />
                                </List.Item>
                            ) : (
                                <>
                                    <List.Item>
                                        <AppText id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottarDelerAvPerioden" />
                                    </List.Item>
                                    {omsorgsstønad.startdato && (
                                        <List.Item>
                                            <AppText
                                                id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.startet"
                                                values={{ startdato: dateFormatter.full(omsorgsstønad.startdato) }}
                                            />
                                        </List.Item>
                                    )}
                                    {omsorgsstønad.sluttdato && (
                                        <List.Item>
                                            <AppText
                                                id="oppsummeringSteg.arbeidssituasjon.omsorgsstønad.sluttet"
                                                values={{ sluttdato: dateFormatter.full(omsorgsstønad.sluttdato) }}
                                            />
                                        </List.Item>
                                    )}
                                </>
                            )}
                        </>
                    )}
                </List>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

/** Frilansoppdrag er ikke en del av søknadsdata. Henter dem med samme spørring som arbeidssituasjonssteget. */
const useFrilansoppdrag = (dto: SøknadDTO) => {
    const { data } = useArbeidsgivere(dto.fraOgMed, dto.tilOgMed, {
        inkluderAlleAnsettelsesperioder: true,
        frilansoppdrag: true,
    });
    return data ? syncArbeidsgivere(data).frilansoppdrag : [];
};

const Frilans = ({ dto }: { dto: SøknadDTO }) => {
    const { frilans } = dto;
    const frilansoppdrag = useFrilansoppdrag(dto);
    const label = (
        <Tittel>
            <AppText id="oppsummeringSteg.arbeidssituasjon.frilanser.header" />
        </Tittel>
    );

    if (!frilans.harInntektSomFrilanser) {
        return (
            <FormSummary.Answer>
                <FormSummary.Label>{label}</FormSummary.Label>
                <FormSummary.Value>
                    <List>
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.frilans.erIkkeFrilanser" />
                        </List.Item>
                    </List>
                    {frilans.arbeidsforhold && (
                        <List>
                            <List.Item>
                                <Normalarbeidstid arbeidsforhold={frilans.arbeidsforhold} erAnsatt={false} />
                            </List.Item>
                        </List>
                    )}
                </FormSummary.Value>
            </FormSummary.Answer>
        );
    }

    if (frilans.type === 'HONORAR' && frilans.misterHonorar === false) {
        return (
            <FormSummary.Answer>
                <FormSummary.Label>{label}</FormSummary.Label>
                <FormSummary.Value>
                    <List>
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.frilans.HONORAR" />
                        </List.Item>
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.frilans.HONORAR.misterIkkeHonorar" />
                        </List.Item>
                    </List>
                </FormSummary.Value>
            </FormSummary.Answer>
        );
    }

    return (
        <FormSummary.Answer>
            <FormSummary.Label>{label}</FormSummary.Label>
            <FormSummary.Value>
                <List>
                    {frilans.type && (
                        <List.Item>
                            <AppText id={`oppsummeringSteg.arbeidssituasjon.frilans.${frilans.type}`} />
                        </List.Item>
                    )}
                    {frilans.type === 'HONORAR' && frilans.misterHonorar === true && (
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.frilans.HONORAR.misterHonorar" />
                        </List.Item>
                    )}
                    {frilans.arbeidsforhold && (
                        <List.Item>
                            <Normalarbeidstid arbeidsforhold={frilans.arbeidsforhold} />
                        </List.Item>
                    )}
                    {frilans.startetFørSisteTreHeleMåneder ? (
                        <List.Item>
                            <AppText
                                id="oppsummeringSteg.arbeidssituasjon.frilans.startetFørSisteTreHeleMåneder"
                                values={{
                                    opptjeningStartdato: dateFormatter.full(
                                        getStartdatoForNySomFrilanser(dto.fraOgMed),
                                    ),
                                }}
                            />
                        </List.Item>
                    ) : (
                        <List.Item>
                            <AppText
                                id="oppsummeringSteg.arbeidssituasjon.frilans.startet"
                                values={{ dato: frilans.startdato ? dateFormatter.full(frilans.startdato) : '' }}
                            />
                        </List.Item>
                    )}
                    {frilans.sluttdato && (
                        <List.Item>
                            <AppText
                                id="oppsummeringSteg.arbeidssituasjon.frilans.sluttet"
                                values={{ dato: dateFormatter.full(frilans.sluttdato) }}
                            />
                        </List.Item>
                    )}
                    {frilansoppdrag.length > 0 && (
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.frilans.frilansoppdrag" />
                            <List>
                                {frilansoppdrag.map((oppdrag) => (
                                    <List.Item key={oppdrag.id}>{oppdrag.navn}</List.Item>
                                ))}
                            </List>
                        </List.Item>
                    )}
                </List>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

const Selvstendig = ({ dto, søknadsdata }: { dto: SøknadDTO; søknadsdata: Søknadsdata }) => {
    const { text } = useAppIntl();
    const { harInntektSomSelvstendig, arbeidsforhold } = dto.selvstendigNæringsdrivende;
    const selvstendig = søknadsdata[SøknadStepId.ARBEIDSSITUASJON]?.selvstendig;
    return (
        <FormSummary.Answer>
            <FormSummary.Label>
                <Tittel>
                    <AppText id="oppsummeringSteg.arbeidssituasjon.selvstendig.header" />
                </Tittel>
            </FormSummary.Label>
            <FormSummary.Value>
                <List>
                    {!harInntektSomSelvstendig ? (
                        <List.Item>
                            <AppText id="oppsummeringSteg.arbeidssituasjon.selvstendig.erIkkeSN" />
                        </List.Item>
                    ) : (
                        <>
                            <List.Item>
                                <AppText id="oppsummeringSteg.arbeidssituasjon.selvstendig.erSn" />
                            </List.Item>
                            <List.Item>
                                <AppText
                                    id={
                                        dto.selvstendigNæringsdrivende.virksomhet?.harFlereAktiveVirksomheter
                                            ? 'oppsummeringSteg.arbeidssituasjon.selvstendig.flereVirksomheter'
                                            : 'oppsummeringSteg.arbeidssituasjon.selvstendig.enVirksomhet'
                                    }
                                />
                            </List.Item>
                            {arbeidsforhold && (
                                <List.Item>
                                    <Normalarbeidstid arbeidsforhold={arbeidsforhold} />
                                </List.Item>
                            )}
                            {selvstendig?.virksomhet && (
                                <List.Item title={text('oppsummeringSteg.arbeidssituasjon.virksomhetInfo.tittel')}>
                                    <VirksomhetFormSummaryAnswers
                                        virksomhet={selvstendig.virksomhet}
                                        harFlereVirksomheter={selvstendig.harFlereVirksomheter}
                                    />
                                </List.Item>
                            )}
                        </>
                    )}
                </List>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

const OpptjeningIUtlandet = ({ opptjeninger }: { opptjeninger: SøknadDTO['opptjeningIUtlandet'] }) => {
    const { text } = useAppIntl();
    return (
        <FormSummary.Answer>
            <FormSummary.Label>
                <AppText id="oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.listetittel" />
            </FormSummary.Label>
            <FormSummary.Value>
                <List>
                    <List.Item>
                        <AppText
                            id={
                                opptjeninger.length === 0
                                    ? 'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.nei'
                                    : 'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.ja'
                            }
                        />
                    </List.Item>
                    {opptjeninger.length > 0 && (
                        <List.Item
                            title={text(
                                opptjeninger.length === 1
                                    ? 'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.periode'
                                    : 'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.perioder',
                            )}>
                            <VStack gap="space-8">
                                {opptjeninger.map((opptjening) => (
                                    <OpptjeningUtlandFormSummaryAnswers
                                        key={`${opptjening.land.landkode}-${opptjening.fraOgMed}-${opptjening.navn}`}
                                        opptjening={opptjening}
                                    />
                                ))}
                            </VStack>
                        </List.Item>
                    )}
                </List>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

const UtenlandskNæringOppsummering = ({ næringer }: { næringer: SøknadDTO['utenlandskNæring'] }) => {
    const { text } = useAppIntl();
    return (
        <FormSummary.Answer>
            <FormSummary.Label>
                <Tittel>
                    <AppText id="oppsummeringSteg.arbeidssituasjon.utenlandskNæring.tittel" />
                </Tittel>
            </FormSummary.Label>
            <FormSummary.Value>
                <List>
                    <List.Item>
                        <AppText
                            id={
                                næringer.length === 0
                                    ? 'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.nei'
                                    : 'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.ja'
                            }
                        />
                    </List.Item>
                    {næringer.length > 0 && (
                        <List.Item
                            title={text(
                                næringer.length === 1
                                    ? 'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.næring'
                                    : 'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.næringer',
                            )}>
                            <VStack gap="space-8">
                                {næringer.map((næring) => (
                                    <UtenlandskNæringFormSummaryAnswers
                                        key={`${næring.land.landkode}-${næring.fraOgMed}-${næring.navnPåVirksomheten}`}
                                        næring={næring}
                                    />
                                ))}
                            </VStack>
                        </List.Item>
                    )}
                </List>
            </FormSummary.Value>
        </FormSummary.Answer>
    );
};

const Verneplikt = ({ harVærtEllerErVernepliktig }: { harVærtEllerErVernepliktig?: boolean }) =>
    harVærtEllerErVernepliktig === undefined ? null : (
        <FormSummary.Answer>
            <FormSummary.Label>
                <AppText id="verneplikt.summary.header" />
            </FormSummary.Label>
            <FormSummary.Value>
                <List>
                    <List.Item>
                        <AppText
                            id={
                                harVærtEllerErVernepliktig
                                    ? 'verneplikt.summary.harVærtVernepliktig'
                                    : 'verneplikt.summary.harIkkeVærtVernepliktig'
                            }
                        />
                    </List.Item>
                </List>
            </FormSummary.Value>
        </FormSummary.Answer>
    );

export const ArbeidssituasjonOppsummering = ({ dto, søknadsdata }: { dto: SøknadDTO; søknadsdata: Søknadsdata }) => {
    const { navigateToStep } = useStepNavigation();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.arbeidssituasjon.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <Arbeidsgivere dto={dto} />
                <Fosterhjemsgodtgjørelse dto={dto} søknadsdata={søknadsdata} />
                <Omsorgsstønad omsorgsstønad={dto.omsorgsstønad} />
                <Frilans dto={dto} />
                <Selvstendig dto={dto} søknadsdata={søknadsdata} />
                <OpptjeningIUtlandet opptjeninger={dto.opptjeningIUtlandet} />
                <UtenlandskNæringOppsummering næringer={dto.utenlandskNæring} />
                <Verneplikt harVærtEllerErVernepliktig={dto.harVærtEllerErVernepliktig} />
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        navigateToStep(SøknadStepId.ARBEIDSSITUASJON);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};
