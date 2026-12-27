/**
 * Inventario de ciudades — fuente única para decidir qué páginas
 * ciudad×categoría son indexables.
 *
 * Una página /contratar-<cat>/<ciudad> solo entra en el sitemap si existe al
 * menos un profesional cuyo `zone` case con esa ciudad. El resto sigue siendo
 * accesible (no se rompe ningún enlace) pero sale del sitemap y se marca
 * noindex desde CityLanding.tsx, porque una página que dice "Aún no hay"
 * enseña a Google que el dominio publica páginas vacías.
 *
 * `zone` es texto libre introducido por el usuario ("madrid", "Madrid, España",
 * "A Coruña", "españa"), así que hay que normalizar antes de comparar.
 *
 * IMPORTANTE: matchesCity() replica la semántica de la consulta que hace
 * useCityProfessionals() en CityLanding.tsx:
 *   .ilike('zone', `%${cityData.ciudad}%`)
 * es decir, substring case-insensitive contra el NOMBRE de la ciudad (con
 * acentos), no contra el slug. Si esto se desincroniza, el sitemap y la página
 * discrepan: prometeríamos ciudades vacías o esconderíamos ciudades con gente.
 */

import fs from 'node:fs';

// Páginas de DJ por región (22 dic 2026): también cuentan los DJs de las ciudades a menos
// de 150 km, que ya reciben esas solicitudes. Misma lógica que src/lib/paginasRegion.ts.
const REGIONES = JSON.parse(fs.readFileSync(new URL('../src/data/regionesDj.json', import.meta.url), 'utf8'));
export const PAGINAS_REGION = Object.fromEntries(REGIONES.regiones.flatMap(r =>
  Object.entries(r.paginas).map(([slug, p]) => [slug, { ...p, region: r.nombre, todas: r.todas }])));
const esDeCiudad = (p, ciudad) => p.city_ref === ciudad || (p.zone ?? '').toLowerCase().includes(ciudad.toLowerCase());
export const paginaRegion = (cat, slug) => (cat === 'dj' && Object.hasOwn(PAGINAS_REGION, slug) ? PAGINAS_REGION[slug] : null);
// Una ficha oculta (directorio_ok = false) no sale en la web: tampoco cuenta aquí.
export const djsDeRegion = (djs, pag) => djs.filter(p => p.directorio_ok !== false && pag.todas.some(c => esDeCiudad(p, c)));
export function djsDePagina(todos, pag) {
  if (pag.regional) return todos;
  const propios = todos.filter(p => esDeCiudad(p, pag.ciudad));
  return [...propios, ...pag.cerca.flatMap(c => todos.filter(p => !propios.includes(p) && esDeCiudad(p, c)))];
}
/** Sin DJs propios, la página solo se indexa con un mínimo de DJs cerca. */
export function regionIndexable(djsPagina, pag) {
  if (pag.regional || djsPagina.some(p => esDeCiudad(p, pag.ciudad))) return djsPagina.length > 0;
  return djsPagina.length >= REGIONES.minimoCerca;
}

/**
 * Lee un objeto literal exportado desde un .tsx sin compilarlo.
 * (misma implementación que usaba prerender-content.mjs, movida aquí para que
 * sitemap y prerender compartan una sola definición de CITIES)
 */
export function extractObjectLiteral(filePath, exportName) {
  const src = fs.readFileSync(filePath, 'utf8');
  const marker = `export const ${exportName}`;
  const markerIdx = src.indexOf(marker);
  if (markerIdx === -1) throw new Error(`${marker} not found in ${filePath}`);
  const braceStart = src.indexOf('{', src.indexOf('=', markerIdx));
  let depth = 0, end = -1;
  for (let i = braceStart; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') { depth--; if (depth === 0) { end = i; break; } }
  }
  if (end === -1) throw new Error(`Unbalanced braces reading ${exportName}`);
  // eslint-disable-next-line no-eval
  const obj = eval(`(${src.slice(braceStart, end + 1)})`);
  const aliasRe = new RegExp(`${exportName}\\.(\\w+)\\s*=\\s*${exportName}\\.(\\w+);`, 'g');
  for (const m of src.slice(end + 1).matchAll(aliasRe)) {
    obj[m[1]] = obj[m[2]];
  }
  return obj;
}

