/** `rel` de un enlace a una fuente externa. Cronoshare es competencia: se cita, pero con
 *  nofollow para no darle fuerza en Google. El resto de fuentes se enlaza normal. */
const COMPETENCIA = /^https?:\/\/([\w-]+\.)*cronoshare\.[a-z.]+(\/|$)/i;

export const relExterno = (href: string) =>
  COMPETENCIA.test(href) ? 'nofollow noopener noreferrer' : 'noopener noreferrer';
