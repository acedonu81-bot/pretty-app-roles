-- Los eventos ya celebrados siguen 7 días en el muro, para que no se vacíe al día
-- siguiente. No se puede apuntar nadie ("voy"); "me gusta" sí.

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
     WHERE ((a.estado = 'publicado' AND (a.caduca_at > now()
              OR (a.tipo = 'evento' AND a.caduca_at > now() - interval '7 days')))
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

CREATE OR REPLACE FUNCTION public.tablon_alternar(p_anuncio uuid, p_que text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_tipo text;
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'sin_sesion'; END IF;
  SELECT a.tipo INTO v_tipo FROM public.tablon_anuncios a
   WHERE a.id = p_anuncio AND a.estado = 'publicado' AND (a.caduca_at > now()
     OR (p_que = 'megusta' AND a.tipo = 'evento' AND a.caduca_at > now() - interval '7 days'));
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
