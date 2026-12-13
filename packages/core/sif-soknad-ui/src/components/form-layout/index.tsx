import { ArrowLeftIcon, ArrowRightIcon, PaperplaneIcon } from '@navikt/aksel-icons';
import { Bleed, Box, BoxNewProps, Button, Heading, HeadingProps, HStack, VStack, VStackProps } from '@navikt/ds-react';
import { type HTMLAttributes, type ReactNode } from 'react';

import { SifSoknadUiText } from '../../i18n';
import { SifGuidePanel, SifGuidePanelProps } from '../sif-guide-panel/SifGuidePanel';

/**
 * Setter opp default spacing mellom sections
 * @deprecated Bruk FormLayout.Content direkte rundt seksjoner. Denne wrapperen gir samme spacing.
 */
const Sections = ({ ...rest }: VStackProps) => <VStack gap="space-48" {...rest} />;

/**
 * Tittel og content i en seksjon
 */

type SectionProps = HTMLAttributes<HTMLElement> & {
    title: ReactNode;
    titleIcon?: ReactNode;
    titleLevel?: '1' | '2' | '3';
    titleSize?: Pick<HeadingProps, 'size'>['size'];
};

const Section = ({ title, titleIcon, titleLevel = '2', titleSize = 'medium', children, ...rest }: SectionProps) => {
    return (
        <section {...rest}>
            <SectionHeading level={titleLevel} size={titleSize} icon={titleIcon} spacing={true}>
                {title}
            </SectionHeading>
            {children}
        </section>
    );
};

/**
 * Header i en FormSection
 */

type SectionHeadingProps = { icon?: ReactNode } & HeadingProps;

const SectionHeading = ({ children, icon, level = '2', size = 'medium', ...rest }: SectionHeadingProps) => (
    <Heading level={level} size={size} {...rest}>
        {icon ? (
            <HStack gap="space-16">
                {icon}
                {children}
            </HStack>
        ) : (
            children
        )}
    </Heading>
);

/**
 * Wrapper innhold og knytter det nærmere visuelt til foregående innhold vha Bleed
 * @children Innholdet
 */
const QuestionRelatedMessage = ({ children }: { children: ReactNode }) => {
    return <Bleed marginBlock="space-24 space-0">{children}</Bleed>;
};

/**
 * Wrapper innhold og knytter det nærmere visuelt til foregående innhold vha Bleed
 * @children Innholdet
 */
const QuestionBleedTop = ({ children }: { children: ReactNode }) => {
    return <Bleed marginBlock="space-24 space-0">{children}</Bleed>;
};

/**
 * Wrapper innhold og knytter det nærmere visuelt til foregående innhold vha Bleed
 * @children Innholdet
 */
const QuestionBleedBottom = ({ children }: { children: ReactNode }) => {
    return <Bleed marginBlock="space-0 space-16">{children}</Bleed>;
};

/**
 * Questions
 * ----------------
 * Setter opp default spacing mellom innhold
 * gap=8
 */

const Questions = ({ ...rest }: VStackProps) => {
    return <VStack gap="space-32" {...rest} />;
};

/**
 * Box med bakgrunsfarge og avrundede hjørner
 * @param param0
 * @returns
 */

type PanelProps = { bleedTop?: boolean } & BoxNewProps;

const Panel = ({ bleedTop, ...rest }: PanelProps) => {
    const content = (
        <Box
            borderColor="neutral-subtle"
            background="neutral-soft"
            borderRadius="8"
            borderWidth="1"
            padding={{ xs: 'space-8', sm: 'space-16', md: 'space-24' }}
            {...rest}
        />
    );
    return bleedTop ? <QuestionBleedTop>{content}</QuestionBleedTop> : content;
};

type StepGuideWrapperProps = { children: ReactNode } & HTMLAttributes<HTMLElement>;

const StepGuideWrapper = ({ children, ...rest }: StepGuideWrapperProps) => {
    return (
        <Box marginBlock="space-0 space-48" {...rest}>
            {children}
        </Box>
    );
};

const Guide = (props: SifGuidePanelProps) => {
    return (
        <StepGuideWrapper>
            <SifGuidePanel {...props} />
        </StepGuideWrapper>
    );
};

interface FormButtonProps {
    onPrevious?: () => void;
    previousLabel?: string;
    previousDisabled?: boolean;
    submitPending?: boolean;
    submitLabel?: string;
    submitDisabled?: boolean;
    isFinalSubmit?: boolean;
}

const FormButtons = ({
    onPrevious,
    previousLabel,
    previousDisabled,
    submitPending,
    submitLabel,
    submitDisabled,
    isFinalSubmit,
}: FormButtonProps) => {
    return (
        <HStack gap="space-16" justify="start">
            {onPrevious && (
                <Button
                    variant="secondary"
                    type="button"
                    onClick={onPrevious}
                    disabled={previousDisabled}
                    icon={<ArrowLeftIcon aria-hidden />}>
                    {previousLabel || <SifSoknadUiText id="@sifSoknadUi.formLayout.formButtons.previousLabel" />}
                </Button>
            )}
            <Button
                variant="primary"
                type="submit"
                loading={submitPending}
                disabled={submitPending || submitDisabled}
                iconPosition="right"
                icon={isFinalSubmit ? <PaperplaneIcon aria-hidden /> : <ArrowRightIcon aria-hidden />}>
                {submitLabel ||
                    (isFinalSubmit ? (
                        <SifSoknadUiText id="@sifSoknadUi.formLayout.formButtons.finalSubmitLabel" />
                    ) : (
                        <SifSoknadUiText id="@sifSoknadUi.formLayout.formButtons.submitLabel" />
                    ))}
            </Button>
        </HStack>
    );
};

const Content = ({ children }: { children: ReactNode }) => {
    return <VStack gap="space-48">{children}</VStack>;
};

const Summary = ({ children }: { children: ReactNode }) => {
    return <VStack gap="space-24">{children}</VStack>;
};

export const FormLayout = {
    Guide,
    Panel,
    QuestionBleedTop,
    QuestionBleedBottom,
    QuestionRelatedMessage,
    Questions,
    Section,
    SectionHeading,
    Sections,
    StepGuideWrapper,
    FormButtons,
    Content,
    Summary,
};
