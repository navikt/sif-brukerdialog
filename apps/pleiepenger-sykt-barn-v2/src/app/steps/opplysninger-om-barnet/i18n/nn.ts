import { omBarnetMessages_nb } from './nb';

export const omBarnetMessages_nn: Record<keyof typeof omBarnetMessages_nb, string> = {
    'steg.omBarnet.hvilketBarn.spm': 'Vel kva for eit barn søknaden gjeld',
    'steg.omBarnet.gjelderAnnetBarn': 'Søknaden gjeld eit anna barn',
    'steg.omBarnet.annetBarn.tittel': 'Anna barn',
    'steg.omBarnet.fnr.spm': 'Barnet sitt fødselsnummer/D-nummer',
    'steg.omBarnet.fnr.barnHarIkkeFnr': 'Barnet har ikkje fødselsnummer/D-nummer',
    'steg.omBarnet.årsakManglerIdentitetsnummer.spm': 'Kvifor har ikkje barnet fødselsnummer eller D-nummer?',
    'steg.omBarnet.årsakManglerIdentitetsnummer.NYFØDT': 'Barnet er nyfødd og har ikkje fått fødselsnummer enno',
    'steg.omBarnet.årsakManglerIdentitetsnummer.BARNET_BOR_I_UTLANDET': 'Barnet bur i utlandet',
    'steg.omBarnet.årsakManglerIdentitetsnummer.ANNET': 'Anna',
    'steg.omBarnet.fødselsattest.tittel': 'Fødselsattest',
    'steg.omBarnet.fødselsattest.info':
        'Når barnet bur i utlandet og ikkje har fødselsnummer eller D-nummer, må du leggje ved ei kopi av fødselsattesten til barnet.',
    'steg.omBarnet.fødselsattest.vedlegg': 'Last opp fødselsattest',
    'steg.omBarnet.fødselsdato': 'Barnet sin fødselsdato',
    'steg.omBarnet.navn': 'Barnet sitt namn',
    'steg.omBarnet.relasjon.spm': 'Kva for ein relasjon har du til barnet?',
    'steg.omBarnet.relasjonAnnet.spm':
        'Skildr kven du er i forhold til barnet, og kva tilsynsrolle du har i perioden du søkjer for',
    'steg.omBarnet.relasjonAnnet.spm.tekst':
        'Du må ikkje skrive noko om andre enn deg sjølv og barnet, til dømes skal du ikkje skrive kvifor du hjelper foreldre med omsorga for barnet.',
    'steg.omBarnet.relasjonAnnet.info.tittel': 'Kvifor treng me denne informasjonen?',
    'steg.omBarnet.relasjonAnnet.info.hjelpetekst.1':
        'I tilfelle der den eller dei som har den daglege omsorga for barnet ikkje kan ha tilsyn med eit barn som treng tilsyn og pleie heile tida, kan andre personar hjelpe til med dette. Det kan til dømes vere ein besteforelder, ven, nabo, tante eller onkel.',
    'steg.omBarnet.relasjonAnnet.info.hjelpetekst.2':
        'For å vurdere om du kan ha rett til pleiepengar, må me vite meir om kva tilsynsrolle du har overfor barnet i perioden du søkjer for. Me skal ikkje ha opplysningar om kva andre omsorgspersonar gjer, berre opplysningar om rolla di overfor barnet du søkjer for.',
    'steg.omBarnet.relasjonAnnet.info.hjelpetekst.3':
        'Døme: Foreldra kan ikkje vere til stades på sjukehuset heile tida, på grunn av omsorg for andre barn. Du skildrar då kva relasjon du har til barnet, og kor mykje du er saman med barnet på sjukehuset.',
    'infoForFarVedNyttBarn.tittel': 'Er du registrert som far i folkeregisteret?',
    'infoForFarVedNyttBarn.info.1':
        'Viss du og mora til barnet er gifte, blir du automatisk registrert som far til barnet. Viss de ikkje er gifte, må du erklære farskap for at du skal bli registrert som far til barnet i folkeregisteret. <Lenke>Her kan du erklære farskap digitalt</Lenke>.',
    'infoForFarVedNyttBarn.info.2':
        'Uavhengig av kva situasjonen din er, kan du fortsette å fylle ut søknaden og sende han inn.',
    'barnRelasjon.MOR': 'Mor',
    'barnRelasjon.FAR': 'Far',
    'barnRelasjon.MEDMOR': 'Medmor',
    'barnRelasjon.FOSTERFORELDER': 'Fosterforelder',
    'barnRelasjon.ANNET': 'Anna',
    'omBarnetForm.validation.barnetSøknadenGjelder.noValue': 'Du må velje kva for eit barn søknaden gjeld.',
    'omBarnetForm.validation.barnetsNavn.stringHasNoValue': 'Du må skrive inn namnet på barnet.',
    'omBarnetForm.validation.barnetsNavn.stringIsTooLong':
        'Namnet på barnet kan ikkje innehalde fleire enn {maks} teikn.',
    'omBarnetForm.validation.barnetsFødselsdato.dateHasInvalidFormat':
        'Du må oppgje barnet sin fødselsdato i eit gyldig format. Gyldig format er dd.mm.ååå.',
    'omBarnetForm.validation.barnetsFødselsdato.dateHasNoValue':
        'Du må oppgje barnet sin fødselsdato. Skriv inn eller vel dato frå datoveljaren.',
    'omBarnetForm.validation.barnetsFødselsdato.dateIsAfterMax':
        'Barnet sin fødselsdato kan ikkje vere etter dags dato.',
    'omBarnetForm.validation.årsakManglerIdentitetsnummer.noValue':
        'Du må svare på spørsmålet om kvifor barnet ikkje har fødselsnummer eller D-nummer.',
    'omBarnetForm.validation.relasjonTilBarnet.noValue':
        'Du må svare på spørsmålet om kva for ein relasjon du har til barnet.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerHasNoValue':
        'Du må oppgje barnet sitt fødselsnummer/D-nummer.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerIsNot11Chars':
        'Fødselsnummeret/D-nummeret du har skrive inn er ikkje eit gyldig norsk fødselsnummer. Kontroller at du har skrive inn riktig.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerIsInvalid':
        'Fødselsnummeret/D-nummeret du har skrive inn er ikkje eit gyldig norsk fødselsnummer. Kontroller at du har skrive inn riktig.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerIsNotAllowed':
        'Fødselsnummeret kan ikkje vere ditt eige. Legg inn barnet sitt fødselsnummer.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerAsHnrIsNotAllowed':
        'Fødselsnummeret/D-nummeret du har skrive inn er ikkje eit gyldig norsk fødselsnummer. Kontroller at du har skrive inn riktig.',
    'omBarnetForm.validation.relasjonTilBarnetBeskrivelse.stringHasNoValue':
        'Du må skildre kven du er i forhold til barnet, og kva tilsynsrolle du har i perioden du søkjer om.',
    'omBarnetForm.validation.relasjonTilBarnetBeskrivelse.stringIsTooLong':
        'Du har brukt for mange teikn i skildringa di. Teksten kan ikkje innehalde fleire enn {maks} teikn.',
    'omBarnetForm.validation.relasjonTilBarnetBeskrivelse.stringHasInvalidCharacters':
        'Skildringa av beredskap inneheld ugyldige teikn. Ugyldige teikn kan til dømes vere emojar, spesialteikn som « », §, @, eller skjulte formateringsteikn som innrykk, tabulatorar og listeformatering.' +
        ' Dette kan mellom anna oppstå dersom tekst vert kopiert frå andre stader. Du kan prøve å skrive inn teksten på nytt direkte i feltet.',
    'omBarnetForm.validation.fødselsattest.maxTotalSizeExceeded':
        'Total samla storleik for dokumenta du har lasta opp overstig grensa på 24 MB.',
    'omBarnetForm.validation.fødselsattest.tooManyVedlegg': 'For mange dokument er lasta opp',
};
