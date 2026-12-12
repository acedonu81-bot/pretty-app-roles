-- Tablón de la Comunidad (13 dic 2026): Trabajo, Colaboración, Equipo y material, Evento.
-- Nadie lee la tabla directamente: todo pasa por funciones que deciden qué ve
-- cada uno. En Trabajo, quien no tiene plan (misma regla que las ofertas:
-- solo_con_plan) no recibe ni el nombre, ni la foto, ni el id del autor.
-- Todo anuncio nace pendiente y solo un admin lo publica.

CREATE TABLE public.tablon_anuncios (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo         text NOT NULL CHECK (tipo IN ('trabajo', 'colaboracion', 'equipo', 'evento')),
  titulo       text NOT NULL CHECK (char_length(titulo) BETWEEN 5 AND 80),
  texto        text NOT NULL CHECK (char_length(texto) BETWEEN 1 AND 500),
  ciudad       text NOT NULL CHECK (char_length(ciudad) BETWEEN 2 AND 60),
  precio       text CHECK (precio IS NULL OR char_length(precio) <= 30),
  fecha_evento date,
  hora         time,
  foto_path    text,
  estado       text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'publicado', 'rechazado', 'retirado')),
  caduca_at    timestamptz NOT NULL,
  publicado_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX tablon_anuncios_muro_idx ON public.tablon_anuncios (estado, caduca_at DESC);
CREATE INDEX tablon_anuncios_user_idx ON public.tablon_anuncios (user_id);

