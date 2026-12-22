/**
 * Escribe src/data/ciudadesConOferta.json: por oficio, las ciudades con al menos un
 * profesional público. Lo usan los enlaces "por ciudad" de CategoryLanding y CityLanding
 * para que nunca lleven a una página vacía (noindex) y para que toda página del sitemap
 * reciba enlaces: el 22 dic 2026 había 126 con uno o ninguno.
 *
 * Corre ANTES de `vite build`. Mismo criterio que resolveProfilesForCity en
 * prerender-content.mjs, que es quien pone el noindex: por la zona escrita y, solo en las
 * páginas completas de DJ (Madrid y Barcelona), también por city_ref. Si Supabase falla se queda el JSON que ya está en git: una lista
 * de ayer vale; una lista vacía borraría los enlaces.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractObjectLiteral, profileHasRole, matchesProfileCity, ROLE_MAP, PAGINAS_REGION, djsDeRegion, djsDePagina, regionIndexable } from './city-inventory.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data', 'ciudadesConOferta.json');
// Los alias (animadores, payasos, monologos) redirigen o repiten la forma principal.
const DJ_COMPLETA = ['Madrid', 'Barcelona'];
const ALIAS = new Set(['animadores', 'payasos', 'monologos']);

/** { oficio: [[slug, nombre], ...] }, primero las ciudades con más profesionales. */
export function ciudadesPorOficio(profiles, cities) {
  const djs = profiles.filter(p => profileHasRole(p, ['dj']));
  const out = {};
  for (const [cat, roles] of Object.entries(ROLE_MAP)) {
    if (ALIAS.has(cat)) continue;
    const filas = [];
    for (const [slug, info] of Object.entries(cities)) {
      if (!info?.ciudad) continue;
      const pag = cat === 'dj' && Object.hasOwn(PAGINAS_REGION, slug) ? PAGINAS_REGION[slug] : null;
      const enCiudad = p => profileHasRole(p, roles) && ((p.zone ?? '').toLowerCase().includes(info.ciudad.toLowerCase())
        || (cat === 'dj' && DJ_COMPLETA.includes(info.ciudad) && matchesProfileCity(p, info.ciudad)));
      const n = profiles.filter(enCiudad).length;
      const hay = pag ? regionIndexable(djsDePagina(djsDeRegion(djs, pag), pag), pag) : n > 0;
      if (!hay) continue;
      filas.push([slug, info.ciudad, n]);
    }
    filas.sort((a, b) => b[2] - a[2] || a[1].localeCompare(b[1], 'es'));
    if (filas.length) out[cat] = filas.map(([slug, nombre]) => [slug, nombre]);
  }
  return out;
}

function credenciales() {
  const env = { ...process.env };
  const f = path.join(ROOT, '.env');
  if (fs.existsSync(f)) {
    for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
      const m = l.match(/^([A-Z_]+)="?([^"]*)"?$/);
      if (m) env[m[1]] ??= m[2];
    }
  }
  return { url: env.SUPABASE_URL || env.VITE_SUPABASE_URL, key: env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY };
}

async function main() {
  const { url, key } = credenciales();
  if (!url || !key) return console.warn('  ⚠ ciudades-con-oferta: sin credenciales, se usa la lista guardada');
  try {
    const res = await fetch(`${url}/rest/v1/profiles?select=user_id,zone,city_ref,role,roles,photo_url&role=not.in.%28empresario,pending%29&is_seed=eq.false&or=(is_public.is.null,is_public.eq.true)&limit=1000`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const datos = ciudadesPorOficio((await res.json()).filter(p => p.photo_url), extractObjectLiteral(path.join(ROOT, 'src', 'pages', 'CityLanding.tsx'), 'CITIES'));
    if (!datos.dj?.length) throw new Error('ninguna ciudad con DJ, algo va mal');
    fs.writeFileSync(OUT, `${JSON.stringify(datos, null, 1).replace(/\[\n\s+("[^"]+"),\n\s+("[^"]+")\n\s+\]/g, '[$1, $2]')}\n`);
    console.log(`  → ciudadesConOferta.json: ${Object.values(datos).flat().length} combinaciones oficio/ciudad`);
  } catch (e) {
    console.warn(`  ⚠ ciudades-con-oferta: ${e.message}. Se usa la lista guardada`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
