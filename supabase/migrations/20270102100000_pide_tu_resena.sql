-- «Pide tu reseña» (1 ene 2027). Cada profesional tiene un enlace para que sus clientes le
-- valoren sin cuenta, hayan contratado en XPEAK o fuera. El cliente confirma su correo y la
-- reseña entra sin aprobar, como todas.
--
-- De dónde sale cada reseña. Las que había (7) tienen todas su trato registrado en XPEAK.
ALTER TABLE public.reviews
  ADD COLUMN IF NOT EXISTS origen text NOT NULL DEFAULT 'xpeak' CHECK (origen IN ('xpeak', 'fuera'));
COMMENT ON COLUMN public.reviews.origen IS
  'xpeak: el trato consta en XPEAK. fuera: llegó por el enlace del profesional, con el correo confirmado.';

-- Lo que escribe el cliente, a la espera de que confirme su correo. Aparte de reviews porque
-- las reseñas aprobadas las lee todo el mundo y aquí está el correo.
CREATE TABLE IF NOT EXISTS public.resenas_por_confirmar (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reviewed_user_id   uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email              text NOT NULL CHECK (email = lower(btrim(email))),
  email_normalizado  text NOT NULL,
  nombre             text NOT NULL CHECK (char_length(nombre) BETWEEN 2 AND 40),
  event_type         text,
  event_date         date NOT NULL,
  rating             integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment            text CHECK (char_length(comment) <= 600),
  llego_puntual      boolean,
  cumplio_acordado   boolean,
  volveria_contratar boolean,
  created_at         timestamptz NOT NULL DEFAULT now(),
  confirmado_at      timestamptz,
  review_id          uuid REFERENCES public.reviews(id) ON DELETE CASCADE
);
COMMENT ON TABLE public.resenas_por_confirmar IS
  'Reseñas del enlace «Pide tu reseña» antes de confirmar el correo. Solo la escribe el servidor; la lee el admin.';
-- Un correo, una reseña por profesional.
CREATE UNIQUE INDEX IF NOT EXISTS resenas_por_confirmar_una_por_correo
  ON public.resenas_por_confirmar (reviewed_user_id, email_normalizado) WHERE confirmado_at IS NOT NULL;
CREATE INDEX IF NOT EXISTS resenas_por_confirmar_review ON public.resenas_por_confirmar (review_id);
CREATE INDEX IF NOT EXISTS resenas_por_confirmar_sin_confirmar
  ON public.resenas_por_confirmar (created_at) WHERE confirmado_at IS NULL;

ALTER TABLE public.resenas_por_confirmar ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.resenas_por_confirmar FROM PUBLIC, anon, authenticated;
GRANT SELECT ON TABLE public.resenas_por_confirmar TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.resenas_por_confirmar TO service_role;
DROP POLICY IF EXISTS "resenas_por_confirmar: solo admin" ON public.resenas_por_confirmar;
CREATE POLICY "resenas_por_confirmar: solo admin" ON public.resenas_por_confirmar
  FOR SELECT TO authenticated USING ((SELECT public.es_admin()));

-- Lo mismo que normalizarEmail (_shared/trayectoria.ts): sin alias (+algo) y, en Gmail, sin puntos.
CREATE OR REPLACE FUNCTION public.correo_normalizado(p_email text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = '' AS $$
  SELECT CASE WHEN d.dominio IN ('gmail.com', 'googlemail.com') THEN replace(d.usuario, '.', '') || '@gmail.com'
              ELSE d.usuario || '@' || d.dominio END
  FROM (SELECT split_part(split_part(lower(btrim(p_email)), '@', 1), '+', 1) AS usuario,
               rtrim(split_part(lower(btrim(p_email)), '@', 2), '.') AS dominio) d
$$;
REVOKE ALL ON FUNCTION public.correo_normalizado(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.correo_normalizado(text) TO service_role;

-- Pasa la reseña a moderación cuando el cliente confirma. Todo o nada, y un doble clic no
-- la duplica. Devuelve: ok, ya (confirmada antes), repetida (ese correo ya valoró) o no_existe.
CREATE OR REPLACE FUNCTION public.confirmar_resena(p_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  r        public.resenas_por_confirmar;
  v_cuenta uuid;
  v_review uuid;
BEGIN
  SELECT * INTO r FROM public.resenas_por_confirmar WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN RETURN 'no_existe'; END IF;
  IF r.confirmado_at IS NOT NULL THEN RETURN 'ya'; END IF;

  -- Quien ya le valoró con su cuenta no repite por el enlace, haya o no reserva.
  IF EXISTS (
    SELECT 1 FROM public.reviews v JOIN auth.users u ON u.id = v.reviewer_id
    WHERE v.reviewed_user_id = r.reviewed_user_id AND public.correo_normalizado(u.email) = r.email_normalizado
  ) THEN RETURN 'repetida'; END IF;

  -- ¿Ese correo contrató a este profesional en XPEAK? Entonces la reseña es de XPEAK.
  -- Las mismas tres vías que dejan valorar desde la ficha.
  SELECT u.id INTO v_cuenta FROM auth.users u
  WHERE public.correo_normalizado(u.email) = r.email_normalizado AND u.id <> r.reviewed_user_id AND (
    EXISTS (SELECT 1 FROM public.flash_bookings fb
            WHERE fb.created_by = u.id AND fb.professional_user_id = r.reviewed_user_id
              AND fb.status IN ('accepted', 'confirmed', 'completed'))
    OR EXISTS (SELECT 1 FROM public.event_request_responses e
               JOIN public.event_requests q ON q.id = e.request_id
               WHERE q.client_user_id = u.id::text AND e.professional_user_id = r.reviewed_user_id
                 AND e.hired_at IS NOT NULL)
    OR EXISTS (SELECT 1 FROM public.acuerdo_respuestas yo
               JOIN public.acuerdo_respuestas el ON el.origen = yo.origen AND el.origen_id = yo.origen_id
               WHERE yo.user_id = u.id AND el.user_id = r.reviewed_user_id
                 AND yo.respuesta = 'si' AND el.respuesta = 'si'))
  LIMIT 1;

  INSERT INTO public.reviews (reviewer_id, reviewed_user_id, reviewer_name, reviewer_role, event_type, event_date,
    rating, comment, llego_puntual, cumplio_acordado, volveria_contratar, approved, origen)
  VALUES (v_cuenta, r.reviewed_user_id, r.nombre, 'Cliente', r.event_type, r.event_date::text,
    r.rating, r.comment, r.llego_puntual, r.cumplio_acordado, r.volveria_contratar, false,
    CASE WHEN v_cuenta IS NULL THEN 'fuera' ELSE 'xpeak' END)
  RETURNING id INTO v_review;

  UPDATE public.resenas_por_confirmar SET confirmado_at = now(), review_id = v_review WHERE id = r.id;
  RETURN 'ok';
EXCEPTION WHEN unique_violation THEN
  RETURN 'repetida';
END $$;
REVOKE ALL ON FUNCTION public.confirmar_resena(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.confirmar_resena(uuid) TO service_role;
