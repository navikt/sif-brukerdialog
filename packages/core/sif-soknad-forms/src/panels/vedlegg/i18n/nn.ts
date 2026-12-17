import { vedleggPanelMessages_nb } from './nb';

export const vedleggPanelMessages_nn: Record<keyof typeof vedleggPanelMessages_nb, string> = {
    ...vedleggPanelMessages_nb,
    '@sifSoknadForms.vedlegg.dropzone.label':
        'Last opp dokument ({MAX_FILES} filer, {MAX_SIZE_MB} MB per fil)',
    '@sifSoknadForms.vedlegg.dropzone.description':
        'Du kan laste opp filtypane JPG, JPEG, PNG og PDF. Maks størrelse per fil er {MAX_SIZE_MB} MB.',
    '@sifSoknadForms.vedlegg.filerlastetOpp.tittel':
        '{antall, plural, one {# dokument lasta opp} other {# dokument lasta opp}}',
    '@sifSoknadForms.vedlegg.filerAvvist.tittel': 'Dokument med feil',
    '@sifSoknadForms.vedlegg.lasterOpp': 'Lastar opp ...',
    '@sifSoknadForms.vedlegg.error.fileType':
        'Filformatet er ikkje støtta. Filformat du kan laste opp er JPG, JPEG, PNG og PDF.',
    '@sifSoknadForms.vedlegg.error.fileSize':
        'Fila er for stor. Maksimal storleik er {MAX_SIZE_MB} MB.',
    '@sifSoknadForms.vedlegg.error.timeout': 'Opplastinga tok for lang tid. Prøv igjen.',
    '@sifSoknadForms.vedlegg.error.badRequest':
        'Me klarte ikkje lese fila. Kontroller at den lar seg åpne og vert vist korrekt.',
    '@sifSoknadForms.vedlegg.error.unknown': 'Det oppstod ein feil under opplastinga.',
    '@sifSoknadForms.vedlegg.totalSize.alert.title': 'For mykje lasta opp',
    '@sifSoknadForms.vedlegg.totalSize.alert.text':
        'Du har totalt lasta opp meir enn grensa på 24 MB. Det tyder at du må fjerne noko av det du har lasta opp. Om det tyder at du ikkje får plass til alt du vil sende no, kan du <Lenke>ettersende fleire dokument</Lenke>.',
    '@sifSoknadForms.vedlegg.totalSize.alert.text.noLink':
        'Du har totalt lasta opp meir enn grensa på 24 MB. Det tyder at du må fjerne noko av det du har lasta opp.',
    '@sifSoknadForms.vedlegg.sizeProgress.label':
        'Samla storleik for filene som er lasta opp er {usedMB} MB. Du kan laste opp maks {maxMB} MB.',
    '@sifSoknadForms.vedlegg.missing': 'Ugyldig fil. Fila må lastast opp på nytt.',
};
