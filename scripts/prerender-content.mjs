/**
 * Post-build content prerender.
 * Renders each static route's React component to real HTML (via the SSR
 * bundle built from src/entry-prerender.tsx) and injects it into the
 * corresponding dist/[path]/index.html created by prerender-meta.mjs.
 * Crawlers then see full page content instead of an empty SPA shell.
 *
 * Run after prerender-meta.mjs:
 *   vite build --ssr src/entry-prerender.tsx --outDir dist-ssr
 *   node scripts/prerender-content.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { profileHasRole, PAGINAS_REGION, paginaRegion, djsDeRegion, djsDePagina, regionIndexable } from './city-inventory.mjs';

// Copia de PHOTO_GATE_EXCEPTIONS (src/lib/constants.ts): perfiles sin foto que se publican igual.
const PHOTO_GATE_EXCEPTIONS = [];
const passesPhotoGate = p => !!p.photo_url || PHOTO_GATE_EXCEPTIONS.includes(p.user_id);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const APP = fs.readFileSync(path.join(ROOT, 'src', 'App.tsx'), 'utf8');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  const raw = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  for (const line of raw.split('\n')) {
    const m = line.match(/^([A-Z_]+)="?([^"]*)"?$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

// Mismo mapeo slug-categoría → roles-BD que ROLE_MAP en CityLanding.tsx —
// debe mantenerse en sincronía si ese mapeo cambia.
const ROLE_MAP = {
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

// Una sola query trae todos los perfiles activos; se filtra/ordena en memoria
// por ciudad+categoría al vuelo, igual que el hook useCityProfessionals hace
// en el navegador — evita miles de round-trips (una por cada una de las
// ~2.100 páginas ciudad×categoría).
async function fetchAllProfilesForPrerender() {
  try {
    const env = loadEnv();
    const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
    const anonKey = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!supabaseUrl || !anonKey) {
      console.warn('  ⚠ Sin credenciales Supabase: páginas ciudad/categoría se prerenderizan sin profesionales');
      return [];
    }
    const url = `${supabaseUrl}/rest/v1/profiles?select=user_id,display_name,photo_url,directorio_ok,bio,zone,city_ref,genres,role,roles,specialty,hourly_rate,is_flash_active,is_seed,audio_embed_url,audio_session_urls,sesion_tarjeta_url,portfolio_urls,score,is_verified,is_primary,created_at,subscription_tier,ficha3d_url,ficha3d_foto,ficha3d_off&role=neq.empresario&is_seed=eq.false&or=(is_public.is.null,is_public.eq.true)&limit=1000`;
    const res = await fetch(url, { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } });
    if (!res.ok) {
      console.warn('  ⚠ No se pudieron cargar profesionales para el prerender:', res.status);
      return [];
    }
    return await res.json();
  } catch (e) {
    console.warn('  ⚠ Fetch de profesionales para prerender omitido:', e.message);
    return [];
  }
}

function toSlug(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

// Ficha y orden: los de la página (src/lib/fichasCiudad.ts), que llegan con el bundle SSR.
const mapProfile = p => profDeFila(p);

// Reproduce la lógica de useCityProfessionals: hasta 6 profesionales de la
// ciudad (por score desc); si no hay ninguno, hasta 4 sugerencias nacionales.
function resolveProfilesForCity(allProfiles, ciudad, categorySlug) {
  const roles = ROLE_MAP[categorySlug] ?? ['dj'];
  // Mismo gate que gateNoPhoto en CityLanding.tsx: sin foto no se publica,
  // retroactivo desde el 16 sep 2026.
  const byRole = allProfiles.filter(p => profileHasRole(p, roles) && passesPhotoGate(p));
  // Página completa (/contratar-dj/madrid, 19 oct 2026): todos los DJs, también
  // los de pueblos con city_ref Madrid, uno por cuenta. Mismo criterio que
  // esPaginaCompleta y useCityProfessionals en CityLanding.tsx.
  if (categorySlug === 'dj' && ['Madrid', 'Barcelona'].includes(ciudad)) {
    const vistos = new Set();
    const todos = byRole
      .filter(p => (p.zone && p.zone.toLowerCase().includes(ciudad.toLowerCase())) || p.city_ref === ciudad)
      .sort((a, b) => (b.is_primary === true) - (a.is_primary === true) || (b.score ?? 0) - (a.score ?? 0))
      .filter(p => !vistos.has(p.user_id) && vistos.add(p.user_id))
      .slice(0, 80);
    if (todos.length) return { profs: ordenarFichas(todos).map(mapProfile), suggestions: [] };
  }
  const inCity = byRole
    .filter(p => p.zone && p.zone.toLowerCase().includes(ciudad.toLowerCase()))
    .sort((a, b) => (b.is_primary === true) - (a.is_primary === true) || (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 6);
  if (inCity.length > 0) {
    return { profs: ordenarFichas(inCity).map(mapProfile), suggestions: [] };
  }
  const suggestions = [...byRole].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 4);
  return { profs: [], suggestions: suggestions.map(mapProfile) };
}

// DJs de una página de región, igual que useCityProfessionals con `deRegion` en CityLanding.tsx.
function resolveRegion(allProfiles, pag) {
  const vistos = new Set();
  const region = ordenarFichas(djsDeRegion(allProfiles.filter(p => apareceEnRol(p, ['dj']) && passesPhotoGate(p)), pag)
    .sort((a, b) => (b.is_primary === true) - (a.is_primary === true) || (b.score ?? 0) - (a.score ?? 0))
    .filter(p => !vistos.has(p.user_id) && vistos.add(p.user_id)));
  const pagina = djsDePagina(region, pag);
  return { profs: pagina.map(mapProfile), suggestions: [], region: region.map(mapProfile), indexable: regionIndexable(pagina, pag) };
}

// Replica la selección de DirectorioPublico.fetchDirectorioProfiles: expande
// el dbRole a sus variantes, acepta el match por `role` singular o por el array
// `roles`, descarta perfiles sin nombre y ordena por score. Sin esto el HTML
// del directorio se servía sin un solo profesional ni enlace a /p/.
function resolveProfilesForDirectorio(allProfiles, dbRole) {
  // Mismos alias que lib/constants.ts (este script es .mjs y no importa TS;
  // si se toca ROLE_ALIASES hay que reflejarlo aqui).
  const dbRoles = dbRole === 'staff' ? ['staff', 'camarero']
    : dbRole === 'makeup' ? ['makeup', 'peluqueria']
    : [dbRole];
  return allProfiles
    .filter(p => p.display_name
      && (dbRoles.includes(p.role) || (Array.isArray(p.roles) && p.roles.some(r => dbRoles.includes(r))))
      // Mismo gate que fetchDirectorioProfiles (DirectorioPublico.tsx), sin
      // foto no se publica — retroactivo desde el 16 sep 2026. Sin este
      // filtro, el conjunto prerenderizado no coincidía 1:1 con el que trae
      // el fetch en vivo, y React Query siempre acababa repintando el grid
      // al llegar la respuesta real — CLS 0.07 medido en producción el 11
      // sep 2026, aunque initialData ya estuviera bien inyectado.
      && passesPhotoGate(p))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 60);
  // Sin mapProfile: ese mapeo es para CityLanding (renombra user_id→id y
  // zone→city). DirectorioPublico consume las filas tal cual vienen de
  // Supabase, así que transformarlas rompería las tarjetas.
}

// Routes que nunca deben prerenderizarse con contenido (app privada / auth)
const SKIP = new Set(['/auth', '/dashboard', '/admin-beta', '/baja-emails', '/solicitud-confirmada', '/pedir', '/acceso', '/responder', '/valorar', '/confirmar-evento', '/acuerdo-cerrado', '/eliminar-cuenta', '/invitaciones/crear', '/invitaciones/pedir', '/invitaciones/ultimo-paso']);
// Invitaciones de pago: sin el interruptor no existen (src/invitaciones/activo.ts).
if (process.env.VITE_INVITACIONES !== '1') { SKIP.add('/invitaciones'); SKIP.add('/invitaciones/cumpleanos'); SKIP.add('/condiciones-invitaciones'); }

// name → archivo de página, desde los lazy imports de App.tsx
const componentFiles = new Map();
for (const m of APP.matchAll(/const (\w+) = lazy\(\(\) => import\("\.\/pages\/(\w+)"\)\)/g)) {
  componentFiles.set(m[1], `${m[2]}.tsx`);
}
for (const m of APP.matchAll(/^import (\w+) from ["']\.\/pages\/(\w+)["'];?$/gm)) {
  componentFiles.set(m[1], `${m[2]}.tsx`);
}

// path → component name, desde las <Route> de App.tsx (solo rutas estáticas)
const routes = [];
for (const m of APP.matchAll(/<Route path="([^"]+)" element={<(\w+)/g)) {
  const [, routePath, name] = m;
  if (routePath.includes(':') || routePath.includes('*')) continue;
  if (SKIP.has(routePath)) continue;
  const file = componentFiles.get(name);
  // OccasionLanding se registra más abajo con su roleSlug, que hace falta para
  // saber si la categoría tiene inventario. Si se añadiera también aquí, la
  // ruta se prerenderizaría dos veces y ganaría esta versión sin roleSlug,
  // marcando como noindex páginas que sí tienen profesionales.
  if (file && file !== 'OccasionLanding.tsx') routes.push({ routePath, file });
}

// La home ("/") usa `element={isNative ? <NativeRootRedirect /> : <Landing />}`
// (App.tsx) para saltar la landing dentro de la app de iOS — el regex de arriba
// exige `element={<Componente` y nunca matchea un ternario, así que "/" se
// quedaba fuera de `routes` y el crawler (isNative siempre false en Node) veía
// el shell vacío en vez de Landing. Confirmado 22 sep 2026 con auditoría GEO:
// curl a xpeak.es/ devolvía <div id="root"></div>, 473 bytes de body.
if (!routes.some(r => r.routePath === '/')) {
  routes.push({ routePath: '/', file: componentFiles.get('Landing') });
}

// Rutas dinámicas /contratar-:categoria/:ciudad → CityLanding. StaticRouter
// soporta cualquier location string, así que basta con expandir cada
// combinación real (misma fuente que prerender-meta.mjs) y apuntarlas todas
// al mismo componente.
function extractObjectLiteral(filePath, exportName) {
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
  // Alias post-objeto tipo "CATEGORY_DATA.animadores = CATEGORY_DATA.animador;"
  const aliasRe = new RegExp(`${exportName}\\.(\\w+)\\s*=\\s*${exportName}\\.(\\w+);`, 'g');
  for (const m of src.slice(end + 1).matchAll(aliasRe)) {
    obj[m[1]] = obj[m[2]];
  }
  return obj;
}

// CATEGORIES (CityLanding.tsx) es la fuente real que consume el componente en
// runtime, sin restricción de ciudades — a diferencia de CATEGORY_DATA.cities
// (CategoryLanding.tsx) que es solo una lista curada corta para /contratar-X
// sin ciudad. Solo se generan combinaciones cuya ruta /contratar-X/:ciudad
// esté realmente registrada en App.tsx (evita prerenderizar 404s).
const CITY_CATEGORIES = extractObjectLiteral(path.join(ROOT, 'src', 'pages', 'CityLanding.tsx'), 'CATEGORIES');
const CITIES = extractObjectLiteral(path.join(ROOT, 'src', 'pages', 'CityLanding.tsx'), 'CITIES');
const routedCitySlugs = [...APP.matchAll(/<Route path="\/contratar-([a-z-]+)\/:ciudad"/g)].map(m => m[1]);
let dynamicCount = 0;
for (const catSlug of routedCitySlugs) {
  if (!CITY_CATEGORIES[catSlug]) continue;
  for (const citySlug of Object.keys(CITIES)) {
    routes.push({ routePath: `/contratar-${catSlug}/${citySlug}`, file: 'CityLanding.tsx', routePattern: `/contratar-${catSlug}/:ciudad` });
    dynamicCount++;
  }
}
// Páginas de región entera (Andalucía, Galicia) y Torrejón: no son una ciudad de CITIES. Torrejón se
// quedaba fuera y se publicaba vacía (31 dic 2026).
for (const [slug, pag] of Object.entries(PAGINAS_REGION)) {
  if (pag.regional || !CITIES[slug]) routes.push({ routePath: `/contratar-dj/${slug}`, file: 'CityLanding.tsx', routePattern: '/contratar-dj/:ciudad' });
}
console.log(`  → ${dynamicCount} rutas ciudad/categoría dinámicas añadidas al prerender de contenido`);

// Rutas de ocasión /:ocasion/contratar-:rol → OccasionLanding. Se leen de
// ROLES_POR_OCASION (OccasionLanding.tsx) y se registran como rutas explícitas
// en App.tsx, así que todas existen y no generan 404s.
const OCC_ROLES = extractObjectLiteral(path.join(ROOT, 'src', 'pages', 'OccasionLanding.tsx'), 'ROLES_POR_OCASION');
let occCount = 0;
for (const [occSlug, roleSlugs] of Object.entries(OCC_ROLES)) {
  for (const roleSlug of roleSlugs) {
    const routePath = `/${occSlug}/contratar-${roleSlug}`;
    if (!APP.includes(`path="${routePath}"`)) continue; // solo rutas realmente registradas
    // roleSlug se guarda para poder comprobar más abajo si esa categoría tiene
    // profesionales: sin inventario la página es solo plantilla y va a noindex.
    routes.push({ routePath, file: 'OccasionLanding.tsx', roleSlug });
    occCount++;
  }
}
console.log(`  → ${occCount} rutas ocasión/rol añadidas al prerender de contenido`);

// Rutas de directorio /directorio/:rol → DirectorioPublico. Finitas (un slug
// por rol en ROLE_CONFIG), a diferencia de /p/:slug que depende de perfiles
// reales en Supabase y no se prerenderiza.
const ROLE_CONFIG = extractObjectLiteral(path.join(ROOT, 'src', 'pages', 'DirectorioPublico.tsx'), 'ROLE_CONFIG');
let dirCount = 0;
for (const roleSlug of Object.keys(ROLE_CONFIG)) {
  routes.push({ routePath: `/directorio/${roleSlug}`, file: 'DirectorioPublico.tsx', routePattern: '/directorio/:rol' });
  dirCount++;
}
console.log(`  → ${dirCount} rutas de directorio/rol añadidas al prerender de contenido`);

// Rutas de eventos /socials/:slug → SocialEvent. Igual que /p/:slug, depende
// de datos reales en Supabase — se resuelven con la misma consulta que
// prerender-meta.mjs ya hace para generar la ruta con sus meta tags.
const socialEvents = [];
try {
  const env = loadEnv();
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const anonKey = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && anonKey) {
    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch(
      `${supabaseUrl}/rest/v1/dance_socials?select=id,event_name,style,city,venue,event_date,description,link_url,user_id&event_date=gte.${today}&order=event_date.asc&limit=500`,
      { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` } }
    );
    if (res.ok) {
      const events = await res.json();
      for (const e of events) {
        const slug = `${toSlug(e.event_name)}-${e.id.slice(0, 8)}`;
        const routePath = `/socials/${slug}`;
        routes.push({ routePath, file: 'SocialEvent.tsx', routePattern: '/socials/:slug' });
        socialEvents.push({ routePath, event: e });
      }
    }
  }
} catch (e) {
  console.warn('  ⚠ No se pudieron cargar eventos para el prerender de /socials/:slug:', e.message);
}
console.log(`  → ${socialEvents.length} rutas de evento añadidas al prerender de contenido`);

// Tablón /novedades: su lista también sale de Supabase. Mismas columnas que pide
// Novedades.tsx. Si falla no aborta: se queda la lista sencilla de prerender-meta.mjs.
let novedades = [];
try {
  const env = loadEnv();
  const supabaseUrl = env.SUPABASE_URL || env.VITE_SUPABASE_URL;
  const anonKey = env.SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (supabaseUrl && anonKey) {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/comunicados?select=id,titulo,cuerpo,imagen_url,video_url,cta_texto,cta_url,categoria,tipo,fijado,created_at,comentarios_on,encuesta_pregunta,encuesta_opciones,encuesta_cierra_at&publico=eq.true&order=created_at.desc&limit=200`,
      { headers: { apikey: anonKey, Authorization: `Bearer ${anonKey}` }, signal: AbortSignal.timeout(15000) }
    );
    if (res.ok) novedades = await res.json();
    else console.warn('  ⚠ No se pudieron cargar las novedades para el prerender:', res.status);
  }
} catch (e) {
  console.warn('  ⚠ Prerender de /novedades omitido:', e.message);
}
console.log(`  → ${novedades.length} novedades para el tablón /novedades`);

// Shims mínimos de navegador para componentes que los tocan durante el render
const memStorage = () => {
  const s = new Map();
  return {
    getItem: (k) => (s.has(k) ? s.get(k) : null),
    setItem: (k, v) => s.set(k, String(v)),
    removeItem: (k) => s.delete(k),
    clear: () => s.clear(),
    key: (i) => [...s.keys()][i] ?? null,
    get length() { return s.size; },
  };
};
globalThis.localStorage ??= memStorage();
globalThis.sessionStorage ??= memStorage();
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });

const { renderPage, ordenarFichas, profDeFila, apareceEnRol } = await import(path.join(ROOT, 'dist-ssr', 'entry-prerender.js'));

const allProfiles = await fetchAllProfilesForPrerender();
console.log(`  → ${allProfiles.length} profesionales cargados para resolver contenido de páginas ciudad/categoría`);

let ok = 0, failed = 0, missing = 0;
const failures = [];
for (const { routePath, file, routePattern, roleSlug: occRoleSlug } of routes) {
  const htmlFile = routePath === '/'
    ? path.join(DIST, 'index.html')
    : path.join(DIST, routePath.slice(1), 'index.html');
  if (!fs.existsSync(htmlFile)) { missing++; continue; }
  // Sin la lista el componente pinta una caja vacía y borraría la de prerender-meta.mjs.
  if (routePath === '/novedades' && !novedades.length) continue;
  try {
    let preloadedProfiles;
    let preloadedSocialEvent;
    if (file === 'CityLanding.tsx') {
      const catSlug = routePattern.split('/contratar-')[1]?.split('/')[0];
      const citySlug = routePath.split('/').pop();
      const cityInfo = CITIES[citySlug];
      const pagRegion = paginaRegion(catSlug, citySlug);
      if (pagRegion) {
        preloadedProfiles = resolveRegion(allProfiles, pagRegion);
      } else if (cityInfo && catSlug) {
        preloadedProfiles = resolveProfilesForCity(allProfiles, cityInfo.ciudad, catSlug);
      }
    }
    // /contratar-dj (8 nov 2026): la página nacional lista los DJs reales. Mismo
    // criterio que useDjsNacional (components/DjNacionalBloques.tsx): rol dj, foto,
    // una vez por cuenta, hasta 300, ordenados por perfil principal y score.
    // La de boda también es nacional desde el 22 dic 2026 (DjBodaNacional en DjOcasionMadrid.tsx).
    if ((file === 'CategoryLanding.tsx' && routePath === '/contratar-dj') || routePath === '/boda/contratar-dj') {
      const vistos = new Set();
      const djs = allProfiles
        .filter(p => profileHasRole(p, ROLE_MAP.dj ?? ['dj']) && passesPhotoGate(p))
        .sort((a, b) => (b.is_primary === true) - (a.is_primary === true) || (b.score ?? 0) - (a.score ?? 0))
        .filter(p => !vistos.has(p.user_id) && vistos.add(p.user_id))
        .slice(0, 300);
      preloadedProfiles = { profs: djs.map(p => ({ ...mapProfile(p), ciudadRef: p.city_ref ?? null })), suggestions: [] };
    }
    let preloadedDirectorio;
    if (file === 'DirectorioPublico.tsx') {
      const roleSlug = routePath.split('/').pop();
      const cfg = ROLE_CONFIG[roleSlug];
      if (cfg?.dbRole) preloadedDirectorio = resolveProfilesForDirectorio(allProfiles, cfg.dbRole);
    }
    // Las páginas ocasión×categoría no inyectan datos al HTML (no listan
    // fichas), pero sí necesitan saber si su categoría tiene inventario para
    // decidir el noindex de más abajo.
    if (file === 'OccasionLanding.tsx' && occRoleSlug) {
      const cfg = ROLE_CONFIG[occRoleSlug];
      if (cfg?.dbRole) preloadedDirectorio = resolveProfilesForDirectorio(allProfiles, cfg.dbRole);
    }
    // DJ para boda, empresa, fiesta privada y cumpleaños (25 nov 2026): son páginas
    // propias con los DJs de Madrid y su precio (components/DjOcasionMadrid.tsx, que
    // lee __PRERENDER_PROFILES__ con useCityProfessionals). Mismo criterio que
    // /contratar-dj/madrid. Si se añade una ocasión en DJ_OCASIONES, añadirla aquí.
    if (file === 'OccasionLanding.tsx' && occRoleSlug === 'dj'
      && ['evento-empresa', 'fiesta-privada', 'cumpleanos', 'comunion'].includes(routePath.split('/')[1])) {
      preloadedProfiles = resolveProfilesForCity(allProfiles, 'Madrid', 'dj');
    }
    // Mismas páginas de DJ por ocasión pero de Barcelona (17 dic 2026): mismos perfiles
    // que /contratar-dj/barcelona.
    if (file === 'DjOcasionBarcelona.tsx') {
      preloadedProfiles = resolveProfilesForCity(allProfiles, 'Barcelona', 'dj');
    }
    if (file === 'SocialEvent.tsx') {
      const found = socialEvents.find(se => se.routePath === routePath);
      const organizer = found ? allProfiles.find(p => p.user_id === found.event.user_id) : null;
      preloadedSocialEvent = found ? { ...found.event, organizer_name: organizer?.display_name ?? null } : null;
    }
    const { html, headScripts } = await renderPage(file, routePath, routePattern, preloadedProfiles, preloadedSocialEvent, preloadedDirectorio,
      routePath === '/novedades' ? novedades : undefined);
    let doc = fs.readFileSync(htmlFile, 'utf8');
    // Sustituye el shell vacío (incluido el texto oculto legacy) por contenido real
    doc = doc.replace(/<div id="root">[\s\S]*?<\/div>\s*(?=<\/body>|\n\s*<\/body>)/, `<div id="root">${html}</div>\n  `);

    // Hidratación sin round-trip: los mismos perfiles que acabamos de pintar en
    // el HTML viajan también como JSON, y DirectorioPublico los usa como
    // initialData de react-query (ver el `__PRERENDER_DIRECTORIO__` que ya leía
    // allí). Sin esto el navegador tenía que descargar supabase-vendor.js
    // (190 KB) y volver a pedir por red exactamente los datos que ya venían
    // dentro del documento: medido en móvil 4G, la cadena crítica llegaba a
    // 3,7 s porque la query no arrancaba hasta ~2,4 s.
    //
    // El JSON se escapa antes de incrustarlo: viene de la BD (nombres y bios
    // que escribe cualquier profesional), así que un "</script>" en una bio
    // cerraría la etiqueta y el resto del texto se ejecutaría como HTML. Se
    // neutraliza `<` y los separadores de línea Unicode que rompen literales JS.
    if (preloadedDirectorio?.length) {
      const payload = JSON.stringify(preloadedDirectorio)
        .replace(/</g, '\\u003c')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
      const tag = `<script>window.__PRERENDER_DIRECTORIO__=${payload}</script>`;
      // Antes del <script type="module"> del bundle, no pegado a </head>: Vite
      // inserta el suyo al final del head, as\u00ed que un replace de '</head>'
      // dejar\u00eda el dato por detr\u00e1s. Hoy dar\u00eda igual (los m\u00f3dulos ES se ejecutan
      // tras parsear el documento), pero depender de ese matiz es fr\u00e1gil: si el
      // bundle pasara a cargarse de otro modo, React arrancar\u00eda sin el dato y
      // volver\u00eda a pedirlo por red, justo lo que este bloque evita.
      const bundleTag = doc.match(/<script type="module"[^>]*><\/script>/);
      doc = bundleTag
        ? doc.replace(bundleTag[0], `${tag}\n    ${bundleTag[0]}`)
        : doc.replace('</head>', `  ${tag}\n  </head>`);
    }
    // Lo mismo para las páginas de contratar: sus profesionales viajan como dato para que al
    // arrancar React no desaparezcan y vuelvan (ver src/lib/datosPagina.ts). La bio se
    // recorta: en la tarjeta solo se ven dos líneas y así pesa la mitad.
    if (preloadedProfiles?.profs?.length) {
      const corta = p => (p.bio && p.bio.length > 180 ? { ...p, bio: `${p.bio.slice(0, 180)}…` } : p);
      const datos = { ruta: routePath, profs: preloadedProfiles.profs.map(corta),
        ...(preloadedProfiles.region ? { region: preloadedProfiles.region.map(corta) } : {}) };
      const json = JSON.stringify(datos).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
      doc = doc.replace('</head>', () => `  <script>window.__DATOS_PAGINA__=${json}</script>\n  </head>`);
    }
    if (routePath === '/novedades') {
      const json = JSON.stringify(novedades).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
      doc = doc.replace('</head>', () => `  <script>window.__NOVEDADES__=${json}</script>\n  </head>`);
    }
    // Una página ciudad×categoría sin profesionales renderiza "Aún no hay":
    // es thin content y no debe indexarse. index.html trae un robots global
    // "index, follow" que Helmet no puede sustituir en el HTML servido, así
    // que se reescribe aquí. Mismo criterio de inventario que usa
    // scripts/update-sitemap.mjs para excluirla del sitemap.
    // Mismo criterio para el directorio de categoría: sin un solo profesional
    // la página promete un listado y sirve un estado vacío. Medido el 3 sep
    // 2026, 5 categorías (mago, animador, azafata, photo-booth, diseno-grafico)
    // se indexaban con cero perfiles. Vuelve a indexarse sola en cuanto entra
    // inventario, porque la condición se evalúa en cada build.
    //
    // Y para las páginas ocasión×categoría (/boda/contratar-dj), que son 100%
    // plantilla: medido el mismo día, /boda/contratar-dj y /boda/contratar-
    // fotografo solo difieren en 20 líneas (título, descripción y canonical),
    // con el cuerpo idéntico palabra por palabra. Son 26 clones que arrastran
    // la evaluación de calidad del dominio; sin perfiles del rol no aportan
    // nada propio, así que se despublican hasta que haya inventario.
    const sinInventario =
      (file === 'CityLanding.tsx' && (!(preloadedProfiles?.profs?.length) || preloadedProfiles.indexable === false)) ||
      (file === 'DirectorioPublico.tsx' && !preloadedDirectorio?.length) ||
      (file === 'OccasionLanding.tsx' && !preloadedDirectorio?.length);
    if (sinInventario) {
      doc = doc.replace(
        /<meta name="robots" content="index, follow"\s*\/>/,
        '<meta name="robots" content="noindex, follow" />'
      );
    }
    // JSON-LD y demás scripts de Helmet que aún no estén en el head
    if (headScripts && !doc.includes(headScripts.slice(0, 120))) {
      doc = doc.replace('</head>', `${headScripts}\n</head>`);
    }
    // Coherencia de autor: los artículos de blog declaran author Person:Daniel
    // en su JSON-LD, así que su <meta author> global "XPEAK" contradice esa
    // señal E-E-A-T. Alinéala a la persona en las rutas de blog; el resto del
    // sitio conserva la marca como autor.
    if (routePath.startsWith('/blog/')) {
      doc = doc.replace(
        /<meta name="author" content="XPEAK"\s*\/>/,
        '<meta name="author" content="Daniel, Fundador de XPEAK" />'
      );
      // Blogs con BlogAnswerBox ("Respuesta rápida") declaran esas clases CSS —
      // les añadimos SpeakableSpecification para que asistentes de voz
      // (Google Assistant) puedan leer la respuesta directamente.
      if (doc.includes('xpeak-speakable-answer') && !doc.includes('SpeakableSpecification')) {
        const speakable = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          url: `https://xpeak.es${routePath}`,
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: ['.xpeak-speakable-question', '.xpeak-speakable-answer'],
          },
        });
        doc = doc.replace('</head>', `<script type="application/ld+json">${speakable}</script>\n</head>`);
      }
    }
    // ItemList de /directorio/dj (20 dic 2026): sale del propio HTML ya renderizado, así que
    // lleva las mismas fichas y en el mismo orden que ve el visitante (podio, Luceral,
    // destacados), sin duplicar esa lógica aquí. Solo nombre, enlace y foto reales.
    if (routePath === '/directorio/dj' && !doc.includes('"@type":"ItemList"')) {
      const decod = (t) => t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
      const vistos = new Set();
      const items = [];
      const re = /<a href="\/p\/([^"]+)" class="block relative aspect-card-photo[^>]*>[\s\S]*?<img src="([^"]+)" alt="([^"]*)"/g;
      let m;
      while ((m = re.exec(doc)) && items.length < 30) {
        if (vistos.has(m[1]) || !m[3].trim()) continue;
        vistos.add(m[1]);
        items.push({ '@type': 'ListItem', position: items.length + 1, url: `https://xpeak.es/p/${decod(m[1])}`, name: decod(m[3]).trim(), image: decod(m[2]) });
      }
      if (items.length >= 3) {
        // Los nombres los edita cada profesional: se escapan <, > y & (y los separadores de línea
        // Unicode) para que un nombre con «</script>» no cierre la etiqueta, y el reemplazo va con
        // función para que un «$» del nombre no se lea como patrón de String.replace.
        const ld = JSON.stringify({ '@context': 'https://schema.org', '@type': 'ItemList', name: 'DJs para eventos en España', numberOfItems: items.length, itemListElement: items })
          .replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026')
          .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
        doc = doc.replace('</head>', () => `<script type="application/ld+json">${ld}</script>\n</head>`);
      }
    }
    // Los estilos de las invitaciones van en su propio trozo: sin enlazarlos aquí, la página ya
    // escrita se ve descolocada hasta que arranca el JavaScript (29 dic 2026).
    const ESTILOS = { '/invitaciones': ['comun', 'venta', 'Portada'], '/invitaciones/cumpleanos': ['comun', 'Portada', 'InvitacionesCumple'], '/condiciones-invitaciones': ['comun'] }[routePath];
    if (ESTILOS) {
      const css = fs.readdirSync(path.join(DIST, 'assets'));
      const enlaces = ESTILOS.map(n => {
        const a = css.find(x => x.startsWith(`${n}-`) && x.endsWith('.css'));
        if (!a) throw new Error(`Falta el estilo ${n} para ${routePath}`);
        return `<link rel="stylesheet" crossorigin href="/assets/${a}">`;
      });
      doc = doc.replace('</head>', () => `${enlaces.join('\n')}\n</head>`);
    }
    fs.writeFileSync(htmlFile, doc);
    ok++;
  } catch (e) {
    failed++;
    failures.push(`${routePath} (${file}): ${e.message?.slice(0, 120)}`);
  }
}

console.log(`Prerender content: ${ok} páginas con HTML real, ${failed} fallidas, ${missing} sin archivo dist`);
if (failures.length) {
  console.log('Fallos (se quedan como shell SPA):');
  for (const f of failures.slice(0, 20)) console.log('  -', f);
}
if (ok === 0) {
  console.error('ERROR: ninguna página prerenderizada con contenido');
  process.exit(1);
}

// El bundle SSR importa src/integrations/supabase/client.ts, cuyo cliente usa
// autoRefreshToken: true — en Node eso arranca un setInterval que nunca se
// limpia y deja el event loop vivo indefinidamente aunque el script ya haya
// terminado su trabajo (visto en la práctica: 2388 páginas ok, proceso nunca
// sale). Salida explícita para no depender de que Node cierre el loop solo.
process.exit(0);
