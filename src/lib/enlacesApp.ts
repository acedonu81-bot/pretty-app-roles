/**
 * Enlaces propios que piden ventana nueva, dentro de la app instalada (28 dic 2026).
 *
 * En la web, «/p/…» en otra pestaña es xpeak.es/p/…. En la app la dirección es
 * capacitor://localhost/p/… (iPhone) o https://localhost/p/… (Android), y Capacitor
 * se la pasa al sistema: el iPhone abría otra app instalada que atiende
 * «capacitor://» y Android, una página que no existe.
 */
const WEB = 'https://xpeak.es';

/** Rutas que la app resuelve ella misma: fichas (con la sesión puesta) y precios, que en la app no se enseñan. */
const DENTRO = /^\/(p\/|dashboard|auth|precios|condiciones-suscripcion|para-djs)/;

export type DestinoEnApp = { tipo: 'dentro' | 'encima'; url: string };

/** null = no es un enlace propio, se deja como estaba. */
export function destinoEnApp(url: string | URL | null | undefined, base: string): DestinoEnApp | null {
  if (!url) return null;
  let u: URL, b: URL;
  try { b = new URL(base); u = new URL(String(url), base); } catch { return null; }
  // Se compara protocolo y host: en «capacitor:» el origin es "null".
  if (u.protocol !== b.protocol || u.host !== b.host) return null;
  const ruta = u.pathname + u.search + u.hash;
  return DENTRO.test(u.pathname) ? { tipo: 'dentro', url: ruta } : { tipo: 'encima', url: WEB + ruta };
}

/** Atiende window.open y los enlaces target="_blank". Devuelve la función que lo deshace. */
export function atenderEnlacesApp(irA: (ruta: string) => void, abrirEncima: (url: string) => void): () => void {
  // Un enlace dentro de una tarjeta pulsable pide lo mismo dos veces en un solo toque.
  let ultimo = '';
  const abrir = (d: DestinoEnApp) => {
    if (d.url === ultimo) return;
    ultimo = d.url;
    // Después del clic: así los onClick del enlace se ejecutan antes de cambiar de pantalla.
    setTimeout(() => (d.tipo === 'dentro' ? irA : abrirEncima)(d.url), 0);
    setTimeout(() => { ultimo = ''; }, 500);
  };

  const original = window.open;
  window.open = function (url?: string | URL, destino?: string, opciones?: string) {
    const d = destino === '_self' ? null : destinoEnApp(url, window.location.href);
    if (!d) return original.call(window, url, destino, opciones);
    abrir(d);
    return null;
  };

  const alPulsar = (ev: MouseEvent) => {
    const a = (ev.target as Element | null)?.closest?.('a[target="_blank"]');
    const d = a && destinoEnApp(a.getAttribute('href'), window.location.href);
    if (!d) return;
    ev.preventDefault();
    abrir(d);
  };
  // En captura: hay enlaces que paran la propagación del clic.
  document.addEventListener('click', alPulsar, true);

  return () => {
    window.open = original;
    document.removeEventListener('click', alPulsar, true);
  };
}
