-- Copia local de la estructura de producción que usa «Tu fiesta» (30 dic 2026). Generado, sin datos reales.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create role authenticator login password 'local' noinherit; grant anon, authenticated, service_role to authenticator;
create schema auth; create schema net; create schema vault; create extension if not exists unaccent;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid $$;
create function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role' $$;
grant usage on schema auth, public, net, vault to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant usage on sequences to service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
create view vault.decrypted_secrets as select 'send_email_internal_secret'::text as name, 'interno-local'::text as decrypted_secret;
-- pg_net: avisa al arranque, que reenvía la petición a las funciones locales.
create function net.http_post(url text, headers jsonb default '{}', body jsonb default '{}', params jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language plpgsql security definer as $$ begin perform pg_notify('red', jsonb_build_object('url', url, 'body', body)::text); return 1; end $$;
create function public.unaccent_immutable(t text) returns text language sql immutable as $$ select translate(t, 'áéíóúüñ', 'aeiouun') $$;
create table public.sin_plan (user_id uuid primary key);
create table public.alert_preferences (
  user_id uuid not null,
  bolo_24h boolean default false not null,
  nuevos_bolos boolean default false not null,
  updated_at timestamp with time zone default now() not null,
  notif_messages boolean default true not null,
  notif_flash boolean default true not null,
  notif_top_weekend boolean default true not null,
  email_flash boolean default true not null,
  email_bolo_24h boolean default true not null,
  whatsapp_activo boolean default false not null,
  whatsapp_phone text,
  whatsapp_optin_at timestamp with time zone
);
create table public.analytics_events (
  id bigserial,
  event_name text not null,
  path text,
  referrer text,
  device text,
  session_id text,
  user_id uuid,
  created_at timestamp with time zone default now() not null,
  detalle text
);
create table public.blocked_users (
  id uuid default gen_random_uuid() not null,
  blocker_id uuid not null,
  blocked_id uuid not null,
  created_at timestamp with time zone default now() not null
);
create table public.calendar_events (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  title text not null,
  event_date date not null,
  location text,
  notes text,
  created_at timestamp with time zone default now() not null
);
create table public.conversations (
  id uuid default gen_random_uuid() not null,
  participant_a uuid,
  participant_b uuid,
  created_at timestamp with time zone default now(),
  last_message_at timestamp with time zone default now(),
  deleted_by_a boolean default false not null,
  deleted_by_b boolean default false not null
);
create table public.correos_cambiados (
  user_id uuid not null,
  cambiado_at timestamp with time zone default now() not null
);
create table public.correos_demostrados (
  user_id uuid not null,
  email text not null,
  via text not null,
  demostrado_at timestamp with time zone default now() not null,
  sesiones_cerradas_at timestamp with time zone
);
create table public.flash_bookings (
  id uuid default gen_random_uuid() not null,
  professional_name text not null,
  professional_role text,
  requester_name text not null,
  requester_contact text not null,
  event_date text,
  event_location text,
  event_description text,
  status text default 'pending'::text,
  created_at timestamp with time zone default now(),
  created_by uuid,
  professional_user_id uuid,
  agreed_price numeric default NULL::numeric,
  professional_note text,
  source text default 'web'::text not null,
  reminder_sent_at timestamp with time zone,
  es_autorregistro boolean,
  exact_address text,
  chat_message_id uuid,
  reminder2_sent_at timestamp with time zone,
  oculta_admin_at timestamp with time zone,
  precio_orientativo numeric,
  disponible_at timestamp with time zone,
  comparativa_at timestamp with time zone,
  comparativa_recordatorio_at timestamp with time zone,
  via_movimiento boolean default false not null,
  relevada_at timestamp with time zone,
  aviso_premium_at timestamp with time zone,
  escaparate boolean default false not null,
  origen text
);
create table public.interruptores (
  clave text not null,
  activo boolean default true not null,
  nota text,
  cambiado_at timestamp with time zone default now() not null
);
create table public.messages (
  id uuid default gen_random_uuid() not null,
  conversation_id uuid,
  sender_id uuid,
  content text not null,
  read boolean default false,
  created_at timestamp with time zone default now(),
  deleted_at timestamp with time zone,
  photo_url text,
  video_url text
);
create table public.notifications (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  type text default 'message'::text not null,
  title text not null,
  body text,
  link text,
  is_read boolean default false not null,
  created_at timestamp with time zone default now() not null
);
create table public.profile_private_data (
  user_id uuid not null,
  email text,
  created_at timestamp with time zone default now() not null,
  phone text,
  birthday date
);
create table public.profiles (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  display_name text,
  role text default 'dj'::text,
  photo_url text,
  zone text,
  specialty text,
  instagram text,
  phone text,
  subscription_tier text default 'free'::text,
  is_live boolean default false,
  stream_url text,
  stream_title text,
  audio_embed_url text,
  languages text[] default '{}'::text[],
  created_at timestamp with time zone default now(),
  genres text[] default '{}'::text[],
  hourly_rate integer default 0,
  birthday text,
  is_flash_active boolean default false,
  is_premium boolean default false,
  is_verified boolean default false,
  trial_started_at timestamp with time zone default now(),
  annual_billing boolean default false,
  updated_at timestamp with time zone default now(),
  category text default 'professional'::text,
  tiktok text,
  bio text,
  validation_status text default 'approved'::text,
  score integer default 0,
  validation_submitted_at timestamp with time zone,
  audio_url text,
  bio_video_url text,
  bg_music_url text,
  is_primary boolean default false not null,
  is_seed_profile boolean default false not null,
  email_opt_out boolean default false not null,
  portfolio_urls text[] default '{}'::text[],
  audio_session_urls text[],
  video_session_urls text[],
  fast_responder_count integer default 0 not null,
  referral_code text,
  priority_badge_until timestamp with time zone,
  offers_classes boolean default false not null,
  class_styles text[],
  class_price numeric,
  seeking_dance_partner boolean default false not null,
  dance_level text,
  dance_role text,
  is_seed boolean default false not null,
  roles text[] default '{}'::text[] not null,
  ai_moderation_flagged boolean default false not null,
  ai_moderation_reason text,
  is_public boolean default true not null,
  show_online boolean default true not null,
  region text,
  city_ref text,
  admin_seen_at timestamp with time zone,
  min_hours smallint,
  overtime_after_hours smallint,
  overtime_surcharge_pct smallint,
  night_surcharge_pct smallint,
  holiday_surcharge_pct smallint,
  payment_days_max smallint,
  travel_free_km smallint,
  travel_fee numeric,
  excluded_services text[],
  uniform_provided_by text,
  available_weekdays int2[],
  blocked_dates date[],
  min_notice_hours smallint,
  conditions_note text,
  google_review_url text,
  response_bucket text,
  experience_level text,
  emergente_sub_nivel text,
  emergente_anios numeric,
  emergente_verified_at timestamp with time zone,
  emergente_verified_by uuid,
  show_new_badge boolean default false not null,
  venue_capacity integer,
  allows_overnight boolean,
  price_per_hour numeric,
  price_per_event numeric,
  distance_from_madrid_km integer,
  marketing_consent boolean default false not null,
  marketing_consent_asked_at timestamp with time zone,
  rental_equipment text[],
  production_urls text[],
  mostrar_organizador boolean default false not null,
  live_started_at timestamp with time zone,
  directorio_ok boolean default true not null,
  facebook text,
  live_ends_at timestamp with time zone,
  viaja_fuera boolean default false not null,
  live_started_server timestamp with time zone,
  rey_directo boolean default false not null,
  ficha3d_url text,
  ficha3d_foto text,
  ficha3d_off boolean default false not null,
  alta_de_pago boolean default false not null,
  oculta_por_pago boolean default false not null,
  oculta_por_vacia boolean default false not null,
  sesion_tarjeta_url text
);
create table public.reparto_cola (
  id uuid default gen_random_uuid() not null,
  created_by uuid not null,
  event_date text not null,
  event_location text not null,
  professional_user_id uuid not null,
  professional_name text,
  professional_role text,
  tipo text not null,
  orden integer default 0 not null,
  enviar_en timestamp with time zone,
  escaparate boolean default false not null,
  fila jsonb not null,
  created_at timestamp with time zone default now() not null,
  tope smallint default 5 not null
);
create table public.user_roles (
  id uuid default gen_random_uuid() not null,
  user_id uuid not null,
  role text default 'user'::text not null
);
create table public.whatsapp_envios (
  id bigserial,
  user_id uuid not null,
  tipo text not null,
  estado text not null,
  detalle text,
  created_at timestamp with time zone default now() not null,
  wa_message_id text,
  entrega text,
  entrega_error text,
  entrega_at timestamp with time zone
);
CREATE UNIQUE INDEX alert_preferences_pkey ON public.alert_preferences USING btree (user_id);
CREATE UNIQUE INDEX conversations_pkey ON public.conversations USING btree (id);
CREATE UNIQUE INDEX conversations_participant_a_participant_b_key ON public.conversations USING btree (participant_a, participant_b);
CREATE UNIQUE INDEX flash_bookings_pkey ON public.flash_bookings USING btree (id);
CREATE UNIQUE INDEX flash_bookings_chat_message_id_key ON public.flash_bookings USING btree (chat_message_id) WHERE (chat_message_id IS NOT NULL);
CREATE UNIQUE INDEX interruptores_pkey ON public.interruptores USING btree (clave);
CREATE UNIQUE INDEX reparto_cola_pkey ON public.reparto_cola USING btree (id);
create table public.email_logs (user_id uuid not null, type text not null, sent_at timestamptz, unique (user_id, type));
create table public.email_send_log (id bigserial, to_email text, type text, subject text, sent_at timestamptz default now(), user_id uuid);
create table public.email_fallos (id bigserial, type text, status int, motivo text, creado_en timestamptz default now());
create table public.edge_function_rate_limit_log (id bigserial, endpoint text, client_ip text, created_at timestamptz default now());
create table public.push_subscriptions (id bigserial, user_id uuid, endpoint text, subscription jsonb, p256dh text, auth text);
CREATE OR REPLACE FUNCTION public.acceso_enlace(p_user uuid, p_firmado timestamp with time zone, p_canal text)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case
    when exists (select 1 from public.correos_cambiados c
                  where c.user_id = p_user and p_firmado <= c.cambiado_at) then null
    when p_canal = 'e' then '*'
    when not exists (select 1 from public.correos_demostrados d where d.user_id = p_user) then '*'
    else (select a.whatsapp_phone
            from public.correos_demostrados d
            join public.alert_preferences a on a.user_id = d.user_id
           where d.user_id = p_user and a.whatsapp_activo
             and a.whatsapp_optin_at >= d.demostrado_at and p_firmado >= a.whatsapp_optin_at)
  end;
$function$;
CREATE OR REPLACE FUNCTION public.avisar_organizador_estado_reserva()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_pro text; v_titulo text; v_cuerpo text; v_link text;
BEGIN
  IF NEW.status IS NOT DISTINCT FROM OLD.status OR NEW.created_by IS NULL
     OR NEW.status NOT IN ('disponible', 'rejected')
     OR auth.uid() = NEW.created_by THEN
    RETURN NEW;
  END IF;
  BEGIN
    v_pro := COALESCE(NULLIF(trim(NEW.professional_name), ''), 'El profesional');
    v_link := '/dashboard?view=flashbooking';
    IF NEW.status = 'disponible' THEN
      v_titulo := v_pro || ' está disponible';
      v_cuerpo := v_pro || ' puede' || COALESCE(' el ' || public.fecha_legible(NEW.event_date), '')
                  || '. Escríbele para cerrar fecha, sitio y precio.';
      IF NEW.professional_user_id IS NOT NULL THEN
        v_link := '/dashboard?view=messages&con=' || NEW.professional_user_id::text
                  || '&nombre=' || replace(regexp_replace(v_pro, '[&#?=+%]', '', 'g'), ' ', '%20');
      END IF;
    ELSE
      v_titulo := v_pro || ' no está disponible';
      v_cuerpo := v_pro || ' no puede aceptar tu solicitud' || COALESCE(' para el ' || public.fecha_legible(NEW.event_date), '')
                  || '. Puedes buscar a otro profesional o publicar una oferta para recibir propuestas.';
    END IF;
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (NEW.created_by, 'reserva_' || NEW.status, v_titulo, v_cuerpo, v_link);
    PERFORM net.http_post(
      url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-push',
      headers := jsonb_build_object(
        'Authorization', 'Bearer local',
        'x-internal-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret'),
        'Content-Type', 'application/json'),
      body := jsonb_build_object('user_id', NEW.created_by, 'title', v_titulo, 'body', v_cuerpo, 'url', v_link) || CASE WHEN NEW.status = 'rejected' THEN jsonb_build_object('tag', 'rem-rechazo-' || NEW.id) ELSE '{}'::jsonb END);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'avisar_organizador_estado_reserva: %', SQLERRM;
  END;
  RETURN NEW;
