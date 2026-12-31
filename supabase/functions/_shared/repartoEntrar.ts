// Mete en una solicitud a los profesionales que esperaban en la cola. Salió de particular-reparto
// (30 dic 2026) para usarlo también desde «No me convence ninguno» en mi-fiesta.

export interface EnCola {
  id: string; created_by: string; event_date: string; event_location: string;
  professional_user_id: string; professional_name: string | null; professional_role: string | null;
  tipo: 'diferido' | 'suplente'; orden: number; enviar_en: string | null; escaparate: boolean;
  fila: Record<string, unknown>;
  tope?: number;
}

// Crea sus filas de solicitud, avisa a cada uno por correo y los quita de la cola.
// deno-lint-ignore no-explicit-any
export async function entrar(admin: any, url: string, key: string, quienes: EnCola[]): Promise<number> {
  if (!quienes.length) return 0;
  // Se quitan de la cola ANTES de crear las filas: si el cron se solapa, el
  // segundo no los encuentra y nadie recibe la solicitud dos veces.
  const { data: quitados } = await admin.from('reparto_cola').delete().in('id', quienes.map(c => c.id)).select('id');
  const vale = new Set(((quitados ?? []) as { id: string }[]).map(q => q.id));
  const van = quienes.filter(c => vale.has(c.id));
  if (!van.length) return 0;
  const filas = van.map(c => ({
    ...c.fila,
    professional_user_id: c.professional_user_id,
    professional_name: c.professional_name,
    professional_role: c.professional_role,
    escaparate: c.escaparate,
    status: 'pending',
  }));
  const { data: puestas, error } = await admin.from('flash_bookings').insert(filas).select('id, professional_user_id');
  if (error) {
    console.error('[particular-reparto] insert', error);
    // Se devuelven a la cola para el siguiente pase.
    await admin.from('reparto_cola').insert(van.map(({ id: _id, ...resto }) => resto));
    return 0;
  }
  await Promise.all(van.map(c => fetch(`${url}/functions/v1/send-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      type: 'booking_received',
      data: {
        professional_user_id: c.professional_user_id,
        booking_id: puestas?.find((p: { professional_user_id: string }) => p.professional_user_id === c.professional_user_id)?.id,
        requester_name: c.fila.requester_name,
        event_date: c.fila.event_date || 'Por confirmar',
        event_location: c.fila.event_location || 'Por confirmar',
        event_description: c.fila.event_description,
        agreed_price: null,
        solo_con_plan: c.escaparate,
        premium: false,
        tras_premium: c.tipo === 'diferido',
      },
    }),
  }).catch(err => console.warn('[particular-reparto] email', err))));
  return van.length;
}
