import { sifSoknadUiMessages } from '@sif/soknad-ui/i18n';
import { dateToISODate } from '@sif/utils';
import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'react-intl';
import { describe, expect, it } from 'vitest';

import { sifSoknadFormsMessages } from '../../../i18n';
import { MedlemskapSummary } from '../MedlemskapSummary';

const renderSummary = (medlemskap: Parameters<typeof MedlemskapSummary>[0]['medlemskap']) =>
    renderToStaticMarkup(
        <IntlProvider
            locale="nb"
            messages={{ ...sifSoknadFormsMessages.nb, ...sifSoknadUiMessages.nb }}>
            <MedlemskapSummary medlemskap={medlemskap} />
        </IntlProvider>,
    );

describe('MedlemskapSummary', () => {
    it('viser registrerte utenlandsopphold når brukeren har svart ja', () => {
        const html = renderSummary({
            harBoddIUtlandetSiste12Mnd: true,
            utenlandsoppholdSiste12Mnd: [
                {
                    fraOgMed: dateToISODate('2025-01-01'),
                    tilOgMed: dateToISODate('2025-02-01'),
                    landkode: 'SWE',
                    landnavn: 'Sverige',
                },
            ],
            skalBoIUtlandetNeste12Mnd: true,
            utenlandsoppholdNeste12Mnd: [
                {
                    fraOgMed: dateToISODate('2026-12-01'),
                    tilOgMed: dateToISODate('2027-01-01'),
                    landkode: 'DNK',
                    landnavn: 'Danmark',
                },
            ],
        });

        expect(html).toContain('Utenlandsopphold siste 12 måneder');
        expect(html).toContain('Sverige');
        expect(html).toContain('Utenlandsopphold neste 12 måneder');
        expect(html).toContain('Danmark');
    });

    it('skjuler utenlandsopphold når brukeren har svart nei', () => {
        const html = renderSummary({
            harBoddIUtlandetSiste12Mnd: false,
            utenlandsoppholdSiste12Mnd: [
                {
                    fraOgMed: dateToISODate('2025-01-01'),
                    tilOgMed: dateToISODate('2025-02-01'),
                    landkode: 'SWE',
                    landnavn: 'Sverige',
                },
            ],
            skalBoIUtlandetNeste12Mnd: false,
            utenlandsoppholdNeste12Mnd: [
                {
                    fraOgMed: dateToISODate('2026-12-01'),
                    tilOgMed: dateToISODate('2027-01-01'),
                    landkode: 'DNK',
                    landnavn: 'Danmark',
                },
            ],
        });

        expect(html).not.toContain('Utenlandsopphold siste 12 måneder');
        expect(html).not.toContain('Sverige');
        expect(html).not.toContain('Utenlandsopphold neste 12 måneder');
        expect(html).not.toContain('Danmark');
    });
});