END $function$;
CREATE OR REPLACE FUNCTION public.cancelar_acuerdo_chat(p_booking_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  b public.flash_bookings%ROWTYPE;
  v_conv uuid;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'sin sesión'; END IF;

  SELECT * INTO b FROM public.flash_bookings WHERE id = p_booking_id AND source = 'chat' AND chat_message_id IS NOT NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'acuerdo no encontrado'; END IF;
  IF v_uid NOT IN (b.created_by, b.professional_user_id) THEN RAISE EXCEPTION 'no autorizado'; END IF;
  IF b.status IS DISTINCT FROM 'confirmed' THEN RAISE EXCEPTION 'el acuerdo ya no está activo'; END IF;

  SELECT conversation_id INTO v_conv FROM public.messages WHERE id = b.chat_message_id;
  IF v_conv IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.conversations WHERE id = v_conv AND v_uid IN (participant_a, participant_b)
  ) THEN
    RAISE EXCEPTION 'no autorizado';
  END IF;

  UPDATE public.flash_bookings SET status = 'cancelled' WHERE id = b.id;

  DELETE FROM public.calendar_events
  WHERE event_date = b.event_date::date
    AND location IS NOT DISTINCT FROM b.event_location
    AND ( (user_id = b.professional_user_id AND title = 'Trabajo: ' || b.requester_name)
       OR (user_id = b.created_by AND title = 'Evento: ' || b.professional_name) );

  INSERT INTO public.messages (conversation_id, sender_id, content)
  VALUES (v_conv, v_uid, '[[acuerdo:cancelado|ACUERDO|' || b.id::text || ']]');
  UPDATE public.conversations SET last_message_at = now() WHERE id = v_conv;

  RETURN true;
