-- 1 dic 2026 (Daniel, tras el primer pago, Alvany Music): las ofertas de
-- organizadores le llegan PRIMERO a Premium. Si la oferta encaja con algún
-- Premium, los Premium reciben el aviso en el momento y el resto 30 minutos
-- después (cola avisos_oferta_diferidos + cron cada 5 min). Si no encaja con
-- ningún Premium, se avisa a todos al momento: el organizador no espera en balde.
-- Mientras el aviso está en la cola, ese profesional no ve la oferta en su lista
-- (filtro en EventRequestsSection) ni puede apuntarse (trigger abajo).

CREATE OR REPLACE FUNCTION public.es_premium(p_user uuid)
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$
  SELECT COALESCE((
    SELECT public.plan_para_limites(p.id, p.subscription_tier) = 'business'
      FROM public.profiles p
     WHERE p.user_id = p_user
     ORDER BY p.is_primary DESC NULLS LAST, p.created_at
     LIMIT 1), false);
$$;
REVOKE ALL ON FUNCTION public.es_premium(uuid) FROM PUBLIC, anon, authenticated;

CREATE TABLE IF NOT EXISTS public.avisos_oferta_diferidos (
  request_id uuid NOT NULL REFERENCES public.event_requests(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  enviar_en timestamptz NOT NULL,
  PRIMARY KEY (request_id, user_id)
);
CREATE INDEX IF NOT EXISTS avisos_oferta_diferidos_enviar_en_idx ON public.avisos_oferta_diferidos (enviar_en);
ALTER TABLE public.avisos_oferta_diferidos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "ve sus avisos pendientes" ON public.avisos_oferta_diferidos;
CREATE POLICY "ve sus avisos pendientes" ON public.avisos_oferta_diferidos
  FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
GRANT SELECT ON public.avisos_oferta_diferidos TO authenticated;

-- Aviso a UN profesional: campana + push + email (lo que hacía el bucle del trigger).
CREATE OR REPLACE FUNCTION public.avisar_oferta_a(p_req public.event_requests, p_dest uuid, p_adelanto boolean)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE
  v_roles text[] := COALESCE(p_req.roles_needed, ARRAY[]::text[]);
  v_fechas text[] := COALESCE(p_req.event_dates::text[], ARRAY[]::text[]);
  v_cuerpo text; v_email text; v_nombre text; v_secret text;
  v_anon text := 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk';
BEGIN
  IF cardinality(v_fechas) = 0 AND NULLIF(trim(p_req.event_date), '') IS NOT NULL THEN
    v_fechas := ARRAY[trim(p_req.event_date)];
  END IF;
  BEGIN SELECT decrypted_secret INTO v_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret';
  EXCEPTION WHEN OTHERS THEN v_secret := NULL; END;

  v_cuerpo := trim(both ' ' from
    COALESCE(NULLIF(trim(p_req.client_name), ''), 'Un organizador')
    || ' busca ' || COALESCE(NULLIF(array_to_string(v_roles, ', '), ''), 'profesionales')
    || CASE WHEN NULLIF(trim(p_req.city), '') IS NOT NULL THEN ' en ' || p_req.city ELSE '' END
    || CASE WHEN p_req.budget_max IS NOT NULL THEN ' · hasta ' || p_req.budget_max || '€' ELSE '' END
    || CASE WHEN NULLIF(trim(p_req.description), '') IS NOT NULL THEN '. ' || p_req.description ELSE '' END);

  INSERT INTO public.notifications (user_id, type, title, body, link)
  VALUES (p_dest, 'event_request',
    CASE WHEN p_adelanto THEN 'Nueva oferta: la ves antes que nadie' ELSE 'Nueva oferta para ti' END,
    v_cuerpo, '/dashboard?view=flashbooking');

  BEGIN
    IF EXISTS (SELECT 1 FROM public.push_subscriptions s WHERE s.user_id = p_dest) THEN
      PERFORM net.http_post(
        url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-push',
        headers := jsonb_build_object('Authorization', 'Bearer ' || v_anon, 'x-internal-secret', v_secret, 'Content-Type', 'application/json'),
        body := jsonb_build_object('user_id', p_dest,
          'title', CASE WHEN p_adelanto THEN 'Nueva oferta: la ves antes que nadie' ELSE 'Nueva oferta para ti' END,
          'body', v_cuerpo, 'url', '/dashboard?view=flashbooking', 'tag', 'oferta-' || p_req.id));
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'avisar_oferta_a: push a % falló: %', p_dest, SQLERRM;
  END;

  BEGIN
    IF COALESCE((SELECT pref.email_flash FROM public.alert_preferences pref WHERE pref.user_id = p_dest), true) THEN
      SELECT u.email INTO v_email FROM auth.users u WHERE u.id = p_dest;
      SELECT COALESCE(NULLIF(trim(p.display_name), ''), 'profesional') INTO v_nombre
        FROM public.profiles p WHERE p.user_id = p_dest ORDER BY p.is_primary DESC NULLS LAST LIMIT 1;
      IF v_email IS NOT NULL AND v_secret IS NOT NULL THEN
        PERFORM net.http_post(
          url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-email',
          headers := jsonb_build_object('Authorization', 'Bearer ' || v_anon, 'x-internal-secret', v_secret, 'Content-Type', 'application/json'),
          body := jsonb_build_object('type', 'oferta_nueva', 'data', jsonb_build_object(
            'name', v_nombre, 'email', v_email, 'user_id', p_dest, 'request_id', p_req.id,
            'client_name', NULLIF(trim(p_req.client_name), ''),
            'roles', NULLIF(array_to_string(v_roles, ', '), ''),
            'event_type', NULLIF(trim(p_req.event_type), ''),
            'city', NULLIF(trim(p_req.city), ''),
            'fechas', to_jsonb(v_fechas),
            'budget_min', p_req.budget_min, 'budget_max', p_req.budget_max,
            'adelanto', p_adelanto)));
      END IF;
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'avisar_oferta_a: email a % falló: %', p_dest, SQLERRM;
  END;
END;
$function$;
REVOKE ALL ON FUNCTION public.avisar_oferta_a(public.event_requests, uuid, boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.notify_new_event_request()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_cuerpo text; v_dest uuid; v_admin uuid; v_avisados int := 0;
  v_roles text[]; v_estilos text[]; v_cliente uuid; v_fechas text[];
  v_lista jsonb := '[]'::jsonb;
  v_dests uuid[]; v_premium uuid[]; v_hay_premium boolean;
  v_anon text := 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk';
  v_secret text;
BEGIN
  v_roles := COALESCE(NEW.roles_needed, ARRAY[]::text[]);
  v_estilos := COALESCE(NEW.estilos, ARRAY[]::text[]);
  v_fechas := COALESCE(NEW.event_dates::text[], ARRAY[]::text[]);
  IF cardinality(v_fechas) = 0 AND NULLIF(trim(NEW.event_date), '') IS NOT NULL THEN
    v_fechas := ARRAY[trim(NEW.event_date)];
  END IF;
  BEGIN v_cliente := NULLIF(trim(NEW.client_user_id), '')::uuid;
  EXCEPTION WHEN OTHERS THEN v_cliente := NULL; END;
  BEGIN SELECT decrypted_secret INTO v_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret';
  EXCEPTION WHEN OTHERS THEN v_secret := NULL; END;

  v_cuerpo := trim(both ' ' from
    COALESCE(NULLIF(trim(NEW.client_name), ''), 'Un organizador')
    || ' busca ' || COALESCE(NULLIF(array_to_string(v_roles, ', '), ''), 'profesionales')
    || CASE WHEN NULLIF(trim(NEW.city), '') IS NOT NULL THEN ' en ' || NEW.city ELSE '' END
    || CASE WHEN NEW.budget_max IS NOT NULL THEN ' · hasta ' || NEW.budget_max || '€' ELSE '' END
    || CASE WHEN NULLIF(trim(NEW.description), '') IS NOT NULL THEN '. ' || NEW.description ELSE '' END);

  SELECT array_agg(DISTINCT p.user_id) INTO v_dests FROM public.profiles p
    LEFT JOIN public.alert_preferences pref ON pref.user_id = p.user_id
    WHERE p.user_id IS NOT NULL
      AND (v_cliente IS NULL OR p.user_id <> v_cliente)
      AND p.role NOT IN ('empresario', 'pending')
      AND p.is_seed_profile IS DISTINCT FROM TRUE
      AND COALESCE(pref.notif_flash, true) = true
      AND (cardinality(v_roles) = 0 OR EXISTS (
        SELECT 1 FROM unnest(v_roles) AS r
        WHERE CASE WHEN public.flash_rol_ui_a_roles(r) IS NOT NULL THEN
          (ARRAY[p.role] || COALESCE(p.roles, ARRAY[]::text[])) && public.flash_rol_ui_a_roles(r)
        ELSE lower(r) LIKE '%' || lower(p.role) || '%'
          OR lower(p.role) LIKE '%' || lower(split_part(r, ' /', 1)) || '%' END))
      AND (cardinality(v_estilos) = 0 OR p.genres IS NULL OR cardinality(p.genres) = 0 OR p.genres && v_estilos);

  SELECT array_agg(u) INTO v_premium FROM unnest(COALESCE(v_dests, ARRAY[]::uuid[])) u WHERE public.es_premium(u);
  v_hay_premium := cardinality(COALESCE(v_premium, ARRAY[]::uuid[])) > 0;

  FOREACH v_dest IN ARRAY COALESCE(v_dests, ARRAY[]::uuid[]) LOOP
    IF NOT v_hay_premium OR v_dest = ANY(v_premium) THEN
      PERFORM public.avisar_oferta_a(NEW, v_dest, v_hay_premium);
    ELSE
      INSERT INTO public.avisos_oferta_diferidos (request_id, user_id, enviar_en)
      VALUES (NEW.id, v_dest, now() + interval '30 minutes')
      ON CONFLICT DO NOTHING;
    END IF;
    v_avisados := v_avisados + 1;

    BEGIN
      v_lista := v_lista || jsonb_build_array((
        SELECT jsonb_build_object('nombre',
            COALESCE(NULLIF(trim(p.display_name), ''), 'profesional')
            || CASE WHEN v_hay_premium AND v_dest = ANY(v_premium) THEN ' (Premium, primero)'
                    WHEN v_hay_premium THEN ' (a los 30 min)' ELSE '' END,
            'instagram', rp.instagram)
          FROM public.profiles p LEFT JOIN public.redes_profesional rp ON rp.profile_id = p.id
         WHERE p.user_id = v_dest ORDER BY p.is_primary DESC NULLS LAST LIMIT 1));
    EXCEPTION WHEN OTHERS THEN NULL;
    END;
  END LOOP;

  FOR v_admin IN SELECT user_id FROM public.user_roles WHERE role = 'admin' LOOP
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (v_admin, 'admin_event_request', 'Solicitud de evento nueva',
      v_cuerpo || ' — ' || v_avisados || ' profesional(es) avisados', '/dashboard?view=flashbooking');
  END LOOP;

  BEGIN
    IF v_secret IS NOT NULL THEN
      PERFORM net.http_post(
        url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-email',
        headers := jsonb_build_object('Authorization', 'Bearer ' || v_anon, 'x-internal-secret', v_secret, 'Content-Type', 'application/json'),
        body := jsonb_build_object('type', 'admin_oferta_nueva', 'data', jsonb_build_object(
          'request_id', NEW.id, 'avisados', v_avisados, 'lista', v_lista,
          'client_name', NULLIF(trim(NEW.client_name), ''),
          'roles', NULLIF(array_to_string(v_roles, ', '), ''),
          'event_type', NULLIF(trim(NEW.event_type), ''),
          'city', NULLIF(trim(NEW.city), ''),
          'fechas', to_jsonb(v_fechas),
          'description', NULLIF(trim(NEW.description), ''),
          'budget_min', NEW.budget_min, 'budget_max', NEW.budget_max)));
    END IF;
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'notify_new_event_request: email al admin falló: %', SQLERRM;
  END;
  RETURN NEW;
END;
$function$;

-- Cron: manda los avisos que ya tocan. Si la oferta se cerró o caducó, se descartan.
CREATE OR REPLACE FUNCTION public.enviar_avisos_oferta_diferidos()
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE r record; v_n int := 0;
BEGIN
  FOR r IN
    DELETE FROM public.avisos_oferta_diferidos a
     WHERE a.enviar_en <= now()
    RETURNING a.request_id, a.user_id
  LOOP
    PERFORM public.avisar_oferta_a(er, r.user_id, false)
      FROM public.event_requests er
     WHERE er.id = r.request_id AND er.status = 'open' AND er.expires_at > now();
    IF FOUND THEN v_n := v_n + 1; END IF;
  END LOOP;
  RETURN v_n;
END;
$function$;
REVOKE ALL ON FUNCTION public.enviar_avisos_oferta_diferidos() FROM PUBLIC, anon, authenticated;

-- Mientras su aviso espera en la cola, no puede apuntarse.
CREATE OR REPLACE FUNCTION public.bloquear_apuntarse_antes_de_su_aviso()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public
AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM public.avisos_oferta_diferidos a
              WHERE a.request_id = NEW.request_id
                AND a.user_id = NEW.professional_user_id
                AND a.enviar_en > now()) THEN
    RAISE EXCEPTION 'oferta_adelanto_premium' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.bloquear_apuntarse_antes_de_su_aviso() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_bloquear_apuntarse_antes_de_su_aviso ON public.event_request_responses;
CREATE TRIGGER trg_bloquear_apuntarse_antes_de_su_aviso
  BEFORE INSERT ON public.event_request_responses
  FOR EACH ROW EXECUTE FUNCTION public.bloquear_apuntarse_antes_de_su_aviso();

SELECT cron.unschedule('xpeak-avisos-oferta-diferidos')
 WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'xpeak-avisos-oferta-diferidos');
SELECT cron.schedule('xpeak-avisos-oferta-diferidos', '*/5 * * * *',
  $$SELECT public.enviar_avisos_oferta_diferidos();$$);
