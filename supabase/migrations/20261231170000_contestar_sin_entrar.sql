-- Contestar a una solicitud sin contraseña (31 dic 2026): xpeak.es/contestar, desde el correo y el
-- WhatsApp. Aplicar suelta (nunca db push). Nace apagado: hasta encenderlo todo sigue como antes.
INSERT INTO public.interruptores (clave, activo, nota)
VALUES ('contestar_sin_entrar', false, 'Página «Contestar»: enlaces del correo y del WhatsApp al profesional')
ON CONFLICT (clave) DO NOTHING;

-- Todo en un sitio: mirar (p_accion 'ver') y contestar ('puedo', 'nopuedo'). Los triggers que
-- vigilan al profesional solo miran a quien entra con sesión, así que aquí se repiten sus reglas.
-- estado: abierta · puede · nopuede · elegida · cerrada · pasada · no_existe
CREATE OR REPLACE FUNCTION public.contestar_solicitud(
  p_pro uuid, p_booking uuid, p_accion text DEFAULT 'ver',
  p_precio numeric DEFAULT NULL, p_horas numeric DEFAULT NULL, p_incluye text[] DEFAULT NULL, p_nota text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b public.flash_bookings; v_estado text; v_sin_plan boolean; v_aviso text; v_rapida boolean := false; v_veces int; v_antes text;
BEGIN
  -- Quien contesta es él: los triggers de la oferta y del aviso al cliente miran auth.uid().
  PERFORM set_config('request.jwt.claims', jsonb_build_object('sub', p_pro, 'role', 'service_role')::text, true);
  PERFORM set_config('request.jwt.claim.sub', p_pro::text, true);
  SELECT * INTO b FROM flash_bookings
   WHERE id = p_booking AND professional_user_id = p_pro AND source = 'particular' FOR UPDATE;
  IF NOT FOUND THEN RETURN jsonb_build_object('estado', 'no_existe'); END IF;
  v_sin_plan := solo_con_plan(p_pro);
  v_antes := b.status;

  v_estado := contestar_estado(b);
  IF p_accion IN ('puedo', 'nopuedo') THEN
    IF v_estado NOT IN ('abierta', 'puede', 'nopuede') THEN
      v_aviso := 'tarde';
    ELSIF p_accion = 'nopuedo' THEN
      IF b.status <> 'rejected' THEN UPDATE flash_bookings SET status = 'rejected' WHERE id = b.id; v_aviso := 'dicho'; END IF;
    ELSIF v_sin_plan AND b.status <> 'disponible' THEN
      v_aviso := 'sin_plan';
    ELSIF p_precio IS NULL OR p_precio < 1 OR p_precio > 100000 OR p_precio <> round(p_precio)
       OR char_length(COALESCE(p_nota, '')) > 140 THEN
      v_aviso := 'datos';
    ELSE
      BEGIN
        UPDATE flash_bookings SET status = 'disponible', precio_orientativo = p_precio, precio_total = true,
               precio_horas = p_horas, incluye = NULLIF(p_incluye, '{}'), professional_note = NULLIF(btrim(p_nota), '')
         WHERE id = b.id;
        v_aviso := 'dicho';
        -- Respuesta Rápida: igual que en el panel, una vez por solicitud.
        IF v_antes = 'pending' AND b.created_at > now() - interval '1 hour' THEN
          UPDATE profiles SET fast_responder_count = COALESCE(fast_responder_count, 0) + 1
           WHERE id = (SELECT id FROM profiles WHERE user_id = p_pro ORDER BY is_primary DESC, created_at LIMIT 1) RETURNING fast_responder_count INTO v_veces;
          v_rapida := v_veces IS NOT NULL;
        END IF;
      EXCEPTION WHEN raise_exception THEN
        IF SQLERRM <> 'oferta_ya_elegida' THEN RAISE; END IF;
        v_aviso := 'tarde';
      END;
    END IF;
    SELECT * INTO b FROM flash_bookings WHERE id = p_booking;
    v_estado := CASE WHEN v_aviso = 'tarde' AND b.status = 'disponible' AND contestar_estado(b) = 'puede' THEN 'elegida' ELSE contestar_estado(b) END;
  END IF;

  RETURN jsonb_build_object('estado', v_estado, 'aviso', v_aviso, 'sin_plan', v_sin_plan, 'antes', v_antes, 'confirmada', b.status IN ('confirmed', 'accepted', 'completed', 'closed'), 'rapida', v_rapida, 'veces', v_veces,
    'cliente', b.requester_name, 'fecha', b.event_date, 'lugar', b.event_location, 'texto', b.event_description, 'rol', b.professional_role,
    'pro', b.professional_name, 'precio', b.precio_orientativo, 'horas', b.precio_horas, 'incluye', b.incluye, 'nota', b.professional_note,
    'ficha', (SELECT price_per_event FROM profiles WHERE user_id = p_pro ORDER BY is_primary DESC, created_at LIMIT 1));
END $$;

CREATE OR REPLACE FUNCTION public.contestar_estado(b public.flash_bookings)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT CASE
    WHEN b.status IN ('confirmed', 'accepted', 'completed', 'closed') THEN 'elegida'
    WHEN b.event_date ~ '^\d{4}-\d{2}-\d{2}$' AND b.event_date < to_char(now() AT TIME ZONE 'Europe/Madrid', 'YYYY-MM-DD') THEN 'pasada'
    WHEN b.status NOT IN ('pending', 'disponible', 'rejected') THEN 'cerrada'
    WHEN b.status = 'disponible' AND b.quiero_at IS NOT NULL THEN 'elegida'
    -- El cliente ya ha cerrado con otro del mismo servicio para esa fecha.
    WHEN EXISTS (SELECT 1 FROM flash_bookings o WHERE o.created_by = b.created_by AND o.source = 'particular' AND o.id <> b.id
           AND o.event_date = b.event_date AND o.status = 'confirmed'
           AND mismo_servicio(o.event_description, o.professional_role, b.event_description, b.professional_role)) THEN 'cerrada'
    WHEN b.status = 'disponible' THEN 'puede'
    WHEN b.status = 'rejected' THEN 'nopuede'
    ELSE 'abierta' END
$$;
REVOKE ALL ON FUNCTION public.contestar_solicitud(uuid, uuid, text, numeric, numeric, text[], text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.contestar_estado(public.flash_bookings) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.contestar_solicitud(uuid, uuid, text, numeric, numeric, text[], text) TO service_role;

-- El recordatorio dice de qué solicitud es, para que su correo lleve el enlace. Lo demás, igual.
CREATE OR REPLACE FUNCTION public.remind_pending_flash_bookings()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  r record;
  v_admin uuid;
  v_mins int;
  v_stage int;
  v_titulo text;
  v_cuerpo text;
  v_hdr jsonb;
BEGIN
  FOR r IN
    SELECT * FROM public.flash_bookings
    WHERE status = 'pending'
      AND created_at > now() - interval '48 hours'
      AND ( (reminder_sent_at IS NULL AND created_at < now() - interval '15 minutes')
         OR (reminder_sent_at IS NOT NULL AND reminder2_sent_at IS NULL AND created_at < now() - interval '60 minutes') )
  LOOP
    v_stage := CASE WHEN r.reminder_sent_at IS NULL THEN 1 ELSE 2 END;
    v_mins := GREATEST(15, EXTRACT(EPOCH FROM (now() - r.created_at)) / 60)::int;

    IF r.professional_user_id IS NOT NULL THEN
      v_titulo := CASE WHEN v_stage = 1 THEN 'Tienes una solicitud esperando' ELSE 'Sigue sin respuesta, lleva 1 hora' END;
      v_cuerpo := COALESCE(NULLIF(trim(r.requester_name), ''), 'Un cliente')
        || ' te escribió hace ' || v_mins || ' min y espera respuesta.'
        || ' Pulsa Sí, puedo o No puedo: quien responde recibe más encargos.';

      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (r.professional_user_id, 'booking_reminder', v_titulo, v_cuerpo, '/dashboard?view=flashbooking&tab=solicitudes');

      BEGIN
        v_hdr := jsonb_build_object(
          'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk',
          'x-internal-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret'),
          'Content-Type', 'application/json');
        PERFORM net.http_post(
          url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-push',
          headers := v_hdr,
          body := jsonb_build_object('user_id', r.professional_user_id, 'title', v_titulo, 'body', v_cuerpo,
            'url', '/dashboard?view=flashbooking&tab=solicitudes', 'tag', 'flash-rem-' || r.id || '-' || v_stage));
        PERFORM net.http_post(
          url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-email',
          headers := v_hdr,
          body := jsonb_build_object('type', 'booking_reminder', 'data', jsonb_build_object(
            'professional_user_id', r.professional_user_id, 'stage', v_stage,
            'requester_name', r.requester_name, 'event_date', r.event_date,
            'event_location', NULLIF(trim(COALESCE(r.event_location, '')), ''),
            'event_description', r.event_description, 'booking_id', r.id)));
      EXCEPTION WHEN OTHERS THEN
        RAISE WARNING 'remind_pending_flash_bookings: aviso externo % : %', r.id, SQLERRM;
      END;
    END IF;

    FOR v_admin IN SELECT user_id FROM public.user_roles WHERE role = 'admin' LOOP
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (
        v_admin, 'admin_booking_reminder',
        'Solicitud sin responder (' || v_mins || ' min)',
        COALESCE(NULLIF(trim(r.requester_name), ''), 'Un cliente')
          || ' sigue sin respuesta'
          || CASE WHEN NULLIF(trim(r.professional_name), '') IS NOT NULL
                  THEN ' de ' || r.professional_name ELSE '' END
          || '. Contacto: ' || COALESCE(NULLIF(trim(r.requester_contact), ''), 'sin datos'),
        '/dashboard?view=admin'
      );
    END LOOP;

    IF v_stage = 1 THEN
      UPDATE public.flash_bookings SET reminder_sent_at = now() WHERE id = r.id;
    ELSE
      UPDATE public.flash_bookings SET reminder2_sent_at = now() WHERE id = r.id;
    END IF;
  END LOOP;
END;
$function$;
