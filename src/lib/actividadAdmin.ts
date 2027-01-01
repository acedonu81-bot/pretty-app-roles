// Actividad del panel admin (1 ene 2027). La base guarda una fila por profesional avisado, así que
// una sola petición salía repetida. Aquí se juntan y los estados se dicen en español.

export interface FilaActividad {
  tipo: string;
  cuando: string;
  quien: string;
  detalle: string | null;
  contacto: string | null;
  ref: string;
  pendiente: boolean;
  que_pide?: string | null;
  cuando_evento?: string | null;
  user_id?: string | null;
}

export type Agrupada<T extends FilaActividad> = T & { filas: T[] };

const esSolicitud = (f: FilaActividad) => f.tipo.startsWith('solicitud');

/** Misma petición = mismo cliente, contacto, fecha del evento y texto. */
export const clavePeticion = (f: Pick<FilaActividad, 'quien' | 'contacto' | 'cuando_evento' | 'que_pide'>): string =>
  [f.quien, f.contacto ?? '', f.cuando_evento ?? '', f.que_pide ?? ''].join('|');

/** La envió un particular con el formulario (no un organizador con cuenta). */
export const esDeParticular = (f: FilaActividad): boolean =>
  esSolicitud(f) ? /cliente particular|\[particular\]/i.test(f.que_pide ?? '') : f.tipo === 'alta' && f.detalle === 'particular';

/**
 * Todas canceladas = la canceló el cliente. Si solo lo están algunas, a esos profesionales se les
 * pasó el turno y la petición sigue viva con otros.
 */
export const canceladaEntera = (filas: { detalle: string | null }[]): boolean =>
  filas.length > 0 && filas.every(f => estaCancelada(f.detalle));

/** «cancelled|probando»: el motivo que dio el cliente al cancelar va detrás del estado (1 ene 2027). */
const MOTIVO_CANCELAR: Record<string, string> = {
  probando: 'estaba probando', cambio_planes: 'cambio de planes', ya_tengo: 'ya tiene a alguien',
  sin_respuesta: 'no le contestaba nadie', otro: 'otro motivo',
};
export const estaCancelada = (detalle: string | null): boolean => detalle?.split('|')[0] === 'cancelled';
export const textoCancelada = (filas: { detalle: string | null }[]): string => {
  const motivo = filas.map(f => MOTIVO_CANCELAR[f.detalle?.split('|')[1] ?? '']).find(Boolean);
  return motivo ? `cancelada: ${motivo}` : 'cancelada';
};

const ESTADOS: [string[], string][] = [
  [['confirmed', 'completed', 'aceptada'], 'aceptada'],
  [['disponible'], 'disponible'],
  [['sin responder'], 'sin responder'],
  [['rechazada'], 'no puede'],
  [['cancelled'], 'se pasó el turno'],
];

/** «2 sin responder · 1 disponible»; con un solo profesional, solo el estado. */
export function resumenEstado(filas: { detalle: string | null }[]): string {
  if (canceladaEntera(filas)) return textoCancelada(filas);
  const cuenta = new Map<string, number>();
  for (const { detalle } of filas) {
    const texto = ESTADOS.find(([claves]) => claves.includes(detalle?.split('|')[0] ?? ''))?.[1] ?? detalle ?? 'sin estado';
    cuenta.set(texto, (cuenta.get(texto) ?? 0) + 1);
  }
  const orden = ESTADOS.map(e => e[1]);
  return [...cuenta].sort((a, b) => orden.indexOf(a[0]) - orden.indexOf(b[0]))
    .map(([texto, n]) => filas.length === 1 ? texto : `${n} ${texto}`).join(' · ');
}

/** Texto de una alta: «pending» no dice nada a quien lo lee. */
export const textoAlta = (detalle: string | null): string | null =>
  detalle === 'particular' ? null : detalle === 'pending' ? 'registro sin terminar' : detalle;

/** Una línea por petición, en el sitio de su fila más reciente; lo demás queda igual. */
export function juntarPeticiones<T extends FilaActividad>(items: T[]): Agrupada<T>[] {
  const grupos = new Map<string, Agrupada<T>>();
  const salida: Agrupada<T>[] = [];
  for (const f of items) {
    const clave = esSolicitud(f) ? clavePeticion(f) : null;
    const grupo = clave === null ? undefined : grupos.get(clave);
    if (!grupo) {
      const nuevo = { ...f, filas: [f] };
      salida.push(nuevo);
      if (clave !== null) grupos.set(clave, nuevo);
      continue;
    }
    grupo.filas.push(f);
    if (f.cuando > grupo.cuando) grupo.cuando = f.cuando;
    // Mientras alguien tenga que contestar, sigue pendiente: nada que espere deja de verse.
    if (f.pendiente && !grupo.pendiente) { grupo.pendiente = true; grupo.tipo = f.tipo; }
  }
  for (const g of grupos.values()) g.detalle = resumenEstado(g.filas);
  return salida;
}
