import { ciudadesConOferta, siguientes } from '@/lib/ciudadesConOferta';

// Enlaces internos por oficio (auditoría SEO, 1 ene 2027). 99 páginas abiertas seguían fuera
// de Google, mientras 1 de cada 10 enlaces internos iba a páginas de ciudad vacías (noindex).
// Regla: con profesionales en la ciudad, a su página; sin ellos, a la de toda España.
export type Enlace = { href: string; texto: string };

export const OFICIOS: Record<string, string> = {
  dj: 'DJs', 'disco-movil': 'Discos móviles', 'grupo-musical': 'Grupos musicales', camareros: 'Camareros',
  fotografo: 'Fotógrafos', catering: 'Catering', maquillaje: 'Maquillaje', peluqueria: 'Peluquería',
  staff: 'Staff', azafata: 'Azafatas', promotores: 'Promotores', vestuario: 'Estilistas', bailarin: 'Bailarines',
  mago: 'Magos', animador: 'Animadores', humorista: 'Humoristas', speaker: 'Presentadores', 'photo-booth': 'Photo booth',
  'food-truck': 'Food trucks', 'tecnico-sonido': 'Técnicos de sonido', 'alquiler-equipos': 'Alquiler de equipos',
};

export const tieneOferta = (oficio: string, ciudad: string) => ciudadesConOferta(oficio).some(c => c.slug === ciudad);

