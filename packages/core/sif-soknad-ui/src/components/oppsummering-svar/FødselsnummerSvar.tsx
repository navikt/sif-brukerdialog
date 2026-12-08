interface Props {
    fødselsnummer: string;
}

/** Skjermlesere leser fødselsnummeret siffer for siffer */
export const FødselsnummerSvar = ({ fødselsnummer }: Props) => (
    <>
        <span className="aksel-sr-only">{fødselsnummer.split('').join(' ')}</span>
        <span aria-hidden={true}>{fødselsnummer}</span>
    </>
);
