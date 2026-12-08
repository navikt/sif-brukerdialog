import { BodyShort } from '@navikt/ds-react';
import { Duration, durationIsGreatherThanZero, durationsAreEqual, ensureDuration, ISODate } from '@sif/utils';
import { ReactElement, ReactNode } from 'react';

import { SifSoknadUiText } from '../../i18n';

export type TidRenderer = (tid: { tid: Duration; dato: ISODate; prosent?: number }) => ReactNode;

export type TidsbrukKalenderDagFooterRenderer = (dato: ISODate) => ReactElement | undefined;

interface Props {
    dato: ISODate;
    tid?: Duration;
    prosent?: number;
    tidOpprinnelig?: Duration;
    prosentOpprinnelig?: number;
    visOpprinneligTid?: boolean;
    tidRenderer?: TidRenderer;
    opprinneligTidRenderer?: TidRenderer;
    footerRenderer?: TidsbrukKalenderDagFooterRenderer;
}

const TidText = ({ tid }: { tid: Duration }) => (
    <span className="tidsbrukKalenderDag__tid">
        <SifSoknadUiText
            id="@sifSoknadUi.tidsbrukKalender.tid"
            values={{ hours: tid.hours || '0', minutes: tid.minutes || '0' }}
        />
    </span>
);

export const TidsbrukKalenderDag = ({
    dato,
    prosent,
    tid,
    tidOpprinnelig,
    prosentOpprinnelig,
    visOpprinneligTid,
    tidRenderer,
    opprinneligTidRenderer,
    footerRenderer,
}: Props) => {
    const renderTid = (duration: Duration, prosentTid = prosent) =>
        tidRenderer ? tidRenderer({ tid: duration, dato, prosent: prosentTid }) : <TidText tid={duration} />;

    const renderOpprinneligTid = (duration: Duration) =>
        opprinneligTidRenderer ? (
            opprinneligTidRenderer({ tid: duration, dato, prosent: prosentOpprinnelig })
        ) : (
            <TidText tid={duration} />
        );

    if (!tid) {
        return tidOpprinnelig ? (
            <>
                <span
                    className={durationIsGreatherThanZero(tidOpprinnelig) ? 'tidsbrukKalenderDag__harTid' : undefined}>
                    <BodyShort size="small" className="tidsbrukKalenderDag__tid">
                        {renderTid(tidOpprinnelig, prosentOpprinnelig)}
                    </BodyShort>
                </span>
                {footerRenderer?.(dato)}
            </>
        ) : null;
    }

    const erEndret = durationsAreEqual(tid, tidOpprinnelig) === false;

    return (
        <>
            {erEndret ? (
                <span
                    className={
                        durationIsGreatherThanZero(tid)
                            ? 'tidsbrukKalenderDag__endret'
                            : 'tidsbrukKalenderDag__endret tidsbrukKalenderDag__endret--ingenTid'
                    }>
                    <BodyShort weight="semibold" as="span">
                        {renderTid(ensureDuration(tid))}
                    </BodyShort>
                    {visOpprinneligTid && (
                        <div className="tidsbrukKalenderDag__opprinneligTidWrapper">
                            <BodyShort size="small" as="span" className="tidsbrukKalenderDag__opprinneligTid">
                                (
                                <BodyShort as="span" visuallyHidden>
                                    <SifSoknadUiText id="@sifSoknadUi.tidsbrukKalender.endretFra" />{' '}
                                </BodyShort>
                                {tidOpprinnelig ? (
                                    renderOpprinneligTid(tidOpprinnelig)
                                ) : (
                                    <SifSoknadUiText id="@sifSoknadUi.tidsbrukKalender.ingenTid" />
                                )}
                                )
                            </BodyShort>
                        </div>
                    )}
                </span>
            ) : (
                <BodyShort size="small">
                    {renderTid(tid)}{' '}
                    <BodyShort as="span" visuallyHidden>
                        <SifSoknadUiText id="@sifSoknadUi.tidsbrukKalender.uendret" />
                    </BodyShort>
                </BodyShort>
            )}
            {footerRenderer?.(dato)}
        </>
    );
};
