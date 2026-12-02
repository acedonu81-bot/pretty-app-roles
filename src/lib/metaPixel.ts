// Píxel de Meta (dic 2026). Dos píxeles a la vez: el de L3G Marketing
// (campaña de Meta Ads, «Xpeak - Web») y el antiguo de XPEAK, que se mantiene
// para no perder su histórico. Con dos `init`, cada `track` va a los dos.
// Los IDs están repetidos en index.html (no puede importar este archivo).
export const META_PIXEL_IDS = ['1777331116663366', '2436920620126360'] as const;

type Fbq = (...args: unknown[]) => void;
const fbq = (): Fbq | undefined =>
  typeof window === 'undefined' ? undefined : (window as unknown as { fbq?: Fbq }).fbq;

/** Solo manda si el píxel está cargado, es decir, si se aceptaron las cookies de marketing. */
export const metaTrack = (evento: string, params?: Record<string, unknown>): boolean => {
  const f = fbq();
  if (!f) return false;
  if (params) f('track', evento, params);
  else f('track', evento);
  return true;
};

const ROLES_ORGANIZADOR = new Set(['empresario', 'organizador', 'particular']);

/**
 * content_name del alta. L3G optimiza la campaña con «Registro organizador»;
 * el de profesionales va aparte para no mezclar las dos audiencias.
 */
export const nombreRegistro = (rol: string): string => {
  if (ROLES_ORGANIZADOR.has(rol)) return 'Registro organizador';
  if (!rol || rol === 'pending') return 'Registro sin rol';
  return 'Registro profesional';
};

/** Solicitud enviada con éxito a un profesional (Flash Booking, «Contactar», particular). */
export const metaLead = (origen: string, categoria?: string | null) =>
  metaTrack('Lead', { content_name: origen, content_category: categoria || 'sin categoría' });
