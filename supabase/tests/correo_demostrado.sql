-- Comprobación de 20261228220000_correo_demostrado.sql.
-- Ejecutar SOLO en una BD local o rama de Supabase con la migración aplicada,
-- nunca en producción. Todo acaba en ROLLBACK.
BEGIN;

-- Abre una cuenta como lo hace Supabase con la confirmación apagada: contraseña puesta,
-- correo "confirmado" solo y una sesión de tipo password.
CREATE FUNCTION pg_temp.alta(p_email text, p_meta jsonb DEFAULT '{}', p_app jsonb DEFAULT '{"provider":"email"}') RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE u uuid := gen_random_uuid();
BEGIN
  INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, raw_app_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change, email_change_token_new)
  VALUES (u, p_email, 'clave-del-que-la-abrio', now(), p_meta, p_app, now(), now(), '', '', '', '');
  INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, created_at, updated_at)
  VALUES (gen_random_uuid(), u, 'email', u::text, jsonb_build_object('email', p_email, 'sub', u::text), now(), now());
  RETURN u;
END $$;
CREATE FUNCTION pg_temp.entrar(u uuid, p_metodo text) RETURNS uuid LANGUAGE plpgsql AS $$
DECLARE s uuid := gen_random_uuid();
BEGIN
  INSERT INTO auth.sessions (id, user_id, created_at, updated_at) VALUES (s, u, now(), now());
  INSERT INTO auth.mfa_amr_claims (id, session_id, authentication_method, created_at, updated_at) VALUES (gen_random_uuid(), s, p_metodo, now(), now());
  RETURN s;
END $$;
CREATE FUNCTION pg_temp.con_google(u uuid, p_email text) RETURNS void LANGUAGE sql AS $$
  INSERT INTO auth.identities (id, user_id, provider, provider_id, identity_data, created_at, updated_at)
  VALUES (gen_random_uuid(), u, 'google', gen_random_uuid()::text, jsonb_build_object('email', p_email, 'email_verified', true), now(), now());
$$;
CREATE FUNCTION pg_temp.demostrada(u uuid) RETURNS boolean LANGUAGE sql AS $$
  SELECT EXISTS (SELECT 1 FROM public.correos_demostrados d JOIN auth.users x ON x.id = d.user_id AND lower(x.email) = d.email WHERE d.user_id = u);
$$;
CREATE FUNCTION pg_temp.clave(u uuid) RETURNS text LANGUAGE sql AS $$ SELECT encrypted_password FROM auth.users WHERE id = u $$;
CREATE FUNCTION pg_temp.abierta(s uuid) RETURNS boolean LANGUAGE sql AS $$ SELECT EXISTS (SELECT 1 FROM auth.sessions WHERE id = s) $$;
-- Cuántas filas ve alguien con ese pase (el del navegador), con las reglas puestas.
CREATE FUNCTION pg_temp.ve(u uuid, s uuid, p_sql text) RETURNS integer LANGUAGE plpgsql AS $$
DECLARE n integer;
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', u, 'session_id', s, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', u::text, true);
  PERFORM set_config('role', 'authenticated', true);
  EXECUTE p_sql INTO n;
  PERFORM set_config('role', 'postgres', true);
  PERFORM set_config('request.jwt.claims', '', true); PERFORM set_config('request.jwt.claim.sub', '', true);
  RETURN n;
EXCEPTION WHEN OTHERS THEN
  PERFORM set_config('role', 'postgres', true);
  RAISE;
END $$;

DO $$
DECLARE
  u uuid; u2 uuid; s1 uuid; s2 uuid; s3 uuid; r jsonb; n int; pro uuid; ok boolean;