END;
$function$;
CREATE OR REPLACE FUNCTION public.cerrar_acuerdo_chat(p_message_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_uid uuid := auth.uid();
  m public.messages%ROWTYPE;
  c public.conversations%ROWTYPE;
  v_org uuid; v_pro uuid;
  v_rol_a text; v_rol_b text; v_pro_rol text;
  v_org_nombre text; v_pro_nombre text;
  v_fecha date; v_ciudad text; v_precio numeric; v_evento text;
  v_resumen text; v_par text; v_k text; v_v text; v_vistas text[] := '{}';
  x record; v_r text; v_cond text := ''; v_pend uuid[] := '{}'; v_cierra boolean := false;
  v_id uuid; v_otro uuid; v_quien text; v_titulo text; v_cuerpo text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'sin sesión'; END IF;

  SELECT * INTO m FROM public.messages WHERE id = p_message_id AND deleted_at IS NULL;
  IF NOT FOUND OR m.content NOT LIKE '[[acuerdo:aceptado|ACUERDO|%' THEN
    RAISE EXCEPTION 'mensaje de acuerdo no válido';
  END IF;

  SELECT * INTO c FROM public.conversations WHERE id = m.conversation_id;
  IF v_uid NOT IN (c.participant_a, c.participant_b) THEN RAISE EXCEPTION 'no autorizado'; END IF;

  SELECT id INTO v_id FROM public.flash_bookings WHERE chat_message_id = m.id;
  IF FOUND THEN RETURN v_id; END IF;

  FOR x IN
    SELECT id, sender_id, content FROM public.messages
    WHERE conversation_id = m.conversation_id AND deleted_at IS NULL
      AND content LIKE '[[acuerdo:aceptado|ACUERDO%' AND created_at <= m.created_at
    ORDER BY created_at, id
  LOOP
    v_r := COALESCE(substring(x.content from '^\[\[acuerdo:aceptado\|ACUERDO\|(.*)\]\]$'), '');
    IF COALESCE(array_length(v_pend, 1), 0) > 0 AND v_r IS DISTINCT FROM v_cond THEN v_pend := '{}'; END IF;
    IF COALESCE(array_length(v_pend, 1), 0) = 0 THEN v_cond := v_r; END IF;
    IF NOT (x.sender_id = ANY (v_pend)) THEN v_pend := v_pend || x.sender_id; END IF;
    IF array_length(v_pend, 1) >= 2 THEN
      v_cierra := (x.id = m.id); v_pend := '{}'; v_cond := '';
    ELSE
      v_cierra := false;
    END IF;
    EXIT WHEN x.id = m.id;
  END LOOP;
  IF NOT v_cierra THEN RAISE EXCEPTION 'este mensaje no cierra un acuerdo'; END IF;

  SELECT role INTO v_rol_a FROM public.profiles WHERE user_id = c.participant_a ORDER BY is_primary DESC LIMIT 1;
  SELECT role INTO v_rol_b FROM public.profiles WHERE user_id = c.participant_b ORDER BY is_primary DESC LIMIT 1;
  IF (COALESCE(v_rol_a, '') IN ('empresario', 'pending')) = (COALESCE(v_rol_b, '') IN ('empresario', 'pending')) THEN
    RAISE EXCEPTION 'solo entre organizador y profesional';
  END IF;
  v_org := CASE WHEN COALESCE(v_rol_a, '') IN ('empresario', 'pending') THEN c.participant_a ELSE c.participant_b END;
  v_pro := CASE WHEN v_org = c.participant_a THEN c.participant_b ELSE c.participant_a END;

  SELECT COALESCE(NULLIF(trim(display_name), ''), 'Organizador') INTO v_org_nombre
    FROM public.profiles WHERE user_id = v_org ORDER BY is_primary DESC LIMIT 1;
  SELECT COALESCE(NULLIF(trim(display_name), ''), 'Profesional'), role INTO v_pro_nombre, v_pro_rol
    FROM public.profiles WHERE user_id = v_pro ORDER BY is_primary DESC LIMIT 1;

  v_resumen := substring(m.content from '^\[\[acuerdo:aceptado\|ACUERDO\|(.*)\]\]$');
  IF v_resumen IS NULL THEN RAISE EXCEPTION 'condiciones no válidas'; END IF;
  FOREACH v_par IN ARRAY string_to_array(v_resumen, ';') LOOP
    v_k := split_part(v_par, '=', 1);
    v_v := trim(substring(v_par from length(v_k) + 2));
    IF position('=' in v_par) = 0 OR v_k = ANY (v_vistas) THEN RAISE EXCEPTION 'condiciones no válidas'; END IF;
    v_vistas := v_vistas || v_k;
    CASE v_k
      WHEN 'f' THEN
        IF v_v !~ '^[0-9]{1,2}/[0-9]{1,2}/[0-9]{4}$' THEN RAISE EXCEPTION 'fecha no válida'; END IF;
        v_fecha := to_date(v_v, 'DD/MM/YYYY');
      WHEN 'c' THEN
        IF v_v ~ '[=\]|]' OR length(v_v) NOT BETWEEN 2 AND 60 THEN RAISE EXCEPTION 'ciudad no válida'; END IF;
        v_ciudad := v_v;
      WHEN 'p' THEN
        IF v_v !~ '^[0-9]{1,7}([.,][0-9]{1,2})?$' THEN RAISE EXCEPTION 'precio no válido'; END IF;
        v_precio := replace(v_v, ',', '.')::numeric;
      WHEN 'e' THEN
        IF v_v ~ '[=\]|]' OR length(v_v) > 60 THEN RAISE EXCEPTION 'evento no válido'; END IF;
        v_evento := NULLIF(v_v, '');
      ELSE RAISE EXCEPTION 'condiciones no válidas';
    END CASE;
  END LOOP;
  IF v_fecha IS NULL OR v_ciudad IS NULL OR v_precio IS NULL OR v_precio <= 0 THEN
    RAISE EXCEPTION 'faltan condiciones';
  END IF;

  UPDATE public.flash_bookings
     SET status = 'confirmed', event_date = to_char(v_fecha, 'YYYY-MM-DD'), event_location = v_ciudad,
         event_description = COALESCE(v_evento, event_description), agreed_price = v_precio,
         chat_message_id = m.id
   WHERE id = (SELECT id FROM public.flash_bookings
                WHERE created_by = v_org AND professional_user_id = v_pro
                  AND status IN ('disponible', 'pending') AND chat_message_id IS NULL
                ORDER BY created_at DESC LIMIT 1)
  RETURNING id INTO v_id;

  IF v_id IS NULL THEN
  INSERT INTO public.flash_bookings (
    professional_name, professional_role, requester_name, requester_contact,
    event_date, event_location, event_description, status,
    created_by, professional_user_id, agreed_price, source, chat_message_id
  ) VALUES (
    COALESCE(v_pro_nombre, 'Profesional'), v_pro_rol, COALESCE(v_org_nombre, 'Organizador'), 'chat:' || c.id::text,
    to_char(v_fecha, 'YYYY-MM-DD'), v_ciudad, v_evento, 'confirmed',
    v_org, v_pro, v_precio, 'chat', m.id
  )
  ON CONFLICT (chat_message_id) WHERE chat_message_id IS NOT NULL DO NOTHING
  RETURNING id INTO v_id;

  IF v_id IS NULL THEN
    SELECT id INTO v_id FROM public.flash_bookings WHERE chat_message_id = m.id;
    RETURN v_id;
  END IF;
  END IF;

  INSERT INTO public.calendar_events (user_id, title, event_date, location, notes)
  VALUES (v_pro, 'Trabajo: ' || COALESCE(v_org_nombre, 'acuerdo del chat'), v_fecha, v_ciudad, v_evento),
         (v_org, 'Evento: ' || COALESCE(v_pro_nombre, 'profesional'), v_fecha, v_ciudad, v_evento);

  v_otro := CASE WHEN m.sender_id = v_org THEN v_pro ELSE v_org END;
  v_quien := CASE WHEN m.sender_id = v_org THEN v_org_nombre ELSE v_pro_nombre END;
  v_titulo := 'Conectados con ' || COALESCE(v_quien, 'tu contacto');
  v_cuerpo := concat_ws(' · ', v_evento, to_char(v_fecha, 'DD/MM/YYYY'), v_ciudad, v_precio::text || ' €');
  INSERT INTO public.notifications (user_id, type, title, body, link)
  VALUES (v_otro, 'acuerdo_cerrado', v_titulo, v_cuerpo, '/dashboard?view=messages');
  BEGIN
    PERFORM net.http_post(
      url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-push',
      headers := jsonb_build_object(
        'Authorization', 'Bearer local',
        'x-internal-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret'),
        'Content-Type', 'application/json'),
      body := jsonb_build_object('user_id', v_otro, 'title', v_titulo, 'body', v_cuerpo, 'url', '/dashboard?view=messages'));
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'cerrar_acuerdo_chat push: %', SQLERRM;
  END;

  RETURN v_id;
