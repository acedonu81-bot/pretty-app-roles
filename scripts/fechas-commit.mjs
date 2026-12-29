/**
 * Fecha del último commit de cada archivo de src/, en JSON, para que
 * update-sitemap.mjs tenga fechas reales al compilar sin .git (deploy-prod.sh).
 * Uso: node scripts/fechas-commit.mjs <salida.json>
 */
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const salida = process.argv[2];
if (!salida) { console.error('Falta el archivo de salida'); process.exit(1); }

// De más nuevo a más viejo: la primera vez que sale un archivo es su último commit.
const log = execSync('git log --format=@%ad --date=short --name-only -- src', { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
const fechas = {};
let fecha = null;
for (const linea of log.split('\n')) {
  if (linea.startsWith('@')) fecha = linea.slice(1);
  else if (linea && !(linea in fechas)) fechas[linea] = fecha;
}
fs.writeFileSync(salida, JSON.stringify(fechas));
console.log(`   ↳ fechas de ${Object.keys(fechas).length} archivos para el sitemap`);
