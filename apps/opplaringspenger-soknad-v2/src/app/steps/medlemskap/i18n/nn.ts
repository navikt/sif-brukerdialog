import { medlemskapStegMessages_nb } from './nb';

export const medlemskapStegMessages_nn: Record<keyof typeof medlemskapStegMessages_nb, string> = {
    '@sifSoknadForms.medlemskapForm.veileder':
        'Medlemskap i folketrygda er nøkkelen til rettar frå Nav. Viss du bur eller jobbar i Noreg er du vanlegvis medlem. Du kan lesa meir om medlemskap på <Lenke>nav.no</Lenke>.',
    '@sifSoknadForms.medlemskapForm.harBoddUtenforNorgeSiste12Mnd.spm':
        'Har du budd i utlandet i heile eller deler av dei siste 12 månadane?',
    '@sifSoknadForms.medlemskapForm.harBoddUtenforNorgeSiste12Mnd.hjelp':
        'Du svarer ja berre viss du har opphalde deg fast i eit anna land enn Noreg. Korte utlandsturar i samband med til dømes ferie blir ikkje rekna med.',
    '@sifSoknadForms.medlemskapForm.utenlandsoppholdSiste12Mnd.tittel': 'Utanlandsopphald siste 12 månadar',
    '@sifSoknadForms.medlemskapForm.skalBoUtenforNorgeNeste12Mnd.spm':
        'Planlegg du å bu i utlandet i heile eller deler av dei neste 12 månadane?',
    '@sifSoknadForms.medlemskapForm.skalBoUtenforNorgeNeste12Mnd.hjelp':
        'Du svarer ja berre viss du planlegg å opphalde deg fast i eit anna land enn Noreg. Korte utlandsturar i samband med til dømes ferie blir ikkje rekna med.',
    '@sifSoknadForms.medlemskapForm.utenlandsoppholdNeste12Mnd.tittel': 'Utanlandsopphald neste 12 månadar',
    '@sifSoknadForms.medlemskapForm.utenlandsopphold.leggTil': 'Legg til utanlandsopphald',
    '@sifSoknadForms.medlemskapForm.hjelp.tittel': 'Kva tyder dette?',
    '@sifSoknadForms.medlemskapForm.validation.harBoddUtenforNorgeSiste12Mnd.yesOrNoIsUnanswered':
        'Du må svara på om du har budd i utlandet i heile eller deler av dei siste 12 månadane.',
    '@sifSoknadForms.medlemskapForm.validation.utenlandsoppholdSiste12Mnd.utenlandsopphold_ikke_registrert':
        'Du har ikkje registrert nokon utanlandsopphald for dei siste 12 månadane.',
    '@sifSoknadForms.medlemskapForm.validation.utenlandsoppholdSiste12Mnd.utenlandsopphold_overlapper':
        'Eitt eller fleire av utanlandsopphalda dei siste 12 månadane har datoar som overlappar.',
    '@sifSoknadForms.medlemskapForm.validation.utenlandsoppholdSiste12Mnd.utenlandsopphold_utenfor_periode':
        'Eitt eller fleire av utanlandsopphalda dei siste 12 månadane er utanfor tillatne tidsrom.',
    '@sifSoknadForms.medlemskapForm.validation.skalBoUtenforNorgeNeste12Mnd.yesOrNoIsUnanswered':
        'Du må svara på om du planlegg å bu i utlandet i heile eller deler av dei neste 12 månadane.',
    '@sifSoknadForms.medlemskapForm.validation.utenlandsoppholdNeste12Mnd.utenlandsopphold_ikke_registrert':
        'Du har ikkje registrert nokon utanlandsopphald for dei neste 12 månadane.',
    '@sifSoknadForms.medlemskapForm.validation.utenlandsoppholdNeste12Mnd.utenlandsopphold_overlapper':
        'Eitt eller fleire av utanlandsopphalda dei neste 12 månadane har datoar som overlappar.',
    '@sifSoknadForms.medlemskapForm.validation.utenlandsoppholdNeste12Mnd.utenlandsopphold_utenfor_periode':
        'Eitt eller fleire av utanlandsopphalda dei neste 12 månadane er utanfor tillatne tidsrom.',
    '@sifSoknadForms.bostedUtland.dialog.tittel': 'Utanlandsopphald',
    '@sifSoknadForms.bostedUtland.dialog.avbrytKnapp': 'Avbryt',
    '@sifSoknadForms.bostedUtland.dialog.leggTilKnapp': 'Ok',
    '@sifSoknadForms.bostedUtland.dialog.oppdaterKnapp': 'Ok',
    '@sifSoknadForms.bostedUtland.form.tidsperiode.legend': 'Tidsperiode',
    '@sifSoknadForms.bostedUtland.form.fom.label': 'Frå og med',
    '@sifSoknadForms.bostedUtland.form.tom.label': 'Til og med',
    '@sifSoknadForms.bostedUtland.form.land.label': 'Vel land',
    '@sifSoknadForms.bostedUtlandForm.validation.fom.dateHasNoValue':
        'Du må oppgje kva dato utanlandsopphaldet starta. Skriv inn eller vel dato.',
    '@sifSoknadForms.bostedUtlandForm.validation.fom.dateIsAfterMax':
        'Datoen utanlandsopphaldet starta kan ikkje vera etter {dato}. Skriv inn eller vel dato frå datoveljaren.',
    '@sifSoknadForms.bostedUtlandForm.validation.fom.dateIsBeforeMin':
        'Datoen utanlandsopphaldet starta kan ikkje vera før {dato}. Skriv inn eller vel sluttdato frå datoveljaren.',
    '@sifSoknadForms.bostedUtlandForm.validation.fom.dateHasInvalidFormat':
        'Du må oppgje når utanlandsopphaldet starta i eit gyldig format. Gyldig format er dd.mm.åååå.',
    '@sifSoknadForms.bostedUtlandForm.validation.bosted.fromDateIsAfterToDate':
        'Datoen utanlandsopphaldet starta kan ikkje vera etter datoen det vart avslutta. Skriv inn eller vel sluttdato frå datoveljaren.',
    '@sifSoknadForms.bostedUtlandForm.validation.tom.dateHasNoValue':
        'Du må oppgje kva dato utanlandsopphaldet vart avslutta. Skriv inn eller vel dato frå datoveljaren.',
    '@sifSoknadForms.bostedUtlandForm.validation.tom.dateIsAfterMax':
        'Datoen utanlandsopphaldet vart avslutta kan ikkje vera etter {dato}. Skriv inn eller vel dato frå datoveljaren.',
    '@sifSoknadForms.bostedUtlandForm.validation.tom.dateIsBeforeMin':
        'Datoen utanlandsopphaldet vart avslutta kan ikkje vera før {dato}. Skriv inn eller vel dato frå datoveljaren.',
    '@sifSoknadForms.bostedUtlandForm.validation.tom.dateHasInvalidFormat':
        'Du må oppgje når utanlandsopphaldet vart avslutta i eit gyldig format. Gyldig format er dd.mm.åååå.',
    '@sifSoknadForms.bostedUtlandForm.validation.tom.toDateIsBeforeFromDate':
        'Datoen utanlandsopphaldet vart avslutta kan ikkje vera før datoen det vart starta. Skriv inn eller vel sluttdato frå datoveljaren.',
    '@sifSoknadForms.bostedUtlandForm.validation.landkode.noValue': 'Du må velja land',
};