END;
$function$;
CREATE OR REPLACE FUNCTION public.create_message_notification()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_recipient uuid;
  v_sender_name text;
  v_body text;
BEGIN
  IF NEW.deleted_at IS NOT NULL THEN RETURN NEW; END IF;

  SELECT CASE WHEN c.participant_a = NEW.sender_id THEN c.participant_b ELSE c.participant_a END
    INTO v_recipient
  FROM public.conversations c
  WHERE c.id = NEW.conversation_id
    AND NEW.sender_id IN (c.participant_a, c.participant_b);

  IF v_recipient IS NULL OR NOT COALESCE((
    SELECT ap.notif_messages FROM public.alert_preferences ap WHERE ap.user_id = v_recipient
  ), true) THEN
    RETURN NEW;
  END IF;

  SELECT COALESCE(NULLIF(trim(p.display_name), ''), 'Un usuario') INTO v_sender_name
  FROM public.profiles p
  WHERE p.user_id = NEW.sender_id
  ORDER BY p.is_primary DESC
  LIMIT 1;

  v_body := CASE
    WHEN NEW.content LIKE '[[acuerdo:propuesto|%' THEN 'Quiere seguir adelante contigo'
    WHEN NEW.content LIKE '[[acuerdo:cancelado|%' THEN 'Ha cancelado el acuerdo'
    WHEN NEW.content LIKE '[[acuerdo:aceptado|ACUERDO%' THEN public.texto_aviso_acuerdo(NEW.id)
    WHEN NEW.content LIKE '[[acuerdo:aceptado|%' THEN 'Ha aceptado tu propuesta'
    WHEN NULLIF(NEW.content, '') IS NULL AND NEW.video_url IS NOT NULL THEN 'Te ha enviado un vídeo'
    WHEN NULLIF(NEW.content, '') IS NULL THEN 'Te ha enviado una foto'
    ELSE NEW.content
  END;
  IF length(v_body) > 80 THEN v_body := left(v_body, 80) || '…'; END IF;

  INSERT INTO public.notifications (user_id, type, title, body, link)
  VALUES (v_recipient, 'message', COALESCE(v_sender_name, 'Un usuario') || ' te ha escrito', v_body,
    '/dashboard?view=messages');

  RETURN NEW;
