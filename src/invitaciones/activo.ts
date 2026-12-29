import { Capacitor } from '@capacitor/core';

/**
 * Interruptor de las invitaciones en la web. Apagado no hay páginas, ni oferta, ni sitemap.
 * Nunca en las apps: Apple puede exigir su propio sistema de pago.
 */
export const invitacionesActivas = (): boolean =>
  import.meta.env.VITE_INVITACIONES === '1' && !Capacitor.isNativePlatform();

/** Activas pero sin anunciar (29 dic 2026): existen, y no salen ni tras las solicitudes ni en Google. */
export const invitacionesAnunciadas = (): boolean => invitacionesActivas() && import.meta.env.VITE_INVITACIONES_ANUNCIADAS === '1';
