import { AppText } from '@app/i18n';
import { SøknadStepId } from '@app/types/SoknadStepId';
import { Box, FormSummary } from '@navikt/ds-react';
import type { pleiepengerSyktBarnSoknad } from '@sif/k9-brukerdialog-prosessering-api';
import { useStepNavigation } from '@sif/soknad-app';
import { dateFormatter, type ISODate, ISODurationToDecimalDuration } from '@sif/utils';
import type { ReactNode } from 'react';

export type Dto = Omit<pleiepengerSyktBarnSoknad.PleiepengerSyktBarnSøknadWritable, 'harBekreftetOpplysninger'>;

const EditLink = ({ stepId }: { stepId: SøknadStepId }) => {
    const { navigateToStep } = useStepNavigation();
    return (
        <FormSummary.Footer>
            <FormSummary.EditLink
                href="#"
                onClick={(event) => {
                    event.preventDefault();
                    navigateToStep(stepId);
                }}
            />
        </FormSummary.Footer>
    );
};

export const Summary = ({
    title,
    editStep,
    children,
}: {
    title: ReactNode;
    editStep?: SøknadStepId;
    children: ReactNode;
}) => (
    <FormSummary>
        <FormSummary.Header>
            <FormSummary.Heading level="2">{title}</FormSummary.Heading>
        </FormSummary.Header>
        <FormSummary.Answers>{children}</FormSummary.Answers>
        {editStep && <EditLink stepId={editStep} />}
    </FormSummary>
);

export const Answer = ({ label, children }: { label: ReactNode; children: ReactNode }) => (
    <FormSummary.Answer>
        <FormSummary.Label>{label}</FormSummary.Label>
        <FormSummary.Value>{children}</FormSummary.Value>
    </FormSummary.Answer>
);

export const JaEllerNei = ({ verdi }: { verdi: boolean }) => (
    <AppText id={verdi ? 'oppsummeringSteg.ja' : 'oppsummeringSteg.nei'} />
);

/** Fritekst fra bruker, vist som sitat som i v1 */
export const Sitat = ({ children }: { children: ReactNode }) => (
    <Box
        as="blockquote"
        marginBlock="space-8"
        paddingInline="space-8 space-0"
        borderWidth="0 0 0 2"
        borderColor="neutral"
        style={{ marginInline: 0, fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>
        {children}
    </Box>
);

/** Skjermlesere leser fødselsnummeret siffer for siffer */
export const FødselsnummerSvar = ({ fødselsnummer }: { fødselsnummer: string }) => (
    <>
        <span className="aksel-sr-only">{fødselsnummer.split('').join(' ')}</span>
        <span aria-hidden={true}>{fødselsnummer}</span>
    </>
);

export const formatDato = (date: string | undefined) => (date ? dateFormatter.full(date as ISODate) : '');

export const formatDatoKort = (date: string | undefined) =>
    date ? dateFormatter.dateShortMonthYear(date as ISODate) : '';

export const formatVarighet = (duration: string | undefined) => {
    const timer = duration ? ISODurationToDecimalDuration(duration) : undefined;
    return timer === undefined ? duration : new Intl.NumberFormat('nb-NO').format(timer);
};