END;
$function$;
CREATE OR REPLACE FUNCTION public.enforce_message_update_scope()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  -- El propio emisor puede tocar lo que la política "Sender can soft-delete
  -- own message" ya permite (deleted_at) — este trigger no le añade límites.
  if old.sender_id = auth.uid() then
    return new;
  end if;

  -- Cualquier otro participante (el receptor) solo puede cambiar `read`.
  -- Si intenta tocar content o deleted_at, se bloquea.
  if new.content is distinct from old.content
    or new.deleted_at is distinct from old.deleted_at
    or new.sender_id is distinct from old.sender_id
    or new.conversation_id is distinct from old.conversation_id then
    raise exception 'not_allowed: el receptor solo puede marcar el mensaje como leído'
      using errcode = 'P0001';
  end if;

  return new;
end;
$function$;
CREATE OR REPLACE FUNCTION public.es_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.uid() AND r.role = 'admin');
$function$;
CREATE OR REPLACE FUNCTION public.fecha_legible(p text)
 RETURNS text
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public', 'extensions', 'pg_catalog'
AS $function$
BEGIN
  IF NULLIF(trim(p), '') IS NULL OR trim(p) = 'Por confirmar' THEN RETURN NULL; END IF;
  IF trim(p) ~ '^\d{4}-\d{2}-\d{2}$' THEN
    RETURN extract(day from trim(p)::date)::int::text || ' de ' || (ARRAY['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'])[extract(month from trim(p)::date)::int];
  END IF;
  RETURN trim(p);
EXCEPTION WHEN OTHERS THEN RETURN trim(p);
END $function$;
CREATE OR REPLACE FUNCTION public.flash_bookings_marca_disponible()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible' THEN
    NEW.disponible_at := now();
  END IF;
  RETURN NEW;
END $function$;
CREATE OR REPLACE FUNCTION public.flash_bookings_protege_reparto()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user = 'authenticated' AND NOT public.es_admin() THEN
    NEW.relevada_at := OLD.relevada_at;
    NEW.aviso_premium_at := OLD.aviso_premium_at;
    NEW.escaparate := OLD.escaparate;
  END IF;
  RETURN NEW;
