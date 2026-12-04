import { Link, ReadMore } from '@navikt/ds-react';
import { createSifFormComponents, SifInputGroup, useSifValidate, YesOrNo } from '@sif/rhf';
import { SifGuidePanel } from '@sif/soknad-ui';
import { FormLayout } from '@sif/soknad-ui/components';
import { getSifLenke } from '@sif/soknad-ui/lenker';
import { getYesOrNoValidator } from '@sif/validation';
import { useEffect } from 'react';
import { useController, useFormContext, useWatch } from 'react-hook-form';

import { BostedUtlandListAndDialog } from '../../dialogs/bosted-utland';
import { SifSoknadFormsText, useSifSoknadFormsIntl } from '../../i18n';
import { getMedlemskapDateRanges, validateMedlemskapUtenlandsopphold } from './medlemskapUtils';
import { MedlemskapFormValues } from './types';

const { YesOrNoQuestion } = createSifFormComponents<MedlemskapFormValues>();
const formScope = '@sifSoknadForms.medlemskapForm';

export const MedlemskapForm = () => {
    const intl = useSifSoknadFormsIntl();
    const { clearErrors, control, setValue } = useFormContext<MedlemskapFormValues>();
    const { validateField } = useSifValidate(formScope);
    const [harBoddUtenforNorgeSiste12Mnd, skalBoUtenforNorgeNeste12Mnd] = useWatch({
        control,
        name: ['harBoddUtenforNorgeSiste12Mnd', 'skalBoUtenforNorgeNeste12Mnd'],
    });
    const { neste12Måneder, siste12Måneder } = getMedlemskapDateRanges();
    const utenlandsoppholdSiste12Mnd = useController<MedlemskapFormValues, 'utenlandsoppholdSiste12Mnd'>({
        control,
        name: 'utenlandsoppholdSiste12Mnd',
        rules: {
            validate: validateField('utenlandsoppholdSiste12Mnd', (opphold) =>
                harBoddUtenforNorgeSiste12Mnd === YesOrNo.YES
                    ? validateMedlemskapUtenlandsopphold(opphold, siste12Måneder)
                    : undefined,
            ),
        },
    }).field;
    const utenlandsoppholdNeste12Mnd = useController<MedlemskapFormValues, 'utenlandsoppholdNeste12Mnd'>({
        control,
        name: 'utenlandsoppholdNeste12Mnd',
        rules: {
            validate: validateField('utenlandsoppholdNeste12Mnd', (opphold) =>
                skalBoUtenforNorgeNeste12Mnd === YesOrNo.YES
                    ? validateMedlemskapUtenlandsopphold(opphold, neste12Måneder)
                    : undefined,
            ),
        },
    }).field;

    useEffect(() => {
        if (harBoddUtenforNorgeSiste12Mnd !== YesOrNo.YES) {
            setValue('utenlandsoppholdSiste12Mnd', []);
            clearErrors('utenlandsoppholdSiste12Mnd');
        }
        if (skalBoUtenforNorgeNeste12Mnd !== YesOrNo.YES) {
            setValue('utenlandsoppholdNeste12Mnd', []);
            clearErrors('utenlandsoppholdNeste12Mnd');
        }
    }, [
        clearErrors,
        harBoddUtenforNorgeSiste12Mnd,
        setValue,
        skalBoUtenforNorgeNeste12Mnd,
    ]);

    return (
        <FormLayout.Content>
            <SifGuidePanel>
                <p>
                    <SifSoknadFormsText
                        id={`${formScope}.veileder`}
                        values={{
                            Lenke: (children: React.ReactNode) => (
                                <Link
                                    href={getSifLenke(
                                        'navMedlemskapIFolketrygden',
                                        intl.locale === 'nn' ? 'nn' : 'nb',
                                    )}
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    {children}
                                </Link>
                            ),
                        }}
                    />
                </p>
            </SifGuidePanel>
            <FormLayout.Questions>
                <YesOrNoQuestion
                    name="harBoddUtenforNorgeSiste12Mnd"
                    legend={intl.text(`${formScope}.harBoddUtenforNorgeSiste12Mnd.spm`)}
                    description={
                        <ReadMore header={intl.text(`${formScope}.hjelp.tittel`)}>
                            <SifSoknadFormsText id={`${formScope}.harBoddUtenforNorgeSiste12Mnd.hjelp`} />
                        </ReadMore>
                    }
                    validate={validateField('harBoddUtenforNorgeSiste12Mnd', getYesOrNoValidator())}
                />
                {harBoddUtenforNorgeSiste12Mnd === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop={true}>
                        <SifInputGroup<MedlemskapFormValues>
                            name="utenlandsoppholdSiste12Mnd"
                            legend={intl.text(`${formScope}.utenlandsoppholdSiste12Mnd.tittel`)}>
                            <BostedUtlandListAndDialog
                                minDate={siste12Måneder.from}
                                maxDate={siste12Måneder.to}
                                bosteder={utenlandsoppholdSiste12Mnd.value}
                                addButtonLabel={intl.text(`${formScope}.utenlandsopphold.leggTil`)}
                                addButtonId="utenlandsoppholdSiste12Mnd"
                                dialogTitle={intl.text(`${formScope}.utenlandsoppholdSiste12Mnd.tittel`)}
                                onChange={utenlandsoppholdSiste12Mnd.onChange}
                            />
                        </SifInputGroup>
                    </FormLayout.Panel>
                )}
                <YesOrNoQuestion
                    name="skalBoUtenforNorgeNeste12Mnd"
                    legend={intl.text(`${formScope}.skalBoUtenforNorgeNeste12Mnd.spm`)}
                    description={
                        <ReadMore header={intl.text(`${formScope}.hjelp.tittel`)}>
                            <SifSoknadFormsText id={`${formScope}.skalBoUtenforNorgeNeste12Mnd.hjelp`} />
                        </ReadMore>
                    }
                    validate={validateField('skalBoUtenforNorgeNeste12Mnd', getYesOrNoValidator())}
                />
                {skalBoUtenforNorgeNeste12Mnd === YesOrNo.YES && (
                    <FormLayout.Panel bleedTop={true}>
                        <SifInputGroup<MedlemskapFormValues>
                            name="utenlandsoppholdNeste12Mnd"
                            legend={intl.text(`${formScope}.utenlandsoppholdNeste12Mnd.tittel`)}>
                            <BostedUtlandListAndDialog
                                minDate={neste12Måneder.from}
                                maxDate={neste12Måneder.to}
                                bosteder={utenlandsoppholdNeste12Mnd.value}
                                addButtonLabel={intl.text(`${formScope}.utenlandsopphold.leggTil`)}
                                addButtonId="utenlandsoppholdNeste12Mnd"
                                dialogTitle={intl.text(`${formScope}.utenlandsoppholdNeste12Mnd.tittel`)}
                                onChange={utenlandsoppholdNeste12Mnd.onChange}
                            />
                        </SifInputGroup>
                    </FormLayout.Panel>
                )}
            </FormLayout.Questions>
        </FormLayout.Content>
    );
};
