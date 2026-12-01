import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import { Søknadsdata } from '@app/types/Soknadsdata';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { BodyLong, FormSummary, Heading, InlineMessage, VStack } from '@navikt/ds-react';
import { Søker, useManglendeVedlegg } from '@sif/api/k9-brukerdialog-prosessering';
import { createSifFormComponents, useSifValidate } from '@sif/rhf';
import {
    SøknadStep,
    SøknadStepForm,
    useSendSøknad,
    useSøknadInnsendingPågår,
    useSøknadsdata,
    useStepNavigation,
} from '@sif/soknad-app';
import { PersistedVedlegg } from '@sif/soknad-forms';
import { FormLayout, SifInfoCard, VedleggSummaryList } from '@sif/soknad-ui/components';
import { useSkyraReloader } from '@sif/surveys';
import { dateFormatter, formatName, ISODate } from '@sif/utils';
import { getCheckedValidator } from '@sif/validation';
import { useForm } from 'react-hook-form';

import { sendSøknad } from '../../api/sendSoknad';
import { BarnSammeAdresse } from '../../types/BarnSammeAdresse';
import { SøkersRelasjonTilBarnet } from '../../types/SøkersRelasjonTilBarnet';
import { SøknadApiData } from '../../types/SoknadApiData';
import { søknadsdataToSøknadDTO } from '../../utils/soknadsdataToSoknadDTO';
import { InnsendingFeiletAlert } from './InnsendingFeiletAlert';

enum FormFields {
    bekrefterOpplysninger = 'bekrefterOpplysninger',
}

type FormValues = {
    [FormFields.bekrefterOpplysninger]: boolean;
};

const { Checkbox } = createSifFormComponents<FormValues>();

export const OppsummeringSteg = () => {
    useSkyraReloader();
    const stepId = SøknadStepId.OPPSUMMERING;

    const { validateField } = useSifValidate('oppsummeringForm');
    const { søker } = useAppContext();
    const søknadsdata = useSøknadsdata<Søknadsdata>();

    const { locale } = useAppIntl();
    const dto = søknadsdataToSøknadDTO({
        søker,
        søknadsdata,
        språk: locale,
    });

    const legeerklæring = søknadsdata[SøknadStepId.LEGEERKLÆRING]?.vedlegg ?? [];
    const samværsavtale = søknadsdata[SøknadStepId.DELT_BOSTED]?.samværsavtale;

    // Feiler sjekken, tillates innsending uten å vise feil til bruker. isFetching hindrer innsending på bufret svar.
    const { data: manglendeVedleggIder = [], isFetching: sjekkerVedlegg } = useManglendeVedlegg(
        [...legeerklæring, ...(samværsavtale ?? [])].map((v) => v.id),
    );
    const kanSendeInn = !!dto && !sjekkerVedlegg && manglendeVedleggIder.length === 0;

    const methods = useForm<FormValues>();
    const { sendSøknad: send, sendSøknadError } = useSendSøknad(sendSøknad);
    const innsendingPågår = useSøknadInnsendingPågår();

    const onSubmit = (values: FormValues) => {
        if (dto && kanSendeInn) {
            send({ ...dto, harBekreftetOpplysninger: values[FormFields.bekrefterOpplysninger] });
        }
    };

    return (
        <SøknadStep stepId={SøknadStepId.OPPSUMMERING}>
            <SøknadStepForm
                stepId={stepId}
                methods={methods}
                onSubmit={onSubmit}
                isFinalSubmit={true}
                submitDisabled={!kanSendeInn}>
                <FormLayout.Content>
                    {!dto && (
                        <SifInfoCard variant="error">
                            <VStack gap="space-8">
                                <Heading level="2" size="small">
                                    <AppText id="oppsummeringSteg.feil.tittel" />
                                </Heading>
                                <BodyLong>
                                    <AppText id="oppsummeringSteg.feil.innhold" />
                                </BodyLong>
                            </VStack>
                        </SifInfoCard>
                    )}
                    {dto && (
                        <>
                            <FormLayout.Summary>
                                <OmSøkerOppsummering søker={søker} />
                                <OmBarnetOppsummering dto={dto} />
                                <LegeerklæringOppsummering
                                    legeerklæring={legeerklæring}
                                    manglendeVedleggIder={manglendeVedleggIder}
                                />
                                {samværsavtale !== undefined && (
                                    <DeltBostedOppsummering
                                        samværsavtale={samværsavtale}
                                        manglendeVedleggIder={manglendeVedleggIder}
                                    />
                                )}
                            </FormLayout.Summary>
                        </>
                    )}
                    <Checkbox
                        name={FormFields.bekrefterOpplysninger}
                        disabled={innsendingPågår}
                        validate={validateField(FormFields.bekrefterOpplysninger, getCheckedValidator())}>
                        <AppText id="oppsummeringSteg.bekrefterOpplysninger.label" />
                    </Checkbox>
                    {sendSøknadError && <InnsendingFeiletAlert error={sendSøknadError} />}
                </FormLayout.Content>
            </SøknadStepForm>
        </SøknadStep>
    );
};

