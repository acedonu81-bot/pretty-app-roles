-- Comparativa al particular (30 nov 2026, ficha XDS 81,7).
-- En 60 días: 23 "disponibles" a particulares, 0 con precio; 33 mensajes de
-- profesionales a 7 particulares, 5 leídos y 0 respuestas. Cambios:
--   1. En solicitudes de particular, decir "disponible" exige precio "desde".
--   2. El particular recibe UN correo que compara a los que pueden (función
--      particular-comparativa, cron cada 15 min) en vez de un correo por cada uno.
--   3. Un único recordatorio a las 24 h (12 h si el evento es en menos de 7 días).

ALTER TABLE public.flash_bookings
  ADD COLUMN IF NOT EXISTS disponible_at timestamptz,
  ADD COLUMN IF NOT EXISTS comparativa_at timestamptz,
  ADD COLUMN IF NOT EXISTS comparativa_recordatorio_at timestamptz;

COMMENT ON COLUMN public.flash_bookings.disponible_at IS 'Cuándo el profesional dijo que puede (lo pone el trigger).';
COMMENT ON COLUMN public.flash_bookings.comparativa_at IS 'Cuándo salió en el correo comparativa al particular.';
COMMENT ON COLUMN public.flash_bookings.comparativa_recordatorio_at IS 'Cuándo salió en el recordatorio único de la comparativa.';

-- Hora en que pasa a disponible: la comparativa espera 90 min desde el primero.
CREATE OR REPLACE FUNCTION public.flash_bookings_marca_disponible()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status = 'disponible' AND OLD.status IS DISTINCT FROM 'disponible' THEN
    NEW.disponible_at := now();
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_flash_bookings_marca_disponible ON public.flash_bookings;
CREATE TRIGGER trg_flash_bookings_marca_disponible
  BEFORE UPDATE OF status ON public.flash_bookings
  FOR EACH ROW EXECUTE FUNCTION public.flash_bookings_marca_disponible();

-- Los ya disponibles de las últimas semanas entran en la comparativa como si
-- acabaran de decir que sí (hora de creación: no hay otra).
UPDATE public.flash_bookings SET disponible_at = created_at
 WHERE status = 'disponible' AND disponible_at IS NULL;

-- Precio obligatorio en solicitudes de particular. Se exige en la base de datos
-- y no solo en el panel: hay más de un camino para cambiar el estado.
-- Además arregla un fallo previo: la función era SECURITY DEFINER y dentro de
-- ella current_user es el dueño, nunca 'authenticated', así que ninguna de
-- estas comprobaciones se aplicaba. Ahora va como invoker: current_user es
-- 'authenticated' cuando el profesional cambia la fila desde el panel, y es el
-- dueño cuando la cambia una función de confianza (cerrar_acuerdo_chat,
-- cancelar_acuerdo_chat), que así sigue pudiendo cerrar el acuerdo.
CREATE OR REPLACE FUNCTION public.guarda_estado_flash_profesional()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF current_user = 'authenticated'
     AND auth.uid() = OLD.professional_user_id
     AND auth.uid() IS DISTINCT FROM OLD.created_by
     AND NOT public.es_admin() THEN
    IF NEW.status IS DISTINCT FROM OLD.status
       AND NEW.status IN ('confirmed', 'completed', 'accepted', 'closed') THEN
      RAISE EXCEPTION 'El acuerdo se cierra en el chat, no desde la solicitud';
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
END $$;

-- El aviso "te esperan" se queda para quien contacta a un profesional desde su
-- ficha; a quien hizo una solicitud de particular le llega la comparativa.
CREATE OR REPLACE FUNCTION public.avisar_clientas_sin_entrar()
RETURNS void LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  r record;
  v_hdr jsonb;
  v_ins int;
BEGIN
  IF extract(hour FROM now() AT TIME ZONE 'Europe/Madrid') NOT BETWEEN 9 AND 21 THEN
    RETURN;
  END IF;
  FOR r IN
    SELECT n.user_id,
           COALESCE(NULLIF(trim(u.raw_user_meta_data->>'display_name'), ''), 'Hola') AS nombre,
           u.email,
           (SELECT COALESCE(jsonb_agg(DISTINCT b.professional_name), '[]'::jsonb)
              FROM public.flash_bookings b
             WHERE b.created_by = n.user_id AND b.status IN ('disponible', 'confirmed', 'accepted')) AS pros
      FROM public.notifications n
      JOIN auth.users u ON u.id = n.user_id
     WHERE n.type = 'reserva_disponible'
       AND n.is_read = false
       AND n.created_at < now() - interval '60 minutes'
       AND n.created_at > now() - interval '48 hours'
       AND u.raw_user_meta_data->>'particular' = 'true'
       AND NOT EXISTS (
         SELECT 1 FROM public.flash_bookings p
          WHERE p.created_by = n.user_id AND p.source = 'particular'
            AND p.created_at > now() - interval '60 days')
     GROUP BY n.user_id, u.raw_user_meta_data, u.email
  LOOP
    IF (SELECT count(*) FROM public.email_logs WHERE user_id = r.user_id AND type = 'particular_te_esperan') >= 2 THEN
      CONTINUE;
    END IF;
    INSERT INTO public.email_logs (user_id, type) VALUES (r.user_id, 'particular_te_esperan')
      ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS v_ins = ROW_COUNT;
    IF v_ins = 0 THEN CONTINUE; END IF;
    BEGIN
      v_hdr := jsonb_build_object(
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk',
        'x-internal-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret'),
        'Content-Type', 'application/json');
      PERFORM net.http_post(
        url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-email',
        headers := v_hdr,
        body := jsonb_build_object('type', 'particular_te_esperan', 'data', jsonb_build_object(
          'user_id', r.user_id, 'name', r.nombre, 'profesionales', r.pros, 'n', jsonb_array_length(r.pros))));
    EXCEPTION WHEN OTHERS THEN
      RAISE WARNING 'avisar_clientas_sin_entrar: aviso % : %', r.user_id, SQLERRM;
    END;
  END LOOP;
END;
$$;

-- Cron de la comparativa: cada 15 min (la función decide si toca y respeta el horario).
SELECT cron.unschedule('xpeak-particular-comparativa')
 WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'xpeak-particular-comparativa');
SELECT cron.schedule('xpeak-particular-comparativa', '*/15 * * * *', $cron$
    SELECT net.http_post(
      url     := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/particular-comparativa',
      headers := jsonb_build_object(
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk',
        'x-internal-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'send_email_internal_secret'), 'Content-Type', 'application/json'),
      body    := '{}'::jsonb
    );
$cron$);
