-- Reparto escalonado de solicitudes de particulares (4 dic 2026, ficha XDS 77,0).
-- 30 días: 13 de 30 envíos sin contestar (43 %); las solicitudes sin ningún
-- precio tuvieron 0 respuestas del cliente y las que tuvieron 5, de 4 a 8.
--   - Minuto 0 solo el Premium; a los 30 min el resto hasta 5.
--   - "Me interesa" al Premium antes de los 30 min: a los demás no les llega.
--   - Quien no contesta en 2 h deja el hueco al siguiente (también de noche).
--   - El precio del Premium le llega al cliente al momento, en un correo para él.
-- Todo detrás del interruptor 'reparto_premium_relevo'. Apagado = como antes.

INSERT INTO public.interruptores (clave, activo, nota)
VALUES ('reparto_premium_relevo', false,
        'Prototipo XDS 77,0 (4 dic 2026): Premium 30 min solo, relevo a las 2 h, precio del Premium al momento. Revisar a los 30 días o a las 8 solicitudes.')
ON CONFLICT (clave) DO NOTHING;

-- Quién espera su turno: los de los 30 min (diferido) y los suplentes del relevo.
CREATE TABLE IF NOT EXISTS public.reparto_cola (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by uuid NOT NULL,
  event_date text NOT NULL,
  event_location text NOT NULL,
  professional_user_id uuid NOT NULL,
  professional_name text,
  professional_role text,
  tipo text NOT NULL CHECK (tipo IN ('diferido', 'suplente')),
  orden int NOT NULL DEFAULT 0,
  enviar_en timestamptz,
  escaparate boolean NOT NULL DEFAULT false,
  fila jsonb NOT NULL,      -- datos de la solicitud para crear la fila de flash_bookings
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reparto_cola_solicitud ON public.reparto_cola (created_by, event_date);
-- Solo la clave de servicio (particular-solicitud y particular-reparto).
ALTER TABLE public.reparto_cola ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.reparto_cola FROM anon, authenticated;

ALTER TABLE public.flash_bookings
  ADD COLUMN IF NOT EXISTS relevada_at timestamptz,
  ADD COLUMN IF NOT EXISTS aviso_premium_at timestamptz,
  ADD COLUMN IF NOT EXISTS escaparate boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.flash_bookings.relevada_at IS 'No contestó en 2 h y su hueco pasó a otro (reparto escalonado, 4 dic 2026).';
COMMENT ON COLUMN public.flash_bookings.aviso_premium_at IS 'Cuándo se mandó al cliente el precio de este Premium en un correo solo para él.';
COMMENT ON COLUMN public.flash_bookings.escaparate IS 'Sin plan: la ve para suscribirse pero no puede contestar; no cuenta para los 5 ni para el relevo.';

-- El límite de ráfagas es para el navegador. Las filas que crean las funciones
-- con la clave de servicio (turno de los 30 min, relevos) no cuentan: tienen
-- sus propios límites en particular-solicitud.
CREATE OR REPLACE FUNCTION public.enforce_flash_booking_rate_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' SET row_security TO 'off' AS $$
DECLARE burst_count INT;
BEGIN
  IF coalesce(auth.role(), '') = 'service_role' THEN RETURN NEW; END IF;
  SELECT COUNT(DISTINCT date_trunc('minute', created_at) + (extract(second FROM created_at)::int / 30) * interval '30 seconds')
    INTO burst_count
    FROM public.flash_bookings
   WHERE requester_contact = NEW.requester_contact AND created_at > now() - INTERVAL '10 minutes';
  IF burst_count >= 3 THEN
    RAISE EXCEPTION 'rate_limit_exceeded: demasiadas solicitudes recientes, espera unos minutos' USING ERRCODE = 'P0001';
  END IF;
  RETURN NEW;
END $$;

-- Cron del reparto cada 5 min (de día y de noche) y la comparativa cada 5 min
-- en vez de 15 para que el precio del Premium llegue casi al momento.
SELECT cron.unschedule('xpeak-particular-reparto') WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'xpeak-particular-reparto');
SELECT cron.schedule('xpeak-particular-reparto', '*/5 * * * *', $cron$
    SELECT net.http_post(
      url     := 'https://ddrqhwravupjzysriblq.supabase.co/functions/v1/particular-reparto',
      headers := jsonb_build_object(
        'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRkcnFod3JhdnVwanp5c3JpYmxxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ1NjkwMTIsImV4cCI6MjA5MDE0NTAxMn0.sHR3zuVWIj6Xw_UBI_kuQCcfEFS3oQWjs0dKUtr2Puk',
        'x-internal-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'send_email_internal_secret'), 'Content-Type', 'application/json'),
      body    := '{}'::jsonb
    );
$cron$);
SELECT cron.alter_job(jobid, schedule := '*/5 * * * *') FROM cron.job WHERE jobname = 'xpeak-particular-comparativa';

-- flash_bookings tiene UPDATE para authenticated (lo filtra RLS). Estas tres
-- columnas solo las cambian las funciones del reparto: un profesional que se
-- marcara 'escaparate' se libraría del relevo para siempre.
CREATE OR REPLACE FUNCTION public.flash_bookings_protege_reparto()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF current_user = 'authenticated' AND NOT public.es_admin() THEN
    NEW.relevada_at := OLD.relevada_at;
    NEW.aviso_premium_at := OLD.aviso_premium_at;
    NEW.escaparate := OLD.escaparate;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_flash_bookings_protege_reparto ON public.flash_bookings;
CREATE TRIGGER trg_flash_bookings_protege_reparto
  BEFORE UPDATE ON public.flash_bookings
  FOR EACH ROW EXECUTE FUNCTION public.flash_bookings_protege_reparto();
