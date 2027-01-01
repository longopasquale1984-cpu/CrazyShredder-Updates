# Crazy Shredder – firma e aggiornamenti automatici

Il workflow `.github/workflows/release.yml` supporta ora `auto_sign: true`.

## Configurazione UNA SOLA VOLTA
Aprire **GitHub > CrazyShredder-Updates > Settings > Secrets and variables > Actions > New repository secret**.

Creare due *Repository secrets*:
- `CS_SIGNING_P12_B64`: contenuto Base64, su un'unica riga, della chiave PKCS#12 privata `Crazy_Shredder_TEST_chiave_firma.p12`. Non incollare la chiave o il Base64 in un issue, commit o chat.
- `CS_SIGNING_PASSWORD`: la password originale della stessa chiave, da inserire direttamente nella pagina dei secrets.

Per convertire il file .p12 in Base64 senza caricarlo in servizi online:

**Linux:** `base64 -w0 Crazy_Shredder_TEST_chiave_firma.p12`

**macOS:** `base64 -i Crazy_Shredder_TEST_chiave_firma.p12 | tr -d '\\n'`

**Windows PowerShell:** `[Convert]::ToBase64String([IO.File]::ReadAllBytes('Crazy_Shredder_TEST_chiave_firma.p12'))`

Importante: conservare il file .p12 originale e la password in un luogo privato e sicuro. Il Base64 non è cifratura.

## Formato release.json per gli aggiornamenti successivi
Esempio (valori esemplificativi; usare sempre hash e versione reali):
```json
{
  "version": "1.8.18",
  "version_code": 140,
  "base_version": "1.8.17",
  "base_code": 139,
  "base_sha256": "<sha256 della APK 1.8.17 pubblicata>",
  "auto_sign": true,
  "patch_file": "patches/1818.unsigned.json",
  "notes": "Mappa biomi e centratura figure"
}
```

Il file patch usa `{\"format\":\"CSUNSIGNED1\",\"files\":{\"assets/world.js\":{\"zlib_b64\":\"...\"}}}`.
La pipeline verifica SHA-256 di partenza, crea il nuovo APK, applica zipalign, firma con il keystore nei Secrets,
verifica il certificato e pubblica il nuovo APK nel canale di aggiornamento automatico.

Il workflow non va in produzione con `auto_sign: true` finché entrambi i Secrets non sono presenti. Il sistema precedente resta operativo.
