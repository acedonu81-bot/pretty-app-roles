-- 14 dic 2026 (decisión de Daniel): el cupo de Barcelona baja de 3 meses a 1 mes.
-- Se cambia con 0 plazas usadas, así que no afecta a nadie.

CREATE OR REPLACE FUNCTION public.conceder_cupo_barcelona_dj()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF NOT (
        NEW.created_at >= timestamptz '2026-12-08 00:00:00+01'
    AND (NEW.role = 'dj' OR 'dj' = ANY (coalesce(NEW.roles, '{}')))
    AND NEW.city_ref = 'Barcelona'
    AND NEW.validation_status = 'approved'
    AND nullif(trim(NEW.photo_url), '') IS NOT NULL
    AND coalesce(NEW.subscription_tier, 'free') = 'free'
    AND NOT coalesce(NEW.is_seed, false)
    AND NOT coalesce(NEW.is_seed_profile, false)
  ) THEN
    RETURN NULL;
  END IF;

  -- De una en una: dos altas a la vez no pueden coger la plaza 21.
  PERFORM pg_advisory_xact_lock(hashtextextended('cupo_barcelona_dj', 0));

  IF EXISTS (SELECT 1 FROM public.cupo_barcelona_dj c WHERE c.user_id = NEW.user_id)
     OR EXISTS (SELECT 1 FROM public.redes_fundadores f WHERE f.profile_id = NEW.id)
     OR (SELECT count(*) FROM public.cupo_barcelona_dj) >= 20 THEN
    RETURN NULL;
  END IF;

  INSERT INTO public.cupo_barcelona_dj (user_id, profile_id) VALUES (NEW.user_id, NEW.id);
  INSERT INTO public.redes_fundadores (profile_id, hasta)
  VALUES (NEW.id, now() + interval '1 month');
  PERFORM public.publicar_redes(NEW.id);
  RETURN NULL;
EXCEPTION WHEN OTHERS THEN
  -- Un fallo del cupo nunca impide crear ni guardar el perfil.
  RAISE WARNING 'cupo_barcelona_dj: %', SQLERRM;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.conceder_cupo_barcelona_dj() FROM PUBLIC, anon, authenticated;

