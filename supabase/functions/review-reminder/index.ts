import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { esLlamadaInterna, noAutorizado } from '../_shared/soloInterno.ts';
import { isDemoAccount } from './isDemoAccount.ts';
import { ayerEnMadrid, destinatariosPostFiesta, mensajePostFiesta } from '../_shared/postFiesta.ts';
import { firmarValoracion } from '../_shared/accesoParticular.ts';

// El sistema de reseñas está construido y verificado (RLS exige un
// flash_booking real) pero nadie lo usa: 0 filas en 6+ meses de producción,
// porque nunca se le pide al organizador (ni al profesional) que valore.
// La plantilla de email `pedir_valoracion` ya existía en send-email/index.ts
// pero no la disparaba nada — esta función es la pieza que faltaba.
//
// Dispara el día siguiente al evento (19 dic 2026, decisión de Daniel; antes eran 3
// días): event_date es texto libre tipo YYYY-MM-DD, no un date real — ver
// notify_new_flash_booking.sql.
// Se pide a las dos partes: el organizador valora al profesional desde su
// ficha pública (/p/:id, ReviewsSection en PublicProfile.tsx); el profesional
// valora al organizador desde SolicitudesTab.tsx (ReviewOrganizadorModal).

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  // Solo el cron (secreto interno) puede lanzar esto, ver _shared/soloInterno.ts.
  if (!esLlamadaInterna(req)) return noAutorizado();

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  const admin = createClient(supabaseUrl, serviceKey);

  // Antes que las reseñas: esas salen pronto si no hubo eventos hace 3 días.
  const postFiesta = await preguntarDiaDespues(admin, supabaseUrl, serviceKey);

  const targetDate = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const targetStr = targetDate.toISOString().slice(0, 10); // YYYY-MM-DD

  const { data: bookings, error: bookingsError } = await admin
    .from('flash_bookings')
    .select('id, created_by, professional_user_id, professional_name, requester_name, event_date, source')
    .eq('event_date', targetStr)
    .in('status', ['confirmed', 'completed'])
    .not('professional_user_id', 'is', null);

  if (bookingsError) {
    console.error('[review-reminder] fetch error', bookingsError);
    return new Response(JSON.stringify({ error: bookingsError.message }), { status: 500, headers: corsHeaders });
  }

  // Segunda vía de contratación: event_requests / event_request_responses.
  // No pasa por flash_bookings, así que el bloque de arriba nunca la veía —
  // el caso real (13 sep 2026) fue un evento del 11 sep contratado por esta
  // vía (hired_at en event_request_responses) que nunca disparó el email de
  // valoración. review_asked_at ya existía en el esquema para esto, solo
  // faltaba la pieza que lo dispara.
  const { data: hiredResponses, error: hiredError } = await admin
    .from('event_request_responses' as any)
    .select('id, request_id, professional_user_id, hired_at, review_asked_at, event_requests!inner(id, client_user_id, client_name, event_date)')
    .not('hired_at', 'is', null)
    .is('review_asked_at', null)
    .eq('event_requests.event_date', targetStr);

  if (hiredError) {
    console.error('[review-reminder] event_request_responses fetch error', hiredError);
  }

  if (!bookings?.length && !hiredResponses?.length) {
    return new Response(JSON.stringify({ sent: 0, postFiesta, message: 'No bookings yesterday' }), { headers: corsHeaders });
  }

  let sent = 0;
  const errors: string[] = [];

  const sendReminder = async (
    bookingId: string,
    userId: string,
    logSuffix: string,
    data: { name: string; titulo: string; otra_parte: string; es_organizador: boolean; ref: string },
  ) => {
    // logKey ya es único por evento (bookingId+logSuffix): un mismo
    // user_id+type real solo debería darse una vez, cualquier día. Antes el
    // orden era SELECT -> enviar -> INSERT, sin transacción: dos invocaciones
    // de la función (test manual, reintento) podían pasar el SELECT antes de
    // que cualquiera insertara, y ambas enviaban — pasó el 13 sep 2026 (4
    // copias de "pedir_valoracion" a acedonu81@gmail.com en 19 min).
    //
    // Ahora se reserva el envío insertando el log ANTES de llamar a
    // send-email: el UNIQUE(user_id, type, sent_day) de email_logs (migración
    // 20260926130000) hace que una segunda invocación concurrente falle aquí
    // con conflicto y nunca llegue a enviar el email duplicado.
    const logKey = `review_reminder_${bookingId}_${logSuffix}`;
    const { error: reserveError } = await admin.from('email_logs' as any).insert({
      user_id: userId,
      type: logKey,
      sent_at: new Date().toISOString(),
    });
    if (reserveError) return; // ya reservado (o insertado) por otra invocación

    const { data: userData, error: userError } = await admin.auth.admin.getUserById(userId);
    if (userError || !userData?.user?.email) {
      console.warn('[review-reminder] no email for', userId);
      return;
    }
    if (isDemoAccount(userData.user.email)) return;

    const res = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${serviceKey}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
      body: JSON.stringify({
        type: 'pedir_valoracion',
        data: { email: userData.user.email, ...data },
      }),
    });

    if (!res.ok) {
      console.error('[review-reminder] send failed for', userId, await res.text());
      errors.push(userId);
      return;
    }

    sent++;
  };

  for (const b of bookings) {
    try {
      // Organizador → valora al profesional (solo si aún no lo valoró).
      const { data: existingReview } = await admin
        .from('reviews')
        .select('id')
        .eq('reviewer_id', b.created_by)
        .eq('reviewed_user_id', b.professional_user_id)
        .maybeSingle();

      // El particular ya recibe su botón de valorar en el correo del día después.
      if (!existingReview && b.source !== 'particular') {
        await sendReminder(b.id, b.created_by, 'organizador', {
          name: b.requester_name || 'Organizador',
          titulo: `tu evento con ${b.professional_name}`,
          otra_parte: b.professional_name,
          es_organizador: true,
          ref: b.professional_user_id as string,
        });
      }

      // Profesional → valora al organizador (solo si aún no lo valoró).
      const { data: existingReviewReverse } = await admin
        .from('reviews')
        .select('id')
        .eq('reviewer_id', b.professional_user_id)
        .eq('reviewed_user_id', b.created_by)
        .maybeSingle();

      if (!existingReviewReverse) {
        await sendReminder(b.id, b.professional_user_id as string, 'profesional', {
          name: b.professional_name || 'Profesional',
          titulo: `el evento con ${b.requester_name || 'el organizador'}`,
          otra_parte: b.requester_name || 'el organizador',
          es_organizador: false,
          ref: b.created_by,
        });
      }
    } catch (e) {
      console.error('[review-reminder] unexpected error for', b.created_by, e);
      errors.push(b.created_by);
    }
  }

  for (const r of (hiredResponses as any[]) || []) {
    const request = r.event_requests;
    const clientUserId = request?.client_user_id;
    if (!clientUserId) continue;
    try {
      const { data: profProfile } = await admin
        .from('profiles')
        .select('display_name')
        .eq('user_id', r.professional_user_id)
        .maybeSingle();
      const profName = profProfile?.display_name || 'el profesional';
      const clientName = request?.client_name || 'Organizador';

      // Organizador → valora al profesional (solo si aún no lo valoró).
      const { data: existingReview } = await admin
        .from('reviews')
        .select('id')
        .eq('reviewer_id', clientUserId)
        .eq('reviewed_user_id', r.professional_user_id)
        .maybeSingle();

      if (!existingReview) {
        await sendReminder(r.request_id, clientUserId, `request_organizador_${r.id}`, {
          name: clientName,
          titulo: `tu evento con ${profName}`,
          otra_parte: profName,
          es_organizador: true,
          ref: r.professional_user_id as string,
        });
      }

      // Profesional → valora al organizador (solo si aún no lo valoró).
      const { data: existingReviewReverse } = await admin
        .from('reviews')
        .select('id')
        .eq('reviewer_id', r.professional_user_id)
        .eq('reviewed_user_id', clientUserId)
        .maybeSingle();

      if (!existingReviewReverse) {
        await sendReminder(r.request_id, r.professional_user_id, `request_profesional_${r.id}`, {
          name: profName,
          titulo: `el evento con ${clientName}`,
          otra_parte: clientName,
          es_organizador: false,
          ref: clientUserId,
        });
      }

      await admin
        .from('event_request_responses' as any)
        .update({ review_asked_at: new Date().toISOString() })
        .eq('id', r.id);
    } catch (e) {
      console.error('[review-reminder] unexpected error for request response', r.id, e);
      errors.push(r.id);
    }
  }

  return new Response(
    JSON.stringify({ sent, errors: errors.length, checked: (bookings?.length || 0) + (hiredResponses?.length || 0) }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  );
});

