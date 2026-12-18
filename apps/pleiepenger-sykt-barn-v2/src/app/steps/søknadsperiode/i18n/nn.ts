import { søknadsperiodeMessages_nb } from './nb';

export const søknadsperiodeMessages_nn: Record<keyof typeof søknadsperiodeMessages_nb, string> = {
    'steg.søknadsperiode.søkerKunHelgedager.alert':
        'Du kan berre få utbetalt pleiepengar for vekedagar. Det blir ikkje utbetalt pleiepengar for laurdag eller sundag sjølv om du har hatt fråvær frå jobb for å pleie barn. Du kan difor ikkje søkje pleiepengar berre for laurdag og/eller sundag.',
    'steg.søknadsperiode.veileder.utenlandsopphold':
        'Når du oppheld deg i eit land utanfor EØS, kan du behalde pleiepengane i ein avgrensa periode på opptil 8 veker av ein periode på  12 månadar',
    'steg.søknadsperiode.iUtlandetIPerioden.spm': 'Skal du reise til utlandet i perioden du søkjer for?',
    'steg.søknadsperiode.iUtlandetIPerioden.listTitle': 'Utlandsopphald i perioden',
    'steg.søknadsperiode.iUtlandetIPerioden.addLabel': 'Legg til utlandsopphald',
    'steg.søknadsperiode.ferieuttakIPerioden.spm': 'Skal du ha ferie i perioden du søkjer for?',
    'steg.søknadsperiode.ferieuttakIPerioden.listTitle': 'Ferie i perioden',
    'steg.søknadsperiode.ferieuttakIPerioden.addLabel': 'Legg til ferie',
    'steg.søknadsperiode.hvilketSøknadsperiode.spm': 'Kva for ein periode søkjer du for?',
    'steg.søknadsperiode.hvilketSøknadsperiode.fom': 'Frå og med',
    'steg.søknadsperiode.hvilketSøknadsperiode.tom': 'Til og med',
    'steg.søknadsperiode.hvilketSøknadsperiode.info.tittel': 'Søkjer du forlenging?',
    'steg.søknadsperiode.hvilketSøknadsperiode.info.1':
        'Når du søkjer forlenging av pleiepengeperioden utan opphald, må du velje «frå og med»-datoen til dagen etter du fekk innvilga pleiepengar sist.',
    'steg.søknadsperiode.hvilketSøknadsperiode.info.2': 'Døme:',
    'steg.søknadsperiode.hvilketSøknadsperiode.info.3':
        'Du har innvilga pleiepengar frå 1.-15. januar. Du skal søkje om forlenging og vel 16. januar som frå og med-dato.',
    'søknadsperiodeForm.validation.periodeFra.dateHasNoValue': 'Du må fylle ut frå-datoen for perioden.',
    'søknadsperiodeForm.validation.periodeFra.dateHasInvalidFormat':
        'Du må oppgje frå-datoen i eit gyldig datoformat. Gyldig format er dd.mm.åååå.',
    'søknadsperiodeForm.validation.periodeFra.fromDateIsAfterToDate':
        'Frå-datoen kan ikkje vere etter til-datoen. Skriv inn eller vel dato frå kalenderen.',
    'søknadsperiodeForm.validation.periodeFra.dateIsBeforeMin':
        'Du kan ikkje søkje om pleiepengar for ein periode som er meir enn 3 år tilbake i tid.',
    'søknadsperiodeForm.validation.periodeFra.dateIsBeforeMin.fødselsdato':
        'Pleiepengeperioden kan ikkje starte før barnet er fødd.',
    'søknadsperiodeForm.validation.periodeTil.dateHasNoValue': 'Du må fylle ut til-datoen for perioden.',
    'søknadsperiodeForm.validation.periodeTil.dateHasInvalidFormat':
        'Du må oppgje til-datoen i eit gyldig datoformat. Gyldig format er dd.mm.åååå.',
    'søknadsperiodeForm.validation.periodeTil.dateIsBeforeMin':
        'Du kan ikkje søkje om pleiepengar for ein periode som er meir enn 3 år tilbake i tid.',
    'søknadsperiodeForm.validation.periodeTil.dateIsAfterMax':
        'Du kan berre søkje pleiepengar for opptil eitt år av gongen, og eitt år fram i tid.',
    'søknadsperiodeForm.validation.periodeTil.toDateIsBeforeFromDate':
        'Til-datoen kan ikkje vere før frå-datoen. Skriv inn eller vel dato frå kalenderen.',
    'søknadsperiodeForm.validation.skalOppholdeSegIUtlandetIPerioden.yesOrNoIsUnanswered':
        'Du må svare ja eller nei på om du skal reise til utlandet i perioden du søkjer for.',
    'søknadsperiodeForm.validation.utenlandsoppholdIPerioden.utenlandsopphold_ikke_registrert':
        'Du har svart ja på at du skal til utlandet i perioden med pleiepengar. Legg til minst eitt utlandsopphald.',
    'søknadsperiodeForm.validation.utenlandsoppholdIPerioden.utenlandsopphold_overlapper':
        'Du har lagt inn utlandsopphald med datoar som overlappar kvarandre.',
    'søknadsperiodeForm.validation.utenlandsoppholdIPerioden.utenlandsopphold_utenfor_periode':
        'Du har lagt inn utlandsopphald som er utanfor søknadsperioden.',
    'søknadsperiodeForm.validation.utenlandsoppholdIPerioden.utenlandsopphold_overlapper_samme_start_slutt':
        'Eit utlandsopphald kan ikkje starte same dag som eit anna avsluttast.',
    'søknadsperiodeForm.validation.skalTaUtFerieIPerioden.yesOrNoIsUnanswered':
        'Du må svare ja eller nei på om du skal ha ferie i perioden du søkjer for.',
    'søknadsperiodeForm.validation.ferieuttakIPerioden.ferieuttak_ikke_registrert':
        'Du har svart ja på at du skal ha ferie i perioden med pleiepengar. Legg til minst eitt ferieuttak.',
    'søknadsperiodeForm.validation.ferieuttakIPerioden.ferieuttak_utenfor_periode':
        'Du har lagt inn ferie som er utanfor søknadsperioden.',
    'søknadsperiodeForm.validation.ferieuttakIPerioden.ferieuttak_overlapper':
        'Du har lagt inn feriar som overlappar kvarandre.',
};