/** Quita acentos y pasa a minúsculas para comparar sin depender de tildes. */
function fold(s) {
  return (s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

/**
 * Zonas que no son una ciudad concreta y por tanto no acreditan inventario
 * en ninguna: un profesional con zone "España" no hace indexable a Soria.
 */
const NON_CITY_ZONES = new Set(['espana', 'spain', 'nacional', 'toda espana', 'remoto', 'online', '']);

export function isNonCityZone(zone) {
  return NON_CITY_ZONES.has(fold(zone));
}

/**
 * ¿El `zone` de un perfil corresponde a esta ciudad?
 * Mismo criterio que el .ilike('%ciudad%') de CityLanding.tsx.
 */
export function matchesCity(zone, cityName) {
  if (isNonCityZone(zone)) return false;
  const z = fold(zone);
  const c = fold(cityName);
  if (!z || !c) return false;
  return z.includes(c);
}

/**
 * Categorías → roles de `profiles`. Debe permanecer sincronizado con
 * ROLE_MAP de src/pages/CityLanding.tsx.
 */
export const ROLE_MAP = {
  dj: ['dj'], camareros: ['camarero', 'staff'], fotografo: ['media'], staff: ['staff', 'promotor'],
  catering: ['catering'], maquillaje: ['makeup'], peluqueria: ['peluqueria'], promotores: ['promotor'],
  'disco-movil': ['disco-movil', 'dj'], vestuario: ['vestuario', 'staff'], azafata: ['azafata'],
  bailarin: ['bailarin'], 'grupo-musical': ['grupo-musical'],
  humorista: ['humorista'], monologo: ['humorista'], monologos: ['humorista'],
  mago: ['mago'], animador: ['animador'], animadores: ['animador'],
  payaso: ['payaso'], payasos: ['payaso'], speaker: ['speaker'],
  'photo-booth': ['photo-booth'], 'food-truck': ['food-truck'], 'tecnico-sonido': ['tecnico'], 'alquiler-equipos': ['alquiler'],
  'locales-eventos': ['local_eventos'],
};

/**
 * Conjunto de slugs de ciudad con al menos un profesional real.
 *
 * @param profiles  filas de `profiles` (necesitan `zone`)
 * @param cities    { slug: { ciudad } } — el CITIES de CityLanding.tsx
 * @returns Set<string> de slugs indexables
 */
/**
 * ¿Hay inventario para esta combinación ciudad×categoría?
 * La página /contratar-<cat>/<ciudad> filtra por ciudad Y por los roles de la
 * categoría, así que una ciudad con un bailarín no hace indexable su página de
 * DJs. Decidir solo por ciudad dejaría URLs en el sitemap que renderizan
 * "Aún no hay" — justo el thin content que queremos evitar.
 */
/**
 * ¿Este perfil ejerce alguno de estos roles? Mira el array `roles` ADEMAS del
 * `role` singular: un segundo rol se guarda ahí, y comprobar solo `role`
 * dejaba fuera del sitemap las páginas de ese rol (4 sep 2026: la única
 * azafata tenía role='staff', roles=['staff','azafata'], así que ninguna
 * página de azafatas llegaba a publicarse).
 *
 * Debe coincidir con el filtro de CityLanding.tsx / DirectorioPublico.tsx: si
 * se desincronizan, se publican URLs que renderizan vacías o se ocultan
 * páginas que sí tienen inventario.
 */
export function profileHasRole(p, roles) {
  if (roles.includes(p.role)) return true;
  return Array.isArray(p.roles) && p.roles.some(r => roles.includes(r));
}

export function hasInventory(profiles, cityName, categorySlug) {
  // Mismo fallback que CityLanding.tsx: `ROLE_MAP[categorySlug] ?? ['dj']`.
  // Las categorías sin mapeo consultan el rol 'dj', así que su página solo
  // tiene contenido si hay un DJ en la ciudad.
  const roles = ROLE_MAP[categorySlug] ?? ['dj'];
  return profiles.some(p => matchesProfileCity(p, cityName) && profileHasRole(p, roles));
}

/**
 * ¿Este perfil cuenta como inventario de esta ciudad?
 *
 * Por su zona literal (el pueblo que escribió) o por su city_ref, la ciudad
 * grande de referencia que le asigna la BD. Sin lo segundo, quien vive en un
 * pueblo no acredita inventario en ninguna parte: una profesional de Benidorm
 * no contaba para Alicante y su página nunca se generaba.
 */
export function matchesProfileCity(profile, cityName) {
  if (matchesCity(profile.zone, cityName)) return true;
  const ref = profile.city_ref;
  if (!ref) return false;
  return fold(ref) === fold(cityName);
}

export function citiesWithInventory(profiles, cities) {
  const withInventory = new Set();
  for (const [slug, info] of Object.entries(cities)) {
    const cityName = info?.ciudad;
    if (!cityName) continue;
    if (profiles.some(p => matchesCity(p.zone, cityName))) withInventory.add(slug);
  }
  return withInventory;
}

/**
 * Fecha del contenido real de una página ciudad×categoría: el `updated_at` más
 * reciente de los profesionales que muestra. El lastmod de la plantilla hace
 * que las miles de páginas compartan fecha cada vez que se toca el componente,
 * y Google acaba ignorando la señal. Devuelve null si no hay inventario.
 */
export function contentDate(profiles, cityName, categorySlug) {
  const roles = ROLE_MAP[categorySlug] ?? ['dj'];
  let latest = null;
  for (const p of profiles) {
    if (!matchesProfileCity(p, cityName) || !profileHasRole(p, roles)) continue;
    const d = p.updated_at ? String(p.updated_at).slice(0, 10) : null;
    if (d && (!latest || d > latest)) latest = d;
  }
  return latest;
}
