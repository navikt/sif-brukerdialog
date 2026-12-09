import { dateFormatter, getDagensDatoIOslo, ISODate } from '@sif/utils';

import { useSifSoknadFormsIntl } from '../../i18n';
import { TidEnkeltdagDialog, TidEnkeltdagDialogProps } from '../tid-enkeltdag';

type OverstyrbareFormProps = 'erBarnetIOmsorgstilbudLabelRenderer' | 'hvorMyeSpørsmålRenderer' | 'maksTid';
type FormProps = TidEnkeltdagDialogProps['formProps'];

interface Props extends Omit<TidEnkeltdagDialogProps, 'dialogTitle' | 'formProps'> {
    /** Overstyrer standardtittel */
    dialogTitle?: string;
    formProps: Omit<FormProps, OverstyrbareFormProps> & Partial<Pick<FormProps, OverstyrbareFormProps>>;
}

const datoErHistorisk = (dato: ISODate): boolean => dato < getDagensDatoIOslo();

export const OmsorgstilbudEnkeltdagDialog = ({ open, dialogTitle, formProps }: Props) => {
    const { text } = useSifSoknadFormsIntl();

    return (
        <TidEnkeltdagDialog
            open={open}
            dialogTitle={
                dialogTitle ??
                text('@sifSoknadForms.omsorgstilbudEnkeltdag.tittel', { dato: dateFormatter.full(formProps.dato) })
            }
            formProps={{
                maksTid: { hours: 7, minutes: 30 },
                erBarnetIOmsorgstilbudLabelRenderer: (dato) =>
                    text(
                        datoErHistorisk(dato)
                            ? '@sifSoknadForms.omsorgstilbudEnkeltdag.erBarnetIOmsorgstilbud.spm.historisk'
                            : '@sifSoknadForms.omsorgstilbudEnkeltdag.erBarnetIOmsorgstilbud.spm',
                        { dato: dateFormatter.dayDateMonthYear(dato) },
                    ),
                hvorMyeSpørsmålRenderer: (dato) =>
                    text(
                        datoErHistorisk(dato)
                            ? '@sifSoknadForms.omsorgstilbudEnkeltdag.tid.spm.historisk'
                            : '@sifSoknadForms.omsorgstilbudEnkeltdag.tid.spm',
                        { dato: dateFormatter.dayDateMonthYear(dato) },
                    ),
                ...formProps,
            }}
        />
    );
};