const OmSøkerOppsummering = ({ søker }: { søker: Søker }) => {
    const { text } = useAppIntl();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">{text('oppsummeringSteg.søker.header')}</FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.søker.navn" />
                    </FormSummary.Label>
                    <FormSummary.Value>{formatName(søker)}</FormSummary.Value>
                </FormSummary.Answer>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.søker.fnr" />
                    </FormSummary.Label>
                    <FormSummary.Value>{søker.fødselsnummer}</FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
        </FormSummary>
    );
};

type DtoUtenBekreftelse = Omit<SøknadApiData, 'harBekreftetOpplysninger'>;

const OmBarnetOppsummering = ({ dto }: { dto: DtoUtenBekreftelse }) => {
    const { text } = useAppIntl();
    const { navigateToStep } = useStepNavigation();
    const {
        barn,
        relasjonTilBarnet,
        sammeAdresse,
        kroniskEllerFunksjonshemming,
        høyereRisikoForFravær,
        høyereRisikoForFraværBeskrivelse,
    } = dto;
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">{text('oppsummeringSteg.barnet.header')}</FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                {barn.aktørId ? (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barnet.navn" />
                            </FormSummary.Label>
                            <FormSummary.Value>{barn.navn}</FormSummary.Value>
                        </FormSummary.Answer>
                        {barn.fødselsdato ? (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.fødselsdato" />
                                </FormSummary.Label>
                                <FormSummary.Value>{dateFormatter.full(barn.fødselsdato as ISODate)}</FormSummary.Value>
                            </FormSummary.Answer>
                        ) : null}
                    </>
                ) : (
                    <>
                        {barn.norskIdentifikator ? (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.fnr" />
                                </FormSummary.Label>
                                <FormSummary.Value>{barn.norskIdentifikator}</FormSummary.Value>
                            </FormSummary.Answer>
                        ) : null}
                        {barn.navn ? (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.navn" />
                                </FormSummary.Label>
                                <FormSummary.Value>{barn.navn}</FormSummary.Value>
                            </FormSummary.Answer>
                        ) : null}
                        {barn.fødselsdato ? (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.fødselsdato" />
                                </FormSummary.Label>
                                <FormSummary.Value>{dateFormatter.full(barn.fødselsdato as ISODate)}</FormSummary.Value>
                            </FormSummary.Answer>
                        ) : null}
                        {relasjonTilBarnet ? (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.søkersRelasjonTilBarnet" />
                                </FormSummary.Label>
                                <FormSummary.Value>
                                    <RelasjonTilBarnetTekst relasjon={relasjonTilBarnet} />
                                </FormSummary.Value>
                            </FormSummary.Answer>
                        ) : null}
                    </>
                )}
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.barnet.sammeAdresse.header" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        {sammeAdresse === BarnSammeAdresse.JA && text('oppsummeringSteg.barnet.sammeAdresse.ja')}
                        {sammeAdresse === BarnSammeAdresse.JA_DELT_BOSTED &&
                            text('oppsummeringSteg.barnet.sammeAdresse.jaDeltBosted')}
                        {sammeAdresse === BarnSammeAdresse.NEI && text('oppsummeringSteg.barnet.sammeAdresse.nei')}
                    </FormSummary.Value>
                </FormSummary.Answer>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.barnet.kroniskEllerFunksjonshemmende.header" />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        {kroniskEllerFunksjonshemming ? text('oppsummeringSteg.ja') : text('oppsummeringSteg.nei')}
                    </FormSummary.Value>
                </FormSummary.Answer>
                {kroniskEllerFunksjonshemming ? (
                    <>
                        <FormSummary.Answer>
                            <FormSummary.Label>
                                <AppText id="oppsummeringSteg.barnet.høyereRisikoForFravær.header" />
                            </FormSummary.Label>
                            <FormSummary.Value>
                                {høyereRisikoForFravær ? text('oppsummeringSteg.ja') : text('oppsummeringSteg.nei')}
                            </FormSummary.Value>
                        </FormSummary.Answer>
                        {høyereRisikoForFravær && høyereRisikoForFraværBeskrivelse ? (
                            <FormSummary.Answer>
                                <FormSummary.Label>
                                    <AppText id="oppsummeringSteg.barnet.høyereRisikoForFraværBeskrivelse.header" />
                                </FormSummary.Label>
                                <FormSummary.Value>{høyereRisikoForFraværBeskrivelse}</FormSummary.Value>
                            </FormSummary.Answer>
                        ) : null}
                    </>
                ) : null}
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        evt.stopPropagation();
                        navigateToStep(SøknadStepId.OM_BARNET);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};