// El primero que encaja manda: lo concreto va antes que lo general.
const OFICIO_DEL_ARTICULO: [RegExp, string][] = [
  [/disco-movil/, 'disco-movil'], [/camarero|barman|personal-extra/, 'camareros'], [/fotogra|videografo/, 'fotografo'],
  [/food-truck/, 'food-truck'], [/catering/, 'catering'], [/maquilla/, 'maquillaje'], [/peluquer/, 'peluqueria'],
  [/azafata|personal-de-imagen/, 'azafata'], [/promotor|rrpp/, 'promotores'], [/estilista/, 'vestuario'],
  [/bailarin/, 'bailarin'], [/mago/, 'mago'], [/animador|animacion/, 'animador'], [/humorista/, 'humorista'],
  [/speaker|presentador|maestro-de-ceremonias/, 'speaker'], [/photo-?booth/, 'photo-booth'],
  [/tecnico-de-sonido/, 'tecnico-sonido'], [/alquilar-equipo/, 'alquiler-equipos'], [/staff|contratar-personal/, 'staff'],
  [/grupo-musical|cantante|saxofonista|cuarteto|musica-/, 'grupo-musical'], [/(^|-)djs?(-|$)/, 'dj'],
];
export const oficioDeArticulo = (slug: string): string | null => {
  const s = slug.replace(/^\/blog\//, '');
  return OFICIO_DEL_ARTICULO.find(([r]) => r.test(s))?.[1] ?? null;
};

// Páginas por ocasión que existen (las mismas de OccasionLanding; lo vigila enlacesOficio.test).
const OCASIONES: [RegExp, string, string, string[]][] = [
  [/boda|nupcial/, 'boda', 'para bodas', ['dj', 'fotografo', 'catering', 'food-truck', 'camareros', 'grupo-musical', 'disco-movil', 'animador']],
  [/comuni/, 'comunion', 'para comuniones', ['animador', 'mago', 'catering']],
  [/empresa|corporativo/, 'evento-empresa', 'para empresas', ['dj', 'fotografo', 'catering', 'food-truck', 'camareros', 'speaker']],
  [/cumpleanos/, 'cumpleanos', 'para cumpleaños', ['dj', 'fotografo', 'catering', 'animador', 'mago']],
  [/privad/, 'fiesta-privada', 'para fiestas privadas', ['dj', 'fotografo', 'catering', 'food-truck', 'camareros', 'animador', 'disco-movil']],
];
export const PAGINAS_OCASION = OCASIONES.flatMap(([, o, , oficios]) => oficios.map(x => `/${o}/contratar-${x}`));

const GRUPO_BODA: Enlace = { href: '/blog/grupo-musical-para-boda-precio', texto: 'Cuánto cuesta un grupo musical para una boda' };
const DJ_FIESTA_BCN: Enlace = { href: '/fiesta-privada/contratar-dj/barcelona', texto: 'DJ para fiestas privadas en Barcelona' };

const GUIAS: Record<string, Enlace[]> = {
  dj: [
    { href: '/blog/como-contratar-un-dj', texto: 'Cómo contratar un DJ' },
    { href: '/blog/10-errores-contratar-dj-boda', texto: '10 errores al contratar el DJ de tu boda' },
    { href: '/blog/dj-para-bodas-vs-discoteca', texto: 'DJ de boda o DJ de discoteca' },
  ],
  'disco-movil': [GRUPO_BODA],
  'grupo-musical': [GRUPO_BODA, { href: '/blog/saxofonista-precio-espana', texto: 'Cuánto cuesta un saxofonista' }],
  fotografo: [{ href: '/blog/fotografo-boda-granada', texto: 'Fotógrafo de boda en Granada' }, { href: '/blog/fotografo-boda-murcia', texto: 'Fotógrafo de boda en Murcia' }],
  maquillaje: [{ href: '/blog/maquillaje-eventos-barcelona', texto: 'Maquillaje para eventos en Barcelona' }],
  azafata: [{ href: '/blog/precio-azafatas-alicante', texto: 'Cuánto cuestan las azafatas en Alicante' }],
  staff: [{ href: '/blog/organizar-evento-empresa-paso-a-paso', texto: 'Organizar un evento de empresa, paso a paso' }],
  camareros: [{ href: '/blog/organizar-evento-empresa-paso-a-paso', texto: 'Organizar un evento de empresa, paso a paso' }],
  catering: [{ href: '/checklist-evento-empresa', texto: 'Lista para no olvidar nada en un evento de empresa' }],
  vestuario: [{ href: '/blog/estilista-de-boda-que-incluye', texto: 'Qué incluye un estilista de boda' }],
  bailarin: [{ href: '/blog/bailarines-para-eventos', texto: 'Bailarines para eventos' }],
  humorista: [{ href: '/blog/humorista-cena-empresa-como-elegir', texto: 'Cómo elegir humorista para una cena de empresa' }],
  speaker: [{ href: '/blog/organizar-evento-empresa-paso-a-paso', texto: 'Organizar un evento de empresa, paso a paso' }],
};

/** Guías que acompañan a la página de un oficio en una ciudad. */
export const guiasDeOficio = (oficio: string, ciudad?: string): Enlace[] => [
  ...(ciudad === 'barcelona' && (oficio === 'dj' || oficio === 'disco-movil') ? [DJ_FIESTA_BCN] : []),
  ...(GUIAS[oficio] ?? []),
];

/** Enlaces al pie de un artículo: su ciudad, su ocasión, toda España, ciudades hermanas y guías. */
export function enlacesDeArticulo(slug: string, turno = 0): Enlace[] {
  const s = slug.replace(/^\/blog\//, '');
  const oficio = oficioDeArticulo(s);
  const ocasion = OCASIONES.find(([r]) => r.test(s));
  const out: Enlace[] = [];
  if (oficio) {
    const nombre = OFICIOS[oficio];
    const todas = ciudadesConOferta(oficio);
    const junto = s.replace(/-/g, '');
    const suya = todas.find(c => junto.endsWith(c.slug) || s.split('-').includes(c.slug));
    const resto = todas.filter(c => c !== suya);
    if (suya) out.push({ href: `/contratar-${oficio}/${suya.slug}`, texto: `${nombre} en ${suya.name}` });
    // Quien busca DJ en una ciudad también puede querer la discomóvil de allí.
    if (oficio === 'dj' && suya && tieneOferta('disco-movil', suya.slug)) out.push({ href: `/contratar-disco-movil/${suya.slug}`, texto: `Discos móviles en ${suya.name}` });
    if (oficio === 'dj' && suya?.slug === 'madrid') out.push({ href: '/contratar-dj/torrejon-de-ardoz', texto: 'DJs en Torrejón de Ardoz' });
    if (ocasion?.[3].includes(oficio)) out.push({ href: `/${ocasion[1]}/contratar-${oficio}`, texto: `${nombre} ${ocasion[2]}` });
    out.push({ href: `/contratar-${oficio}`, texto: `${nombre} en toda España` });
    // Cada artículo empieza en una ciudad distinta: así todas reciben enlaces.
    const otras = resto.length ? siguientes(resto, -1, resto.length) : [];
    for (let k = 0; k < Math.min(5, otras.length); k++) {
      const c = otras[(turno * 5 + k) % otras.length];
      out.push({ href: `/contratar-${oficio}/${c.slug}`, texto: `${nombre} en ${c.name}` });
    }
    out.push(...guiasDeOficio(oficio, suya?.slug));
  }
  if (/boda/.test(s)) out.push(GRUPO_BODA);
  if (/barcelona/.test(s) || /fiesta-privada/.test(s)) out.push(DJ_FIESTA_BCN);
  const vistos = new Set([slug.startsWith('/blog/') ? slug : `/blog/${s}`]);
  return out.filter(e => !vistos.has(e.href) && vistos.add(e.href));
}
