import { Capacitor } from '@capacitor/core';

/**
 * Interruptor de las invitaciones en la web. Apagado no hay páginas, ni oferta, ni sitemap.
 * Nunca en las apps: Apple puede exigir su propio sistema de pago.
 */
export const invitacionesActivas = (): boolean =>
  import.meta.env.VITE_INVITACIONES === '1' && !Capacitor.isNativePlatform();
