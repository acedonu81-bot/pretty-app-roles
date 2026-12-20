-- El aviso "te han dejado una reseña" lleva los dos ids (20 dic 2026) para que send-email
-- pueda dar a la clienta particular su enlace firmado de /valorar: no tiene contraseña
-- y /dashboard la dejaba en el login. Sin esto la reciprocidad (valora tú para ver la
-- suya) no llegaba a las particulares.
CREATE OR REPLACE FUNCTION public.notify_reviewed_user_on_approve()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_email text;
  v_name text;
BEGIN
  SELECT u.email, p.display_name INTO v_email, v_name
  FROM auth.users u
  LEFT JOIN public.profiles p ON p.user_id = u.id
  WHERE u.id = NEW.reviewed_user_id;

  IF v_email IS NULL THEN
    RETURN NEW;
  END IF;

  PERFORM net.http_post(
    url     := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/send-email',
    headers := jsonb_build_object(
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk',
      'x-internal-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'send_email_internal_secret'),
      'Content-Type', 'application/json'),
    body    := jsonb_build_object(
      'type', 'te_han_dejado_una_resena',
      'data', jsonb_build_object(
        'email', v_email,
        'name', COALESCE(v_name, ''),
        'reviewer_name', COALESCE(NEW.reviewer_name, 'Alguien'),
        'rating', NEW.rating,
        'comment', COALESCE(NEW.comment, ''),
        'reviewed_user_id', NEW.reviewed_user_id,
        'reviewer_user_id', NEW.reviewer_id
      )
    )
  );

  RETURN NEW;
END;
$function$;
