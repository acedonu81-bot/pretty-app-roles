-- 31 dic 2026: en las ofertas de organizador el plan se decide por la plaza. La plaza tiene que
-- ser de esa oferta y no se cambia después (si el organizador la quita, se queda en NULL).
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
  -- La web siempre manda la plaza: sin ella (o con la de otra oferta) no se sabe qué oficio cubre.
  IF EXISTS (SELECT 1 FROM public.event_request_slots s WHERE s.request_id = NEW.request_id)
     AND NOT EXISTS (SELECT 1 FROM public.event_request_slots s WHERE s.request_id = NEW.request_id AND s.id = NEW.slot_id) THEN
    RAISE EXCEPTION 'plaza_no_valida' USING ERRCODE = 'P0001';
  END IF;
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

CREATE OR REPLACE FUNCTION public.respuesta_oferta_campos_fijos()
RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.request_id IS DISTINCT FROM OLD.request_id
     OR NEW.professional_user_id IS DISTINCT FROM OLD.professional_user_id
     OR (NEW.slot_id IS DISTINCT FROM OLD.slot_id AND NEW.slot_id IS NOT NULL) THEN
    RAISE EXCEPTION 'respuesta_no_editable' USING ERRCODE = 'P0001';
  END IF;
  NEW.created_at := OLD.created_at;
  RETURN NEW;
END;
$$;
