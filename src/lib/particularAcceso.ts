/**
 * Piezas puras del acceso del particular (3 dic 2026): leer la respuesta de la
 * confirmación de su solicitud y sacar el token del enlace firmado de /acceso.
 * Sin dependencias para poder probarlas solas (ver particularAcceso.test.ts).
 */

export type ResultadoConfirmar =
  // profesional: nombre del único destinatario de una solicitud directa (10 dic 2026).
  // claveAnulada: ya tenía cuenta con contraseña y ha dejado de valer (28 dic 2026).
  | { estado: 'ok'; enviadas: number | null; servicio: string | null; acceso: string | null; ya: boolean; profesional: string | null; claveAnulada: boolean }
  | { estado: 'error'; motivo: string | null }
  // Fallo de red o del servidor: se puede volver a pedir. Si el reparto sí se hizo,
  // la función lo detecta ("ya") y no reparte dos veces.
  | { estado: 'reintentar' };

/** Respuesta de particular-solicitud con { confirmar }: estado HTTP (0 = sin red) y JSON. */
export function leerRespuestaConfirmar(status: number, cuerpo: unknown): ResultadoConfirmar {
  const o = (cuerpo && typeof cuerpo === 'object' ? cuerpo : {}) as Record<string, unknown>;
  const motivo = typeof o.error === 'string' ? o.error : null;
  if (status >= 200 && status < 300) {
    if (o.ok !== true) return { estado: 'error', motivo };
    return {
      estado: 'ok',
      enviadas: typeof o.enviadas === 'number' ? o.enviadas : null,
      servicio: typeof o.servicio === 'string' ? o.servicio : null,
      acceso: typeof o.acceso === 'string' ? o.acceso : null,
      ya: o.ya === true,
      profesional: typeof o.profesional === 'string' && o.profesional.trim() ? o.profesional.trim().slice(0, 60) : null,
      claveAnulada: o.clave_anulada === true,
    };
  }
  if (status >= 400 && status < 500) return { estado: 'error', motivo };
  return { estado: 'reintentar' };
}

/** Token `t` de un enlace https://xpeak.es/acceso?t=… (el que firma el servidor), o null. */
export function tokenDeAcceso(enlace: string | null | undefined): string | null {
  if (!enlace) return null;
  try {
    const u = new URL(enlace);
    if (u.protocol !== 'https:' || u.hostname !== 'xpeak.es' || u.pathname !== '/acceso') return null;
    const t = u.searchParams.get('t');
    return t && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(t) ? t : null;
  } catch {
    return null;
  }
}

/** Solo rutas del panel: lo que devuelve acceso-particular nunca saca de xpeak.es. */
export function destinoPanel(destino: unknown): string {
  return typeof destino === 'string' && /^\/dashboard(\?[A-Za-z0-9=&%._~!'()*-]*)?$/.test(destino)
    ? destino
    : '/dashboard?view=messages';
}

/** Ruta de «Tu fiesta» si acceso-particular la manda (WhatsApp anterior al 30 dic 2026), o null. */
export function rutaFiesta(enlace: unknown): string | null {
  if (typeof enlace !== 'string') return null;
  const t = /^https:\/\/xpeak\.es\/mi-fiesta\?t=([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/.exec(enlace)?.[1];
  return t ? `/mi-fiesta?t=${t}` : null;
}
