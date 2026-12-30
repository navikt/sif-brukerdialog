import { AppText, useAppIntl } from '@app/i18n';
import { BodyLong, Heading, ReadMore } from '@navikt/ds-react';

export const KursinstitusjonInfo = () => {
    const { text } = useAppIntl();
    return (
        <ReadMore header={text('steg.kurs.godkjentHelseinstitusjon.label')}>
            <BodyLong spacing>
                <AppText id="steg.kurs.godkjentHelseinstitusjon.text.1" />
            </BodyLong>
            <BodyLong spacing>
                <AppText id="steg.kurs.godkjentHelseinstitusjon.text.2" />
            </BodyLong>
            <BodyLong spacing>
                <AppText id="steg.kurs.godkjentHelseinstitusjon.text.3" />
            </BodyLong>
            <Heading level="3" size="xsmall" as="div" spacing>
                <AppText id="steg.kurs.godkjentHelseinstitusjon.text.4" />
            </Heading>
            <BodyLong>
                <AppText id="steg.kurs.godkjentHelseinstitusjon.text.5" />
            </BodyLong>
        </ReadMore>
    );
};

export const ReisedagerInfo = () => {
    const { text } = useAppIntl();
    return (
        <ReadMore header={text('steg.kurs.reiserUtenforKursdager.info.tittel')}>
            <BodyLong spacing>
                <AppText id="steg.kurs.reiserUtenforKursdager.info.tekst.1" />
            </BodyLong>
            <BodyLong spacing>
                <AppText id="steg.kurs.reiserUtenforKursdager.info.tekst.2" />
            </BodyLong>
            <BodyLong>
                <AppText id="steg.kurs.reiserUtenforKursdager.info.tekst.3" />
            </BodyLong>
        </ReadMore>
    );
};
