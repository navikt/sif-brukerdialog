import { BodyShort, Link, List, Table } from '@navikt/ds-react';
import { OppgaveType, OppgaveYtelsetype } from '@sif/ung-brukerdialog-api';

import { useUngInnsynIntl } from '../../../i18n';
import { OPPGAVE_LOVVERK } from '../oppgaveLovverk';

interface Props {
    ytelsetype: OppgaveYtelsetype;
}

export const OppgaveLovverkTable = ({ ytelsetype }: Props) => {
    const { text } = useUngInnsynIntl();
    const rader = Object.values(OppgaveType).flatMap((oppgavetype) => {
        const lenker = OPPGAVE_LOVVERK[oppgavetype]?.[ytelsetype] ?? [];
        return lenker.length > 0 ? [{ oppgavetype, lenker }] : [];
    });

    return (
        <Table zebraStripes>
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell scope="col">Oppgavetype</Table.HeaderCell>
                    <Table.HeaderCell scope="col">Regelverk</Table.HeaderCell>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                {rader.map(({ oppgavetype, lenker }) => (
                    <Table.Row key={oppgavetype}>
                        <Table.HeaderCell scope="row">
                            <BodyShort>{oppgavetype}</BodyShort>
                        </Table.HeaderCell>
                        <Table.DataCell>
                            <List size="small">
                                {lenker.map((lenke) => (
                                    <List.Item key={lenke.url}>
                                        <Link href={lenke.url} target="_blank" rel="noopener noreferrer">
                                            {text(lenke.tekstKey)}
                                        </Link>
                                    </List.Item>
                                ))}
                            </List>
                        </Table.DataCell>
                    </Table.Row>
                ))}
            </Table.Body>
        </Table>
    );
};