CREATE TABLE public.tablon_megusta (
  anuncio_id uuid NOT NULL REFERENCES public.tablon_anuncios(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  PRIMARY KEY (anuncio_id, user_id)
);
CREATE TABLE public.tablon_voy (
  anuncio_id uuid NOT NULL REFERENCES public.tablon_anuncios(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  PRIMARY KEY (anuncio_id, user_id)
);

ALTER TABLE public.tablon_anuncios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tablon_megusta ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tablon_voy ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.tablon_anuncios, public.tablon_megusta, public.tablon_voy FROM anon, authenticated;

-- ¿Puede ver y contestar trabajos? Admin o con plan.
CREATE OR REPLACE FUNCTION public.tablon_puede_bolos()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT auth.uid() IS NOT NULL AND (public.is_admin() OR NOT public.solo_con_plan(auth.uid()));
$$;

-- Ventaja Premium (misma que en las ofertas, 11 dic 2026): un trabajo recién
-- publicado solo lo contesta Premium durante 2 h; Profesional lo ve "pronto".
-- El plazo no se anuncia en público.
CREATE OR REPLACE FUNCTION public.tablon_ventaja_premium()
RETURNS interval LANGUAGE sql IMMUTABLE AS $$ SELECT interval '2 hours' $$;

CREATE OR REPLACE FUNCTION public.tablon_muro(p_tipo text DEFAULT NULL, p_ciudad text DEFAULT NULL, p_solo_sigo boolean DEFAULT false)
RETURNS TABLE (
  id uuid, tipo text, titulo text, texto text, ciudad text, precio text, fecha_evento date, hora time,
  foto_path text, created_at timestamptz, autor_id uuid, autor_nombre text, autor_foto text,
  bloqueado boolean, pronto boolean, megusta int, yo_megusta boolean, voy int, yo_voy boolean, mio boolean, estado text
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_puede boolean := public.tablon_puede_bolos();
  v_premium boolean := v_uid IS NOT NULL AND (public.is_admin() OR public.es_premium(v_uid));
BEGIN
  RETURN QUERY
  WITH base AS (
    SELECT a.*,
           (a.tipo = 'trabajo' AND a.user_id IS DISTINCT FROM v_uid AND (NOT v_puede OR
              (NOT v_premium AND coalesce(a.publicado_at, a.created_at) > now() - public.tablon_ventaja_premium()))) AS oculto,
           (a.tipo = 'trabajo' AND a.user_id IS DISTINCT FROM v_uid AND v_puede AND NOT v_premium
              AND coalesce(a.publicado_at, a.created_at) > now() - public.tablon_ventaja_premium()) AS pronto
      FROM public.tablon_anuncios a
     WHERE ((a.estado = 'publicado' AND a.caduca_at > now())
            OR (a.user_id = v_uid AND a.estado IN ('pendiente', 'publicado', 'rechazado') AND a.caduca_at > now()))
       AND (p_tipo IS NULL OR a.tipo = p_tipo)
       AND (p_ciudad IS NULL OR a.ciudad ILIKE p_ciudad)
  )
  SELECT b.id, b.tipo, b.titulo, b.texto, b.ciudad, b.precio, b.fecha_evento, b.hora,
         CASE WHEN b.oculto THEN NULL ELSE b.foto_path END,
         b.created_at,
         CASE WHEN b.oculto THEN NULL ELSE b.user_id END,
         CASE WHEN b.oculto THEN NULL ELSE pr.display_name END,
         CASE WHEN b.oculto THEN NULL ELSE pr.photo_url END,
         b.oculto,
         b.pronto,
         (SELECT count(*)::int FROM public.tablon_megusta m WHERE m.anuncio_id = b.id),
         EXISTS (SELECT 1 FROM public.tablon_megusta m WHERE m.anuncio_id = b.id AND m.user_id = v_uid),
         (SELECT count(*)::int FROM public.tablon_voy v WHERE v.anuncio_id = b.id),
         EXISTS (SELECT 1 FROM public.tablon_voy v WHERE v.anuncio_id = b.id AND v.user_id = v_uid),
         b.user_id = v_uid,
         b.estado
    FROM base b
    LEFT JOIN LATERAL (
      SELECT p.display_name, p.photo_url FROM public.profiles p
       WHERE p.user_id = b.user_id ORDER BY p.is_primary DESC NULLS LAST, p.created_at LIMIT 1
    ) pr ON true
   -- "Solo a quien sigo" con un trabajo oculto delataría que el autor es alguien a quien sigues.
   WHERE NOT p_solo_sigo OR (NOT b.oculto AND EXISTS (
     SELECT 1 FROM public.follows f WHERE f.follower_id = v_uid AND f.followed_user_id = b.user_id))
  UNION ALL
  -- Publicaciones de perfil (el antiguo "Siguiendo"): nunca bloqueadas.
  SELECT pp.id, 'publicacion'::text, NULL::text, pp.content, pr.zone, NULL::text, NULL::date, NULL::time,
         pp.media_url, pp.created_at, pp.user_id, pr.display_name, pr.photo_url,
         false, false, 0, false, 0, false, pp.user_id = v_uid, 'publicado'::text
    FROM public.profile_posts pp
    LEFT JOIN LATERAL (
      SELECT p.display_name, p.photo_url, p.zone FROM public.profiles p
       WHERE p.user_id = pp.user_id ORDER BY p.is_primary DESC NULLS LAST, p.created_at LIMIT 1
    ) pr ON true
   WHERE (p_tipo IS NULL OR p_tipo = 'publicacion')
     AND pp.created_at > now() - interval '30 days'
     AND (p_ciudad IS NULL OR pr.zone ILIKE '%' || p_ciudad || '%')
     AND (NOT p_solo_sigo OR EXISTS (
       SELECT 1 FROM public.follows f WHERE f.follower_id = v_uid AND f.followed_user_id = pp.user_id))
  ORDER BY 10 DESC
  LIMIT 60;
END;
$$;

CREATE OR REPLACE FUNCTION public.tablon_publicar(
  p_tipo text, p_titulo text, p_texto text, p_ciudad text, p_precio text,
  p_fecha date, p_hora time, p_foto_path text
) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_rol text;
  v_hoy date := (now() AT TIME ZONE 'Europe/Madrid')::date;
  v_id uuid;
  v_foto text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'sin_sesion'; END IF;
  SELECT p.role INTO v_rol FROM public.profiles p
   WHERE p.user_id = v_uid ORDER BY p.is_primary DESC NULLS LAST, p.created_at LIMIT 1;
  IF v_rol IS NULL OR v_rol = 'pending' THEN RAISE EXCEPTION 'sin_rol'; END IF;
  IF p_tipo NOT IN ('trabajo', 'colaboracion', 'equipo', 'evento') THEN RAISE EXCEPTION 'tipo'; END IF;
  IF p_tipo = 'trabajo' AND v_rol IN ('empresario', 'particular') THEN RAISE EXCEPTION 'solo_profesionales'; END IF;
  IF p_tipo = 'trabajo' AND NOT public.tablon_puede_bolos() THEN RAISE EXCEPTION 'requiere_plan'; END IF;
  IF p_tipo IN ('trabajo', 'evento') AND p_fecha IS NULL THEN RAISE EXCEPTION 'falta_fecha'; END IF;
  IF p_fecha IS NOT NULL AND p_fecha < v_hoy THEN RAISE EXCEPTION 'fecha_pasada'; END IF;
  -- En Trabajo no puede ir el contacto: es lo que se paga.
  IF p_tipo = 'trabajo' AND (coalesce(p_titulo, '') || ' ' || coalesce(p_texto, '') || ' ' || coalesce(p_precio, ''))
       ~ '(\d[\s.\-]?){9,}|@\w{3,}' THEN
    RAISE EXCEPTION 'contacto';
  END IF;
  IF (SELECT count(*) FROM public.tablon_anuncios a WHERE a.user_id = v_uid AND a.estado = 'pendiente') >= 5 THEN
    RAISE EXCEPTION 'demasiados_pendientes';
  END IF;
  -- Solo fotos subidas a su propia carpeta. Los trabajos no llevan foto: su ruta
  -- (<uid>/…) delataría al autor.
  v_foto := CASE WHEN p_tipo <> 'trabajo' AND p_foto_path LIKE v_uid::text || '/%' THEN p_foto_path END;

  INSERT INTO public.tablon_anuncios (user_id, tipo, titulo, texto, ciudad, precio, fecha_evento, hora, foto_path, caduca_at)
  VALUES (v_uid, p_tipo, btrim(p_titulo), btrim(p_texto), btrim(p_ciudad), nullif(btrim(coalesce(p_precio, '')), ''),
          p_fecha, p_hora, v_foto,
          CASE WHEN p_fecha IS NOT NULL THEN ((p_fecha + 1)::timestamp AT TIME ZONE 'Europe/Madrid')
               ELSE now() + interval '30 days' END)
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.tablon_alternar(p_anuncio uuid, p_que text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_tipo text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'sin_sesion'; END IF;
  SELECT a.tipo INTO v_tipo FROM public.tablon_anuncios a
   WHERE a.id = p_anuncio AND a.estado = 'publicado' AND a.caduca_at > now();
  IF v_tipo IS NULL THEN RAISE EXCEPTION 'no_existe'; END IF;
  IF p_que = 'megusta' THEN
    DELETE FROM public.tablon_megusta WHERE anuncio_id = p_anuncio AND user_id = v_uid;
    IF FOUND THEN RETURN false; END IF;
    INSERT INTO public.tablon_megusta (anuncio_id, user_id) VALUES (p_anuncio, v_uid);
    RETURN true;
  ELSIF p_que = 'voy' AND v_tipo = 'evento' THEN
    DELETE FROM public.tablon_voy WHERE anuncio_id = p_anuncio AND user_id = v_uid;
    IF FOUND THEN RETURN false; END IF;
    INSERT INTO public.tablon_voy (anuncio_id, user_id) VALUES (p_anuncio, v_uid);
    RETURN true;
  END IF;
  RAISE EXCEPTION 'accion';
END;
$$;

CREATE OR REPLACE FUNCTION public.tablon_moderar(p_anuncio uuid, p_estado text, p_titulo text, p_texto text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'solo_admin'; END IF;
  IF p_estado NOT IN ('publicado', 'rechazado', 'retirado') THEN RAISE EXCEPTION 'estado'; END IF;
  UPDATE public.tablon_anuncios
     SET estado = p_estado,
         publicado_at = CASE WHEN p_estado = 'publicado' THEN coalesce(publicado_at, now()) ELSE publicado_at END,
         titulo = coalesce(nullif(btrim(p_titulo), ''), titulo),
         texto  = coalesce(nullif(btrim(p_texto), ''), texto)
   WHERE id = p_anuncio;
END;
$$;

-- Brillo verde de "hay anuncios nuevos" (cada navegador guarda su última visita).
CREATE OR REPLACE FUNCTION public.tablon_nuevos(p_desde timestamptz)
RETURNS int LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT count(*)::int FROM public.tablon_anuncios a
   WHERE a.estado = 'publicado' AND a.caduca_at > now() AND a.publicado_at > greatest(p_desde, now() - interval '14 days')
     AND a.user_id IS DISTINCT FROM auth.uid()
     -- Los trabajos en ventaja Premium no cuentan para quien aún no los ve.
     AND NOT (a.tipo = 'trabajo' AND a.publicado_at > now() - public.tablon_ventaja_premium()
              AND NOT (public.is_admin() OR public.es_premium(auth.uid())));
$$;

CREATE OR REPLACE FUNCTION public.tablon_pendientes()
RETURNS TABLE (id uuid, tipo text, titulo text, texto text, ciudad text, precio text, fecha_evento date,
               foto_path text, created_at timestamptz, autor_id uuid, autor_nombre text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF NOT public.is_admin() THEN RAISE EXCEPTION 'solo_admin'; END IF;
  RETURN QUERY
  SELECT a.id, a.tipo, a.titulo, a.texto, a.ciudad, a.precio, a.fecha_evento, a.foto_path, a.created_at,
         a.user_id, (SELECT p.display_name FROM public.profiles p WHERE p.user_id = a.user_id
                      ORDER BY p.is_primary DESC NULLS LAST, p.created_at LIMIT 1)
    FROM public.tablon_anuncios a
   WHERE a.estado = 'pendiente'
   ORDER BY a.created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.tablon_puede_bolos(), public.tablon_nuevos(timestamptz), public.tablon_muro(text, text, boolean),
  public.tablon_publicar(text, text, text, text, text, date, time, text), public.tablon_alternar(uuid, text),
  public.tablon_moderar(uuid, text, text, text), public.tablon_pendientes() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.tablon_muro(text, text, boolean) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.tablon_puede_bolos() TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.tablon_nuevos(timestamptz) TO authenticated;
GRANT EXECUTE ON FUNCTION public.tablon_publicar(text, text, text, text, text, date, time, text),
  public.tablon_alternar(uuid, text), public.tablon_moderar(uuid, text, text, text), public.tablon_pendientes()
  TO authenticated;

-- Fotos del tablón: lectura pública, cada uno sube solo a su carpeta.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('tablon', 'tablon', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "tablon_subir_propia_carpeta" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'tablon' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "tablon_borrar_propia_carpeta" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'tablon' AND (storage.foldername(name))[1] = auth.uid()::text);
