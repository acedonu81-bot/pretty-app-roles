// Cuándo mandar al particular el correo que compara a los profesionales que
// pueden (ficha XDS 81,7, 30 nov 2026). Lógica pura para poder probarla.
//
// - Primera comparativa: en cuanto hay 2 disponibles, o 90 min después del
//   primero (si solo uno dice que sí, que no espere para siempre).
// - Si después se apuntan más: como mucho una actualización cada 24 h.
// - Un único recordatorio 24 h después de la última comparativa (12 h si el
//   evento es en menos de 7 días).
// - Nada si el particular ya contestó a alguno o el evento ya pasó.
//
// Reparto escalonado (4 dic 2026, ficha XDS 77,0), con su interruptor: la
// primera comparativa sale con 3 precios o, como tarde, 4 h 30 min después de
// crear la solicitud (el Premium ya ha recibido antes su correo propio).

export interface FilaComparativa {
  id: string;
  status: string;
  disponible_at: string | null;
  comparativa_at: string | null;
  comparativa_recordatorio_at: string | null;
}

export type Decision = { tipo: 'comparativa'; actualizacion: boolean; ids: string[] }
  | { tipo: 'recordatorio'; ids: string[] }
  | { tipo: 'nada'; motivo: string };

const MIN = 60_000;
const HORA = 60 * MIN;
export const ESPERA_PRIMERO_MS = 90 * MIN;
export const PRECIOS_ESCALONADO = 3;
export const ESPERA_MAX_ESCALONADO_MS = 4.5 * HORA;

const t = (s: string | null) => (s ? new Date(s).getTime() : NaN);

/** Fecha del evento (YYYY-MM-DD) → ms a medianoche de ese día, o null si no es fecha. */
export function msEvento(fecha: string | null): number | null {
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const ms = new Date(`${fecha}T23:59:59`).getTime();
  return Number.isFinite(ms) ? ms : null;
}

export function decidir(filas: FilaComparativa[], opts: { ahora: number; contesto: boolean; fecha: string | null; escalonado?: { creada: number } }): Decision {
  const { ahora, contesto, fecha, escalonado } = opts;
  if (contesto) return { tipo: 'nada', motivo: 'ya contestó' };
  const evento = msEvento(fecha);
  if (evento !== null && evento < ahora) return { tipo: 'nada', motivo: 'evento pasado' };

  const disp = filas.filter(f => f.status === 'disponible');
  if (!disp.length) return { tipo: 'nada', motivo: 'sin disponibles' };

  const enviadas = disp.map(f => t(f.comparativa_at)).filter(Number.isFinite);
  const ultima = enviadas.length ? Math.max(...enviadas) : null;
  const nuevos = disp.filter(f => !f.comparativa_at);

  if (nuevos.length) {
    if (ultima === null) {
      const primero = Math.min(...nuevos.map(f => t(f.disponible_at)).filter(Number.isFinite));
      const listo = escalonado
        ? disp.length >= PRECIOS_ESCALONADO || ahora - escalonado.creada >= ESPERA_MAX_ESCALONADO_MS
        : disp.length >= 2 || (Number.isFinite(primero) && ahora - primero >= ESPERA_PRIMERO_MS);
      if (listo) {
        return { tipo: 'comparativa', actualizacion: false, ids: nuevos.map(f => f.id) };
      }
      return { tipo: 'nada', motivo: 'esperando a más disponibles' };
    }
    if (ahora - ultima >= 24 * HORA) {
      return { tipo: 'comparativa', actualizacion: true, ids: nuevos.map(f => f.id) };
    }
  }

  if (ultima !== null && !disp.some(f => f.comparativa_recordatorio_at)) {
    const pronto = evento !== null && evento - ahora < 7 * 24 * HORA;
    if (ahora - ultima >= (pronto ? 12 : 24) * HORA) {
      return { tipo: 'recordatorio', ids: disp.map(f => f.id) };
    }
  }
  return { tipo: 'nada', motivo: 'no toca' };
}

/** "[Música: A, B] … evento de tipo Cumpleaños." → { estilos, tipo } */
export function leerDescripcion(desc: string | null): { estilos: string[]; tipo: string | null } {
  const d = desc ?? '';
  const musica = /\[Música: ([^\]]+)\]/.exec(d)?.[1];
  const tipo = /evento de tipo ([^.]+)\./.exec(d)?.[1]?.trim() ?? null;
  return { estilos: musica ? musica.split(',').map(s => s.trim()).filter(Boolean) : [], tipo };
}

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Géneros del profesional que encajan con lo que pide (por palabras: "Reggaetón y urbano" ↔ "Reggaetón"). */
export function generosQueEncajan(generos: string[] | null, estilos: string[]): string[] {
  if (!generos?.length || !estilos.length) return [];
  const palabras = new Set(estilos.flatMap(e => norm(e).split(/[\s,/]+|\by\b/)).filter(w => w.length > 3));
  return generos.filter(g => norm(g).split(/[\s/]+/).some(w => w.length > 3 && palabras.has(w))).slice(0, 4);
}
