-- Directo programado desde un Evento del tablón (13 dic 2026): a la hora del
-- evento se enciende solo, como si pulsara "Empezar directo". Todo lo que ya
-- enseña los directos (landing, directorio, ficha, tablón) lo ve sin cambios.
-- No espera a la aprobación del anuncio (un directo tampoco la necesita), pero
-- rechazarlo o borrarlo antes de la hora lo anula.
ALTER TABLE public.tablon_anuncios
  ADD COLUMN directo_url text,
  ADD COLUMN directo_horas int NOT NULL DEFAULT 2 CHECK (directo_horas BETWEEN 1 AND 4),
  ADD COLUMN directo_activado_at timestamptz;

CREATE OR REPLACE FUNCTION public.tablon_programar_directo(p_anuncio uuid, p_url text, p_horas int DEFAULT 2)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_a public.tablon_anuncios%ROWTYPE;
  v_rol text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'sin_sesion'; END IF;
  SELECT * INTO v_a FROM public.tablon_anuncios a
   WHERE a.id = p_anuncio AND (a.user_id = v_uid OR public.is_admin()) AND a.estado IN ('pendiente', 'publicado');
  IF NOT FOUND THEN RAISE EXCEPTION 'no_existe'; END IF;
  IF v_a.tipo <> 'evento' OR v_a.fecha_evento IS NULL OR v_a.hora IS NULL THEN RAISE EXCEPTION 'falta_hora'; END IF;
  SELECT p.role INTO v_rol FROM public.profiles p
   WHERE p.user_id = v_a.user_id ORDER BY p.is_primary DESC NULLS LAST, p.created_at LIMIT 1;
  IF v_rol IS NULL OR v_rol IN ('empresario', 'particular', 'pending') THEN RAISE EXCEPTION 'solo_profesionales'; END IF;
  -- La misma regla que profiles_validar_directo: si no, fallaría a la hora en punto.
  IF p_url IS NULL OR length(p_url) > 300 OR p_url ~ '[\s\\]'
     OR (p_url !~* '^(https?://)?([a-z0-9-]+\.)*(twitch\.tv|youtube\.com|youtu\.be)(:[0-9]+)?([/?#]|$)'
         AND p_url !~* '^(https?://)?(www\.)?hearthis\.at(:[0-9]+)?/(?!live(/|\?|#|$))[^/?#\s]+') THEN
    RAISE EXCEPTION 'enlace_directo';
  END IF;
  UPDATE public.tablon_anuncios
     SET directo_url = p_url, directo_horas = least(greatest(coalesce(p_horas, 2), 1), 4), directo_activado_at = NULL
   WHERE id = p_anuncio;
END;
$$;

CREATE OR REPLACE FUNCTION public.tablon_activar_directos()
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  r record;
  n int := 0;
BEGIN
  FOR r IN
    SELECT a.id, a.user_id, a.titulo, a.directo_url, a.directo_horas,
           (a.fecha_evento + a.hora) AT TIME ZONE 'Europe/Madrid' AS inicio
      FROM public.tablon_anuncios a
     WHERE a.directo_url IS NOT NULL AND a.directo_activado_at IS NULL
       AND a.estado IN ('pendiente', 'publicado')
       AND (a.fecha_evento + a.hora) AT TIME ZONE 'Europe/Madrid' <= now()
       AND (a.fecha_evento + a.hora) AT TIME ZONE 'Europe/Madrid' > now() - make_interval(hours => a.directo_horas)
     FOR UPDATE SKIP LOCKED
  LOOP
    BEGIN
      UPDATE public.profiles p
         SET is_live = true, stream_url = r.directo_url, stream_title = left(r.titulo, 80),
             live_started_at = now(), live_ends_at = r.inicio + make_interval(hours => r.directo_horas)
       WHERE p.id = (SELECT q.id FROM public.profiles q WHERE q.user_id = r.user_id
                      ORDER BY q.is_primary DESC NULLS LAST, q.created_at LIMIT 1);
      UPDATE public.tablon_anuncios SET directo_activado_at = now() WHERE id = r.id;
      n := n + 1;
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'directo programado % no encendido: %', r.id, SQLERRM;
    END;
  END LOOP;
  RETURN n;
END;
$$;

REVOKE ALL ON FUNCTION public.tablon_programar_directo(uuid, text, int) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tablon_programar_directo(uuid, text, int) TO authenticated;
REVOKE ALL ON FUNCTION public.tablon_activar_directos() FROM PUBLIC, anon, authenticated;

SELECT cron.schedule('tablon-activar-directos', '* * * * *', 'select public.tablon_activar_directos()');
