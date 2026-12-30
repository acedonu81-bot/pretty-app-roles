// El cliente dijo «Lo quiero» y el profesional no confirma (30 dic 2026): se le avisa una vez y puede
// elegir a otro. Lo llama particular-comparativa en cada pase.
import { enviarWhatsApp } from './whatsapp.ts';
import { enlaceFiesta, estadoAcuerdo, mismoServicio, tocaAvisarSinConfirmar, type Mensaje } from './tuFiesta.ts';

interface Elegida {
  id: string; created_by: string; created_at: string; event_date: string | null; event_description: string | null;
  professional_user_id: string; professional_name: string | null; professional_role: string | null;
  requester_name: string | null; quiero_at: string;
}

// deno-lint-ignore no-explicit-any
export async function vigilarElegidos(admin: any, url: string, key: string, ahora = Date.now()): Promise<Record<string, string>> {
  const { data: sw } = await admin.from('interruptores').select('activo').eq('clave', 'tu_fiesta').maybeSingle();
  if (sw?.activo !== true) return {};
  const { data, error } = await admin.from('flash_bookings')
    .select('id, created_by, created_at, event_date, event_description, professional_user_id, professional_name, professional_role, requester_name, quiero_at')
    .eq('source', 'particular').eq('status', 'disponible').not('quiero_at', 'is', null).is('quiero_aviso_at', null)
    .not('created_by', 'is', null).not('professional_user_id', 'is', null);
  if (error) { console.error('[tuFiesta] elegidos', error); return {}; }
  const r: Record<string, string> = {};
  for (const f of (data ?? []) as Elegida[]) {
    if (!tocaAvisarSinConfirmar(f.quiero_at, f.event_date, ahora)) continue;
    try { r[f.id] = await avisar(admin, url, key, f); } catch (e) { console.error('[tuFiesta] sin confirmar', f.id, e); r[f.id] = 'error'; }
  }
  return r;
}

// deno-lint-ignore no-explicit-any
async function avisar(admin: any, url: string, key: string, f: Elegida): Promise<string> {
  const [u, pro] = [f.created_by, f.professional_user_id];
  const { data: conv } = await admin.from('conversations').select('id')
    .or(`and(participant_a.eq.${u},participant_b.eq.${pro}),and(participant_a.eq.${pro},participant_b.eq.${u})`).limit(1).maybeSingle();
  if (!conv) return 'sin chat';
  const { data: msgs } = await admin.from('messages').select('id, sender_id, content, created_at, deleted_at')
    .eq('conversation_id', conv.id).gte('created_at', f.created_at).like('content', '[[acuerdo:aceptado|ACUERDO|%').order('created_at').order('id');
  // Si ya ha contestado con otras condiciones, o se cerró, no está «sin confirmar».
  if (estadoAcuerdo((msgs ?? []) as Mensaje[], u).estado !== 'elegido') return 'ya contestó';

  const fiesta = await enlaceFiesta(admin, u, { fecha: f.event_date });
  if (!fiesta) return 'sin enlace';
  // Se marca antes de enviar: si el cron se solapa, el segundo no lo encuentra.
  const { data: marcada } = await admin.from('flash_bookings').update({ quiero_aviso_at: new Date().toISOString() })
    .eq('id', f.id).is('quiero_aviso_at', null).eq('status', 'disponible').select('id');
  if (!marcada?.length) return 'ya marcada';

  const { data: hermanas } = await admin.from('flash_bookings').select('id, event_description, professional_role')
    .eq('created_by', u).eq('source', 'particular').eq('event_date', f.event_date).eq('status', 'disponible').neq('id', f.id);
  const otros = ((hermanas ?? []) as { event_description: string | null; professional_role: string | null }[])
    .filter(o => mismoServicio({ desc: o.event_description, rol: o.professional_role }, { desc: f.event_description, rol: f.professional_role })).length;
  const { data: perfil } = await admin.from('profiles').select('display_name').eq('user_id', pro).order('is_primary', { ascending: false }).limit(1).maybeSingle();
  const nombre = String(perfil?.display_name ?? f.professional_name ?? 'El profesional').trim().slice(0, 60);
  const cliente = (f.requester_name ?? '').trim().slice(0, 60) || 'Tu cliente';

  // Al profesional, dentro de la app: puede que no lo haya visto.
  await admin.from('notifications').insert({
    user_id: pro, type: 'acuerdo_sin_confirmar', title: `${cliente} espera tu confirmación`,
    body: 'Te ha elegido. Abre el chat y pulsa ACEPTO PREACUERDO para quedarte con la fecha.', link: '/dashboard?view=messages',
  });

  // Uno solo al cliente: WhatsApp si lo tiene, y si no, correo.
  const wa = await enviarWhatsApp(admin, {
    user_id: u, title: `${nombre} aún no ha confirmado`,
    body: otros ? `${nombre} aún no ha confirmado. Puedes elegir a otro` : `${nombre} aún no ha confirmado. Seguimos pendientes`,
    url: `/dashboard?view=messages&con=${pro}`,
  });
  if (wa.enviado) return 'whatsapp';
  const res = await fetch(`${url}/functions/v1/send-email`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ type: 'fiesta_sin_confirmar', data: { user_id: u, name: cliente, profesional: nombre, otros, fecha: f.event_date, fiesta_url: fiesta } }),
  });
  if (res.ok) return 'correo';
  await admin.from('flash_bookings').update({ quiero_aviso_at: null }).eq('id', f.id);
  return 'error envío';
}