END $function$;
CREATE OR REPLACE FUNCTION public.guarda_estado_flash_profesional()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF current_user = 'authenticated'
     AND auth.uid() = OLD.professional_user_id
     AND auth.uid() IS DISTINCT FROM OLD.created_by
     AND NOT public.es_admin() THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       AND NEW.status IN ('confirmed', 'completed', 'accepted', 'closed') THEN
      RAISE EXCEPTION 'El acuerdo se cierra en el chat, no desde la solicitud';
    END IF;
    IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible'
       AND public.yo_solo_con_plan() THEN
      RAISE EXCEPTION 'solicitudes_madrid_sin_plan' USING ERRCODE = 'P0001';
    END IF;
    IF NEW.agreed_price IS DISTINCT FROM OLD.agreed_price THEN
      RAISE EXCEPTION 'El precio se acuerda en el chat';
    END IF;
    IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible'
       AND NEW.source = 'particular' AND NEW.precio_orientativo IS NULL THEN
      RAISE EXCEPTION 'Pon tu precio "desde": el cliente compara precios';
    END IF;
    IF NEW.professional_note IS DISTINCT FROM OLD.professional_note
       AND char_length(COALESCE(NEW.professional_note, '')) > 140 THEN
      RAISE EXCEPTION 'La nota puede tener como mucho 140 caracteres';
    END IF;
  END IF;
  RETURN NEW;
END $function$;
CREATE OR REPLACE FUNCTION public.mensaje_es_un_no(p_texto text)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT length(t) <= 200 AND t !~ '\?' AND (
       t ~ '^((hola|buenas|buenos dias|buenas tardes|buenas noches|lo siento|perdona|gracias|muchas gracias)[ ,.!]+)*(pues )?(al final |finalmente |de momento |por ahora )?no([ ,.!]+(muchas )?gracias.*)?[ .!]*$'
    OR t ~ '\y(no me interesa|no nos interesa|no estoy interesad[oa]|no estamos interesad[oa]s|ya no (necesito|necesitamos|busco|buscamos|hace falta))\y'
    -- Al empezar la frase y cerrándola: "el altavoz no lo necesito" no es un rechazo.
    OR t ~ '(^|[.,!;] *)(pues |al final |finalmente |de momento |por ahora |ya )*no (lo|la|te|os) (necesito|necesitamos) *([.,!;]|$)'
    OR t ~ '\yya (tengo|tenemos|he encontrado|hemos encontrado|he contratado|hemos contratado) (a )?(un |otro |una |otra )?(dj|profesional|disco ?movil)\y'
  ) FROM (SELECT lower(public.unaccent_immutable(btrim(regexp_replace(COALESCE(p_texto, ''), '\s+', ' ', 'g')))) AS t) x;
$function$;
CREATE OR REPLACE FUNCTION public.notify_new_message()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_dest uuid; v_sender_name text; v_preview text; v_secret text;
BEGIN
  IF NEW.deleted_at IS NOT NULL THEN RETURN NEW; END IF;

  SELECT CASE WHEN c.participant_a = NEW.sender_id THEN c.participant_b ELSE c.participant_a END
  INTO v_dest
  FROM public.conversations c
  WHERE c.id = NEW.conversation_id;

  IF v_dest IS NULL THEN RETURN NEW; END IF;

  SELECT COALESCE(NULLIF(trim(p.display_name), ''), 'Un usuario') INTO v_sender_name
  FROM public.profiles p WHERE p.user_id = NEW.sender_id
  ORDER BY p.is_primary DESC LIMIT 1;

  v_preview := CASE
    WHEN NEW.content LIKE '[[acuerdo:propuesto|%' THEN 'Quiere seguir adelante contigo'
    WHEN NEW.content LIKE '[[acuerdo:cancelado|%' THEN 'Ha cancelado el acuerdo'
    WHEN NEW.content LIKE '[[acuerdo:aceptado|ACUERDO%' THEN public.texto_aviso_acuerdo(NEW.id)
    WHEN NEW.content LIKE '[[acuerdo:aceptado|%' THEN 'Ha aceptado tu propuesta'
    WHEN NULLIF(NEW.content, '') IS NULL AND NEW.video_url IS NOT NULL THEN 'Te ha enviado un vídeo'
    WHEN NULLIF(NEW.content, '') IS NULL AND NEW.photo_url IS NOT NULL THEN 'Te ha enviado una foto'
    ELSE COALESCE(NEW.content, '')
  END;
  IF length(v_preview) > 80 THEN v_preview := left(v_preview, 80) || '…'; END IF;
  IF v_preview = '' THEN v_preview := 'Te ha enviado un mensaje'; END IF;

  IF NOT COALESCE((SELECT pref.notif_messages FROM public.alert_preferences pref WHERE pref.user_id = v_dest), true) THEN
    RETURN NEW;
  END IF;

  BEGIN
    SELECT decrypted_secret INTO v_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret';
    IF v_secret IS NOT NULL THEN
      PERFORM net.http_post(
        url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-push',
        headers := jsonb_build_object(
          'Authorization', 'Bearer local',
          'x-internal-secret', v_secret,
          'Content-Type', 'application/json'),
        body := jsonb_build_object(
          'user_id', v_dest,
          'title', v_sender_name || ' te ha escrito',
          'body', v_preview,
          'url', '/dashboard?view=messages')
      );
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'notify_new_message: push falló: %', SQLERRM;
  END;

  RETURN NEW;
END;
$function$;
CREATE OR REPLACE FUNCTION public.texto_aviso_acuerdo(p_msg uuid)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  r record;
  v_conv uuid;
  pend uuid[] := '{}';
  cond text := '';
  res text;
  v_cierra boolean := false;
  v_res text := '';
  v_fecha text;
