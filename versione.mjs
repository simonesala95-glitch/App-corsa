// Usato da GitHub Actions: ogni APK riceve un numero più alto del precedente,
// così Android lo accetta come aggiornamento e conserva i dati.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const numero = Number(process.env.GITHUB_RUN_NUMBER);
const app = JSON.parse(readFileSync('app.json', 'utf8'));
app.expo.android.versionCode = numero;
app.expo.version = `${app.expo.version}.${numero}`;
writeFileSync('app.json', JSON.stringify(app, null, 2));
appendFileSync(process.env.GITHUB_ENV, `VERSIONE=${app.expo.version}\n`);
