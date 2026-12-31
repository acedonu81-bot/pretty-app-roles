-- 31 dic 2026: el oficio de la ficha lo cambia cada uno. Un DJ sin plan podía quitarse «DJ»,
-- contestar y volver a ponérselo. Ahora también cuenta lo que pide el cliente: para contestar
-- a una solicitud u oferta de DJ o disco móvil hace falta plan, diga lo que diga la ficha.
CREATE OR REPLACE FUNCTION public.necesita_plan_para(p_user uuid, p_oficios text[])
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT public.solo_con_plan(p_user)
      OR (cardinality(p_oficios) > 0 AND p_oficios <@ ARRAY['dj', 'disco-movil']
          AND COALESCE((SELECT public.plan_para_limites(p.id, p.subscription_tier) = 'free'
                          FROM public.profiles p WHERE p.user_id = p_user
                         ORDER BY p.is_primary DESC, p.created_at LIMIT 1), true));
$$;
REVOKE ALL ON FUNCTION public.necesita_plan_para(uuid, text[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.necesita_plan_para(uuid, text[]) TO service_role;

-- Solo sobre uno mismo (la usa el trigger, que corre como el profesional): no deja mirar el plan de otros.
CREATE OR REPLACE FUNCTION public.yo_necesito_plan_para(p_oficio text)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT public.necesita_plan_para(auth.uid(), ARRAY[p_oficio]); $$;
REVOKE ALL ON FUNCTION public.yo_necesito_plan_para(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.yo_necesito_plan_para(text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.guarda_estado_flash_profesional()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user = 'authenticated'
     AND auth.uid() = OLD.professional_user_id
     AND auth.uid() IS DISTINCT FROM OLD.created_by
     AND NOT public.es_admin() THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       AND NEW.status IN ('confirmed', 'completed', 'accepted', 'closed') THEN
      RAISE EXCEPTION 'El acuerdo se cierra en el chat, no desde la solicitud';
    END IF;
    IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible'
       AND public.yo_necesito_plan_para(OLD.professional_role) THEN
      RAISE EXCEPTION 'solicitudes_madrid_sin_plan' USING ERRCODE = 'P0001';
    END IF;
    IF NEW.agreed_price IS DISTINCT FROM OLD.agreed_price THEN
      RAISE EXCEPTION 'El precio se acuerda en el chat';
    END IF;
    IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible'
       AND NEW.source = 'particular' AND NEW.precio_orientativo IS NULL THEN
      RAISE EXCEPTION 'Pon tu precio "desde": el cliente compara precios';
    END IF;
    IF NEW.professional_note IS DISTINCT FROM OLD.professional_note
       AND char_length(COALESCE(NEW.professional_note, '')) > 140 THEN
      RAISE EXCEPTION 'La nota puede tener como mucho 140 caracteres';
    END IF;
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.limitar_ofertas_mes_nivel_base()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_perfil uuid;
  v_limite integer;
  v_otra boolean;
  v_pide text[];
  v_oficios text[];
BEGIN
  NEW.created_at := now();
  -- Serializa las altas del mismo profesional (se libera al acabar la transacción).
  PERFORM pg_advisory_xact_lock(hashtextextended('ofertas_mes:' || NEW.professional_user_id::text, 0));

  SELECT p.id INTO v_perfil
    FROM public.profiles p WHERE p.user_id = NEW.professional_user_id
   ORDER BY p.is_primary DESC, p.created_at LIMIT 1;

  -- Sin perfil = nivel base, sin ofertas (0).
  v_limite := CASE WHEN v_perfil IS NULL THEN 0 ELSE public.limite_ofertas_mes(v_perfil) END;

  -- Oferta solo de DJ o disco móvil: necesita plan aunque su ficha ya no diga DJ.
  SELECT CASE WHEN s.role IS NOT NULL THEN ARRAY[s.role] ELSE r.roles_needed END INTO v_pide
    FROM public.event_requests r
    LEFT JOIN public.event_request_slots s ON s.id = NEW.slot_id AND s.request_id = r.id
   WHERE r.id = NEW.request_id;
  SELECT array_agg(o) INTO v_oficios
    FROM unnest(v_pide) AS e(etiqueta)
   CROSS JOIN LATERAL unnest(coalesce(public.flash_rol_ui_a_roles(e.etiqueta), ARRAY[e.etiqueta])) AS o;
  IF public.necesita_plan_para(NEW.professional_user_id, v_oficios) THEN v_limite := 0; END IF;

  IF v_limite = 0 THEN
    RAISE EXCEPTION 'limite_ofertas_mes_madrid' USING ERRCODE = 'P0001';
  ELSIF v_limite = 1 THEN
    SELECT EXISTS (
      SELECT 1 FROM public.ofertas_mes_registro r
       WHERE r.user_id = NEW.professional_user_id
         AND r.request_id <> NEW.request_id
         AND r.creado >= date_trunc('month', now() AT TIME ZONE 'Europe/Madrid') AT TIME ZONE 'Europe/Madrid'
    ) INTO v_otra;
    IF v_otra THEN
      RAISE EXCEPTION 'limite_ofertas_mes' USING ERRCODE = 'P0001';
    END IF;
  END IF;

  INSERT INTO public.ofertas_mes_registro (user_id, request_id)
  VALUES (NEW.professional_user_id, NEW.request_id)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.limitar_ofertas_mes_nivel_base() FROM PUBLIC, anon, authenticated;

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
  v_sin_plan := necesita_plan_para(p_pro, ARRAY[b.professional_role]);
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
