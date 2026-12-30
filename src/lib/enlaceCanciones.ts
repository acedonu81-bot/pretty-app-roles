/**
 * La lista de canciones de una fiesta, mandada al chat (30 dic 2026). En los mensajes de los
 * usuarios los enlaces no se pueden pulsar (ver TextoXpeak.tsx). Este sí, porque es una página
 * nuestra de solo lectura: se acepta esa dirección exacta y ninguna otra.
 */
const SITIOS = ['https://xpeak.es', 'https://www.xpeak.es'];

export function leerEnlaceCanciones(texto: string | null | undefined): { texto: string; url: string } | null {
  const m = /^([\s\S]*?)\s*(https?:\/\/[^\s/]+)\/canciones\/([A-Za-z0-9_-]{22})\s*$/.exec(texto ?? '');
  if (!m) return null;
  const propio = SITIOS.includes(m[2]) || (import.meta.env.DEV && m[2] === window.location.origin);
  return propio ? { texto: m[1], url: `${m[2]}/canciones/${m[3]}` } : null;
}
