-- Un cliente de baja de correos que hace una solicitud nueva no se enteraba de las
-- respuestas (31 dic 2026). Al confirmarla se apunta aquí un permiso solo para esa
-- solicitud. Volver a darse de baja lo borra. Solo la usa el servidor (sin políticas).
CREATE TABLE IF NOT EXISTS public.solicitud_admite_correo (
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  event_date  text NOT NULL,
  profesional uuid REFERENCES auth.users(id) ON DELETE CASCADE, -- solo en las directas a uno
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE NULLS NOT DISTINCT (user_id, event_date, profesional)
);
ALTER TABLE public.solicitud_admite_correo ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.solicitud_admite_correo FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.solicitud_admite_correo TO service_role;

-- La llama particular-solicitud con la solicitud ya guardada. Sin baja no hace nada.
CREATE OR REPLACE FUNCTION public.permitir_correo_solicitud(p_user_id uuid, p_fecha text, p_profesional uuid DEFAULT NULL)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = pg_catalog, public
AS $$
  INSERT INTO public.solicitud_admite_correo (user_id, event_date, profesional)
  SELECT p_user_id, p_fecha, p_profesional
  WHERE p_fecha IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.user_id = p_user_id AND p.email_opt_out)
  ON CONFLICT DO NOTHING;
$$;

-- ¿Este correo responde a una solicitud con permiso? Por fecha del evento, por
-- profesional o por los dos. Deja de valer al día siguiente del evento.
CREATE OR REPLACE FUNCTION public.correo_de_solicitud_permitida(p_email text, p_fecha text, p_profesional uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = pg_catalog, public
AS $$
  SELECT (p_fecha IS NOT NULL OR p_profesional IS NOT NULL) AND EXISTS (
    SELECT 1
    FROM auth.users u
    JOIN public.solicitud_admite_correo s ON s.user_id = u.id
    -- El cliente puede cambiar la fecha después: fecha_pedida guarda la primera.
    CROSS JOIN LATERAL (
      SELECT COALESCE((SELECT max(f.event_date) FROM public.flash_bookings f
        WHERE f.created_by = u.id AND f.source = 'particular' AND f.fecha_pedida = s.event_date), s.event_date) AS dia
    ) d
    WHERE lower(u.email) = lower(btrim(p_email))
      AND d.dia >= (current_date - 1)::text
      AND (p_fecha IS NULL OR p_fecha IN (d.dia, s.event_date))
      AND (p_profesional IS NULL OR s.profesional = p_profesional OR EXISTS (
        SELECT 1 FROM public.flash_bookings f
        WHERE f.created_by = u.id AND f.source = 'particular'
          AND f.professional_user_id = p_profesional AND f.event_date IN (d.dia, s.event_date)))
  );
$$;

-- Cada baja, aunque ya estuviera de baja, retira los permisos anteriores.
CREATE OR REPLACE FUNCTION public.baja_retira_permisos_correo()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public
AS $$
BEGIN
  DELETE FROM public.solicitud_admite_correo WHERE user_id = NEW.user_id;
  RETURN NULL;
END $$;
DROP TRIGGER IF EXISTS trg_baja_retira_permisos_correo ON public.profiles;
CREATE TRIGGER trg_baja_retira_permisos_correo
  AFTER UPDATE OF email_opt_out ON public.profiles
  FOR EACH ROW WHEN (NEW.email_opt_out) EXECUTE FUNCTION public.baja_retira_permisos_correo();

REVOKE ALL ON FUNCTION public.permitir_correo_solicitud(uuid, text, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.correo_de_solicitud_permitida(text, text, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.baja_retira_permisos_correo() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.permitir_correo_solicitud(uuid, text, uuid) TO service_role;
GRANT EXECUTE ON FUNCTION public.correo_de_solicitud_permitida(text, text, uuid) TO service_role;
