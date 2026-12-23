/**
 * Lo que alguien va escribiendo en el formulario de solicitud se guarda aunque
 * no llegue a enviarlo (14 dic 2026). Se ve en el panel: Tráfico, "Sin terminar".
 */
import { esVisitaNoContable } from '@/lib/track';

const CLAVE = 'xpeak_borrador_id';
let enMemoria = '';

export function idBorrador(): string {
  try {
    const previo = sessionStorage.getItem(CLAVE);
    if (previo) return previo;
  } catch { /* sin sessionStorage */ }
  const id = enMemoria && !almacenaje() ? enMemoria : crypto.randomUUID();
  enMemoria = id;
  try { sessionStorage.setItem(CLAVE, id); } catch { /* se queda en memoria */ }
  return id;
}

function almacenaje(): boolean {
  try { sessionStorage.getItem(CLAVE); return true; } catch { return false; }
}

export type Borrador = Partial<Record<
  'name' | 'email' | 'phone' | 'date' | 'service' | 'eventType' | 'location' | 'personas' | 'horario' | 'message' | 'musica' | 'profesional',
  string
>>;

export function guardarBorrador(datos: Borrador, enviado: boolean): void {
  if (esVisitaNoContable()) return;
  if (![datos.name, datos.email, datos.phone, datos.date].some(v => v?.trim())) return;
  try {
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    // fetch y no supabase-js: keepalive hace que salga aunque cierren la página.
    void fetch(`${import.meta.env.VITE_SUPABASE_URL}/rest/v1/rpc/guardar_solicitud_borrador`, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json', apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        p_id: idBorrador(),
        p_datos: { ...datos, path: location.pathname, origen: origen() },
        p_enviado: enviado,
      }),
    }).catch(() => {});
  } catch { /* guardar el borrador nunca rompe el formulario */ }
}

function origen(): string {
  try {
    const q = new URLSearchParams(location.search);
    const utm = [q.get('utm_source'), q.get('utm_medium')].filter(Boolean).join('/');
    return utm || (document.referrer ? new URL(document.referrer).hostname : '');
  } catch { return ''; }
}
