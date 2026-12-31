import { useAppContext } from '@app/context/AppContext';
import { AppText, useAppIntl } from '@app/i18n';
import type { ÅrsakBarnetManglerIdentitet, RelasjonTilBarnet } from '@app/types/Soknadsdata';
import { BodyLong, Link, ReadMore } from '@navikt/ds-react';
import { isDevMode } from '@sif/env';
import { createSifFormComponents, type useSifValidate } from '@sif/rhf';
import { FormLayout, SifInfoCard } from '@sif/soknad-ui/components';
import { dateFormatter, getDagensDatoIOslo, type ISODate } from '@sif/utils';
import {
    getFødselsnummerValidator,
    getISODateValidator,
    getRequiredFieldValidator,
    getStringValidator,
} from '@sif/validation';

import { getBarnetsAlder } from '../omBarnetStegUtils';
import type { OmBarnetFormValues } from '../types';
import { FødselsattestSeksjon } from './FødselsattestSeksjon';

const { Checkbox, Datepicker, RadioGroup, Textarea, TextField } = createSifFormComponents<OmBarnetFormValues>();

const relasjoner: RelasjonTilBarnet[] = ['MOR', 'FAR', 'MEDMOR', 'FOSTERFORELDER', 'ANNET'];
const årsaker = ['NYFØDT', 'BARNET_BOR_I_UTLANDET', 'ANNET'] satisfies readonly ÅrsakBarnetManglerIdentitet[];

const getMinFødselsdato = (): ISODate => {
    const dagensDato = getDagensDatoIOslo();
    return `${Number(dagensDato.slice(0, 4)) - 100}-01-01` as ISODate;
};

interface AnnetBarnSeksjonProps {
    harRegistrerteBarn: boolean;
    barnetsFødselsdato: OmBarnetFormValues['barnetsFødselsdato'];
    barnetHarIkkeFnr: OmBarnetFormValues['barnetHarIkkeFnr'];
    relasjonTilBarnet: OmBarnetFormValues['relasjonTilBarnet'];
    visFødselsattest: boolean | undefined;
    lagretFødselsattest: OmBarnetFormValues['fødselsattest'];
    validateField: ReturnType<typeof useSifValidate>['validateField'];
}

export const AnnetBarnSeksjon = ({
    harRegistrerteBarn,
    barnetsFødselsdato,
    barnetHarIkkeFnr,
    relasjonTilBarnet,
    visFødselsattest,
    lagretFødselsattest,
    validateField,
}: AnnetBarnSeksjonProps) => {
    const { text, locale } = useAppIntl();
    const { søker } = useAppContext();
    const barnetsAlder = getBarnetsAlder(barnetsFødselsdato);
    const barnEr20ÅrEllerEldre = barnetsAlder !== undefined && barnetsAlder >= 20;
    const minFødselsdato = getMinFødselsdato();
    const dagensDato = getDagensDatoIOslo();

    const spørsmål = (
        <FormLayout.Questions>
            <Datepicker
                name="barnetsFødselsdato"
                label={text('omBarnetSteg.spørsmål.barnetsFødselsdato')}
                minDate={minFødselsdato}
                maxDate={dagensDato}
                dropdownCaption
                validate={validateField(
                    'barnetsFødselsdato',
                    getISODateValidator({
                        required: true,
                        min: minFødselsdato,
                        max: dagensDato,
                    }),
                    { minDato: dateFormatter.compact(minFødselsdato, locale) },
                )}
            />

            {barnEr20ÅrEllerEldre && (
                <FormLayout.QuestionRelatedMessage>
                    <SifInfoCard>
                        <AppText id="omBarnetSteg.varsel20år" />
                    </SifInfoCard>
                </FormLayout.QuestionRelatedMessage>
            )}

            <BarnetsIdentitetSpørsmål
                barnetHarIkkeFnr={barnetHarIkkeFnr}
                søkerFødselsnummer={søker.fødselsnummer}
                validateField={validateField}
            />

            <TextField
                name="barnetsNavn"
                label={text('omBarnetSteg.spørsmål.barnetsNavn')}
                width="xl"
                validate={validateField('barnetsNavn', getStringValidator({ required: true, maxLength: 50 }), {
                    maks: 50,
                })}
            />

            <RadioGroup
                name="relasjonTilBarnet"
                legend={text('omBarnetSteg.spørsmål.relasjonTilBarnet')}
                radios={relasjoner.map((relasjon) => ({
                    value: relasjon,
                    label: text(`omBarnetSteg.relasjonTilBarnet.${relasjon}`),
                }))}
                validate={validateField('relasjonTilBarnet', getRequiredFieldValidator())}
            />

            {relasjonTilBarnet === 'FAR' && (
                <FormLayout.QuestionRelatedMessage>
                    <InfoForFarVedNyttBarn />
                </FormLayout.QuestionRelatedMessage>
            )}

            {relasjonTilBarnet === 'ANNET' && (
                <Textarea
                    name="relasjonTilBarnetBeskrivelse"
                    label={text('omBarnetSteg.spørsmål.relasjonTilBarnetBeskrivelse')}
                    description={
                        <>
                            <BodyLong>
                                <AppText id="omBarnetSteg.relasjonAnnet.tekst" />
                            </BodyLong>
                            <ReadMore header={text('omBarnetSteg.relasjonAnnet.info.tittel')}>
                                <BodyLong>
                                    <AppText id="omBarnetSteg.relasjonAnnet.info.hjelpetekst.1" />
                                </BodyLong>
                                <BodyLong spacing>
                                    <AppText id="omBarnetSteg.relasjonAnnet.info.hjelpetekst.2" />
                                </BodyLong>
                            </ReadMore>
                        </>
                    }
                    maxLength={2000}
                    data-testid="opplysninger-om-barnet-relasjonAnnetBeskrivelse"
                    validate={validateField(
                        'relasjonTilBarnetBeskrivelse',
                        getStringValidator({
                            required: true,
                            maxLength: 2000,
                            disallowInvalidBackendCharacters: true,
                        }),
                        { maks: 2000 },
                    )}
                />
            )}

            {visFødselsattest && (
                <FødselsattestSeksjon
                    initialFiles={lagretFødselsattest}
                    headingLevel={harRegistrerteBarn ? '3' : '2'}
                />
            )}
        </FormLayout.Questions>
    );

    return harRegistrerteBarn ? (
        <FormLayout.Section title={text('omBarnetSteg.annetBarn.tittel')} titleLevel="2" titleSize="small">
            {spørsmål}
        </FormLayout.Section>
    ) : (
        spørsmål
    );
};

