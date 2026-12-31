# Crazy Shredder Test per Android

[Scarica l'ultimo APK firmato](https://github.com/longopasquale1984-cpu/CrazyShredder-Updates/releases/latest/download/CrazyShredder.apk) · [Elenco aggiornamenti](https://github.com/longopasquale1984-cpu/CrazyShredder-Updates/releases)

## Aggiornamenti automatici

Dalla versione 1.8.10 TEST, firmata con il nuovo certificato di prova, l'app controlla automaticamente all'avvio le release GitHub, mostra un avviso se esiste una versione più recente e permette di scaricarla e installarla dopo la conferma Android. Puoi scegliere «Più tardi» e giocare offline.

La versione 1.8.11 TEST corregge gli accumuli di detriti che rimangono in movimento e il rallentamento della fisica con molti detriti.

**Importante:** le versioni 1.8.9 o precedenti erano firmate con una chiave diversa. Per passare da quelle versioni alla 1.8.10 o successiva occorre disinstallare la vecchia app una sola volta: essendo un test, questa operazione cancella i salvataggi locali. Gli aggiornamenti successivi della stessa linea di firma non richiedono disinstallazione.

## Pubblicazione sicura

La pubblicazione verifica checksum SHA-256, certificato, nome pacchetto e numero di versione prima di creare una release. La chiave privata di firma non è conservata nel repository: l'APK viene firmato fuori da GitHub e solo dopo ricostruito e verificato durante la pubblicazione.
