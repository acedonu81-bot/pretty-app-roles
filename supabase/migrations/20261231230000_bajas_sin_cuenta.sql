-- Bajas de correo de gente sin cuenta (31 dic 2026). La baja solo se guardaba en
-- profiles.email_opt_out: quien no tenía cuenta veía "Suscripción anulada" y no se
-- guardaba nada. Solo la escribe y la lee el servidor (sin políticas a propósito).
CREATE TABLE IF NOT EXISTS public.email_bajas (
  email      text PRIMARY KEY CHECK (email = lower(btrim(email))),
  created_at timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE public.email_bajas IS
  'Bajas de correo de direcciones sin perfil. Con perfil manda profiles.email_opt_out.';
ALTER TABLE public.email_bajas ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.email_bajas FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.email_bajas TO service_role;

-- Igual que antes, más la lista de arriba. Si la dirección tiene perfil manda su ajuste:
-- quien se dio de baja sin cuenta y luego se registra o pide un profesional vuelve a
-- recibir los correos de su cuenta, y puede apagarlos en Ajustes.
CREATE OR REPLACE FUNCTION public.email_opted_out(p_user_id uuid, p_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.email_opt_out
      AND p.user_id = COALESCE(
        p_user_id,
        (SELECT u.id FROM auth.users u WHERE lower(u.email) = lower(p_email) LIMIT 1)
      )
  ) OR (
    EXISTS (SELECT 1 FROM public.email_bajas b WHERE b.email = lower(btrim(p_email)))
    AND NOT EXISTS (
      SELECT 1 FROM auth.users u JOIN public.profiles p ON p.user_id = u.id
      WHERE lower(u.email) = lower(btrim(p_email))
    )
  );
$$;
REVOKE ALL ON FUNCTION public.email_opted_out(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.email_opted_out(uuid, text) TO service_role;