BEGIN
  pro := pg_temp.alta('pro@example.invalid');

  -- 1. ATAQUE: alguien abre la cuenta con el correo de otro; la víctima confirma su solicitud.
  u := pg_temp.alta('victima1@example.invalid', '{"particular":"true"}');   -- y encima finge ser del formulario
  s1 := pg_temp.entrar(u, 'password');
  ASSERT NOT pg_temp.demostrada(u), '1: entrar con contraseña no demuestra el correo';
  PERFORM pg_temp.con_google(u, 'atacante@example.invalid');
  INSERT INTO public.push_subscriptions (user_id, endpoint, p256dh, auth) VALUES (u, 'https://atacante/1', 'x', 'x');
  INSERT INTO public.alert_preferences (user_id, whatsapp_activo, whatsapp_phone, whatsapp_optin_at) VALUES (u, true, '+34600000000', now());
  INSERT INTO auth.one_time_tokens (id, user_id, token_type, token_hash, relates_to, created_at, updated_at)
  VALUES (gen_random_uuid(), u, 'email_change_token_new', 'h', 'atacante@example.invalid', now(), now());
  UPDATE auth.users SET email_change = 'atacante@example.invalid', email_change_token_new = 'h' WHERE id = u;
  INSERT INTO auth.flow_state (id, provider_type, authentication_method, linking_target_id, created_at, updated_at) VALUES (gen_random_uuid(), 'google', 'oauth', u, now(), now());
  ASSERT pg_temp.ve(u, s1, 'select count(*) from public.alert_preferences') = 1, '1: antes de cerrar, el atacante ve lo suyo';

  r := public.demostrar_correo(u, 'formulario');
  ASSERT r = r || '{"ok":true,"nueva":true,"telefono_libre":true}', '1: ' || r;
  ASSERT pg_temp.clave(u) IS NULL, '1: la contraseña del atacante sigue valiendo';
  ASSERT NOT pg_temp.abierta(s1), '1: la sesión del atacante sigue abierta';
  ASSERT NOT EXISTS (SELECT 1 FROM auth.identities WHERE user_id = u AND provider = 'google'), '1: su Google sigue vinculado';
  ASSERT EXISTS (SELECT 1 FROM auth.identities WHERE user_id = u AND provider = 'email'), '1: la identidad del correo no se toca';
  ASSERT NOT EXISTS (SELECT 1 FROM auth.one_time_tokens WHERE user_id = u), '1: cambio de correo a medias';
  ASSERT (SELECT email_change = '' AND email_change_token_new = '' FROM auth.users WHERE id = u), '1: cambio de correo a medias en users';
  ASSERT NOT EXISTS (SELECT 1 FROM auth.flow_state WHERE linking_target_id = u), '1: vinculación a medias';
  ASSERT NOT EXISTS (SELECT 1 FROM public.push_subscriptions WHERE user_id = u), '1: sus avisos push siguen';
  ASSERT (SELECT NOT whatsapp_activo AND whatsapp_phone IS NULL FROM public.alert_preferences WHERE user_id = u), '1: su WhatsApp sigue';
  -- Llegan los datos de la víctima. El pase viejo del atacante dura hasta una hora: no debe servir.
  INSERT INTO public.profile_private_data (user_id, phone) VALUES (u, '+34611111111') ON CONFLICT (user_id) DO UPDATE SET phone = excluded.phone;
  INSERT INTO public.conversations (participant_a, participant_b) VALUES (least(u, pro), greatest(u, pro));
  INSERT INTO public.notifications (user_id, type, title) VALUES (u, 'message', 'x');
  INSERT INTO public.solicitud_texto_completo (created_by, texto) VALUES (u, 'privado');
  FOREACH ok IN ARRAY ARRAY[
    pg_temp.ve(u, s1, 'select count(*) from public.solicitud_texto_completo') = 0,
    pg_temp.ve(u, s1, 'with x as (update public.profiles set display_name = ''z'' where user_id = auth.uid() returning 1) select count(*) from x') = 0,
    pg_temp.ve(u, s1, 'select count(*) from public.conversations') = 0,
    pg_temp.ve(u, s1, 'select count(*) from public.profile_private_data') = 0,
    pg_temp.ve(u, s1, 'select count(*) from public.notifications') = 0,
    pg_temp.ve(u, s1, 'select count(*) from public.alert_preferences') = 0,
    pg_temp.ve(u, s1, 'select count(public.my_profile())') = 0,
    pg_temp.ve(u, s1, 'select count(*) from public.contactos_solicitudes()') = 0
  ] LOOP ASSERT ok, '1: el pase viejo del atacante sigue leyendo'; END LOOP;
  BEGIN
    PERFORM pg_temp.ve(u, s1, 'with x as (insert into public.push_subscriptions (user_id, endpoint, p256dh, auth) values (auth.uid(), ''https://atacante/2'', ''x'', ''x'') returning 1) select count(*) from x');
    ASSERT false, '1: el pase viejo puede volver a poner avisos';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  -- La comprobación al guardar, sin contar con la regla de la tabla.
  PERFORM set_config('request.jwt.claims', json_build_object('sub', u, 'session_id', s1, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', u::text, true);
  BEGIN
    UPDATE public.alert_preferences SET whatsapp_activo = true, whatsapp_phone = '+34600000000' WHERE user_id = u;
    ASSERT false, '1: el pase viejo vuelve a poner su WhatsApp';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  PERFORM set_config('request.jwt.claims', '', true); PERFORM set_config('request.jwt.claim.sub', '', true);
  -- La víctima entra por el enlace de su correo (/acceso) y lo ve todo.
  s2 := pg_temp.entrar(u, 'otp');
  ASSERT pg_temp.ve(u, s2, 'select count(*) from public.conversations') = 1, '1: la víctima no ve su chat';
  ASSERT pg_temp.ve(u, s2, 'select count(public.my_profile())') = 1, '1: la víctima no ve su perfil';
  -- Pone su WhatsApp en Ajustes: la fecha la decide el servidor.
  ASSERT pg_temp.ve(u, s2, 'with x as (update public.alert_preferences set whatsapp_activo = true, whatsapp_phone = ''+34611111111'', whatsapp_optin_at = now() + interval ''1 year'' where user_id = auth.uid() returning 1) select count(*) from x') = 1, '1: la víctima no puede poner su WhatsApp';
  ASSERT (SELECT whatsapp_optin_at = now() FROM public.alert_preferences WHERE user_id = u), '1: la fecha la ha puesto el navegador';
  -- Segunda solicitud: no se cierra nada otra vez.
  r := public.demostrar_correo(u, 'formulario');
  ASSERT r = r || '{"ok":true,"nueva":false,"clave_anulada":false}', '1: segunda vez ' || r;
  ASSERT pg_temp.abierta(s2), '1: la segunda solicitud ha cerrado la sesión de la víctima';

  -- 2. ATAQUE: la víctima llega con Google. Cuenta normal (no del formulario), con aviso.
  u := pg_temp.alta('victima2@example.invalid');
  s1 := pg_temp.entrar(u, 'password');
  INSERT INTO public.alert_preferences (user_id, whatsapp_activo, whatsapp_phone, whatsapp_optin_at) VALUES (u, true, '+34600000000', now());
  PERFORM pg_temp.con_google(u, 'Victima2@example.invalid');
  s2 := pg_temp.entrar(u, 'oauth');
  ASSERT pg_temp.demostrada(u) AND pg_temp.clave(u) IS NULL AND NOT pg_temp.abierta(s1) AND pg_temp.abierta(s2), '2: Google no ha cerrado lo anterior';
  ASSERT EXISTS (SELECT 1 FROM auth.identities WHERE user_id = u AND provider = 'google'), '2: se ha borrado el Google bueno';
  SELECT count(*) INTO n FROM public.notifications WHERE user_id = u AND type = 'seguridad' AND body LIKE '%contraseña%' AND body LIKE '%WhatsApp%';
  ASSERT n = 1, '2: falta el aviso';
  ASSERT pg_temp.ve(u, s2, 'select count(*) from public.notifications') = 1, '2: la víctima no ve el aviso';

  -- 3. ATAQUE: entrar con un Google de OTRO correo no demuestra nada.
  u := pg_temp.alta('victima3@example.invalid');
  PERFORM pg_temp.con_google(u, 'atacante3@example.invalid');
  s1 := pg_temp.entrar(u, 'oauth');
  ASSERT NOT pg_temp.demostrada(u), '3: un Google ajeno ha demostrado el correo';

  -- 4. ATAQUE: solicitud con el correo de otro y mi teléfono; entro por el enlace de WhatsApp.
  u := pg_temp.alta('victima4@example.invalid', '{"particular":"true"}', '{"provider":"email","alta":"formulario"}');
  INSERT INTO public.alert_preferences (user_id, whatsapp_activo, whatsapp_phone, whatsapp_optin_at) VALUES (u, true, '+34600000000', now() - interval '1 hour');
  ASSERT public.acceso_enlace(u, now(), 'w') = '*', '4: sin dueño a la vista, el enlace de WhatsApp vale (como hoy)';
  s1 := pg_temp.entrar(u, 'otp');
  ASSERT NOT pg_temp.demostrada(u), '4: el enlace de WhatsApp ha demostrado el correo';
  -- Y dentro se pone una fecha futura, para que su número parezca posterior a la dueña.
  UPDATE public.alert_preferences SET whatsapp_optin_at = now() + interval '1 minute' WHERE user_id = u;
  -- La dueña entra con Google: conserva el WhatsApp del formulario, pero sus enlaces ya no abren.
  PERFORM pg_temp.con_google(u, 'victima4@example.invalid');
  s2 := pg_temp.entrar(u, 'oauth');
  ASSERT NOT pg_temp.abierta(s1), '4: sigue abierta la sesión de WhatsApp';
  ASSERT (SELECT whatsapp_activo FROM public.alert_preferences WHERE user_id = u), '4: la clienta del formulario ha perdido su WhatsApp';
  ASSERT public.acceso_enlace(u, now(), 'w') IS NULL, '4: el enlace de WhatsApp heredado sigue abriendo';
  ASSERT public.acceso_enlace(u, now() + interval '1 hour', 'w') IS NULL, '4: con una fecha futura, su enlace sigue abriendo';
  ASSERT NOT EXISTS (SELECT 1 FROM public.notifications WHERE user_id = u AND type = 'seguridad'), '4: aviso de una contraseña que nadie puso';
  -- Y si confirma otra solicitud, el número heredado se va.
  r := public.demostrar_correo(u, 'formulario');
  ASSERT r = r || '{"nueva":false,"telefono_libre":true}', '4: ' || r;
  ASSERT NOT (SELECT whatsapp_activo FROM public.alert_preferences WHERE user_id = u), '4: sigue el WhatsApp heredado';
  ASSERT pg_temp.abierta(s2), '4: ha cerrado la sesión buena';
  UPDATE public.alert_preferences SET whatsapp_activo = true, whatsapp_phone = '+34611111111', whatsapp_optin_at = (r ->> 'desde')::timestamptz WHERE user_id = u;
  ASSERT public.acceso_enlace(u, now() + interval '1 minute', 'w') = '+34611111111', '4: el WhatsApp puesto por la dueña no abre';
  ASSERT public.acceso_enlace(u, now() - interval '1 minute', 'w') IS NULL, '4: un enlace anterior abre';

  ASSERT public.acceso_enlace(u, now(), 'e') = '*', '4: el enlace de su correo no abre';
  -- Cambia de correo: los enlaces que se mandaron al anterior dejan de abrir.
  UPDATE auth.users SET email = 'otra4@example.invalid' WHERE id = u;
  ASSERT public.acceso_enlace(u, now() - interval '1 minute', 'e') IS NULL, '4: abre un enlace del correo anterior';
  ASSERT public.acceso_enlace(u, now() + interval '1 minute', 'e') = '*', '4: no abre un enlace del correo nuevo';

  -- 5. Recuperar la contraseña: fuera la vieja y las otras sesiones; no avisa (está poniendo otra).
  u := pg_temp.alta('victima5@example.invalid');
  s1 := pg_temp.entrar(u, 'password');
  s2 := pg_temp.entrar(u, 'recovery');
  ASSERT pg_temp.clave(u) IS NULL AND NOT pg_temp.abierta(s1) AND pg_temp.abierta(s2), '5: recuperar no ha cerrado lo anterior';
  ASSERT NOT EXISTS (SELECT 1 FROM public.notifications WHERE user_id = u), '5: sobra el aviso';
  -- Pone la suya y sigue normal: con el correo ya demostrado no se vuelve a tocar.
  UPDATE auth.users SET encrypted_password = 'la-suya' WHERE id = u;
  s3 := pg_temp.entrar(u, 'password');
  PERFORM pg_temp.entrar(u, 'recovery');
  ASSERT pg_temp.clave(u) = 'la-suya' AND pg_temp.abierta(s2) AND pg_temp.abierta(s3), '5: ha vuelto a cerrar una cuenta ya demostrada';

  -- 6. Alta con confirmación encendida: quien confirma es quien puso la contraseña.
  u := pg_temp.alta('normal6@example.invalid');
  UPDATE auth.users SET confirmation_sent_at = created_at WHERE id = u;
  PERFORM pg_temp.entrar(u, 'email/signup');
  ASSERT pg_temp.demostrada(u) AND pg_temp.clave(u) IS NOT NULL, '6: el alta normal ha perdido su contraseña';
  -- Cambia de correo (Supabase exige confirmarlo): conserva contraseña y sesiones.
  s1 := pg_temp.entrar(u, 'password');
  UPDATE auth.users SET email = 'nuevo6@example.invalid' WHERE id = u;
  ASSERT NOT pg_temp.demostrada(u), '6: el apunte del correo viejo vale para el nuevo';
  PERFORM pg_temp.entrar(u, 'email_change');
  ASSERT pg_temp.demostrada(u) AND pg_temp.clave(u) IS NOT NULL AND pg_temp.abierta(s1), '6: cambiar de correo le ha cerrado la cuenta';
  -- Alta repetida sobre una cuenta sin confirmar: la contraseña es del primero. No se da por buena.
  u := pg_temp.alta('repetida6@example.invalid');
  UPDATE auth.users SET confirmation_sent_at = created_at + interval '2 days' WHERE id = u;
  PERFORM pg_temp.entrar(u, 'email/signup');
  ASSERT NOT pg_temp.demostrada(u), '6: alta repetida dada por buena';

  -- 7. Alta nueva con Google: nada que cerrar, y no se le comprueba la sesión en cada consulta.
  u := pg_temp.alta('google7@example.invalid', '{}', '{"provider":"google"}');
  UPDATE auth.users SET encrypted_password = NULL WHERE id = u;
  DELETE FROM auth.identities WHERE user_id = u;
  PERFORM pg_temp.con_google(u, 'google7@example.invalid');
  s1 := pg_temp.entrar(u, 'oauth');
  ASSERT pg_temp.demostrada(u) AND pg_temp.abierta(s1), '7: alta con Google';
  ASSERT (SELECT sesiones_cerradas_at IS NULL FROM public.correos_demostrados WHERE user_id = u), '7: marcada como cerrada sin motivo';
  ASSERT NOT EXISTS (SELECT 1 FROM public.notifications WHERE user_id = u), '7: sobra el aviso';
  -- Otro dispositivo: el primero sigue dentro.
  s2 := pg_temp.entrar(u, 'oauth');
  ASSERT pg_temp.abierta(s1) AND pg_temp.abierta(s2), '7: el segundo dispositivo ha echado al primero';

  -- 8. Solicitud sin dueño (ChatGPT): no se la lleva quien se registra, sí quien demuestra el correo.
  INSERT INTO public.flash_bookings (id, requester_contact, requester_name, status) VALUES (gen_random_uuid(), ' Victima8@example.invalid ', 'Ana', 'pending');
  u := pg_temp.alta('victima8@example.invalid');
  PERFORM pg_temp.entrar(u, 'password');
  ASSERT NOT EXISTS (SELECT 1 FROM public.flash_bookings WHERE created_by = u), '8: se la ha llevado con solo registrarse';
  PERFORM public.demostrar_correo(u, 'formulario');
  ASSERT EXISTS (SELECT 1 FROM public.flash_bookings WHERE created_by = u), '8: la dueña no la ha recibido';

  -- 9. Cuenta que no existe: quien llama no debe guardar nada.
  ASSERT public.demostrar_correo(gen_random_uuid(), 'formulario') = '{"ok":false}', '9';

  -- 10. Nadie de fuera puede llamar a esto ni leer la tabla.
  ASSERT NOT has_function_privilege('authenticated', 'public.demostrar_correo(uuid,text,uuid)', 'EXECUTE')
     AND NOT has_function_privilege('anon', 'public.demostrar_correo(uuid,text,uuid)', 'EXECUTE')
     AND NOT has_function_privilege('authenticated', 'public.acceso_enlace(uuid,timestamptz,text)', 'EXECUTE')
     AND NOT has_function_privilege('anon', 'public.sesion_vigente()', 'EXECUTE')
     AND has_function_privilege('authenticated', 'public.sesion_vigente()', 'EXECUTE')
     AND has_function_privilege('service_role', 'public.demostrar_correo(uuid,text,uuid)', 'EXECUTE')
     AND NOT has_table_privilege('authenticated', 'public.correos_demostrados', 'SELECT')
     AND NOT has_table_privilege('anon', 'public.correos_demostrados', 'SELECT'), '10: permisos';

  -- 11. Borrar la cuenta borra el apunte.
  DELETE FROM auth.users WHERE id = u;
  ASSERT NOT EXISTS (SELECT 1 FROM public.correos_demostrados WHERE user_id = u), '11';

  RAISE NOTICE 'correo_demostrado: todo bien';
END $$;

ROLLBACK;
