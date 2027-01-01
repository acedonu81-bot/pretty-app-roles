// Cuándo mandar al particular el correo que compara a los profesionales que
// pueden (ficha XDS 81,7, 30 nov 2026). Lógica pura para poder probarla.
//
// - Primera comparativa: en cuanto hay 2 disponibles, o 90 min después del
//   primero (si solo uno dice que sí, que no espere para siempre).
// - Si después se apuntan más: como mucho una actualización cada 24 h.
// - Un único recordatorio 24 h después de la última comparativa (12 h si el
//   evento es en menos de 7 días).
// - Nada si el particular ya contestó a alguno o el evento ya pasó.
// - Si sigue sin contestar: segundo recordatorio y cierre, en cierreSolicitud.ts.
//
// Reparto escalonado (4 dic 2026, ficha XDS 77,0), con su interruptor. Desde el
// 18 dic 2026 (Daniel: "al que contesta antes hay que premiarle"): el PRIMERO
// que dice que sí sale solo y al momento, sea Premium o no (aviso_premium_at lo
// marca); los siguientes se comparan en un solo correo cuando hay 2 o ha pasado
// 1 h desde que contestó el primero de ellos.

export interface FilaComparativa {
  id: string;
  status: string;
  disponible_at: string | null;
  comparativa_at: string | null;
  comparativa_recordatorio_at: string | null;
  aviso_premium_at?: string | null;
}

export type Decision = { tipo: 'comparativa'; actualizacion: boolean; ids: string[] }
  | { tipo: 'recordatorio'; ids: string[] }
  | { tipo: 'nada'; motivo: string };

const MIN = 60_000;
const HORA = 60 * MIN;
export const ESPERA_PRIMERO_MS = 90 * MIN;
export const ESPERA_ESCALONADO_MS = 60 * MIN;

const t = (s: string | null) => (s ? new Date(s).getTime() : NaN);

/** Fecha del evento (YYYY-MM-DD) → ms a medianoche de ese día, o null si no es fecha. */
export function msEvento(fecha: string | null): number | null {
  if (!fecha || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return null;
  const ms = new Date(`${fecha}T23:59:59`).getTime();
  return Number.isFinite(ms) ? ms : null;
}

/** ¿La fiesta ya fue? El 30 dic salió un precio para un cumpleaños de 11 días antes. */
export function eventoPasado(fecha: string | null, ahora: number): boolean {
  const ms = msEvento(fecha);
  return ms !== null && ms < ahora;
}

export function decidir(filas: FilaComparativa[], opts: { ahora: number; contesto: boolean; fecha: string | null; escalonado?: boolean; recordarPrimero?: boolean }): Decision {
  const { ahora, contesto, fecha, escalonado } = opts;
  if (contesto) return { tipo: 'nada', motivo: 'ya contestó' };
  const evento = msEvento(fecha);
  if (eventoPasado(fecha, ahora)) return { tipo: 'nada', motivo: 'evento pasado' };

  const disp = filas.filter(f => f.status === 'disponible');
  if (!disp.length) return { tipo: 'nada', motivo: 'sin disponibles' };

  const enviadas = disp.map(f => t(f.comparativa_at)).filter(Number.isFinite);
  const ultima = enviadas.length ? Math.max(...enviadas) : null;
  const nuevos = disp.filter(f => !f.comparativa_at);

  // El primero ya le llegó solo: no es nuevo. Contarlo mandaba a las 24 h un «ya son 3» sin nadie nuevo (1 ene 2027).
  const sinVer = ultima === null ? nuevos : nuevos.filter(f => !f.aviso_premium_at);
  if (sinVer.length) {
    if (ultima === null && escalonado) {
      // El primero ya salió solo (aviso_premium_at); aquí van los demás.
      if (!disp.some(f => f.aviso_premium_at)) return { tipo: 'nada', motivo: 'el primero sale solo' };
      const resto = nuevos.filter(f => !f.aviso_premium_at);
      // Un solo precio: antes no se recordaba nunca (1 ene 2027).
      if (!resto.length) return tocaRecordar(disp, avisado(disp), evento, ahora, !!opts.recordarPrimero) ?? { tipo: 'nada', motivo: 'sin más disponibles' };
      const primeroResto = Math.min(...resto.map(f => t(f.disponible_at)).filter(Number.isFinite));
      if (resto.length >= 2 || (Number.isFinite(primeroResto) && ahora - primeroResto >= ESPERA_ESCALONADO_MS)) {
        return { tipo: 'comparativa', actualizacion: false, ids: resto.map(f => f.id) };
      }
      return { tipo: 'nada', motivo: 'esperando a más disponibles' };
    }
    if (ultima === null) {
      const primero = Math.min(...nuevos.map(f => t(f.disponible_at)).filter(Number.isFinite));
      const listo = disp.length >= 2 || (Number.isFinite(primero) && ahora - primero >= ESPERA_PRIMERO_MS);
      if (listo) {
        return { tipo: 'comparativa', actualizacion: false, ids: nuevos.map(f => f.id) };
      }
      return { tipo: 'nada', motivo: 'esperando a más disponibles' };
    }
    if (ahora - ultima >= 24 * HORA) {
      return { tipo: 'comparativa', actualizacion: true, ids: sinVer.map(f => f.id) };
    }
  }

  return tocaRecordar(disp, ultima, evento, ahora, true) ?? { tipo: 'nada', motivo: 'no toca' };
}

function tocaRecordar(disp: FilaComparativa[], ultima: number | null, evento: number | null, ahora: number, activo: boolean): Decision | null {
  if (!activo || ultima === null || disp.some(f => f.comparativa_recordatorio_at)) return null;
  const pronto = evento !== null && evento - ahora < 7 * 24 * HORA;
  return ahora - ultima >= (pronto ? 12 : 24) * HORA ? { tipo: 'recordatorio', ids: disp.map(f => f.id) } : null;
}

/** Cuándo le llegó al cliente el último precio, salga solo o en la comparativa. null si aún no le ha llegado ninguno. */
export function avisado(filas: { comparativa_at: string | null; aviso_premium_at?: string | null }[]): number | null {
  const ms = filas.flatMap(f => [t(f.comparativa_at), t(f.aviso_premium_at ?? null)]).filter(Number.isFinite);
  return ms.length ? Math.max(...ms) : null;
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
