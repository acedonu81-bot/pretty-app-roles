// Reparto escalonado de las solicitudes de particulares (4 dic 2026, ficha XDS
// 77,0, decisión de Daniel). Lógica pura para poder probarla; la usan
// particular-solicitud (al crear) y particular-reparto (cron).
//
// - Máximo 5 profesionales que pueden contestar.
// - Minuto 0: solo el Premium. A las 2 h (antes 30 min; 11 dic 2026), los demás
//   hasta completar 5, y su correo les dice que un Premium la recibió antes.
// - Si el cliente pulsa "Me interesa" al Premium antes de esas 2 h, a los
//   demás no les llega. Si el Premium dice que no puede, salen ya.
// - El plazo no se escribe en textos para usuarios: así se puede cambiar.
// - Relevo: el que no contesta en 2 h pierde el hueco y entra el siguiente.
//   El reloj corre también de noche (Daniel, 4 dic).
// Con el interruptor 'reparto_premium_relevo' apagado, todo sale a la vez y
// sin relevo, como antes.

export const MAX_ACTIVOS = 5;
export const VENTAJA_PREMIUM_MS = 2 * 3_600_000;
export const PLAZO_RELEVO_MS = 2 * 3_600_000;
/** Pasado esto ya no se buscan relevos: el cliente ya tiene la comparativa o se ha ido. */
export const FIN_RELEVOS_MS = 48 * 3_600_000;
/** Sin confirmar el correo (14 dic 2026), a cuántos se les manda como mucho. */
export const MAX_SIN_CONFIRMAR = 3;
/** Cuántos suplentes se guardan por solicitud. */
export const MAX_SUPLENTES = 10;

export interface Elegido { user_id: string; premium: boolean }

export interface Plan {
  ahora: string[];     // se le manda ya
  diferidos: string[]; // pasada la ventaja (solo si hay Premium)
  suplentes: string[]; // por orden, para los relevos
}

/**
 * elegidos: ordenados como los devuelve elegirDestinatarios (Premium primero),
 * con hasta MAX_ACTIVOS + MAX_SUPLENTES. premium = Premium que no ha perdido
 * la prioridad (el que deja sin contestar sus 2 últimas va al final y no tiene ventaja).
 */
export function planReparto(elegidos: Elegido[], activo: boolean, tope = MAX_ACTIVOS): Plan {
  const titulares = elegidos.slice(0, tope);
  if (!activo) return { ahora: titulares.map(e => e.user_id), diferidos: [], suplentes: [] };
  // Con tope reducido también hay suplentes (25 dic 2026): el relevo respeta el tope.
  // Sin confirmar, el total queda en el doble del tope: cada suplente es un correo más
  // que puede provocar quien escriba una dirección ajena.
  const maxSuplentes = tope < MAX_ACTIVOS ? tope : MAX_SUPLENTES;
  const suplentes = elegidos.slice(tope, tope + maxSuplentes).map(e => e.user_id);
  const premium = titulares.filter(e => e.premium);
  if (!premium.length) return { ahora: titulares.map(e => e.user_id), diferidos: [], suplentes };
  return {
    ahora: premium.map(e => e.user_id),
    diferidos: titulares.filter(e => !e.premium).map(e => e.user_id),
    suplentes,
  };
}

export interface FilaSolicitud {
  id: string;
  professional_user_id: string | null;
  status: string;
  created_at: string;
}

export interface EstadoSolicitud {
  filas: FilaSolicitud[];  // filas de profesionales de la solicitud
  creada: number;          // ms de la primera fila
  ahora: number;
  contesto: boolean;       // el cliente ya escribió o pulsó un botón a alguien
  cerrada: boolean;        // "ya lo tengo resuelto" o acuerdo cerrado
  diferidosPendientes: number; // los que esperan detrás del Premium o acaban de entrar
  quedanSuplentes: number;
  tope?: number;            // cuántos pueden contestar a la vez (3 sin confirmar el correo)
}

export type Relevo = { relevar: string[]; entran: number } | { relevar: []; entran: 0; motivo: string };

/** Todos los que podían contestar han dicho que no: no tiene sentido que el resto siga esperando. */
export function todosHanDichoQueNo(filas: { status: string; escaparate?: boolean }[]): boolean {
  const pueden = filas.filter(f => !f.escaparate);
  return pueden.length > 0 && pueden.every(f => f.status === 'rejected');
}

/** Quién pierde el hueco por no contestar en 2 h y cuántos suplentes entran. */
export function decidirRelevo(e: EstadoSolicitud): Relevo {
  if (e.cerrada) return { relevar: [], entran: 0, motivo: 'cerrada' };
  if (e.contesto) return { relevar: [], entran: 0, motivo: 'el cliente ya contestó' };
  if (e.ahora - e.creada > FIN_RELEVOS_MS) return { relevar: [], entran: 0, motivo: 'pasadas 48 h' };
  const conPro = e.filas.filter(f => f.professional_user_id);
  const caducadas = conPro.filter(f => f.status === 'pending' && e.ahora - new Date(f.created_at).getTime() >= PLAZO_RELEVO_MS);
  const vivas = conPro.filter(f => f.status === 'pending' || f.status === 'disponible').length;
  // Huecos libres (alguien dijo que no) contando los que van detrás del Premium.
  const libres = Math.max(0, (e.tope ?? MAX_ACTIVOS) - vivas - e.diferidosPendientes);
  const porLibres = Math.min(libres, e.quedanSuplentes);
  // Al que no contesta solo se le quita si hay quien le sustituya: mejor tarde
  // que dejar al cliente con menos opciones.
  const relevar = caducadas.slice(0, e.quedanSuplentes - porLibres).map(f => f.id);
  const entran = porLibres + relevar.length;
  if (!entran) return { relevar: [], entran: 0, motivo: 'nada que relevar' };
  return { relevar, entran };
}
