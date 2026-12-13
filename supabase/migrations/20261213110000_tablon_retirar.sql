-- Borrar un anuncio: su autor, o un admin si se cuela algo. No se elimina la fila.
CREATE OR REPLACE FUNCTION public.tablon_retirar(p_anuncio uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'sin_sesion'; END IF;
  UPDATE public.tablon_anuncios SET estado = 'retirado'
   WHERE id = p_anuncio AND (user_id = auth.uid() OR public.is_admin());
  IF NOT FOUND THEN RAISE EXCEPTION 'no_existe'; END IF;
END;
$$;
REVOKE ALL ON FUNCTION public.tablon_retirar(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tablon_retirar(uuid) TO authenticated;
