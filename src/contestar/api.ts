// Llamadas a la función contestar-solicitud. Sin el cliente de Supabase: abre antes.
export type Estado = 'abierta' | 'puede' | 'nopuede' | 'elegida' | 'cerrada' | 'pasada';
export interface Solicitud {
  ok: true; estado: Estado; aviso: 'dicho' | 'tarde' | 'sin_plan' | 'datos' | null; sinPlan: boolean; rapida: boolean; confirmada: boolean;
  cliente: string; pro: string; fecha: string | null; lugar: string;
  tipo: string; servicio: string; horario: string; horas: number | null; personas: string; musica: string; mensaje: string;
  /** Si a su oficio se le pregunta por sonido y luces. */
  musica_equipo: boolean;
  precio: number | null; precioFicha: number | null; horasPuestas: number | null; incluye: string[]; nota: string; muestra?: boolean;
}
export type Fallo = 'invalido' | 'caducado' | 'apagado' | 'accion' | 'datos' | 'error' | 'red';
export type Respuesta = Solicitud | { ok: false; motivo: Fallo };

async function una(cuerpo: string): Promise<Respuesta> {
  const corte = new AbortController();
  const reloj = setTimeout(() => corte.abort(), 15_000);
  try {
    const r = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/contestar-solicitud`, {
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

/** Con un reintento: contestar dos veces lo mismo no cambia nada ni avisa dos veces. */
export async function llamar(t: string, accion: 'ver' | 'puedo' | 'nopuedo', extra: Record<string, unknown> = {}): Promise<Respuesta> {
  if (t.startsWith('muestra')) {
    muestra ??= (await import('./muestra')).crearMuestra(t);
    await new Promise(r => setTimeout(r, 350));
    return muestra(accion, extra);
  }
  const cuerpo = JSON.stringify({ t, accion, ...extra });
  const r = await una(cuerpo);
  if (r.ok !== false || (r.motivo !== 'red' && r.motivo !== 'error')) return r;
  await new Promise(s => setTimeout(s, 900));
  return una(cuerpo);
}
