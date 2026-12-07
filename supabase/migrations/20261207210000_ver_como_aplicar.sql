-- 7 dic 2026: "Ver como" fallaba porque 20261202180000 nunca se aplicó. Aquí va solo lo que
-- falta (tabla, get/set y movimiento_nivel). movimiento_reciente_pagina NO se toca: la versión
-- viva (20261202200000) es posterior y ya usa admin_ver_como_get si existe.

CREATE TABLE IF NOT EXISTS public.admin_ver_como (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nivel text NOT NULL CHECK (nivel IN ('base', 'profesional')),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_ver_como ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.admin_ver_como FROM PUBLIC, anon, authenticated;

-- Nivel simulado del admin que pregunta; NULL si no es admin o no simula nada.
CREATE OR REPLACE FUNCTION public.admin_ver_como_get()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE WHEN public.es_admin()
              THEN (SELECT v.nivel FROM public.admin_ver_como v WHERE v.user_id = auth.uid())
         END;
$$;
REVOKE ALL ON FUNCTION public.admin_ver_como_get() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ver_como_get() TO authenticated;

-- 'base' o 'profesional' simula; NULL, '' o 'premium' deja la vista normal.
CREATE OR REPLACE FUNCTION public.admin_ver_como_set(p_nivel text)
RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.es_admin() THEN
    RAISE EXCEPTION 'Solo admin';
  END IF;
  IF p_nivel IS NULL OR p_nivel IN ('', 'premium') THEN
    DELETE FROM public.admin_ver_como WHERE user_id = auth.uid();
    RETURN NULL;
  END IF;
  IF p_nivel NOT IN ('base', 'profesional') THEN
    RAISE EXCEPTION 'Nivel no válido';
  END IF;
  INSERT INTO public.admin_ver_como (user_id, nivel) VALUES (auth.uid(), p_nivel)
  ON CONFLICT (user_id) DO UPDATE SET nivel = EXCLUDED.nivel, updated_at = now();
  RETURN p_nivel;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_ver_como_set(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_ver_como_set(text) TO authenticated;

-- El admin ve Premium salvo que simule otro nivel. Para el resto, igual que antes.
CREATE OR REPLACE FUNCTION public.movimiento_nivel()
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN public.es_admin() THEN COALESCE(public.admin_ver_como_get(), 'premium')
    ELSE COALESCE((
      SELECT CASE public.plan_para_limites(p.id, p.subscription_tier)
               WHEN 'business' THEN 'premium'
               WHEN 'starter' THEN 'profesional'
               WHEN 'pre' THEN 'profesional'
               ELSE 'base'
             END
        FROM public.profiles p
       WHERE p.user_id = auth.uid()
       ORDER BY p.is_primary DESC NULLS LAST, p.created_at
       LIMIT 1), 'base')
  END;
$$;
REVOKE ALL ON FUNCTION public.movimiento_nivel() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_nivel() TO authenticated;

INSERT INTO supabase_migrations.schema_migrations (version, name)
VALUES ('20261202180000', 'admin_ver_como_plan'), ('20261207210000', 'ver_como_aplicar')
ON CONFLICT (version) DO NOTHING;
