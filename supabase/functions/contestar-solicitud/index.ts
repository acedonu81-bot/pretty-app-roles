import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { normalizarTelefono } from '../_shared/whatsapp.ts';
import { NOTA_MAX, ROLES_SONIDO, contestarEncendido, contestarVale, leerContestar, leerHoras, leerPrecio, loQuePide, yaPaso } from '../_shared/contestar.ts';
import { fechaValida } from '../_shared/tuFiestaReglas.ts';

// Página xpeak.es/contestar (31 dic 2026): el profesional contesta a una solicitud desde el correo
// o el WhatsApp, con un enlace firmado y sin entrar en su cuenta. Todo va por POST:
//   { t, accion: 'ver' }
//   { t, accion: 'puedo', precio, horas?, incluye?, nota? }   → también para cambiar el precio
//   { t, accion: 'nopuedo' }
// Abrir la página nunca contesta por él. No devuelve el teléfono ni el correo del cliente.

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  try {
    const c = await req.json().catch(() => null);
    const d = typeof c?.t === 'string' ? await leerContestar(c.t) : null;
    if (!d) return json({ ok: false, motivo: 'invalido' });

    const url = Deno.env.get('SUPABASE_URL') ?? '', key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const admin = createClient(url, key);
    if (!await contestarEncendido(admin)) return json({ ok: false, motivo: 'apagado' });
    if (!await contestarVale(admin, d, normalizarTelefono)) return json({ ok: false, motivo: 'invalido' });

    const accion = c.accion;
    if (!['ver', 'puedo', 'nopuedo'].includes(accion)) return json({ ok: false, motivo: 'accion' }, 400);
    const args: Record<string, unknown> = { p_pro: d.u, p_booking: d.b, p_accion: accion };
    if (accion === 'puedo') {
      const precio = leerPrecio(c.precio), horas = leerHoras(c.horas);
      if (!precio || horas === undefined) return json({ ok: false, motivo: 'datos' });
      Object.assign(args, {
        p_precio: precio, p_horas: horas,
        p_incluye: ['sonido', 'luces'].filter(x => Array.isArray(c.incluye) && c.incluye.includes(x)),
        p_nota: String(c.nota ?? '').replace(/\s+/g, ' ').trim().slice(0, NOTA_MAX),
      });
    }
    // Antes de guardar nada: sin fecha de fiesta, el enlace dura 60 días. Con fecha lo mira la base.
    const { data: b, error: eb } = await admin.from('flash_bookings').select('event_date')
      .eq('id', d.b).eq('professional_user_id', d.u).eq('source', 'particular').maybeSingle();
    if (eb) throw new Error(`flash_bookings: ${eb.message}`);
    if (!b) return json({ ok: false, motivo: 'invalido' });
    if (!fechaValida(b.event_date) && yaPaso(null, d.iat)) return json({ ok: false, motivo: 'caducado' });

    const { data: r, error } = await admin.rpc('contestar_solicitud', args);
    if (error) throw new Error(`contestar_solicitud: ${error.message}`);
    if (r.estado === 'no_existe') return json({ ok: false, motivo: 'invalido' });

    const correo = (type: string, data: Record<string, unknown>) => fetch(`${url}/functions/v1/send-email`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` }, body: JSON.stringify({ type, data }),
    }).then(x => x.ok ? x.body?.cancel() : console.warn('[contestar] correo', type, x.status)).catch(e => console.warn('[contestar] correo', type, e));
    // Lo mismo que hace el panel al contestar; el aviso al cliente lo manda la base.
    if (r.aviso === 'dicho' && r.rapida) await correo('fast_responder_badge', { professional_user_id: d.u, fast_responder_count: r.veces });
    if (r.aviso === 'dicho' && accion === 'nopuedo') await avisarRechazo(admin, d.u, d.b, correo);

    const { error: em } = await admin.from('analytics_events').insert({ event_name: 'contestar', user_id: d.u, path: '/contestar',
      detalle: `${accion === 'ver' ? 'abre' : accion}|${r.aviso ?? r.estado}|${d.c === 'w' ? 'whatsapp' : 'correo'}` });
    if (em) console.warn('[contestar] medir', em.message);

    const pide = loQuePide(r.texto);
    return json({
      ok: true, estado: r.estado, aviso: r.aviso ?? null, sinPlan: r.sin_plan === true, rapida: r.rapida === true, confirmada: r.confirmada === true,
      cliente: String(r.cliente ?? '').trim().split(/\s+/)[0].slice(0, 24), pro: r.pro ?? '',
      fecha: fechaValida(r.fecha) ? r.fecha : null, lugar: r.lugar ?? '', ...pide,
      musica_equipo: ROLES_SONIDO.includes(r.rol ?? ''),
      precio: r.precio ?? null, precioFicha: leerPrecio(r.ficha), horasPuestas: r.horas ?? null, incluye: r.incluye ?? [], nota: r.nota ?? '',
    });
  } catch (err) {
    console.error('[contestar-solicitud]', err);
    return json({ ok: false, motivo: 'error' }, 500);
  }
});

/** Al cliente solo se le escribe el «no puede» si ya no le queda nadie más, como en send-email. */
// deno-lint-ignore no-explicit-any
async function avisarRechazo(admin: any, pro: string, booking: string, correo: (t: string, d: Record<string, unknown>) => Promise<unknown>): Promise<void> {
  const { data: b } = await admin.from('flash_bookings').select('requester_name, requester_contact, event_date, event_location').eq('id', booking).maybeSingle();
  const email = String(b?.requester_contact ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) return;
  const { count, error } = await admin.from('flash_bookings').select('id', { count: 'exact', head: true })
    .eq('requester_contact', b.requester_contact).eq('source', 'particular').in('status', ['pending', 'disponible', 'confirmed'])
    .neq('professional_user_id', pro).gte('created_at', new Date(Date.now() - 7 * 86_400_000).toISOString());
  if (error || count) return;
  await correo('booking_status_update', { email, booking_id: booking, requester_name: b.requester_name, professional_user_id: pro, status: 'rejected', event_date: b.event_date, event_location: b.event_location });
}
