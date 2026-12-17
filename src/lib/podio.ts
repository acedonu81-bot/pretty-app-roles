// Podio de los sets más escuchados en el directorio (10 nov 2026): el DJ con
// un set en el podio sube arriba del listado, por su mejor puesto, y su
// tarjeta lleva la medalla. El resto conserva el orden de compararDirectorio.

import { MARCOS_ID, PRUEBA_HASTA } from '@/lib/ficha3d';
import { GANADOR_CONCURSO_ID } from './concursoMadrid';

export type Puesto = 1 | 2 | 3;

/** Mejor puesto de cada DJ (un DJ puede tener dos sets en el podio). */
export function puestosPorDj(podio: { dj_user_id: string; puesto: Puesto }[]): Map<string, Puesto> {
  const m = new Map<string, Puesto>();
  for (const p of podio) {
    const prev = m.get(p.dj_user_id);
    if (!prev || p.puesto < prev) m.set(p.dj_user_id, p.puesto);
  }
  return m;
}

/** El set de cada DJ que se oye desde su ficha: el de mejor puesto. */
export function mejorSetPorDj<T extends { dj_user_id: string; puesto: Puesto }>(podio: T[]): Map<string, T> {
  const m = new Map<string, T>();
  for (const p of podio) {
    const prev = m.get(p.dj_user_id);
    if (!prev || p.puesto < prev.puesto) m.set(p.dj_user_id, p);
  }
  return m;
}

/** Sube a los del podio (1, 2, 3) sin tocar el orden relativo del resto. */
export function subirPodio<T>(lista: T[], idDe: (x: T) => string | null | undefined, puestos: Map<string, Puesto>): T[] {
  if (!puestos.size) return lista;
  const puesto = (x: T) => { const id = idDe(x); return (id && puestos.get(id)) || 4; };
  return lista
    .map((x, i) => ({ x, i, p: puesto(x) }))
    .sort((a, b) => a.p - b.p || a.i - b.i)
    .map(e => e.x);
}

/** Puesto mínimo garantizado: si `id` está por debajo, sube a `minimo`; si ya
 *  está más arriba (por escuchas), se queda donde está. */
export function asegurarPuesto<T>(lista: T[], idDe: (x: T) => string | null | undefined, id: string, minimo: number): T[] {
  const i = lista.findIndex(x => idDe(x) === id);
  if (i < minimo) return lista; // incluye -1: no está
  const copia = [...lista];
  const [x] = copia.splice(i, 1);
  copia.splice(minimo - 1, 0, x);
  return copia;
}

/** Luceral no baja del 5.º en DJs (decisión comercial, 10 dic 2026). */
export const LUCERAL_ID = '2bb17165-6215-4502-8a08-535270b47258';

/** Alvany Music: primera en las páginas de DJ de Madrid, que no llevan medallas. En el
 *  directorio manda el podio de escuchas: verla 1.ª con la etiqueta «Nº3» quedaba raro
 *  (decisión de Daniel, 12 dic 2026). */
export const ALVANY_ID = 'f131e147-b001-47d6-b2ca-7ad28badac20';

/** DJs con muy buenas fotos que Daniel quiere ver repartidos al bajar por la lista
 *  (12 dic 2026), por este orden: SAAD, deejayantuan, Jhosval Mix, Paflow Beats,
 *  DJ Angel La Esencia y MarcosKillerDJ. Pendiente: las DJs mujeres que indique Daniel. */
export const DESTACADOS_DJ = [
  '1752cf52-ee2e-4174-acd3-df844e033d71',
  '21c61d8b-a892-41ff-82e8-1d5cfef83413',
  '96e36800-9fda-4627-a81c-f19c73fc4088',
  '008087c7-ae91-403b-bc9d-8eb155447aa4',
  '869543a9-47a0-42c8-afc7-3f4bbf12c5bc',
  '1440f39d-bd72-46b8-8761-2b3b192a5875',
];

/** Orden comercial de DJs: el ganador del concurso no baja del 4.º, Luceral del 5.º y los
 *  destacados repartidos desde el 6.º, uno cada 5 puestos.
 *  Solo suben: quien ya esté por encima de su sitio se queda donde está. */
export function fijarDestacadosDj<T>(
  lista: T[],
  idDe: (x: T) => string | null | undefined,
  { alvanyPrimera = false } = {},
): T[] {
  let r = alvanyPrimera ? asegurarPuesto(lista, idDe, ALVANY_ID, 1) : lista;
  r = asegurarPuesto(r, idDe, GANADOR_CONCURSO_ID, 4);
  r = asegurarPuesto(r, idDe, LUCERAL_ID, 5);
  DESTACADOS_DJ.forEach((d, k) => { r = asegurarPuesto(r, idDe, d, 6 + k * 5); });
  // Al final para quedar de verdad en el 6.º; solo sube, nunca baja a nadie del top 5.
  // Prueba de la ficha 3D (hasta el 24 dic 2026): Marcos sube al 6.º para que se vea (el 3.º es del podio de escuchas, Alvany incluida).
  if (new Date() <= PRUEBA_HASTA) r = asegurarPuesto(r, idDe, MARCOS_ID, 6);
  return r;
}
