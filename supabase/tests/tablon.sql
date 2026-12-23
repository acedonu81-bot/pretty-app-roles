-- Comprobación de 20261213100000_tablon.sql.
-- Ejecutar SOLO en una BD local o rama de Supabase con la migración aplicada,
-- nunca en producción. Todo acaba en ROLLBACK.
BEGIN;

DO $$
DECLARE
  autor uuid := gen_random_uuid();     -- DJ con plan, autor del bolo
  libre uuid := gen_random_uuid();     -- DJ sin plan
  prof  uuid := gen_random_uuid();     -- DJ Profesional (no Premium)
  b_nuevo uuid;
  emp   uuid := gen_random_uuid();     -- empresario
  pend  uuid := gen_random_uuid();     -- cuenta sin rol
  admin uuid := gen_random_uuid();
  hoy date := (now() at time zone 'Europe/Madrid')::date;
  b_hoy uuid; b_ayer uuid; r record; n int; ok boolean;
BEGIN
  INSERT INTO auth.users (id, email) VALUES
    (autor, autor || '@example.invalid'), (libre, libre || '@example.invalid'),
    (emp, emp || '@example.invalid'), (prof, prof || '@example.invalid'), (pend, pend || '@example.invalid'), (admin, admin || '@example.invalid');
  INSERT INTO public.profiles (user_id, display_name, role, is_primary, subscription_tier) VALUES
    (autor, 'DJ Autor', 'dj', true, 'business'), (libre, 'DJ Libre', 'dj', true, 'free'),
    (emp, 'Empresa', 'empresario', true, 'free'), (prof, 'DJ Pro', 'dj', true, 'starter'), (pend, 'Nadie', 'pending', true, 'free'),
    (admin, 'Admin', 'dj', true, 'free');
  INSERT INTO public.user_roles (user_id, role) VALUES (admin, 'admin');

  -- (a) nadie lee la tabla directamente
  ASSERT NOT has_table_privilege('authenticated', 'public.tablon_anuncios', 'SELECT'), 'a: authenticated no debe leer la tabla';
  ASSERT NOT has_table_privilege('anon', 'public.tablon_anuncios', 'SELECT'), 'a: anon no debe leer la tabla';

  INSERT INTO public.tablon_anuncios (user_id, tipo, titulo, texto, ciudad, fecha_evento, estado, caduca_at, publicado_at)
  VALUES (autor, 'trabajo', 'Busco DJ hoy', 'De 23 a 3 h', 'Madrid', hoy, 'publicado', ((hoy + 1)::timestamp AT TIME ZONE 'Europe/Madrid'), now() - interval '3 hours')
  RETURNING id INTO b_hoy;
  INSERT INTO public.tablon_anuncios (user_id, tipo, titulo, texto, ciudad, fecha_evento, estado, caduca_at)
  VALUES (autor, 'trabajo', 'Busco DJ ayer', 'De 23 a 3 h', 'Madrid', hoy - 1, 'publicado', ((hoy)::timestamp AT TIME ZONE 'Europe/Madrid'))
  RETURNING id INTO b_ayer;

  -- (b) sin plan: autor oculto
  PERFORM set_config('request.jwt.claims', json_build_object('sub', libre, 'role', 'authenticated')::text, true);
  SELECT * INTO r FROM public.tablon_muro() WHERE id = b_hoy;
  ASSERT r.autor_id IS NULL AND r.autor_nombre IS NULL AND r.autor_foto IS NULL AND r.bloqueado, 'b: sin plan el autor del bolo va oculto';
  -- (h) el de hoy se ve, el de ayer no
  ASSERT EXISTS (SELECT 1 FROM public.tablon_muro() WHERE id = b_hoy), 'h: bolo de hoy visible';
  ASSERT NOT EXISTS (SELECT 1 FROM public.tablon_muro() WHERE id = b_ayer), 'h: bolo de ayer caducado';
  -- sin plan y "solo a quien sigo": los bolos bloqueados no salen
  INSERT INTO public.follows (follower_id, followed_user_id) VALUES (libre, autor);
  ASSERT NOT EXISTS (SELECT 1 FROM public.tablon_muro(NULL, NULL, true) WHERE id = b_hoy), 'solo_sigo no debe delatar al autor';

  -- (d) sin plan no publica bolos
  BEGIN
    PERFORM public.tablon_publicar('trabajo', 'Busco DJ sábado', 'De 23 a 3', 'Madrid', '150 €', hoy + 3, NULL, NULL);
    RAISE EXCEPTION 'd: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'requiere_plan', 'd: ' || SQLERRM; END;
  -- (e) sin plan sí publica equipo, queda pendiente
  PERFORM public.tablon_publicar('equipo', 'Vendo altavoces', 'Dos de 12"', 'Madrid', '420 €', NULL, NULL, NULL);
  ASSERT (SELECT estado FROM public.tablon_anuncios WHERE user_id = libre ORDER BY created_at DESC LIMIT 1) = 'pendiente', 'e: nace pendiente';
  -- colaboración: gratis sin plan
  PERFORM public.tablon_publicar('colaboracion', 'Grupo busca batería', 'Ensayos en Getafe', 'Madrid', NULL, NULL, NULL, NULL);
  ASSERT EXISTS (SELECT 1 FROM public.tablon_anuncios WHERE user_id = libre AND tipo = 'colaboracion'), 'colaboración sin plan';
  -- teléfono en un trabajo se rechaza (con plan)
  PERFORM set_config('request.jwt.claims', json_build_object('sub', autor, 'role', 'authenticated')::text, true);
  BEGIN
    PERFORM public.tablon_publicar('trabajo', 'Busco DJ sábado', 'llama al 612 345 678', 'Madrid', NULL, hoy + 3, NULL, NULL);
    RAISE EXCEPTION 'tel: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'contacto', 'tel: ' || SQLERRM; END;
  -- (c) con plan se ve el autor
  SELECT * INTO r FROM public.tablon_muro() WHERE id = b_hoy;
  ASSERT r.autor_id = autor AND NOT r.bloqueado, 'c: con plan se ve el autor';

  -- (f) empresario no publica bolos
  PERFORM set_config('request.jwt.claims', json_build_object('sub', emp, 'role', 'authenticated')::text, true);
  BEGIN
    PERFORM public.tablon_publicar('trabajo', 'Busco DJ sábado', 'x', 'Madrid', NULL, hoy + 3, NULL, NULL);
    RAISE EXCEPTION 'f: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'solo_profesionales', 'f: ' || SQLERRM; END;
  -- (g) sin rol no publica
  PERFORM set_config('request.jwt.claims', json_build_object('sub', pend, 'role', 'authenticated')::text, true);
  BEGIN
    PERFORM public.tablon_publicar('equipo', 'Vendo mesa', 'x', 'Madrid', NULL, NULL, NULL, NULL);
    RAISE EXCEPTION 'g: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'sin_rol', 'g: ' || SQLERRM; END;

  -- (i) tope de 5 pendientes
  PERFORM set_config('request.jwt.claims', json_build_object('sub', libre, 'role', 'authenticated')::text, true);
  FOR n IN 1..3 LOOP
    PERFORM public.tablon_publicar('equipo', 'Vendo cosa ' || n, 'x', 'Madrid', NULL, NULL, NULL, NULL);
  END LOOP;
  BEGIN
    PERFORM public.tablon_publicar('equipo', 'Vendo sexta', 'x', 'Madrid', NULL, NULL, NULL, NULL);
    RAISE EXCEPTION 'i: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'demasiados_pendientes', 'i: ' || SQLERRM; END;

  -- ventaja Premium: trabajo publicado hace 10 min
  INSERT INTO public.tablon_anuncios (user_id, tipo, titulo, texto, ciudad, fecha_evento, estado, caduca_at, publicado_at)
  VALUES (autor, 'trabajo', 'Busco DJ mañana', 'De 22 a 2 h', 'Madrid', hoy + 1, 'publicado', ((hoy + 2)::timestamp AT TIME ZONE 'Europe/Madrid'), now() - interval '10 minutes')
  RETURNING id INTO b_nuevo;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', prof, 'role', 'authenticated')::text, true);
  SELECT * INTO r FROM public.tablon_muro() WHERE id = b_nuevo;
  ASSERT r.bloqueado AND r.pronto AND r.autor_id IS NULL, 'premium: Profesional lo ve pronto y sin autor';
  SELECT * INTO r FROM public.tablon_muro() WHERE id = b_hoy;
  ASSERT NOT r.bloqueado AND r.autor_id = autor, 'premium: pasadas 2 h Profesional lo ve';
  PERFORM set_config('request.jwt.claims', json_build_object('sub', autor, 'role', 'authenticated')::text, true);
  -- (autor es business = Premium; además es suyo) se comprueba con libre->sin plan arriba
  PERFORM set_config('request.jwt.claims', json_build_object('sub', libre, 'role', 'authenticated')::text, true);
  SELECT * INTO r FROM public.tablon_muro() WHERE id = b_nuevo;
  ASSERT r.bloqueado AND NOT r.pronto, 'sin plan: bloqueado, no pronto';

  -- (j) solo admin modera
  BEGIN
    PERFORM public.tablon_moderar(b_hoy, 'retirado', NULL, NULL);
    RAISE EXCEPTION 'j: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'solo_admin', 'j: ' || SQLERRM; END;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', admin, 'role', 'authenticated')::text, true);
  PERFORM public.tablon_moderar(b_hoy, 'retirado', NULL, NULL);
  ASSERT (SELECT estado FROM public.tablon_anuncios WHERE id = b_hoy) = 'retirado', 'j: admin retira';

  -- publicaciones de perfil en el muro, sin bloquear
  INSERT INTO public.profile_posts (user_id, content) VALUES (autor, 'Nueva sesión subida');
  PERFORM set_config('request.jwt.claims', json_build_object('sub', libre, 'role', 'authenticated')::text, true);
  ASSERT EXISTS (SELECT 1 FROM public.tablon_muro() WHERE tipo = 'publicacion' AND NOT bloqueado AND autor_id = autor), 'publicación de perfil visible';

  -- voy solo en fiestas
  ok := false;
  BEGIN
    PERFORM public.tablon_alternar(b_ayer, 'voy');
  EXCEPTION WHEN OTHERS THEN ok := true; END;
  ASSERT ok, 'voy en un bolo debe fallar';

  -- borrar: ni un extraño ni sin sesión; sí el autor
  BEGIN
    PERFORM public.tablon_retirar(b_nuevo);
    RAISE EXCEPTION 'r: debía fallar';
  EXCEPTION WHEN OTHERS THEN ASSERT SQLERRM = 'no_existe', 'r: ' || SQLERRM; END;
  PERFORM set_config('request.jwt.claims', json_build_object('sub', autor, 'role', 'authenticated')::text, true);
  PERFORM public.tablon_retirar(b_nuevo);
  ASSERT NOT EXISTS (SELECT 1 FROM public.tablon_muro() WHERE id = b_nuevo), 'r: retirado no sale ni al autor';
END $$;

ROLLBACK;
