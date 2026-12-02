-- 2 dic 2026: "Ver como" para el admin. Permite ver Movimiento reciente como lo ve el nivel
-- base o Profesional, sin cambiar de cuenta. Solo lo puede usar un admin y solo afecta a
-- Movimiento reciente (movimiento_nivel y movimiento_reciente_pagina). Premium = la vista
-- normal del admin, así que elegirlo borra la simulación.
-- Base: 20261202160000_movimiento_reciente_pagina.sql.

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

-- Igual que antes, y mientras el admin simula también quita 'quien' (los nombres de cliente
-- que solo ve el admin), para que la vista sea la de un profesional de verdad.
CREATE OR REPLACE FUNCTION public.movimiento_reciente_pagina()
RETURNS TABLE(tipo text, servicio text, lugar text, creado timestamptz, detalle jsonb, oculto text[], muestra boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_nivel text;
  v_quitar text[];
  v_sim text[];
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  v_nivel := public.movimiento_nivel();
  v_sim := CASE WHEN public.admin_ver_como_get() IS NOT NULL THEN ARRAY['quien'] ELSE ARRAY[]::text[] END;
  v_quitar := v_sim || CASE v_nivel
                WHEN 'premium' THEN ARRAY[]::text[]
                WHEN 'profesional' THEN ARRAY['horario', 'musica', 'n']
                ELSE ARRAY['personas', 'horario', 'musica', 'n']
              END;
  RETURN QUERY
  WITH f AS (
    SELECT m.*, row_number() OVER (ORDER BY m.creado DESC) AS pos FROM public.movimiento_filas(50) m
  ), mu AS (
    SELECT min(f.pos) AS pos FROM f
     WHERE f.tipo IN ('solicitud', 'contacto')
       AND (f.creado AT TIME ZONE 'Europe/Madrid')::date = (now() AT TIME ZONE 'Europe/Madrid')::date
  )
  SELECT f.tipo, f.servicio, f.lugar, f.creado,
         CASE WHEN es_muestra THEN f.detalle - v_sim ELSE f.detalle - v_quitar END,
         CASE WHEN es_muestra THEN ARRAY[]::text[]
              ELSE ARRAY(SELECT k FROM unnest(v_quitar) k WHERE f.detalle ? k AND k <> 'quien') END,
         es_muestra
    FROM f
    CROSS JOIN mu
    CROSS JOIN LATERAL (SELECT COALESCE(v_nivel = 'profesional' AND f.pos = mu.pos, false) AS es_muestra) x
   ORDER BY f.creado DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.movimiento_reciente_pagina() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_reciente_pagina() TO authenticated;
