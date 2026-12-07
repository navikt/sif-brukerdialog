# Oppfølgingspunkter for v2-apper

Punkter som er oppdaget under migrering til v2 og gjelder rammeverket eller flere apper. Punktene skal løses felles, ikke i én app. Legg til nye punkter når de oppdages, og fjern dem når de er løst.

## Tilgangssiden mangler veiledning for søkere under 18 år

Oppdaget under migreringen av pleiepengesøknaden for sykt barn, desember 2026.

API-et svarer 403 når søkeren ikke kan søke digitalt, for eksempel fordi hen er under 18 år. V2-rammeverket viser da `NoAccessPage` fra `@sif/soknad-ui` med teksten «Du har ikke tilgang til denne siden.» Det tilsvarer den forenklede varianten i v1.

V1-siden (`NoAccessPage` i `sif-common-soknad-ds`) forklarer i tillegg at en forelder eller foresatt må skrive under på søknaden. Med en papirskjema-URL viser den lenken «Her kan du laste ned papirsøknaden». Uten URL viser den en lenke til «kontakt med oss». I v2 får brukeren ingen av delene og vet ikke hva hen skal gjøre videre.

Disse v1-appene sender papirskjema-URL til tilgangssiden:

- `ekstra-omsorgsdager-andre-forelder-ikke-tilsyn`
- `omsorgspengerutbetaling-arbeidstaker-soknad`
- `omsorgspengerutbetaling-soknad`
- `opplaringspenger-soknad`
- `pleiepenger-i-livets-sluttfase-soknad`
- `pleiepenger-sykt-barn` (`papirskjemaPrivat`, `https://www.nav.no/start/soknad-pleiepenger`)

Avklar:

- Skal `SøknadInitialDataLoader` og `NoAccessPage` i v2 ta imot en papirskjema-URL per app, og vise kontaktlenken når URL-en mangler, som i v1?
- Gjelder teksten om under 18 år alle appene, eller trengs egen tekst per app?
- Hvilke v2-apper som allerede er i produksjon, må oppdateres?

Tekstene skal kopieres ordrett fra v1.
