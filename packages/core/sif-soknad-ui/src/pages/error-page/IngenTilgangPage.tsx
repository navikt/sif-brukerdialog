import { IngenTilgangInnhold, type IngenTilgangVeiledning } from './content/IngenTilgangInnhold';
import { ErrorPage } from './ErrorPage';

interface Props {
    applicationTitle: string;
    veiledningForSøkereUnder18År?: IngenTilgangVeiledning;
}

export const IngenTilgangPage = ({ applicationTitle, veiledningForSøkereUnder18År }: Props) => {
    return (
        <ErrorPage applicationTitle={applicationTitle}>
            <IngenTilgangInnhold veiledningForSøkereUnder18År={veiledningForSøkereUnder18År} />
        </ErrorPage>
    );
};

export type { IngenTilgangVeiledning } from './content/IngenTilgangInnhold';
