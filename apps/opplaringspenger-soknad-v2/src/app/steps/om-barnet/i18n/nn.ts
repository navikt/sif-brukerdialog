import { omBarnetStegMessages_nb } from './nb';

export const omBarnetStegMessages_nn: Record<keyof typeof omBarnetStegMessages_nb, string> = {
    'omBarnetSteg.spørsmål.barnetSøknadenGjelder': 'Kva barn gjeld søknaden?',
    'omBarnetSteg.valgAnnetBarn': 'Søknaden gjeld eit anna barn',
    'omBarnetSteg.annetBarn.tittel': 'Anna barn',
    'omBarnetSteg.spørsmål.barnetsFødselsdato': 'Fødselsdato til barnet',
    'omBarnetSteg.spørsmål.barnetsFødselsnummer': 'Fødselsnummer/D-nummer til barnet',
    'omBarnetSteg.spørsmål.barnetHarIkkeFnr': 'Barnet har ikkje fødselsnummer/D-nummer',
    'omBarnetSteg.spørsmål.årsakManglerIdentitetsnummer': 'Kvifor har ikkje barnet fødselsnummer eller D-nummer?',
    'omBarnetSteg.årsakManglerIdentitetsnummer.NYFØDT': 'Barnet er nyfødd og har ikkje fått fødselsnummer enno',
    'omBarnetSteg.årsakManglerIdentitetsnummer.BARNET_BOR_I_UTLANDET': 'Barnet bur i utlandet',
    'omBarnetSteg.årsakManglerIdentitetsnummer.ANNET': 'Anna',
    'omBarnetSteg.spørsmål.barnetsNavn': 'Namnet til barnet',
    'omBarnetSteg.spørsmål.relasjonTilBarnet': 'Kva relasjon har du til barnet?',
    'omBarnetSteg.relasjonTilBarnet.MOR': 'Mor',
    'omBarnetSteg.relasjonTilBarnet.FAR': 'Far',
    'omBarnetSteg.relasjonTilBarnet.MEDMOR': 'Medmor',
    'omBarnetSteg.relasjonTilBarnet.FOSTERFORELDER': 'Fosterforelder',
    'omBarnetSteg.relasjonTilBarnet.ANNET': 'Anna',
    'omBarnetSteg.spørsmål.relasjonTilBarnetBeskrivelse':
        'Skildr kven du er i forhold til barnet, og i kva situasjonar du tek deg av og pleier barnet',
    'omBarnetSteg.relasjonAnnet.tekst':
        'Du må ikkje skrive noko om andre enn deg sjølv og barnet, til dømes skal du ikkje skrive kvifor du hjelper foreldre med omsorga for barnet.',
    'omBarnetSteg.relasjonAnnet.info.tittel': 'Kvifor treng me denne informasjonen?',
    'omBarnetSteg.relasjonAnnet.info.hjelpetekst.1':
        'Viss det er naudsynt med opplæring for å ta deg av og pleie eit barn, kan du ha rett til opplæringspengar. Det kan også gjelde for andre omsorgspersonar enn foreldra til barnet, så lenge du i periodar tek deg av barnet.',
    'omBarnetSteg.relasjonAnnet.info.hjelpetekst.2':
        'For å kunne vurdere om det er naudsynt at du får denne opplæringa, må me difor vite meir om kva rolle du har overfor barnet. Me skal ikkje ha opplysningar om kva andre omsorgspersonar gjer, berre opplysningar om rolla di overfor barnet du søkjer for.',
    'omBarnetSteg.infoForFarVedNyttBarn.tittel': 'Er du registrert som far i folkeregisteret?',
    'omBarnetSteg.infoForFarVedNyttBarn.info.1':
        'Dersom du og mora til barnet er gift, blir du automatisk registrert som far til barnet. Dersom de ikkje er gift, må du erklære farskap for å bli registrert som far til barnet i folkeregisteret. <Lenke>Her kan du erklære farskap digitalt</Lenke>.',
    'omBarnetSteg.infoForFarVedNyttBarn.info.2':
        'Uavhengig av kva situasjon du er i, kan du halde fram med å fylle ut søknaden og sende den inn.',
    'omBarnetSteg.varsel20år':
        'For å få opplæringspengar for barn over 18 år, må barnet framleis vere under omsorga til den som får opplæring. Det blir vanlegvis ikkje gitt opplæringspengar til pårørande av vaksne, til dømes ektefellar som har blitt sjuke.',
    'omBarnetSteg.fødselsattest.tittel': 'Fødselsattest',
    'omBarnetSteg.fødselsattest.info':
        'Når barnet bur i utlandet og ikkje har fødselsnummer eller D-nummer, må du leggje ved ein kopi av fødselsattesten til barnet.',
    'omBarnetSteg.fødselsattest.vedlegg': 'Last opp fødselsattest',
    'omBarnetForm.validation.barnetSøknadenGjelder.noValue':
        'Du må velje kva barn søknaden gjeld, eller velje at søknaden gjeld eit anna barn.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerHasNoValue': 'Skriv inn fødselsnummer til barnet.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerIsInvalid':
        'Du har oppgitt eit ugyldig fødselsnummer. Kontroller at du har skrive inn rett.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerIsNot11Chars':
        'Du har oppgitt eit ugyldig fødselsnummer. Eit gyldig fødselsnummer består av 11 siffer.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerIsNotAllowed':
        'Du har oppgitt ditt eige fødselsnummer som fødselsnummer til barnet. Skriv inn fødselsnummer til barnet.',
    'omBarnetForm.validation.barnetsFødselsnummer.fødselsnummerAsHnrIsNotAllowed':
        'Du har oppgitt eit fødselsnummer som ikkje er tillate.',
    'omBarnetForm.validation.barnetsFødselsdato.dateHasNoValue': 'Skriv inn fødselsdato til barnet.',
    'omBarnetForm.validation.barnetsFødselsdato.dateHasInvalidFormat':
        'Fødselsdato til barnet er ugyldig. Gyldig format er dd.mm.åååå.',
    'omBarnetForm.validation.barnetsFødselsdato.dateIsAfterMax':
        'Fødselsdato kan ikkje vere etter dagens dato. Skriv inn eller vel dato frå datoveljar.',
    'omBarnetForm.validation.barnetsFødselsdato.dateIsBeforeMin':
        'Fødselsdato kan ikkje vere før {minDato}. Skriv inn eller vel dato frå datoveljar.',
    'omBarnetForm.validation.barnetsNavn.stringHasNoValue': 'Skriv inn namn til barnet.',
    'omBarnetForm.validation.barnetsNavn.stringIsTooLong':
        'Namnet til barnet kan ikkje innehalde meir enn {maks} teikn.',
    'omBarnetForm.validation.årsakManglerIdentitetsnummer.noValue':
        'Du må svare på spørsmålet om kvifor barnet ikkje har fødselsnummer eller D-nummer.',
    'omBarnetForm.validation.relasjonTilBarnet.noValue': 'Du må velje din relasjon til barnet.',
    'omBarnetForm.validation.relasjonTilBarnetBeskrivelse.stringHasNoValue':
        'Du må skildre kven du er i forhold til barnet, og kva tilsynsrolle du har i perioden du søkjer for.',
    'omBarnetForm.validation.relasjonTilBarnetBeskrivelse.stringIsTooLong':
        'Skildringa kan ikkje innehalde meir enn {maks} teikn.',
    'omBarnetForm.validation.relasjonTilBarnetBeskrivelse.stringHasInvalidCharacters':
        'Skildringa inneheld ugyldige teikn. Ugyldige teikn kan til dømes vere emojar, ' +
        'spesialteikn som « », §, @, eller skjulte formateringsteikn som innrykk, tabulatorar og listeformatering. ' +
        'Dette kan mellom anna oppstå dersom tekst vert kopiert frå andre stader. ' +
        'Du kan prøve å skrive inn teksten på nytt direkte i feltet.',
    'omBarnetForm.validation.fødselsattest.tooManyVedlegg': 'For mange dokument er lasta opp',
    'omBarnetForm.validation.fødselsattest.maxTotalSizeExceeded':
        'Total samla storleik for dokumenta du har lasta opp overstig grensa på 24 MB.',
};
