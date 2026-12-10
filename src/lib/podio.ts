// Podio de los sets más escuchados en el directorio (10 nov 2026): el DJ con
// un set en el podio sube arriba del listado, por su mejor puesto, y su
// tarjeta lleva la medalla. El resto conserva el orden de compararDirectorio.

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