interface BarnetsIdentitetSpørsmålProps {
    barnetHarIkkeFnr: boolean | undefined;
    søkerFødselsnummer: string;
    validateField: ReturnType<typeof useSifValidate>['validateField'];
}

const BarnetsIdentitetSpørsmål = ({
    barnetHarIkkeFnr,
    søkerFødselsnummer,
    validateField,
}: BarnetsIdentitetSpørsmålProps) => {
    const { text } = useAppIntl();

    return (
        <>
            <TextField
                name="barnetsFødselsnummer"
                label={text('omBarnetSteg.spørsmål.barnetsFødselsnummer')}
                type="tel"
                inputMode="numeric"
                width="xl"
                maxLength={11}
                disabled={barnetHarIkkeFnr}
                validate={
                    barnetHarIkkeFnr
                        ? undefined
                        : validateField(
                              'barnetsFødselsnummer',
                              getFødselsnummerValidator({
                                  required: true,
                                  allowHnr: isDevMode(),
                                  disallowedValues: [søkerFødselsnummer],
                              }),
                          )
                }
            />

            <FormLayout.QuestionBleedTop>
                <Checkbox name="barnetHarIkkeFnr">
                    <AppText id="omBarnetSteg.spørsmål.barnetHarIkkeFnr" />
                </Checkbox>
            </FormLayout.QuestionBleedTop>

            {barnetHarIkkeFnr && (
                <RadioGroup
                    name="årsakManglerIdentitetsnummer"
                    legend={text('omBarnetSteg.spørsmål.årsakManglerIdentitetsnummer')}
                    radios={årsaker.map((årsak) => ({
                        value: årsak,
                        label: text(`omBarnetSteg.årsakManglerIdentitetsnummer.${årsak}`),
                    }))}
                    validate={validateField('årsakManglerIdentitetsnummer', getRequiredFieldValidator())}
                />
            )}
        </>
    );
};

const InfoForFarVedNyttBarn = () => {
    const { text } = useAppIntl();

    return (
        <ReadMore header={text('omBarnetSteg.infoForFarVedNyttBarn.tittel')}>
            <BodyLong spacing>
                <AppText
                    id="omBarnetSteg.infoForFarVedNyttBarn.info.1"
                    values={{
                        Lenke: (children) => (
                            <Link href="https://farskapsportal.nav.no/nb/" target="_blank" rel="noopener noreferrer">
                                {children}
                            </Link>
                        ),
                    }}
                />
            </BodyLong>
            <BodyLong>
                <AppText id="omBarnetSteg.infoForFarVedNyttBarn.info.2" />
            </BodyLong>
        </ReadMore>
    );
};
