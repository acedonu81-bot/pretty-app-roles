import { supabase } from '@/integrations/supabase/client';
import { isNative } from '@/lib/capacitor';
import { destinoPanel, leerRespuestaConfirmar, rutaFiesta, type ResultadoConfirmar } from '@/lib/particularAcceso';

export type ResultadoEntrar = { tipo: 'dentro'; destino: string } | { tipo: 'redirigiendo' } | { tipo: 'error' };

/**
 * Entrar sin contraseña con el enlace firmado del particular (/acceso?t=…), el de
 * sus correos o el que devuelve la confirmación de su solicitud (3 dic 2026).
 *
 * acceso-particular devuelve un token de un solo uso y se entra aquí mismo con
 * verifyOtp, sin salir de la página. Antes se seguía un enlace a auth.xpeak.es que
 * volvía con la sesión en el fragmento de la URL y el cliente (PKCE) la rechazaba:
 * acababa en el login. Si la función aún es la antigua (solo enlace), se sigue el
 * enlace: client.ts ya recoge la sesión del fragmento.
 */
export async function entrarParticular(t: string): Promise<ResultadoEntrar> {
  const { data, error } = await supabase.functions.invoke('acceso-particular', { body: { t } });
  if (error || !data?.ok) return { tipo: 'error' };
  // Página aparte, fuera de React. En la app instalada no existe: ahí, a sus mensajes.
  const fiesta = isNative ? null : rutaFiesta(data.fiesta);
  if (fiesta) { window.location.assign(fiesta); return { tipo: 'redirigiendo' }; }
  if (typeof data.token_hash === 'string' && data.token_hash) {
    const { error: e } = await supabase.auth.verifyOtp({ token_hash: data.token_hash, type: 'magiclink' });
    return e ? { tipo: 'error' } : { tipo: 'dentro', destino: destinoPanel(data.destino) };
  }
  if (typeof data.url === 'string' && data.url.startsWith('https://')) {
    window.location.href = data.url;
    return { tipo: 'redirigiendo' };
  }
  return { tipo: 'error' };
}

declare global {
  interface Window {
    // La pide el HTML de /solicitud-confirmada nada más cargar, sin esperar a React
    // (script de scripts/prerender-meta.mjs).
    __xpeakConfirmar?: { t: string; p: Promise<{ status: number; j: unknown }> };
  }
}

let enCurso: { t: string; p: Promise<ResultadoConfirmar> } | null = null;

/**
 * Confirma la solicitud del particular (botón "Confirmar y enviar" de su correo).
 * Usa la petición que ya lanzó el HTML si la hay, y nunca manda dos a la vez para
 * el mismo enlace: así no se reparte dos veces.
 */
export function confirmarSolicitud(t: string): Promise<ResultadoConfirmar> {
  if (enCurso?.t !== t) enCurso = { t, p: confirmar(t) };
  return enCurso.p;
}

async function confirmar(t: string): Promise<ResultadoConfirmar> {
  const previa = typeof window !== 'undefined' ? window.__xpeakConfirmar : undefined;
  if (previa && previa.t === t) {
    window.__xpeakConfirmar = undefined;
    const { status, j } = await previa.p;
    const r = leerRespuestaConfirmar(status, j);
    if (r.estado !== 'reintentar') return r;
  }
  const { data, error } = await supabase.functions.invoke('particular-solicitud', { body: { confirmar: t } });
  if (!error) return leerRespuestaConfirmar(200, data);
  const ctx = (error as { context?: Response }).context;
  if (ctx && typeof ctx.status === 'number') {
    let cuerpo: unknown = null;
    try { cuerpo = await ctx.clone().json(); } catch { /* sin cuerpo */ }
    const r = leerRespuestaConfirmar(ctx.status, cuerpo);
    return r.estado === 'reintentar' ? { estado: 'error', motivo: 'Algo ha fallado al enviarla. Vuelve a pulsar el botón del correo dentro de unos minutos.' } : r;
  }
  return { estado: 'error', motivo: 'No hemos podido conectar. Revisa tu conexión y vuelve a pulsar el botón del correo.' };
}
