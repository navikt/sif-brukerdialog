import type { VirksomhetDTO } from '@sif/api/k9-brukerdialog-prosessering';
import { YesOrNo } from '@sif/rhf';
import { getCountryName, isISODate } from '@sif/utils';

import type { Virksomhet } from './types';
import { erFiskerNæringstype, erVirksomhetRegnetSomNyoppstartet } from './virksomhetUtils';

export const virksomhetToDto = (
    virksomhet: Virksomhet,
    harFlereAktiveVirksomheter: boolean,
    locale: string,
): VirksomhetDTO => {
    const erNyoppstartet = erVirksomhetRegnetSomNyoppstartet(virksomhet.fom);
    const registrertINorge = virksomhet.registrertINorge === YesOrNo.YES;
    const {
        registrertILand,
        blittYrkesaktivDato,
        varigEndringINæringsinntekt_dato: dato,
        varigEndringINæringsinntekt_inntektEtterEndring: inntektEtterEndring,
        varigEndringINæringsinntekt_forklaring: forklaring,
        regnskapsfører_navn: navn,
        regnskapsfører_telefon: telefon,
    } = virksomhet;

    return {
        navnPåVirksomheten: virksomhet.navnPåVirksomheten,
        fraOgMed: virksomhet.fom,
        tilOgMed: virksomhet.erPågående ? undefined : virksomhet.tom,
        registrertINorge,
        registrertIUtlandet:
            !registrertINorge && registrertILand
                ? { landkode: registrertILand, landnavn: getCountryName(registrertILand, locale) }
                : undefined,
        organisasjonsnummer: registrertINorge ? virksomhet.organisasjonsnummer : undefined,
        næringstype: virksomhet.næringstype,
        harFlereAktiveVirksomheter,
        erNyoppstartet,
        fiskerErPåBladB: erFiskerNæringstype(virksomhet.næringstype)
            ? virksomhet.fiskerErPåBladB === YesOrNo.YES
            : undefined,
        næringsinntekt: erNyoppstartet ? virksomhet.næringsinntekt : undefined,
        yrkesaktivSisteTreFerdigliknedeÅrene:
            erNyoppstartet &&
            virksomhet.harBlittYrkesaktivILøpetAvDeTreSisteFerdigliknedeÅrene === YesOrNo.YES &&
            isISODate(blittYrkesaktivDato)
                ? { oppstartsdato: blittYrkesaktivDato }
                : undefined,
        varigEndring:
            !erNyoppstartet &&
            virksomhet.hattVarigEndringAvNæringsinntektSiste4Kalenderår === YesOrNo.YES &&
            isISODate(dato) &&
            inntektEtterEndring !== undefined &&
            forklaring
                ? { dato, inntektEtterEndring, forklaring }
                : undefined,
        regnskapsfører: virksomhet.harRegnskapsfører === YesOrNo.YES && navn && telefon ? { navn, telefon } : undefined,
    };
};
