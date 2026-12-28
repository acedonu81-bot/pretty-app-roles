// Quién sale al buscar por ciudad desde un asistente de IA (28 dic 2026).
// Antes solo contaba el texto de la ciudad: en Torrejón de Ardoz salían 0 DJs
// con decenas de DJs a 20 km. Ahora los de cerca rellenan, igual que en el reparto de
// solicitudes (mismo radio, ver repartoCercania.ts).
import { claveLugar, distanciaKm, RADIO_MAX_KM, type Coords } from './repartoCercania.ts';

type ConLugar = { zone: string | null; city_ref: string | null; region: string | null; is_flash_active?: boolean | null };

export type Encontrado<P> = { p: P; km: number | null };

/** "España" no es una ciudad: se busca sin filtrar por sitio. */
export const esTodaEspana = (ciudad: string): boolean => ['', 'espana', 'toda espana'].includes(claveLugar(ciudad));

// Por palabras enteras: "Palma" no está en "Las Palmas".
const contiene = (texto: string, trozo: string) => !!trozo && ` ${texto} `.includes(` ${trozo} `);

function esDelSitio(p: ConLugar, sitio: string): boolean {
  if ([p.zone, p.city_ref].map(claveLugar).some(c => contiene(c, sitio) || contiene(sitio, c))) return true;
  // La comunidad, solo entera: "León" no es toda "Castilla y León".
  return contiene(sitio, claveLugar(p.region));
}

/**
 * Primero los de la ciudad (km null); en los huecos que queden, los que están a
 * menos de RADIO_MAX_KM, de más cerca a más lejos. `coords` va por claveLugar.
 */
export function elegirParaBusqueda<P extends ConLugar>(pros: P[], ciudad: string, coords: Map<string, Coords>, max: number): Encontrado<P>[] {
  const flashPrimero = (a: Encontrado<P>, b: Encontrado<P>) => Number(!!b.p.is_flash_active) - Number(!!a.p.is_flash_active);
  if (esTodaEspana(ciudad)) return pros.map(p => ({ p, km: null })).sort(flashPrimero).slice(0, max);

  const sitio = claveLugar(ciudad);
  const delSitio = pros.filter(p => esDelSitio(p, sitio)).map(p => ({ p, km: null })).sort(flashPrimero);
  const lugar = coords.get(sitio);
  // Una comunidad entera ("Andalucía") no tiene un "cerca".
  const esComunidad = pros.some(p => claveLugar(p.region) === sitio) && !pros.some(p => [p.zone, p.city_ref].map(claveLugar).includes(sitio));
  if (!lugar || esComunidad) return delSitio.slice(0, max);

  const ya = new Set(delSitio.map(x => x.p));
  const cerca = pros.filter(p => !ya.has(p)).flatMap(p => {
    const c = coords.get(claveLugar(p.zone)) ?? coords.get(claveLugar(p.city_ref));
    const km = c ? distanciaKm(lugar, c) : Infinity;
    return km <= RADIO_MAX_KM ? [{ p, km: Math.round(km) }] : [];
  }).sort((a, b) => a.km - b.km || flashPrimero(a, b));
  return [...delSitio, ...cerca].slice(0, max);
}
