// Rehace api/_redes-servidores.js: las direcciones de los proveedores de servidores
// desde los que entran robots disfrazados de navegador normal (1 ene 2027).
//
// Uso (un par de veces al año basta):
//   curl -sSLO https://iptoasn.com/data/ip2asn-v4.tsv.gz && gunzip ip2asn-v4.tsv.gz
//   node scripts/generar-redes-servidores.mjs ip2asn-v4.tsv
//
// Solo redes vistas en nuestros registros. NO añadir Cloudflare (13335), Fastly (54113)
// ni Akamai (36183): por ahí sale la gente con iPhone y Relay privado de iCloud. Tampoco
// Amazon Leo (801), Google Fiber (16591) u OVH Telecom (35540): son internet de casa.
import { readFileSync, writeFileSync } from 'node:fs';

const REDES = {
  16509: 'Amazon', 14618: 'Amazon',
  45102: 'Alibaba', 37963: 'Alibaba',
  132203: 'Tencent', 45090: 'Tencent',
  150436: 'BytePlus', 396986: 'ByteDance',
  15169: 'Google', 396982: 'Google Cloud',
  32934: 'Meta',
};
const num = (ip) => ip.split('.').reduce((n, x) => n * 256 + Number(x), 0);

const tramos = readFileSync(process.argv[2], 'utf8').split('\n')
  .map(l => l.split('\t')).filter(c => REDES[c[2]])
  .map(c => [num(c[0]), num(c[1])]).sort((a, b) => a[0] - b[0]);
const unidos = [];
for (const [a, b] of tramos) {
  const u = unidos.at(-1);
  if (u && a <= u[1] + 1) u[1] = Math.max(u[1], b); else unidos.push([a, b]);
}
// Hueco desde el final del anterior y longitud, en base 36: ocupa la tercera parte.
let fin = 0;
const datos = unidos.map(([a, b]) => {
  const t = `${(a - fin).toString(36)}.${(b - a).toString(36)}`;
  fin = b;
  return t;
}).join(' ');
writeFileSync(new URL('../api/_redes-servidores.js', import.meta.url), `// Generado por scripts/generar-redes-servidores.mjs (${unidos.length} tramos). No editar a mano.
// Redes: ${[...new Set(Object.values(REDES))].join(', ')}. Fuente: iptoasn.com (dominio público).
const DATOS = '${datos}';

const INICIOS = [];
const FINALES = [];
let fin = 0;
for (const t of DATOS.split(' ')) {
  const [hueco, largo] = t.split('.').map(x => parseInt(x, 36));
  INICIOS.push(fin + hueco);
  fin += hueco + largo;
  FINALES.push(fin);
}

/** ¿La IP es de un proveedor de servidores? Nadie navega desde ahí: es un robot. */
export function esIpDeServidor(ip) {
  const p = String(ip || '').replace(/^::ffff:/i, '').split('.');
  if (p.length !== 4 || p.some(x => !/^\\d{1,3}$/.test(x) || Number(x) > 255)) return false;
  const n = p.reduce((s, x) => s * 256 + Number(x), 0);
  let a = 0;
  let b = INICIOS.length - 1;
  while (a <= b) {
    const m = (a + b) >> 1;
    if (n < INICIOS[m]) b = m - 1;
    else if (n > FINALES[m]) a = m + 1;
    else return true;
  }
  return false;
}
`);
console.log(`${unidos.length} tramos`);
