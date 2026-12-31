// Llamadas a la función mi-fiesta. Sin el cliente de Supabase: la página pesa menos y abre antes.
export interface Pro {
  id: string; nombre: string; rol: string; fotos: string[]; sesiones: string[]; audio: string | null; sesionElegida: string | null;
  precio: number | null; desde: boolean; horas: number | null; incluye: string[]; nota: string;
  situacion: 'libre' | 'elegido' | 'propone' | 'confirmado';
  /** Número de versión de su oferta: al aceptar se manda la que se está viendo. */
  oferta: number;
  otraFecha: string | null; otraCiudad: string | null; tarda: boolean;
  mensaje: { de: 'cliente' | 'pro'; texto: string } | null;
  /** Toda la conversación. Falta si la función aún no se ha publicado. */
  hilo?: { de: 'cliente' | 'pro'; texto: string }[];
  otrosPrecios: number[]; apartado: boolean; cubierto: boolean;
}
export type Aviso = 'propuesto' | 'ya' | 'confirmado' | 'cubierta' | 'no_disponible' | 'cambio_precio' | 'cambio_fecha' | 'cambio_ciudad' | 'enviado' | 'limite' | 'buscando';
export interface Fiesta {
  ok: true; estado: 'abierta' | 'esperando' | 'cancelada' | 'sin_nadie'; evento: string; fecha: string; ciudad: string; horario: string;
  servicio: string; canal: 'whatsapp' | 'correo'; pendientes: number; pros: Pro[]; aviso?: Aviso; muestra?: boolean;
}
export type Fallo = 'invalido' | 'caducado' | 'apagado' | 'vacio' | 'accion' | 'error' | 'red';
export type Respuesta = Fiesta | { ok: false; motivo: Fallo };

const espera = (ms: number) => new Promise(r => setTimeout(r, ms));

async function una(cuerpo: string): Promise<Respuesta> {
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), 15_000);
  try {
    const r = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/mi-fiesta`, {
      method: 'POST', signal: corte.signal, body: cuerpo,
      headers: { 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
    });
    const j = await r.json().catch(() => null);
    return j && typeof j.ok === 'boolean' ? j : { ok: false, motivo: 'error' };
  } catch {
    return { ok: false, motivo: 'red' };
  } finally { clearTimeout(reloj); }
}

let muestra: ((accion: string, c: Record<string, unknown>) => Respuesta) | null = null;
const ES_MUESTRA = 'muestra';

/** Con un reintento: el servidor no duplica nada si la primera llegó y lo que se perdió fue la respuesta. */
export async function llamar(t: string, accion: string, extra: Record<string, unknown> = {}): Promise<Respuesta> {
  if (t === ES_MUESTRA) {
    muestra ??= (await import('./muestra')).crearMuestra();
    await espera(350);
    return muestra(accion, extra);
  }
  const cuerpo = JSON.stringify({ t, accion, ...extra });
  const r = await una(cuerpo);
  if (r.ok !== false || (r.motivo !== 'red' && r.motivo !== 'error')) return r;
  await espera(900);
  return una(cuerpo);
}

export const medir = (t: string, que: 'escucha' | 'compara', id = '') => { if (t !== ES_MUESTRA) void una(JSON.stringify({ t, accion: 'mide', que, id })); };
