import datos from '@/data/andalucia.json';

// Páginas de DJ de Andalucía (22 dic 2026). Cada ciudad enseña primero a sus DJs
// y después a los de las ciudades a menos de 150 km, porque el reparto ya les manda
// a ellos esas solicitudes (RADIO_MAX_KM en _shared/repartoCercania.ts). Nada de DJs
// que no recibirían la petición. Los textos y las ciudades viven en data/andalucia.json,
// que también leen los scripts de prerender y sitemap (scripts/city-inventory.mjs).

export type PaginaAndalucia = {
  ciudad: string; cerca: string[]; titulo: string; desc: string; intro: string; lema: string;
  tituloPropio: string; propio: { t: string; d: string }[];
};

const PAGINAS = datos.paginas as Record<string, PaginaAndalucia>;
export const CIUDADES_ANDALUCIA = datos.todas;
export const MINIMO_CERCA = datos.minimoCerca;
export const SLUG_REGION = 'andalucia';

export const paginaAndalucia = (categoria: string, slug: string): PaginaAndalucia | null =>
  categoria === 'dj' && Object.prototype.hasOwnProperty.call(PAGINAS, slug) ? PAGINAS[slug] : null;

export const enlacesAndalucia = (menos: string) =>
  Object.entries(PAGINAS).filter(([slug]) => slug !== menos).map(([slug, p]) => ({ slug, ciudad: p.ciudad }));

type ConSitio = { zone?: string | null; city_ref?: string | null };
export const esDeCiudad = (p: ConSitio, ciudad: string) =>
  p.city_ref === ciudad || (p.zone ?? '').toLowerCase().includes(ciudad.toLowerCase());

/** Los DJs de la página, primero los de la ciudad y luego los de las ciudades cercanas. */
export function djsDePagina<T extends ConSitio>(todos: T[], pag: PaginaAndalucia): T[] {
  if (pag.ciudad === 'Andalucía') return todos;
  const propios = todos.filter(p => esDeCiudad(p, pag.ciudad));
  return [...propios, ...pag.cerca.flatMap(c => todos.filter(p => !propios.includes(p) && esDeCiudad(p, c)))];
}
