export type SideType = 'demo' | 'storybook';

export interface GhPagesSide {
    /** Mappenavn under /sif-brukerdialog/ - må matche steget i .github/workflows/build-gh-pages.yml */
    path: string;
    type: SideType;
    v2?: boolean;
    tittel: string;
    beskrivelse?: string;
    /** Workspace siden bygges fra */
    workspace: string;
    /** Om siden er deaktivert */
    disabled?: boolean;
}

export const sider: GhPagesSide[] = [
    {
        path: 'ungdomsytelse-deltaker',
        type: 'demo',
        tittel: 'Søknad om ungdomsprogramytelse',
        beskrivelse: 'Demo av søknad for ungdomsprogramytelsen, med mockede data.',
        workspace: 'apps/ungdomsytelse-deltaker',
        disabled: false,
    },
    {
        path: 'ungdomsytelse-veileder',
        type: 'demo',
        tittel: 'Veilederapplikasjon for ungdomsprogramytelsen',
        beskrivelse: 'Demo av veilederapplikasjonen for ungdomsprogramytelsen, med mockede data.',
        workspace: 'apps-intern/ungdomsytelse-veileder',
        disabled: true,
    },
    {
        path: 'opplaringspenger-soknad',
        type: 'demo',
        tittel: 'Søknad om opplæringspenger',
        beskrivelse: 'Demo av søknad om utbetaling av opplæringspenger, med mockede data.',
        workspace: 'apps/opplaringspenger-soknad',
        disabled: false,
    },
    {
        path: 'endringsmelding-pleiepenger',
        type: 'demo',
        tittel: 'Endringsmelding for pleiepenger sykt barn',
        beskrivelse: 'Demo av endringsmelding for pleiepenger sykt barn, med mockede data.',
        workspace: 'apps/endringsmelding-pleiepenger',
        disabled: false,
    },
    {
        path: 'aktivitetspenger-innsyn',
        type: 'demo',
        tittel: 'Aktivitetspenger innsyn',
        beskrivelse: 'Demo av innsynsløsningen for aktivitetspenger, med mockede data.',
        workspace: 'apps/aktivitetspenger-innsyn',
        disabled: false,
    },
    {
        path: 'aktivitetspenger-soknad',
        type: 'demo',
        tittel: 'Søknad om aktivitetspenger',
        beskrivelse: 'Demo av søknad om aktivitetspenger, med mockede data.',
        workspace: 'apps/aktivitetspenger-soknad',
        disabled: false,
    },
    {
        path: 'aktivitetspenger-soknad-storybook',
        type: 'storybook',
        tittel: 'Aktivitetspenger søknad',
        beskrivelse: 'Storybook for komponentene i søknad om aktivitetspenger.',
        workspace: 'apps/aktivitetspenger-soknad',
        disabled: false,
    },
    {
        path: 'ung-innsyn-storybook',
        type: 'storybook',
        tittel: 'Varsler og oppgaver (ung-innsyn)',
        beskrivelse: 'Storybook for komponentene i ung-innsyn (varsler).',
        workspace: 'packages/core/ung-innsyn',
        disabled: false,
    },
    {
        path: 'v2-oms-kronisk',
        type: 'demo',
        tittel: `V2: omsorgspengesøknad`,
        workspace: 'apps/omsorgspengesoknad-v2',
        v2: true,
    },
    {
        path: 'v2-oms-alene',
        type: 'demo',
        tittel: `V2: omsorgsdager aleneomsorg`,
        workspace: 'apps/omsorgsdager-aleneomsorg-dialog-v2',
        v2: true,
    },
    {
        path: 'v2-psb',
        type: 'demo',
        tittel: 'V2: pleiepenger for sykt barn',
        workspace: 'apps/pleiepenger-sykt-barn-v2',
        v2: true,
    },
    {
        path: 'v2-storybook',
        type: 'storybook',
        tittel: 'SIF v2',
        workspace: 'storybook',
        v2: true,
    },
    {
        path: 'v2-oms-kronisk-storybook',
        type: 'storybook',
        tittel: 'V2: omsorgspengesøknad',
        workspace: 'apps/omsorgspengesoknad-v2',
        v2: true,
    },
    {
        path: 'v2-oms-alene-storybook',
        type: 'storybook',
        tittel: 'V2: omsorgsdager aleneomsorg',
        workspace: 'apps/omsorgsdager-aleneomsorg-dialog-v2',
        v2: true,
    },
    {
        path: 'v2-psb-storybook',
        type: 'storybook',
        tittel: 'V2: pleiepenger for sykt barn',
        workspace: 'apps/pleiepenger-sykt-barn-v2',
        v2: true,
    },
    {
        path: 'v2-opplaringspenger-storybook',
        type: 'storybook',
        tittel: 'V2: opplæringspenger',
        workspace: 'apps/opplaringspenger-soknad-v2',
        v2: true,
    },
];
