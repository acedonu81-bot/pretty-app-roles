-- 1 dic 2026 (decisión de Daniel): en Madrid ya no hay DJ gratis. Un DJ en nivel base
-- (ni fundador ni de pago) de Madrid ve las ofertas pero NO puede apuntarse: tope 0.
-- "Sin ciudad" cuenta como Madrid (25 de 33 DJs base tienen zone='España' y nada más;
-- si no, bastaría con dejar la ciudad vacía para saltárselo). Fuera de Madrid sigue
-- el nivel base de siempre: 1 oferta al mes. Para reabrir Madrid, devolver 1 en la
-- rama de Madrid de limite_ofertas_mes().

-- Tope de ofertas al mes de un perfil: NULL = sin tope (fundador, de pago, antes del
-- lanzamiento), 1 = nivel base, 0 = DJ base de Madrid.
CREATE OR REPLACE FUNCTION public.limite_ofertas_mes(p_profile uuid)
RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN public.plan_para_limites(p.id, p.subscription_tier) <> 'free' THEN NULL
    WHEN (p.role = 'dj' OR 'dj' = ANY (coalesce(p.roles, '{}')))
     AND (
       coalesce(p.city_ref, '') ILIKE '%madrid%'
       OR coalesce(p.region, '') ILIKE '%madrid%'
       OR coalesce(p.zone, '') ILIKE '%madrid%'
       OR (nullif(trim(coalesce(p.city_ref, '')), '') IS NULL
           AND nullif(trim(coalesce(p.region, '')), '') IS NULL
           AND trim(coalesce(p.zone, '')) IN ('', 'España'))
     ) THEN 0
    ELSE 1
  END
  FROM public.profiles p
  WHERE p.id = p_profile;
$$;
REVOKE ALL ON FUNCTION public.limite_ofertas_mes(uuid) FROM PUBLIC, anon, authenticated;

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

  -- Sin perfil = nivel base (1), como antes.
  v_limite := CASE WHEN v_perfil IS NULL THEN 1 ELSE public.limite_ofertas_mes(v_perfil) END;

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

CREATE OR REPLACE FUNCTION public.mis_ofertas_mes()
RETURNS TABLE(limite integer, usadas integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT public.limite_ofertas_mes(p.id),
         public.ofertas_mes_usadas(p.user_id)
    FROM public.profiles p
   WHERE p.user_id = auth.uid()
   ORDER BY p.is_primary DESC, p.created_at
   LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.mis_ofertas_mes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.mis_ofertas_mes() TO authenticated;
