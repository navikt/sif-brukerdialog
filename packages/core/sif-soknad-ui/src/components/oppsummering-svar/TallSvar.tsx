import { useSifSoknadUiIntl } from '../../i18n';

interface Props {
    verdi?: number;
    desimaler?: number;
}

export const TallSvar = ({ verdi, desimaler }: Props) => {
    const { number } = useSifSoknadUiIntl();

    if (verdi === undefined) {
        return null;
    }

    return desimaler === undefined
        ? number(verdi)
        : number(verdi, {
              minimumFractionDigits: desimaler,
              maximumFractionDigits: desimaler,
          });
};

export const HeltallSvar = ({ verdi }: Pick<Props, 'verdi'>) => <TallSvar verdi={verdi} desimaler={0} />;
