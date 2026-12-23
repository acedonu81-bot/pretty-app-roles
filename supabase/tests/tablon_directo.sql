BEGIN;
DO $$
DECLARE dj uuid := gen_random_uuid(); otro uuid := gen_random_uuid(); a uuid; ahora timestamp := (now() AT TIME ZONE 'Europe/Madrid'); r record; n int;
BEGIN
  INSERT INTO auth.users (id, email) VALUES (dj, 'dj@example.invalid'), (otro, 'otro@example.invalid');
  INSERT INTO public.profiles (user_id, display_name, role, is_primary) VALUES (dj, 'DJ Ana', 'dj', true), (otro, 'Otro', 'dj', true);
  INSERT INTO public.tablon_anuncios (user_id, tipo, titulo, texto, ciudad, fecha_evento, hora, caduca_at)
  VALUES (dj, 'evento', 'Directo de prueba', 'x', 'Madrid', (ahora + interval '1 hour')::date, date_trunc('minute', (ahora + interval '1 hour')::time::interval)::time, now() + interval '2 days')
  RETURNING id INTO a;

  PERFORM set_config('request.jwt.claims', json_build_object('sub', otro)::text, true);
  BEGIN PERFORM public.tablon_programar_directo(a, 'https://twitch.tv/x', 2); RAISE EXCEPTION 'a: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'no_existe', 'a: ' || SQLERRM; END;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', dj)::text, true);
  BEGIN PERFORM public.tablon_programar_directo(a, 'https://instagram.com/x', 2); RAISE EXCEPTION 'b: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'enlace_directo', 'b: ' || SQLERRM; END;
  PERFORM public.tablon_programar_directo(a, 'https://www.twitch.tv/djana', 2);

  -- Antes de la hora no se enciende.
  PERFORM public.tablon_activar_directos();
  ASSERT NOT coalesce((SELECT is_live FROM public.profiles WHERE user_id = dj), false), 'c: aún no';

  -- Llegada la hora, sí; y solo una vez.
  UPDATE public.tablon_anuncios SET fecha_evento = (ahora - interval '2 minutes')::date, hora = (ahora - interval '2 minutes')::time WHERE id = a;
  SELECT public.tablon_activar_directos() INTO n;
  ASSERT n = 1, 'd: enciende 1, encendió ' || n;
  SELECT * INTO r FROM public.profiles WHERE user_id = dj;
  ASSERT r.is_live AND r.stream_url = 'https://www.twitch.tv/djana' AND r.stream_title = 'Directo de prueba', 'd: datos';
  ASSERT r.live_ends_at BETWEEN now() + interval '1 hour 50 minutes' AND now() + interval '2 hours', 'd: fin';
  SELECT public.tablon_activar_directos() INTO n;
  ASSERT n = 0, 'e: no repite';

  -- Rechazado o borrado no se enciende.
  UPDATE public.profiles SET is_live = false WHERE user_id = dj;
  UPDATE public.tablon_anuncios SET directo_activado_at = NULL, estado = 'rechazado' WHERE id = a;
  SELECT public.tablon_activar_directos() INTO n;
  ASSERT n = 0, 'f: rechazado';
END $$;
ROLLBACK;
