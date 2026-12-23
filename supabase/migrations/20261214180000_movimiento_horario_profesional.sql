-- 14 dic 2026: el horario de una solicitud se ve desde el plan Profesional (antes solo Premium).
-- Solo cambia la lista de lo que se le quita a 'profesional'; el resto es la función de 20261202200000.
CREATE OR REPLACE FUNCTION public.movimiento_reciente_pagina()
RETURNS TABLE(tipo text, servicio text, lugar text, creado timestamptz, detalle jsonb, oculto text[], muestra boolean, apunte jsonb)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  v_nivel text;
  v_quitar text[];
  v_sim text[];
  v_simulado text;
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  v_nivel := public.movimiento_nivel();
  -- "Ver como" del admin (20261202180000) solo si esa migración está aplicada.
  IF to_regprocedure('public.admin_ver_como_get()') IS NOT NULL THEN
    EXECUTE 'SELECT public.admin_ver_como_get()' INTO v_simulado;
  END IF;
  v_sim := CASE WHEN v_simulado IS NOT NULL THEN ARRAY['quien'] ELSE ARRAY[]::text[] END;
  v_quitar := v_sim || CASE v_nivel
                WHEN 'premium' THEN ARRAY[]::text[]
                WHEN 'profesional' THEN ARRAY['musica', 'n']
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
         CASE WHEN es_muestra THEN f.detalle - v_sim - 'clave' ELSE f.detalle - v_quitar - 'clave' END,
         CASE WHEN es_muestra THEN ARRAY[]::text[]
              ELSE ARRAY(SELECT k FROM unnest(v_quitar) k WHERE f.detalle ? k AND k <> 'quien') END,
         es_muestra,
         CASE WHEN a.e IS NULL THEN NULL
              WHEN v_nivel <> 'premium' THEN jsonb_build_object('abierta', a.e->'abierta')
              WHEN (a.e->>'puede')::boolean THEN (a.e - '_rol' - '_nombre') || jsonb_build_object('clave', f.detalle->>'clave')
              ELSE a.e - '_rol' - '_nombre' END
    FROM f
    CROSS JOIN mu
    CROSS JOIN LATERAL (SELECT COALESCE(v_nivel = 'profesional' AND f.pos = mu.pos, false) AS es_muestra) x
    LEFT JOIN LATERAL (
      SELECT CASE WHEN f.tipo IN ('solicitud', 'contacto') AND f.detalle ? 'clave'
                  THEN public.movimiento_apunte((f.detalle->>'clave')::uuid, v_nivel, f.servicio) END AS e
    ) a ON true
   ORDER BY f.creado DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.movimiento_reciente_pagina() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.movimiento_reciente_pagina() TO authenticated;

