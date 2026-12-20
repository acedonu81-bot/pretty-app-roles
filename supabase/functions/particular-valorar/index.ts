import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { leerValoracion } from '../_shared/accesoParticular.ts';
import { validarValoracion, validarPrecio } from '../_shared/valoracionParticular.ts';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Valoración del particular desde el correo del día después (18 dic 2026), sin entrar en
// XPEAK. La página xpeak.es/valorar llama aquí:
//   { t, accion: 'ver' }     → a quién valora y si ya lo hizo
//   { t, accion: 'no' }      → no contó con ese profesional (queda apuntado, no se valora)
//   { t, accion: 'contrate' } → sí contó con él: la reserva pasa a 'confirmed' (19 dic 2026;
//                              el particular cierra por WhatsApp y a veces renegocia, así que
//                              el cierre lo marca él aquí, no el chat)
//   { t, accion: 'enviar', rating, comment, llego_puntual, cumplio_acordado, volveria_contratar }
// La reseña entra SIN aprobar (approved=false) y avisa al admin como las demás: nada se
// publica sin pasar por moderación. Solo vale si el particular mandó de verdad una
// solicitud a ese profesional, ya pasó la fecha y el profesional le contestó.
const ESTADOS_VALIDOS = ['disponible', 'accepted', 'confirmed', 'completed'];

// Cierra la reserva que el particular dice haber contratado. Solo sube de 'disponible' o
// 'accepted' a 'confirmed'; si ya estaba cerrada no la toca. El precio solo se escribe si lo dio.
async function cerrarReserva(admin: ReturnType<typeof createClient>, id: string, status: string | null, precio: number | null) {
  if (status === 'disponible' || status === 'accepted') {
    const { error } = await admin.from('flash_bookings').update({ status: 'confirmed' }).eq('id', id).in('status', ['disponible', 'accepted']);
    if (error) console.error('[particular-valorar] cerrar reserva', error);
  }
  if (precio !== null) {
    const { error } = await admin.from('flash_bookings').update({ agreed_price: precio }).eq('id', id).in('status', ['disponible', 'accepted', 'confirmed']);
    if (error) console.error('[particular-valorar] precio', error);
  }
}

// Lo que el profesional escribió de ella (si está aprobado). Solo se enseña cuando ella ya
// ha valorado: es la reciprocidad del aviso «te han dejado una reseña».
async function reseñaDeElProfesional(admin: ReturnType<typeof createClient>, userId: string, proId: string) {
  const { data } = await admin.from('reviews').select('rating, comment')
    .eq('reviewer_id', proId).eq('reviewed_user_id', userId).eq('approved', true)
    .order('created_at', { ascending: false }).limit(1).maybeSingle();
  return data ? { rating: data.rating as number, comment: data.comment as string } : null;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405);
  try {
    const body = await req.json();
    const d = typeof body?.t === 'string' ? await leerValoracion(body.t) : null;
    if (!d) return json({ error: 'El enlace ha caducado' }, 400);

    const url = Deno.env.get('SUPABASE_URL') ?? '';
    const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const admin = createClient(url, service);

    // Sin exigir user_metadata.particular (19 dic 2026): un cliente que se registró con
    // contraseña (caso de Carmen, 19 dic) no lo lleva y se quedaba sin poder valorar. Basta
    // la firma del enlace y la reserva de abajo (source='particular' creada por esa cuenta).
    const { data: u } = await admin.auth.admin.getUserById(d.u);
    if (!u?.user || d.u === d.p) return json({ error: 'El enlace no es válido' }, 400);

    const hoy = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(new Date());
    const { data: filas } = await admin.from('flash_bookings')
      .select('id, requester_name, event_date, status')
      .eq('created_by', d.u).eq('professional_user_id', d.p).eq('source', 'particular')
      .in('status', ESTADOS_VALIDOS).lt('event_date', hoy)
      .order('event_date', { ascending: false }).limit(1);
    const reserva = filas?.[0];
    if (!reserva) return json({ error: 'No hay una fiesta que valorar con este profesional' }, 404);

    const { data: pro } = await admin.from('profiles').select('display_name, photo_url, specialty, zone')
      .eq('user_id', d.p).order('is_primary', { ascending: false }).limit(1).maybeSingle();
    if (!pro) return json({ error: 'El profesional ya no existe' }, 404);
    const nombre = pro.display_name || 'el profesional';

    const { data: previa } = await admin.from('reviews').select('id')
      .eq('reviewer_id', d.u).eq('reviewed_user_id', d.p).limit(1).maybeSingle();

    if (body.accion === 'ver') {
      return json({ ok: true, nombre, foto: pro.photo_url, oficio: pro.specialty, zona: pro.zone, ya: !!previa,
        suya: previa ? await reseñaDeElProfesional(admin, d.u, d.p) : null });
    }
    if (body.accion === 'no') {
      await admin.from('analytics_events').insert({ event_name: 'particular_valora_correo', user_id: d.u, detalle: `no|${d.p}`, path: '/valorar' });
      return json({ ok: true });
    }
    if (body.accion === 'contrate') {
      await cerrarReserva(admin, reserva.id, reserva.status, null);
      await admin.from('analytics_events').insert({ event_name: 'particular_valora_correo', user_id: d.u, detalle: `contrata|${d.p}`, path: '/valorar' });
      return json({ ok: true });
    }
    if (body.accion !== 'enviar') return json({ error: 'Acción no válida' }, 400);
    if (previa) return json({ ok: true, ya: true, suya: await reseñaDeElProfesional(admin, d.u, d.p) });

    const v = validarValoracion(body);
    if (!v.ok) return json({ error: v.error }, 400);
    const precio = validarPrecio(body.precio);
    if (!precio.ok) return json({ error: precio.error }, 400);

    const quien = String(reserva.requester_name ?? '').trim().split(/\s+/)[0].slice(0, 40) || 'Cliente';
    const { error } = await admin.from('reviews').insert({
      reviewer_id: d.u,
      reviewed_user_id: d.p,
      reviewer_name: quien,
      reviewer_role: 'Cliente',
      event_date: reserva.event_date,
      rating: v.valor.rating,
      comment: v.valor.comment,
      llego_puntual: v.valor.llego_puntual,
      cumplio_acordado: v.valor.cumplio_acordado,
      volveria_contratar: v.valor.volveria_contratar,
      approved: false,
    });
    if (error) { console.error('[particular-valorar] insert', error); return json({ error: 'No se pudo enviar' }, 500); }

    // Enviar la valoración también cierra la reserva (por si no pasó por «Sí»), y apunta el precio final.
    await cerrarReserva(admin, reserva.id, reserva.status, precio.valor);
    await admin.from('analytics_events').insert({ event_name: 'particular_valora_correo', user_id: d.u, detalle: `valora|${d.p}|${v.valor.rating}`, path: '/valorar' });
    // Aviso al admin, como el resto de reseñas pendientes.
    await fetch(`${url}/functions/v1/send-email`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'new_review_pending', data: {
        professionalName: nombre, reviewerName: quien, reviewerRole: 'Cliente',
        eventType: null, rating: v.valor.rating, comment: v.valor.comment,
      } }),
    }).catch(err => console.warn('[particular-valorar] aviso admin', err));

    return json({ ok: true, nombre, suya: await reseñaDeElProfesional(admin, d.u, d.p) });
  } catch (err) {
    console.error('[particular-valorar]', err);
    return json({ error: 'Error' }, 500);
  }
});
