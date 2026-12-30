/** Llamadas a las funciones de invitaciones. Sin el cliente de Supabase: la parte privada pesa menos. */
export class ErrorInvitacion extends Error {
  constructor(mensaje: string, public estado = 0, public campo?: string) { super(mensaje); }
}

export async function llamar<T>(funcion: 'compra' | 'publica' | 'panel' | 'musica', cuerpo: Record<string, unknown>): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/invitacion-${funcion}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY },
      body: JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorInvitacion('No hay conexión. Prueba otra vez.');
  }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ErrorInvitacion(j.error ?? 'Algo ha fallado. Prueba otra vez.', r.status, j.campo);
  return j as T;
}

export const mensajeDe = (e: unknown) => (e instanceof ErrorInvitacion ? e.message : 'Algo ha fallado. Prueba otra vez.');