BEGIN
  SELECT conversation_id INTO v_conv FROM public.messages WHERE id = p_msg;
  FOR r IN
    SELECT id, sender_id, trim(content) AS c FROM public.messages
     WHERE conversation_id = v_conv AND deleted_at IS NULL AND content LIKE '[[acuerdo:aceptado|ACUERDO%'
     ORDER BY created_at, id
  LOOP
    IF r.c !~ '^\[\[acuerdo:aceptado\|ACUERDO(\|[^\]]{0,200})?\]\]$' THEN CONTINUE; END IF;
    res := COALESCE(substring(r.c FROM '^\[\[acuerdo:aceptado\|ACUERDO\|([^\]]{0,200})\]\]$'), '');
    IF cardinality(pend) > 0 AND res <> cond THEN pend := '{}'; END IF;
    IF cardinality(pend) = 0 THEN cond := res; END IF;
    IF NOT (r.sender_id = ANY (pend)) THEN pend := pend || r.sender_id; END IF;
    IF r.id = p_msg THEN v_cierra := cardinality(pend) >= 2; v_res := res; EXIT; END IF;
    IF cardinality(pend) >= 2 THEN pend := '{}'; cond := ''; END IF;
  END LOOP;
  IF v_cierra THEN RETURN 'Ha aceptado tu propuesta. Ya estáis conectados'; END IF;
  v_fecha := substring(v_res FROM 'f=([0-9]{1,2}/[0-9]{1,2}/[0-9]{4})');
  RETURN CASE WHEN v_fecha IS NOT NULL THEN 'Quiere seguir adelante el ' || v_fecha ELSE 'Quiere seguir adelante' END;
END;
$function$;
CREATE TRIGGER trg_avisar_organizador_estado_reserva AFTER UPDATE OF status ON public.flash_bookings FOR EACH ROW EXECUTE FUNCTION avisar_organizador_estado_reserva();
CREATE TRIGGER trg_flash_bookings_marca_disponible BEFORE UPDATE OF status ON public.flash_bookings FOR EACH ROW EXECUTE FUNCTION flash_bookings_marca_disponible();
CREATE TRIGGER trg_flash_bookings_protege_reparto BEFORE UPDATE ON public.flash_bookings FOR EACH ROW EXECUTE FUNCTION flash_bookings_protege_reparto();
CREATE TRIGGER trg_guarda_estado_flash_profesional BEFORE UPDATE ON public.flash_bookings FOR EACH ROW EXECUTE FUNCTION guarda_estado_flash_profesional();
CREATE TRIGGER messages_update_scope BEFORE UPDATE ON public.messages FOR EACH ROW EXECUTE FUNCTION enforce_message_update_scope();
CREATE TRIGGER trg_create_message_notification AFTER INSERT ON public.messages FOR EACH ROW EXECUTE FUNCTION create_message_notification();
CREATE TRIGGER trg_notify_new_message AFTER INSERT ON public.messages FOR EACH ROW EXECUTE FUNCTION notify_new_message();
alter table flash_bookings enable row level security; alter table messages enable row level security; alter table conversations enable row level security;
create policy ver on flash_bookings for select to authenticated using (professional_user_id = auth.uid() or created_by = auth.uid());
create policy editar on flash_bookings for update to authenticated using (professional_user_id = auth.uid()) with check (professional_user_id = auth.uid());
grant select on flash_bookings to authenticated; grant update (status, precio_orientativo, professional_note) on flash_bookings to authenticated;
create policy ver on conversations for select to authenticated using (auth.uid() in (participant_a, participant_b));
create policy crear on conversations for insert to authenticated with check (auth.uid() in (participant_a, participant_b));
create policy tocar on conversations for update to authenticated using (auth.uid() in (participant_a, participant_b));
create policy ver on messages for select to authenticated using (exists (select 1 from conversations c where c.id = conversation_id and auth.uid() in (c.participant_a, c.participant_b)));
create policy crear on messages for insert to authenticated with check (sender_id = auth.uid());
create policy tocar on messages for update to authenticated using (true);
grant select, insert, update on conversations, messages to authenticated;
insert into interruptores (clave, activo) values ('reparto_premium_relevo', true);