// Un correo al particular el día después de su fiesta (ver _shared/postFiesta.ts).
async function preguntarDiaDespues(admin: ReturnType<typeof createClient>, supabaseUrl: string, serviceKey: string) {
  const ayer = ayerEnMadrid(new Date());
  const { data: filas, error } = await admin
    .from('flash_bookings')
    .select('created_by, requester_name, requester_contact, status, professional_user_id, professional_name')
    .eq('event_date', ayer)
    .eq('source', 'particular')
    .not('es_autorregistro', 'is', true);
  if (error) {
    console.error('[review-reminder] post-fiesta fetch error', error);
    return 0;
  }

  let enviados = 0;
  for (const d of destinatariosPostFiesta((filas ?? []) as any[])) {
    try {
      const email = d.email ?? (await admin.auth.admin.getUserById(d.userId)).data?.user?.email;
      if (!email || isDemoAccount(email)) continue;
      // Reserva antes de enviar: UNIQUE(user_id, type, sent_day) evita duplicados.
      const { error: yaReservado } = await admin.from('email_logs' as any)
        .insert({ user_id: d.userId, type: `particular_post_fiesta_${ayer}`, sent_at: new Date().toISOString() } as any);
      if (yaReservado) continue;
      // Un botón por profesional que le contestó (18 dic 2026): valorar sin entrar en XPEAK.
      const botones: { texto: string; url: string }[] = [];
      for (const pro of d.profesionales) {
        const url = await firmarValoracion(d.userId, pro.id);
        if (url) botones.push({ texto: `Valorar a ${pro.nombre} →`, url });
      }
      const res = await fetch(`${supabaseUrl}/functions/v1/send-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${serviceKey}`, 'x-internal-secret': Deno.env.get('INTERNAL_SECRET') ?? '' },
        body: JSON.stringify({ type: 'particular_mensaje', data: { email, user_id: d.userId, ...mensajePostFiesta(d.nombre, botones) } }),
      });
      if (res.ok) enviados++;
      else console.error('[review-reminder] post-fiesta send failed', d.userId, await res.text());
    } catch (e) {
      console.error('[review-reminder] post-fiesta error', d.userId, e);
    }
  }
  return enviados;
}
