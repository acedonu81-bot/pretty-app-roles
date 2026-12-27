import datos from '@/data/regionesDj.json';

// Páginas de DJ por región (22 dic 2026: Andalucía y Valencia; 23 dic: Barcelona y Madrid; 25 dic: Galicia). Cada ciudad enseña primero
// a sus DJs y después a los de las ciudades a menos de 150 km, porque el reparto ya les manda
// a ellos esas solicitudes (RADIO_MAX_KM en _shared/repartoCercania.ts). Nada de DJs
// que no recibirían la petición. Los textos y las ciudades viven en data/regionesDj.json,
// que también leen los scripts de prerender y sitemap (scripts/city-inventory.mjs).
// Para añadir una región basta con sus datos ahí, su tema y sus fotos (components/ciudades).

type DatosPagina = {
  ciudad: string; cerca: string[]; titulo: string; desc: string; intro: string; lema: string;
  tituloPropio: string; propio: { t: string; d: string }[]; regional?: boolean;
  cambio?: string; // día en que cambió la página: es su lastmod mínimo en el sitemap
};
type Region = { nombre: string; todas: string[]; enlaces: { slug: string; ciudad: string }[]; paginas: Record<string, DatosPagina> };
/** `region` y `todas`: nombre de la región y ciudades de las que se piden DJs. */
export type PaginaRegion = DatosPagina & { region: string; todas: string[] };

const REGIONES = datos.regiones as unknown as Region[];
const PAGINAS: Record<string, PaginaRegion> = Object.fromEntries(REGIONES.flatMap(r =>
  Object.entries(r.paginas).map(([slug, p]) => [slug, { ...p, region: r.nombre, todas: r.todas }])));
export const SLUGS_REGION = Object.keys(PAGINAS);

export const paginaRegion = (categoria: string, slug: string): PaginaRegion | null =>
  categoria === 'dj' && Object.prototype.hasOwnProperty.call(PAGINAS, slug) ? PAGINAS[slug] : null;

export function enlacesRegion(slug: string): { slug: string; ciudad: string }[] {
  const r = REGIONES.find(x => slug in x.paginas);
  if (!r) return [];
  return [...Object.entries(r.paginas).map(([s, p]) => ({ slug: s, ciudad: p.ciudad })), ...r.enlaces].filter(e => e.slug !== slug);
}

type ConSitio = { zone?: string | null; city_ref?: string | null };
export const esDeCiudad = (p: ConSitio, ciudad: string) =>
  p.city_ref === ciudad || (p.zone ?? '').toLowerCase().includes(ciudad.toLowerCase());

/** Los DJs de la página, primero los de la ciudad y luego los de las ciudades cercanas. */
export function djsDePagina<T extends ConSitio>(todos: T[], pag: PaginaRegion): T[] {
  if (pag.regional) return todos;
  const propios = todos.filter(p => esDeCiudad(p, pag.ciudad));
  return [...propios, ...pag.cerca.flatMap(c => todos.filter(p => !propios.includes(p) && esDeCiudad(p, c)))];
}
