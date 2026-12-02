-- Solicitudes de particulares (2 dic 2026): Premium va primero en el reparto
-- (elegirDestinatarios) y ahora se le dice en la campana y en el push, como ya
-- se hacía con las ofertas de organizadores ("la ves antes que nadie").
-- El resto de ambas funciones queda igual que en producción.

CREATE OR REPLACE FUNCTION public.notify_new_flash_booking()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_is_seed boolean;
  v_when text;
  v_cuerpo text;
  v_cuerpo_prof text;
  v_admin uuid;
  v_extra text;
BEGIN
  v_when := NULLIF(trim(NEW.event_date), '');
  IF v_when IS NOT NULL THEN
    BEGIN
      v_when := extract(day from v_when::date)::text || ' de ' || (ARRAY[
        'enero','febrero','marzo','abril','mayo','junio',
        'julio','agosto','septiembre','octubre','noviembre','diciembre'
      ])[extract(month from v_when::date)::int];
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  v_extra := trim(both ' ' from
    CASE WHEN NEW.agreed_price IS NOT NULL THEN 'Caché: ' || NEW.agreed_price || '€. ' ELSE '' END
    || COALESCE(NULLIF(trim(NEW.event_description), ''), '')
  );

  v_cuerpo := trim(both ' ' from
    COALESCE(NULLIF(trim(NEW.requester_name), ''), 'Alguien')
    || ' quiere contratar'
    || CASE WHEN NULLIF(trim(NEW.professional_name), '') IS NOT NULL
            THEN ' a ' || NEW.professional_name ELSE 'te' END
    || CASE WHEN v_when IS NOT NULL THEN ' para el ' || v_when ELSE '' END
    || CASE WHEN NULLIF(trim(NEW.event_location), '') IS NOT NULL
            THEN ' en ' || NEW.event_location ELSE '' END
    || CASE WHEN v_extra <> '' THEN '. ' || v_extra ELSE '' END
  );

  v_cuerpo_prof := trim(both ' ' from
    COALESCE(NULLIF(trim(NEW.requester_name), ''), 'Alguien')
    || ' quiere contratarte'
    || CASE WHEN v_when IS NOT NULL THEN ' para el ' || v_when ELSE '' END
    || CASE WHEN NULLIF(trim(NEW.event_location), '') IS NOT NULL
            THEN ' en ' || NEW.event_location ELSE '' END
    || CASE WHEN v_extra <> '' THEN '. ' || v_extra ELSE '' END
  );

  IF NEW.professional_user_id IS NOT NULL THEN
    SELECT is_seed_profile INTO v_is_seed
    FROM public.profiles WHERE user_id = NEW.professional_user_id;

    IF v_is_seed IS DISTINCT FROM TRUE THEN
      INSERT INTO public.notifications (user_id, type, title, body, link)
      VALUES (
        NEW.professional_user_id, 'booking',
        CASE WHEN NEW.source = 'particular' AND public.es_premium(NEW.professional_user_id)
             THEN 'Nueva solicitud: te llega primero por ser Premium'
             ELSE 'Nueva solicitud de reserva' END,
        v_cuerpo_prof,
        '/dashboard?view=flashbooking'
      );
    END IF;
  END IF;

  FOR v_admin IN SELECT user_id FROM public.user_roles WHERE role = 'admin' LOOP
    INSERT INTO public.notifications (user_id, type, title, body, link)
    VALUES (
      v_admin, 'admin_booking', 'Solicitud nueva de un cliente', v_cuerpo,
      '/dashboard?view=admin'
    );
  END LOOP;

  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.push_nueva_reserva_flash()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_extra text; v_cuerpo text;
BEGIN
  IF NEW.professional_user_id IS NULL OR NEW.professional_user_id IS NOT DISTINCT FROM NEW.created_by THEN
    RETURN NEW;
  END IF;
  BEGIN
    v_extra := concat_ws('. ',
      CASE WHEN NEW.agreed_price IS NOT NULL THEN 'Caché: ' || NEW.agreed_price || '€' END,
      NULLIF(trim(NEW.event_description), ''));
    v_cuerpo := COALESCE(NULLIF(trim(NEW.requester_name), ''), 'Alguien')
      || ' quiere contratarte'
      || COALESCE(' para el ' || NULLIF(trim(NEW.event_date), ''), '')
      || CASE WHEN v_extra <> '' THEN '. ' || v_extra ELSE '' END;
    IF length(v_cuerpo) > 180 THEN v_cuerpo := left(v_cuerpo, 180) || '…'; END IF;
    PERFORM net.http_post(
      url := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-push',
      headers := jsonb_build_object(
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk',
        'x-internal-secret', (SELECT decrypted_secret FROM vault.decrypted_secrets WHERE name = 'send_email_internal_secret'),
        'Content-Type', 'application/json'),
      body := jsonb_build_object('user_id', NEW.professional_user_id,
        'title', CASE WHEN NEW.source = 'particular' AND public.es_premium(NEW.professional_user_id)
                      THEN 'Te llega primero por ser Premium'
                      ELSE 'Nueva solicitud Flash Booking' END,
        'body', v_cuerpo,
        'url', '/dashboard?view=flashbooking&tab=solicitudes', 'tag', 'flash-' || NEW.id));
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'push_nueva_reserva_flash: %', SQLERRM;
  END;
  RETURN NEW;
END $function$;
