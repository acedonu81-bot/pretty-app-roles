// La sesión que se escucha desde la ficha del directorio (14 dic 2026, Daniel:
// play en todas las fichas de DJ con sesión, para que las escuchas sean parejas).
// El enlace lo escribe cada usuario: se mira el dominio de verdad, no que el
// texto contenga el nombre de la plataforma.
const PLATAFORMAS = ['soundcloud.com', 'mixcloud.com', 'hearthis.at'];
// Los archivos se guardan con cualquiera de los dos, según cuándo se subieron.
const ALMACEN = ['auth.xpeak.es', 'ddrqhwravupjzysriblq.supabase.co'];

function leer(u: string): URL | null {
  try { return new URL(/^[a-z][a-z0-9+.-]*:/i.test(u) ? u : `https://${u}`); } catch { return null; }
}

/** Archivo subido a XPEAK: es lo único que se pone tal cual en el reproductor de audio. */
export function esArchivoSubido(u: string): boolean {
  const x = leer(u);
  return !!x && x.protocol === 'https:' && ALMACEN.includes(x.hostname)
    && x.pathname.startsWith('/storage/v1/object/public/audio-sessions/');
}

function seOye(u: string): boolean {
  const x = leer(u);
  if (!x || !/^https?:$/.test(x.protocol)) return false;
  return PLATAFORMAS.some(d => x.hostname === d || x.hostname.endsWith(`.${d}`)) || esArchivoSubido(u);
}

// El mismo archivo puede estar guardado con un dominio u otro: cuenta la ruta.
const clave = (u: string) => (esArchivoSubido(u) ? leer(u)!.pathname : u);

/**
 * `elegida` es la que el DJ marca en su panel (sesion_tarjeta_url, 25 dic 2026).
 * Solo vale si sigue entre sus sesiones: si la borra, se vuelve a la más nueva.
 */
export function sesionDeFicha(
  sesiones: string[] | null | undefined, antigua: string | null | undefined, elegida?: string | null,
): string | null {
  // La más nueva: las altas se añaden al final. El enlace antiguo, solo si no hay otra.
  const seOyen = [antigua, ...(sesiones ?? [])].filter((u): u is string => !!u && seOye(u));
  const marcada = elegida ? seOyen.find(u => clave(u) === clave(elegida)) : undefined;
  return marcada ?? seOyen.pop() ?? null;
}