const LegeerklæringOppsummering = ({
    legeerklæring,
    manglendeVedleggIder,
}: {
    legeerklæring: PersistedVedlegg[];
    manglendeVedleggIder: string[];
}) => {
    const { navigateToStep } = useStepNavigation();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.legeerklæring.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.vedlegg.lastetOpp" values={{ antall: legeerklæring.length }} />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        {legeerklæring.length === 0 ? (
                            <InlineMessage status="info">
                                <AppText id="oppsummeringSteg.vedlegg.ingenLastetOpp" />
                            </InlineMessage>
                        ) : (
                            <VedleggSummaryList vedlegg={legeerklæring} manglendeVedleggIder={manglendeVedleggIder} />
                        )}
                    </FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        evt.stopPropagation();
                        navigateToStep(SøknadStepId.LEGEERKLÆRING);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};

const DeltBostedOppsummering = ({
    samværsavtale,
    manglendeVedleggIder,
}: {
    samværsavtale: PersistedVedlegg[];
    manglendeVedleggIder: string[];
}) => {
    const { navigateToStep } = useStepNavigation();
    return (
        <FormSummary>
            <FormSummary.Header>
                <FormSummary.Heading level="2">
                    <AppText id="oppsummeringSteg.samværsavtale.header" />
                </FormSummary.Heading>
            </FormSummary.Header>
            <FormSummary.Answers>
                <FormSummary.Answer>
                    <FormSummary.Label>
                        <AppText id="oppsummeringSteg.vedlegg.lastetOpp" values={{ antall: samværsavtale.length }} />
                    </FormSummary.Label>
                    <FormSummary.Value>
                        {samværsavtale.length === 0 ? (
                            <InlineMessage status="info">
                                <AppText id="oppsummeringSteg.vedlegg.ingenLastetOpp" />
                            </InlineMessage>
                        ) : (
                            <VedleggSummaryList vedlegg={samværsavtale} manglendeVedleggIder={manglendeVedleggIder} />
                        )}
                    </FormSummary.Value>
                </FormSummary.Answer>
            </FormSummary.Answers>
            <FormSummary.Footer>
                <FormSummary.EditLink
                    href="#"
                    onClick={(evt) => {
                        evt.preventDefault();
                        evt.stopPropagation();
                        navigateToStep(SøknadStepId.DELT_BOSTED);
                    }}
                />
            </FormSummary.Footer>
        </FormSummary>
    );
};

const RelasjonTilBarnetTekst = ({ relasjon }: { relasjon: SøkersRelasjonTilBarnet }): any => {
    switch (relasjon) {
        case SøkersRelasjonTilBarnet.MOR:
            return <AppText id="omBarnetSteg.relasjon.mor" />;
        case SøkersRelasjonTilBarnet.FAR:
            return <AppText id="omBarnetSteg.relasjon.far" />;
        case SøkersRelasjonTilBarnet.FOSTERFORELDER:
            return <AppText id="omBarnetSteg.relasjon.fosterforelder" />;
        case SøkersRelasjonTilBarnet.ADOPTIVFORELDER:
            return <AppText id="omBarnetSteg.relasjon.adoptivforelder" />;
    }
};