-- Restricciones de producción (comprobaciones y claves ajenas).
alter table public.alert_preferences add constraint "alert_preferences_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.analytics_events add constraint "analytics_events_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.blocked_users add constraint "blocked_users_blocked_id_fkey" FOREIGN KEY (blocked_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.blocked_users add constraint "blocked_users_blocker_id_fkey" FOREIGN KEY (blocker_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.blocked_users add constraint "blocked_users_check" CHECK ((blocker_id <> blocked_id));
alter table public.calendar_events add constraint "calendar_events_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.conversations add constraint "conversations_participant_a_fkey" FOREIGN KEY (participant_a) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.conversations add constraint "conversations_participant_b_fkey" FOREIGN KEY (participant_b) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.correos_cambiados add constraint "correos_cambiados_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.correos_demostrados add constraint "correos_demostrados_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.email_logs add constraint "email_logs_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.email_send_log add constraint "email_send_log_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.flash_bookings add constraint "flash_bookings_created_by_fkey" FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.flash_bookings add constraint "flash_bookings_precio_orientativo_check" CHECK (((precio_orientativo IS NULL) OR ((precio_orientativo > (0)::numeric) AND (precio_orientativo <= (100000)::numeric))));
alter table public.flash_bookings add constraint "flash_bookings_professional_user_id_fkey" FOREIGN KEY (professional_user_id) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.flash_bookings add constraint "flash_bookings_status_check" CHECK (((status IS NULL) OR (status = ANY (ARRAY['open'::text, 'accepted'::text, 'rejected'::text, 'closed'::text, 'pending'::text, 'disponible'::text, 'confirmed'::text, 'completed'::text, 'cancelled'::text]))));
alter table public.messages add constraint "messages_adjunto_en_carpeta_propia" CHECK ((((photo_url IS NULL) OR (photo_url ~~ ((sender_id)::text || '/%'::text))) AND ((video_url IS NULL) OR (video_url ~~ ((sender_id)::text || '/%'::text)))));
alter table public.messages add constraint "messages_content_check" CHECK ((char_length(content) <= 1000));
alter table public.messages add constraint "messages_content_length" CHECK (((content IS NOT NULL) AND (char_length(content) >= 1) AND (char_length(content) <= 2000)));
alter table public.messages add constraint "messages_conversation_id_fkey" FOREIGN KEY (conversation_id) REFERENCES public.conversations(id) ON DELETE CASCADE;
alter table public.messages add constraint "messages_sender_id_fkey" FOREIGN KEY (sender_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.notifications add constraint "notifications_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.profile_private_data add constraint "profile_private_data_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.profiles add constraint "bio_length" CHECK (((bio IS NULL) OR (char_length(bio) <= 800)));
alter table public.profiles add constraint "chk_condiciones_rangos" CHECK ((((min_hours IS NULL) OR ((min_hours >= 1) AND (min_hours <= 24))) AND ((overtime_after_hours IS NULL) OR ((overtime_after_hours >= 1) AND (overtime_after_hours <= 24))) AND ((overtime_surcharge_pct IS NULL) OR ((overtime_surcharge_pct >= 0) AND (overtime_surcharge_pct <= 200))) AND ((night_surcharge_pct IS NULL) OR ((night_surcharge_pct >= 0) AND (night_surcharge_pct <= 200))) AND ((holiday_surcharge_pct IS NULL) OR ((holiday_surcharge_pct >= 0) AND (holiday_surcharge_pct <= 200))) AND ((payment_days_max IS NULL) OR ((payment_days_max >= 0) AND (payment_days_max <= 120))) AND ((travel_free_km IS NULL) OR ((travel_free_km >= 0) AND (travel_free_km <= 500))) AND ((travel_fee IS NULL) OR ((travel_fee >= (0)::numeric) AND (travel_fee <= (999)::numeric))) AND ((min_notice_hours IS NULL) OR ((min_notice_hours >= 0) AND (min_notice_hours <= 2160))) AND ((uniform_provided_by IS NULL) OR (uniform_provided_by = ANY (ARRAY['propio'::text, 'cliente'::text, 'ambos'::text])))));
alter table public.profiles add constraint "display_name_length" CHECK (((display_name IS NULL) OR (char_length(display_name) <= 60)));
alter table public.profiles add constraint "hourly_rate_range" CHECK (((hourly_rate IS NULL) OR ((hourly_rate >= 0) AND (hourly_rate <= 9999))));
alter table public.profiles add constraint "instagram_length" CHECK ((char_length(instagram) <= 800));
alter table public.profiles add constraint "profiles_category_check" CHECK (((category IS NULL) OR (category = ANY (ARRAY['pending'::text, 'rookie'::text, 'professional'::text, 'verified'::text]))));
alter table public.profiles add constraint "profiles_emergente_sub_nivel_check" CHECK (((emergente_sub_nivel IS NULL) OR (emergente_sub_nivel = ANY (ARRAY['principiante'::text, 'medio'::text, 'avanzado'::text]))));
alter table public.profiles add constraint "profiles_emergente_verified_by_fkey" FOREIGN KEY (emergente_verified_by) REFERENCES auth.users(id) ON DELETE SET NULL;
alter table public.profiles add constraint "profiles_experience_level_check" CHECK (((experience_level IS NULL) OR (experience_level = 'emergente'::text)));
alter table public.profiles add constraint "profiles_response_bucket_check" CHECK ((response_bucket = ANY (ARRAY['minutos'::text, 'menos_1h'::text, 'unas_horas'::text, '1_dia'::text, 'mas_1_dia'::text])));
alter table public.profiles add constraint "profiles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.profiles add constraint "profiles_validation_status_check" CHECK ((validation_status = ANY (ARRAY['pending'::text, 'approved'::text, 'rookie'::text, 'rejected'::text, 'awaiting_admin'::text])));
alter table public.profiles add constraint "specialty_length" CHECK ((char_length(specialty) <= 500));
alter table public.profiles add constraint "zone_length" CHECK (((zone IS NULL) OR (char_length(zone) <= 120)));
alter table public.push_subscriptions add constraint "push_subscriptions_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.reparto_cola add constraint "reparto_cola_tipo_check" CHECK ((tipo = ANY (ARRAY['diferido'::text, 'suplente'::text])));
alter table public.user_roles add constraint "user_roles_role_check" CHECK ((role = ANY (ARRAY['admin'::text, 'user'::text])));
alter table public.user_roles add constraint "user_roles_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.whatsapp_envios add constraint "whatsapp_envios_entrega_check" CHECK ((entrega = ANY (ARRAY['sent'::text, 'delivered'::text, 'read'::text, 'failed'::text])));
alter table public.whatsapp_envios add constraint "whatsapp_envios_estado_check" CHECK ((estado = ANY (ARRAY['enviado'::text, 'error'::text])));
alter table public.whatsapp_envios add constraint "whatsapp_envios_tipo_check" CHECK ((tipo = ANY (ARRAY['mensaje'::text, 'solicitud'::text, 'recordatorio'::text, 'servicio'::text])));
alter table public.whatsapp_envios add constraint "whatsapp_envios_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
-- El plan se decide como en producción; sin_plan marca quién no paga.
create function public.plan_para_limites(p_profile uuid, p_tier text) returns text language sql stable security definer as $$ select case when exists (select 1 from public.profiles p join public.sin_plan s using (user_id) where p.id = p_profile) then 'free' else 'starter' end $$;
create function public.limite_ofertas_mes(p_profile uuid) returns integer language sql stable security definer as $$ select 0 $$;
create function public.solo_con_plan(p_user uuid) returns boolean language sql stable security definer set search_path to 'public' as $$ select coalesce((select public.limite_ofertas_mes(p.id) is not distinct from 0 from public.profiles p where p.user_id = p_user order by p.is_primary desc, p.created_at limit 1), true) $$;
create function public.yo_solo_con_plan() returns boolean language sql stable security definer as $$ select public.solo_con_plan(auth.uid()) $$;
