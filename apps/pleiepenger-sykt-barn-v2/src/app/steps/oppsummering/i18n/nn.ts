import { oppsummeringStegMessages_nb } from './nb';

export const oppsummeringStegMessages_nn: Record<keyof typeof oppsummeringStegMessages_nb, string> = {
    'oppsummeringSteg.info':
        'Les gjennom oppsummeringa før du sender inn søknaden. Du kan gå tilbake viss du vil gjere endringar.',
    'oppsummeringSteg.søker.header': 'Om deg',
    'oppsummeringSteg.søker.navn': 'Namn',
    'oppsummeringSteg.søker.fnr': 'Fødselsnummer',
    'oppsummeringSteg.barnet.header': 'Om barnet',
    'oppsummeringSteg.barnet.navn': 'Namn',
    'oppsummeringSteg.barnet.fødselsdato': 'Fødselsdato',
    'oppsummeringSteg.barnet.fnr': 'Fødselsnummer',
    'oppsummeringSteg.barnet.barnetHarIkkeFnr': 'Utan fødselsnummer/D-nummer',
    'oppsummeringSteg.barnet.årsak.NYFØDT': 'Barnet er nyfødd, og har ikkje fått fødselsnummer endå',
    'oppsummeringSteg.barnet.årsak.BARNET_BOR_I_UTLANDET': 'Barnet bur i utlandet',
    'oppsummeringSteg.barnet.årsak.ANNET': 'Anna',
    'oppsummeringSteg.barnet.relasjon': 'Relasjon til barnet',
    'oppsummeringSteg.barnet.relasjon.MOR': 'Du er mor til barnet',
    'oppsummeringSteg.barnet.relasjon.MEDMOR': 'Du er medmor til barnet',
    'oppsummeringSteg.barnet.relasjon.FOSTERFORELDER': 'Du er fosterforelder til barnet',
    'oppsummeringSteg.barnet.relasjon.FAR': 'Du er far til barnet',
    'oppsummeringSteg.barnet.relasjonBeskrivelse': 'Di skildring av relasjon og tilsynsrolle for barnet:',
    'oppsummeringSteg.barnet.fødselsattest': 'Fødselsattest',
    'oppsummeringSteg.barnet.ingenFødselsattest': 'Ingen fødselsattest er lastet opp',
    'oppsummeringSteg.tidsrom.header': 'Perioden du søkjer pleiepenger for',
    'oppsummeringSteg.tidsrom.periode': 'Periode',
    'oppsummeringSteg.tidsrom.fomTom': '{fom} - {tom}',
    'oppsummeringSteg.tidsrom.utenlandsopphold': 'Skal du vere i utlandet i perioden?',
    'oppsummeringSteg.tidsrom.utenlandsoppholdListe': 'Utlandsopphold i perioden',
    'oppsummeringSteg.tidsrom.ferie': 'Skal du ta ut ferie i perioden?',
    'oppsummeringSteg.tidsrom.ferieListe': 'Ferie i perioden',
    'oppsummeringSteg.arbeidssituasjon.header': 'Arbeidssituasjonen din',
    'oppsummeringSteg.arbeidssituasjon.arbeidsgiver.tittel': '{navn} (organisasjonsnummer {organisasjonsnummer})',
    'oppsummeringSteg.arbeidssituasjon.arbeidsgiver.ansatt': 'Er tilsett',
    'oppsummeringSteg.arbeidssituasjon.avsluttet.arbeidsgiver.ansatt': 'Er ikkje tilsett lenger',
    'oppsummeringSteg.arbeidssituasjon.tid': 'Jobbar normalt {timer, plural, one {# time} other {# timer}} per veke',
    'oppsummeringSteg.arbeidssituasjon.avsluttet.tid':
        'Jobba normalt {timer, plural, one {# time} other {# timer}} per veke',
    'oppsummeringSteg.arbeidssituasjon.avsluttet.sluttetFørSøknadsperiode': 'Slutta før {periodeFra}',
    'oppsummeringSteg.arbeidssituasjon.avsluttet.sluttetISøknadsperiode': 'Slutta etter {periodeFra}',
    'oppsummeringSteg.arbeidssituasjon.arbeidsgivere.ingenIPeriode.header': 'Arbeidsgjevar',
    'oppsummeringSteg.arbeidssituasjon.arbeidsgivere.ingenIPeriode.tekst': 'Er ikkje tilsett i søknadsperioden',
    'oppsummeringSteg.arbeidssituasjon.frilanser.header': 'Frilans og oppdrag som blir rekna som frilansoppdrag',
    'oppsummeringSteg.arbeidssituasjon.frilans.erIkkeFrilanser':
        'Er ikkje frilansar og får ikkje honorar i søknadsperioden',
    'oppsummeringSteg.arbeidssituasjon.frilans.startetFørSisteTreHeleMåneder':
        'Starta som frilansar før {opptjeningStartdato}',
    'oppsummeringSteg.arbeidssituasjon.frilans.startet': 'Starta som frilansar {dato}',
    'oppsummeringSteg.arbeidssituasjon.frilans.FRILANS': 'Jobbar som frilansar',
    'oppsummeringSteg.arbeidssituasjon.frilans.FRILANS_HONORAR': 'Jobbar som frilansar og mottar honorar',
    'oppsummeringSteg.arbeidssituasjon.frilans.HONORAR': 'Mottar honorar',
    'oppsummeringSteg.arbeidssituasjon.frilans.HONORAR.misterIkkeHonorar': 'Mistar ikkje honorar i søknadsperioden',
    'oppsummeringSteg.arbeidssituasjon.frilans.HONORAR.misterHonorar': 'Mistar honorar i søknadsperioden',
    'oppsummeringSteg.arbeidssituasjon.frilans.sluttet': 'Slutta {dato}',
    'oppsummeringSteg.arbeidssituasjon.frilans.frilansoppdrag': 'Frilansoppdrag registrert i søknadsperioden:',
    'oppsummeringSteg.arbeidssituasjon.selvstendig.header': 'Sjølvstendig næringsdrivande',
    'oppsummeringSteg.arbeidssituasjon.selvstendig.erIkkeSN': 'Er ikkje sjølvstendig næringsdrivande i søknadsperioden',
    'oppsummeringSteg.arbeidssituasjon.selvstendig.erSn': 'Er sjølvstendig næringsdrivande',
    'oppsummeringSteg.arbeidssituasjon.selvstendig.flereVirksomheter': 'Har fleire verksemder',
    'oppsummeringSteg.arbeidssituasjon.selvstendig.enVirksomhet': 'Har 1 verksemd',
    'oppsummeringSteg.arbeidssituasjon.virksomhetInfo.tittel': 'Næringsverksemd som du har lagt inn:',
    'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.listetittel': 'Jobba i anna EØS-land',
    'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.ja':
        'Har jobba som arbeidstakar eller frilansar i eit anna EØS-land i løpet av dei 3 siste månedane før perioden ein søkjer om',
    'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.nei':
        'Har ikkje jobba som arbeidstakar eller frilansar i eit anna EØS-land i løpet av dei 3 siste månedane før perioden ein søkjer om',
    'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.periode': 'Periode med jobb i eit anna EØS-land',
    'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.perioder': 'Periodar med jobb i eit anna EØS-land',
    'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.item.periode': 'Periode: {periode}',
    'oppsummeringSteg.arbeidssituasjon.optjeningIUtlandet.item.info': 'Jobba i {landnavn} som {hva} hos {hvor}',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.tittel': 'Sjølvstendig næringsdrivande i eit anna EØS-land',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.nei':
        'Har ikkje jobba som sjølvstendig næringsdrivande i eit anna EØS-land i løpet av dei 3 siste åra før perioden ein søkjer om',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.ja':
        'Har jobba som sjølvstendig næringsdrivande i eit anna EØS-land i løpet av dei 3 siste åra før perioden ein søkjer om',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.næringer': 'Næringsverksemder i andre EØS-land',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.næring': 'Næringsverksemd i eit anna EØS-land',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.item.navn': 'Namn',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.item.næringstype': 'Næringstype',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.item.tidsinfo.avsluttet':
        'Starta {fraOgMed}, avslutta {tilOgMed}',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.item.tidsinfo.pågående': 'Starta {fraOgMed} (pågåande)',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.item.registrertILand': 'Registrert i {land}',
    'oppsummeringSteg.arbeidssituasjon.utenlandskNæring.item.registrertILand.orgnr': ' (organisasjonsnummer {orgnr})',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.title': 'Omsorgsstønad',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottarIkke': 'Mottar ikkje omsorgsstønad frå kommuna',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottar': 'Mottar omsorgsstønad frå kommuna',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottarHelePerioden':
        'Mottar omsorgsstønaden gjennom heile perioden eg søkjer om',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.mottarDelerAvPerioden':
        'Mottar omsorgsstønaden gjennom i delar av perioden eg søkjer om',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.antallTimer':
        'Antal timar i veka du har vedtak om omsorgsstønad: {timer, plural, one {# time} other {# timer}}',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.startet': 'Startar {startdato}',
    'oppsummeringSteg.arbeidssituasjon.omsorgsstønad.sluttet': 'Sluttar {sluttdato}',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.title': 'Fosterheimsgodt\u00ADgjersle',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottar': 'Mottar fosterheimsgodtgjersle frå kommuna',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarIkke':
        'Mottar ikkje fosterheimsgodtgjersle frå kommuna',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.frikjøpt': 'Er frikjøpt frå jobb',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.ikkeFrikjøpt': 'Er ikkje frikjøpt frå jobb',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarHelePerioden':
        'Mottar fosterheimsgodtgjersla gjennom heile perioden eg søkjer om',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.mottarDelerAvPerioden':
        'Mottar fosterheimsgodtgjersla i delar av perioden eg søkjer om',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.startet': 'Startar {startdato}',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.sluttet': 'Sluttar {sluttdato}',
    'oppsummeringSteg.arbeidssituasjon.fosterhjemsgodtgjørelse.frikjøptBeskrivelse.tittel':
        'Detaljar om frikjøp og fosterheimsgodtgjersle:',
    'oppsummeringSteg.arbeidIPeriode.header': 'Jobb i søknadsperioden',
    'oppsummeringSteg.arbeidIPeriode.frilans.tittel': 'Frilans og oppdrag som blir rekna som frilansoppdrag',
    'oppsummeringSteg.arbeidIPeriode.selvstendig.tittel': 'Sjølvstendig næringsdrivande',
    'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.nei': 'Jobbar ikkje i søknadsperioden',
    'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.somVanlig':
        'Jobbar som normalt, har ikkje fråvær på grunn av pleiepengar i søknadsperioden',
    'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.redusert':
        'Kombinerar delvis jobb med pleiepengar i søknadsperioden',
    'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.timerPerUke': 'Jobbar {timer} per veke',
    'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.ulikeUker.timer.tittel':
        'Jobber ulikt antal timar i vekene i søknadsperioden:',
    'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.ulikeUker.enkeltuke.timer.tittel': 'Jobbar:',
    'oppsummeringSteg.arbeidIPeriode.arbeiderIPerioden.ulikeUker.timer.uke': 'Veke {ukenummer}: {timer}',
    'oppsummeringSteg.tid.timer': '{timer, plural, one {# time} other {# timer}}',
    'oppsummeringSteg.tid.minutter': '{minutter, plural, one {# minutt} other {# minuttar}}',
    'oppsummeringSteg.tid.timerOgMinutter':
        '{timer, plural, one {# time} other {# timer}} og {minutter, plural, one {# minutt} other {# minuttar}}',
    'oppsummeringSteg.tid.full.hoursAndMinutes':
        '{hours, plural, one {# time} other {# timar}} {minutes, plural, one {# minutt} other {# minutt}}',
    'oppsummeringSteg.mandag.caps': 'Måndag',
    'oppsummeringSteg.tirsdag.caps': 'Tysdag',
    'oppsummeringSteg.onsdag.caps': 'Onsdag',
    'oppsummeringSteg.torsdag.caps': 'Torsdag',
    'oppsummeringSteg.fredag.caps': 'Fredag',
    'oppsummeringSteg.dagerMedTid.uke': 'Veke {uke}',
    'oppsummeringSteg.dagerMedTid.ingenDagerRegistrert': 'Ingen dagar registrerte',
    'oppsummeringSteg.dagerMedTidAccordion.header':
        '{måned} – {antallDager} {antallDager, plural, one {dag} other {dagar}} i omsorgstilbod',

    'oppsummeringSteg.omsorgstilbud.header': 'Omsorgstilbod i søknadsperioden',
    'oppsummeringSteg.omsorgstilbud.fortid.spm':
        'Har barnet vore fast og regelmessig på skolen, i barnehagen eller i andre omsorgstilbod?',
    'oppsummeringSteg.omsorgstilbud.fremtid.spm':
        'Skal barnet vere fast og regelmessig på skulen, i barnehagen eller i andre omsorgstilbod fremover i tid?',
    'oppsummeringSteg.omsorgstilbud.fremtid.spm.kunFremtid':
        'Skal barnet vere fast og regelmessig på skulen, i barnehagen eller i andre omsorgstilbod?',
    'oppsummeringSteg.omsorgstilbud.svar.JA': 'Ja, i heile eller delar av perioden',
    'oppsummeringSteg.omsorgstilbud.svar.NEI': 'Nei',
    'oppsummeringSteg.omsorgstilbud.svar.USIKKER': 'Usikker',
    'oppsummeringSteg.omsorgstilbud.fast.header': 'Omsorgstilbod er likt kvar veke i perioden:',
    'oppsummeringSteg.omsorgstilbud.fast.header.fortid': 'Tida har vore lik kvar veke i perioden:',
    'oppsummeringSteg.omsorgstilbud.enkeltdager.header': 'Fast og regelmessig tid i omsorgstilbod:',
    'oppsummeringSteg.nattevåk.header': 'Nattvak og beredskap',
    'oppsummeringSteg.nattevåk.beskrivelse':
        'Skildring av korleis barnet sin sjukdom gjev eit pleie- eller tilsynsbehov om nettene',
    'oppsummeringSteg.beredskap.beskrivelse': 'Skildring av korleis barnet sin sjukdom gjer at du må vere i beredskap',
    'oppsummeringSteg.medlemskap.header': 'Medlemskap i folketrygda',
    'oppsummeringSteg.medlemskap.utlandetSiste12.header': 'Har budd i utlandet i dei siste 12 månadane',
    'oppsummeringSteg.medlemskap.utlandetNeste12.header': 'Skal bu i utlandet i dei neste 12 månadane',
    'oppsummeringSteg.medlemskap.utlandetSiste12.liste.header': 'Utanlandsopphald siste 12 månadar',
    'oppsummeringSteg.medlemskap.utlandetNeste12.liste.header': 'Utanlandsopphald neste 12 månadar',
    'oppsummeringSteg.medlemskap.tidsperiode': '{fraOgMed} - {tilOgMed}: {landnavn}',
    'oppsummeringSteg.legeerklæring.header': 'Legeerklæring',
    'oppsummeringSteg.vedlegg.lastetOpp': 'Dokument er lasta opp',
    'oppsummeringSteg.vedlegg.feil':
        'Det er ein feil med {antall, plural, one {dokumentet} other {nokre dokument}} som er lasta opp. {antall, plural, one {Dette} other {Desse}} må du lasta opp på nytt.',
    'oppsummeringSteg.bekrefterOpplysninger.label':
        'Eg stadfestar at opplysningane eg har gjeve er riktige, og at eg ikkje har halde tilbake opplysningar som har tydning for retten min til pleiepengar.',
    'oppsummeringSteg.feil.tittel': 'Søknaden kan ikkje sendast inn',
    'oppsummeringSteg.feil.innhold': 'Det manglar opplysningar i søknaden. Gå tilbake og fyll inn manglande felt.',
    'oppsummeringSteg.validering.tittel': 'Her har det skjedd ein feil',
    'oppsummeringSteg.validering.navigasjonTilStegInfo':
        'Ver venleg å gå tilbake og sjekk informasjonen du har fylt ut. Når du har gjort det, trykkjer du på "Neste steg"-knappen for å gå vidare.',
    'oppsummeringSteg.validering.navigasjonTilStegGåTil': 'Gå til',
    'oppsummeringSteg.validering.tidsromKunHelg':
        'Oops, noko gjekk gale med perioden du søkjer for. Du kan kun få utbetalt pleiepengar for kvardagar. Det blir ikkje utbetalt pleiepengar for laurdag eller sundag sjølv om du har hatt fråvær frå jobb for å pleie barn. Du kan difor ikkje søkje pleiepengar kun for laurdag og/eller sundag.',
    'oppsummeringSteg.validering.omsorgstilbud.ugyldig': 'Oops, noko gjekk gale med omsorgstilbodet som er registrert.',
    'oppsummeringSteg.validering.omsorgstilbud.nattevåkBeskrivelseForLang':
        'Oops, no ser me at teksten du har skrive om nattvak er for lang.',
    'oppsummeringSteg.validering.omsorgstilbud.beredskapBeskrivelseForLang':
        'Oops, no ser me at teksten du har skrive om beredskap er for lang.',
    'oppsummeringSteg.validering.arbeidssituasjon.sn.forHøyInntekt':
        'Oops, no ser me at inntekta du har oppgjeve for verksemda di er for høg.',
    'oppsummeringForm.validation.bekrefterOpplysninger.notChecked': 'Du må stadfeste opplysningane.',
    'oppsummeringSteg.innsendingFeilet.generell':
        'Oops, noko gjekk gale - ver venleg og prøv på nytt. Viss feilen held fram, kan du prøve på nytt om litt.',
    'oppsummeringSteg.innsendingFeilet.ugyldigeTegn': 'Tekst med ugyldige teikn: {tegn}',
    'oppsummeringSteg.innsendingFeilet.regnskapsførerTlf.feil':
        'Telefonnummeret til rekneskapsføraren din inneheld ugyldige teikn.',
    'oppsummeringSteg.innsendingFeilet.regnskapsførerTlf.årsak':
        'Dette kan skje viss du kopierer telefonnummeret frå ein annan stad og limer det inn i søknaden, då kan det kome med teikn som ikkje er ein del av telefonnummeret.',
    'oppsummeringSteg.innsendingFeilet.regnskapsførerTlf.løsning':
        'Gå tilbake til steg 3 i søknaden, og skriv inn telefonnummeret utan å kopiere det frå ein annan stad.',
    'oppsummeringSteg.innsendingFeilet.regnskapsførerNavn.feil':
        'Namnet til rekneskapsføraren din inneheld ugyldige teikn.',
    'oppsummeringSteg.innsendingFeilet.regnskapsførerNavn.årsak':
        'Dette kan skje viss du kopierer teksten frå ein annan stad og limer han inn i søknaden, då kan det kome med teikn som ikkje er ein del av namnet.',
    'oppsummeringSteg.innsendingFeilet.regnskapsførerNavn.løsning':
        'Gå tilbake til steg 3 i søknaden, og skriv inn namnet utan å kopiere det frå ein annan stad.',
    'oppsummeringSteg.innsendingFeilet.endringBegrunnelse.feil':
        'Informasjonen om kva som har endra seg i verksemda di, inneheld ugyldige teikn.',
    'oppsummeringSteg.innsendingFeilet.endringBegrunnelse.årsak':
        'Dette kan skje viss du kopierer teksten frå ein annan stad og limer han inn i søknaden, då kan det kome med teikn som ikkje er gyldige.',
    'oppsummeringSteg.innsendingFeilet.endringBegrunnelse.løsning':
        'Gå tilbake til steg 3 i søknaden, og kontroller feltet, eventuelt skriv inn informasjonen på nytt.',
    'oppsummeringSteg.innsendingFeilet.ugyldig.intro': 'Søknaden din inneheld ugyldig informasjon.',
    'oppsummeringSteg.innsendingFeilet.ugyldig.tegn':
        'Når du sjølv skriv inn tekst i eit felt i søknaden, kan nokre teikn vere ugyldige ut frå informasjonen me ber om. ' +
        'Dette skjer vanlegvis viss du kopierer og limer inn tekst frå andre stader, då kan det kome med teikn som ikkje høyrer til teksten. Du fiksar dette ved å skrive inn teksten på nytt, utan å kopiere han frå ein annan stad.',
    'oppsummeringSteg.innsendingFeilet.ugyldig.tilbakeknapp':
        'Viss du har brukt tilbakeknappen i nettlesaren, kan du ha gitt svar som ikkje let seg kombinere. ' +
        'Du fiksar dette ved å gå tilbake i søknaden og bruke den blå "Neste steg"-knappen gjennom dei ulike stega i søknaden. Då får du ei feilmelding viss svara dine ikkje let seg kombinere, og kan rette opp feilen.',
    'oppsummeringSteg.innsendingFeilet.ugyldig.kontakt':
        'Viss du har sjekka dette og framleis ikkje kjem vidare, ber me deg kontakte oss på {telefon} for vidare rettleiing.',
    'oppsummeringSteg.innsendingFeilet.teknisk.tittel': 'Detaljert info (teknisk)',
};
