import { Loader } from '@navikt/ds-react';
import React from 'react';

import useAppStatus from '../../hooks/useAppStatus';
import { SanityConfig, Status } from '../../types';
import { sanityConfigIsValid } from '../../utils';
import { AppStatusNotice, NoticeRenderers } from '../app-status-notice/AppStatusNotice';

interface Props {
    applicationKey: string;
    sanityConfig: SanityConfig;
    contentRenderer: () => React.ReactNode;
    loadingElement?: React.ReactNode;
    unavailableContentRenderer?: () => React.ReactNode;
    noticeRenderers?: NoticeRenderers;
}

export const AppStatusWrapper = ({
    applicationKey,
    contentRenderer,
    sanityConfig,
    loadingElement,
    unavailableContentRenderer,
    noticeRenderers,
}: Props) => {
    const { status, notice, isLoading } = useAppStatus(applicationKey, sanityConfig);

    const renderContent = () => {
        if (status === Status.unavailable && unavailableContentRenderer !== undefined) {
            return unavailableContentRenderer();
        }
        return contentRenderer();
    };

    if (sanityConfigIsValid(sanityConfig) === false) {
        return renderContent();
    }

    return isLoading ? (
        loadingElement ?? (
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    minHeight: '15rem',
                    alignItems: 'center',
                }}>
                <Loader size="3xlarge" />
            </div>
        )
    ) : (
        <>
            {notice !== undefined && (
                <div style={{ maxWidth: '704px', margin: '1rem auto' }}>
                    <AppStatusNotice notice={notice} renderers={noticeRenderers} />
                </div>
            )}
            {renderContent()}
        </>
    );
};
