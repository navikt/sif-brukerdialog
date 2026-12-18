import { barnMessages_nb } from './nb';

export const barnMessages_nn: Record<keyof typeof barnMessages_nb, string> = {
    'barn.form.title': 'Legg til barn',
    'barn.form.fnr': 'Barnet sitt fødselsnummer/D-nummer',
    'barn.form.navn': 'Barnet sitt namn',
    'barn.form.okButton': 'Ok',
    'barn.form.cancelButton': 'Avbryt',
    'barn.form.validation.required': 'Feltet er påkrevd',
    'barn.list.fnr': ' (fnr. {fnr})',
    'barnDialogForm.validation.navn.stringHasNoValue': 'Skriv inn barnet sitt namn',
    'barnDialogForm.validation.navn.stringIsTooShort': 'Namnet på barnet må innehalde minst {min} teikn.',
    'barnDialogForm.validation.navn.stringIsTooLong': 'Namnet på barnet kan ikkje innehalde fleire enn {maks} teikn.',
    'barnDialogForm.validation.fnr.fødselsnummerHasNoValue': 'Skriv inn barnet sitt fødselsnummer',
    'barnDialogForm.validation.fnr.fødselsnummerIsInvalid':
        'Du har oppgjeve eit ugyldig fødselsnummer. Kontroller at du har skrive inn riktig.',
    'barnDialogForm.validation.fnr.fødselsnummerIsNot11Chars':
        'Du har oppgjeve eit ugyldig fødselsnummer. Eit gyldig fødselsnummer består av 11 siffer.',
    'barnDialogForm.validation.fnr.fødselsnummerIsNotAllowed':
        'Du har oppgjeve eit fødselsnummer som du ikkje kan bruke. Kontroller at du har skrive inn barnet sitt fødselsnummer.',
};
