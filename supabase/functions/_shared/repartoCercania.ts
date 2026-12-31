// Reparto de la solicitud del particular por cercanía (30 nov 2026).
// Antes solo se comparaba el texto del lugar con la ciudad del profesional y
// el estilo excluía a los DJs sin géneros: 5 de 11 solicitudes en 60 días no
// llegaron a nadie (boda en Benicàssim con DJs en Castellón a 15 km).

export const RADIO_MAX_KM = 150;

/** Premium = tier business (y los antiguos premium/agency/elite), como src/lib/ventajasPlan.ts. */
export const esPremium = (tier: string | null | undefined) => ['business', 'premium', 'agency', 'elite'].includes(tier ?? '');

/**
 * Filtro PostgREST de perfiles que ofrecen alguno de los oficios: el principal
 * (role) o cualquiera de su lista (roles). Hasta el 3 dic 2026 solo se miraba
 * role y los oficios extra nunca recibían solicitudes (Djjaf, disco móvil).
 */
export const filtroOficios = (oficios: string[]): string =>
  oficios.flatMap(r => [`role.eq.${r}`, `roles.cs.{${r}}`]).join(',');

/** Oficio con el que le llega la solicitud: su principal si es de los pedidos; si no, el primero de su lista que lo sea. */
export const oficioPedido = (p: { role: string; roles?: string[] | null }, pedidos: string[]): string | null =>
  pedidos.includes(p.role) ? p.role : (pedidos.find(r => (p.roles ?? []).includes(r)) ?? null);

/**
 * Ficha visible en el directorio. Desde el 28 dic 2026 las ocultas (is_public =
 * false: vacías, retiradas o sin pagar) no entran en el reparto (decisión de
 * Daniel): el cliente no puede ver la ficha de quien le contesta.
 */
export const visibleEnDirectorio = (p: { is_public?: boolean | null }): boolean => p.is_public !== false;

/** Sin entrar en XPEAK estos días, las solicitudes le llegan el último (31 dic 2026, Daniel). */
export const DIAS_INACTIVO = 60;

export type Coords = { lat: number; lng: number };

/** Clave de búsqueda de un lugar: minúsculas, sin tildes ni "(Provincia)". */
export const claveLugar = (s: string | null | undefined): string =>
  String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\(.*?\)/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim();

export function distanciaKm(a: Coords, b: Coords): number {
  const R = 6371, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export type Candidato = {
  user_id: string;
  coincideTexto: boolean;    // su ciudad/zona coincide con el lugar escrito
  coords: Coords | null;     // de su ciudad (o zona, o región)
  nivelEstilo: number;       // 2 encaja, 1 sin estilos puestos, 0 no encaja
  premium?: boolean;         // plan Premium: le llega antes que a nadie (dentro del radio)
  ritmo: number;             // proporción de solicitudes que contesta (0,5 sin historial)
  ignora?: boolean;          // dejó sin contestar sus 2 últimas solicitudes: al final de la cola
  inactivo?: boolean;        // lleva DIAS_INACTIVO sin entrar: el último de todos
  azar: number;              // desempate
  viajaFuera?: boolean;      // marcó en Ajustes que se desplaza fuera de su comunidad
};

const kmAlEvento = (c: Candidato, lugar: Coords | null): number | null =>
  // Misma ciudad cuenta como 0 km aunque no sepamos sus coordenadas.
  c.coincideTexto ? 0 : lugar && c.coords ? distanciaKm(lugar, c.coords) : null;

/** Misma ciudad o a menos de RADIO_MAX_KM del evento. */
export const esDeLaZona = (c: Candidato, lugar: Coords | null): boolean => {
  const km = kmAlEvento(c, lugar);
  return km !== null && km <= RADIO_MAX_KM;
};

/**
 * Candidatos dentro de la zona: misma ciudad o a menos de RADIO_MAX_KM.
 * Fuera los que dicen claramente otro estilo (nivel 0), salvo Premium: desde el
 * 3 dic 2026 a Premium le llega "sí o sí" (decisión de Daniel).
 */
function enZona(cands: Candidato[], lugar: Coords | null): { c: Candidato; km: number | null }[] {
  return cands.filter(c => (c.nivelEstilo > 0 || !!c.premium) && esDeLaZona(c, lugar))
    .map(c => ({ c, km: kmAlEvento(c, lugar) }));
}

/**
 * Premium de la zona que va al final de la cola por dejar sin contestar sus 2
 * últimas solicitudes. Se les avisa de que han perdido la prioridad y de cómo
 * recuperarla (3 dic 2026): pagan por ir primero y tienen que saberlo.
 */
export const premiumSinPrioridad = (cands: Candidato[], lugar: Coords | null): string[] =>
  enZona(cands, lugar).filter(x => x.c.premium && x.c.ignora).map(x => x.c.user_id);

/**
 * Elige a quién mandar la solicitud.
 * - Los de la misma ciudad y los que están a menos de RADIO_MAX_KM del evento.
 * - Después, en los huecos que queden, los de más lejos que se desplazan fuera
 *   de su comunidad (11 dic 2026). Nunca por delante de uno de la zona.
 * - Los que dicen claramente otro estilo (nivel 0) nunca, salvo Premium.
 * - Quien lleva DIAS_INACTIVO sin entrar va detrás de todos, también de los de fuera: sigue
 *   recibiendo si sobra sitio, y al volver a entrar recupera el suyo. Premium no: paga por ir primero.
 * - Orden: los que dejaron sin contestar sus 2 últimas solicitudes, al final
 *   (aunque sean Premium, y se les avisa); luego Premium primero; luego encaja
 *   el estilo > sin estilos > otro estilo; luego cercanía; luego los que contestan.
 */
export function elegirDestinatarios(cands: Candidato[], lugar: Coords | null, max: number): { user_id: string; km: number | null }[] {
  const locales = enZona(cands, lugar);
  const deFuera = cands.filter(c => c.viajaFuera && c.nivelEstilo > 0 && !esDeLaZona(c, lugar))
    .map(c => ({ c, km: kmAlEvento(c, lugar), fuera: true }));
  const pool = [...locales.map(x => ({ ...x, fuera: false })), ...deFuera];
  // Cercanía por tramos de 25 km: dentro del tramo manda quien contesta.
  const dormido = (c: Candidato) => !!c.inactivo && !c.premium;
  const tramo = (k: number | null) => Math.floor((k ?? 0) / 25);
  return pool
    .sort((a, b) => (Number(dormido(a.c)) - Number(dormido(b.c)))
      || (Number(a.fuera) - Number(b.fuera))
      || (Number(!!a.c.ignora) - Number(!!b.c.ignora))
      || (Number(!!b.c.premium) - Number(!!a.c.premium))
      || (b.c.nivelEstilo - a.c.nivelEstilo)
      || (tramo(a.km) - tramo(b.km))
      || (b.c.ritmo - a.c.ritmo)
      || (a.c.azar - b.c.azar))
    .slice(0, max)
    .map(x => ({ user_id: x.c.user_id, km: x.km === null ? null : Math.round(x.km) }));
}
