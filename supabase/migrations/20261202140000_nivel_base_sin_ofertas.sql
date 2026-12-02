-- 2 dic 2026 (decisión de Daniel): el nivel base (ni fundador ni de pago) no se apunta
-- a ofertas de organizadores en ningún sitio, no solo los DJ de Madrid. Las ve, pero
-- para apuntarse necesita un plan. Como solo_con_plan() usa esta misma función, el
-- nivel base tampoco contesta "Sí, puedo" a solicitudes de particulares: base = mirar,
-- Profesional = trabajar. Base: 20261201120000 (rama de Madrid) y 20261201180000.
-- Para reabrir, devolver 1 en la rama ELSE.

CREATE OR REPLACE FUNCTION public.limite_ofertas_mes(p_profile uuid)
RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN public.plan_para_limites(p.id, p.subscription_tier) <> 'free' THEN NULL
    ELSE 0
  END
  FROM public.profiles p
  WHERE p.id = p_profile;
$$;
REVOKE ALL ON FUNCTION public.limite_ofertas_mes(uuid) FROM PUBLIC, anon, authenticated;

-- Cerrado por defecto (revisión de seguridad, 2 dic): un profesional sin perfil cuenta
-- como nivel base (0), no como 1 al mes; y solo_con_plan() sin perfil devuelve true.
-- NULL de limite_ofertas_mes sigue siendo "sin tope" (Profesional, Premium, fundadores).
CREATE OR REPLACE FUNCTION public.limitar_ofertas_mes_nivel_base()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_perfil uuid;
  v_limite integer;
  v_otra boolean;
BEGIN
  NEW.created_at := now();
  -- Serializa las altas del mismo profesional (se libera al acabar la transacción).
  PERFORM pg_advisory_xact_lock(hashtextextended('ofertas_mes:' || NEW.professional_user_id::text, 0));

  SELECT p.id INTO v_perfil
    FROM public.profiles p WHERE p.user_id = NEW.professional_user_id
   ORDER BY p.is_primary DESC, p.created_at LIMIT 1;

  -- Sin perfil = nivel base, sin ofertas (0).
  v_limite := CASE WHEN v_perfil IS NULL THEN 0 ELSE public.limite_ofertas_mes(v_perfil) END;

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

CREATE OR REPLACE FUNCTION public.solo_con_plan(p_user uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT COALESCE((
    SELECT public.limite_ofertas_mes(p.id) = 0
      FROM public.profiles p
     WHERE p.user_id = p_user
     ORDER BY p.is_primary DESC, p.created_at
     LIMIT 1), true);
$$;
REVOKE ALL ON FUNCTION public.solo_con_plan(uuid) FROM PUBLIC, anon, authenticated;
