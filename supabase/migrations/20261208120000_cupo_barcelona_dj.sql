-- 8 dic 2026 (decisión de Daniel): para arrancar Barcelona, los 20 primeros DJ NUEVOS de
-- la provincia de Barcelona tienen Profesional gratis 3 meses. Cuenta cuando el perfil
-- está aprobado y con foto (mismo mínimo que los fundadores, 20261123100000).
-- Reutiliza redes_fundadores: plan_para_limites() y redes_visibles() ya lo respetan.
-- Para cerrar el cupo antes: DROP TRIGGER zzzz_cupo_barcelona_dj ON public.profiles;
-- (quien ya lo tiene conserva sus 3 meses).

-- Una fila por plaza dada. Sin FK al perfil: borrar la cuenta no libera la plaza.
CREATE TABLE IF NOT EXISTS public.cupo_barcelona_dj (
  user_id uuid PRIMARY KEY,
  profile_id uuid NOT NULL,
  otorgado timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.cupo_barcelona_dj ENABLE ROW LEVEL SECURITY;
CREATE POLICY "cupo_barcelona_dj: admin lee" ON public.cupo_barcelona_dj
  FOR SELECT TO authenticated USING (public.has_role((SELECT auth.uid()), 'admin'));
GRANT SELECT ON public.cupo_barcelona_dj TO authenticated;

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
  VALUES (NEW.id, now() + interval '3 months');
  PERFORM public.publicar_redes(NEW.id);
  RETURN NULL;
EXCEPTION WHEN OTHERS THEN
  -- Un fallo del cupo nunca impide crear ni guardar el perfil.
  RAISE WARNING 'cupo_barcelona_dj: %', SQLERRM;
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.conceder_cupo_barcelona_dj() FROM PUBLIC, anon, authenticated;

-- Sin "UPDATE OF": city_ref y validation_status los cambian otros triggers BEFORE.
-- El WHEN evita ejecutar la función en las escrituras de perfiles que no son de Barcelona.
DROP TRIGGER IF EXISTS zzzz_cupo_barcelona_dj ON public.profiles;
CREATE TRIGGER zzzz_cupo_barcelona_dj
  AFTER INSERT OR UPDATE ON public.profiles
  FOR EACH ROW WHEN (NEW.city_ref = 'Barcelona')
  EXECUTE FUNCTION public.conceder_cupo_barcelona_dj();
