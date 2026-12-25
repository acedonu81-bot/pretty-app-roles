-- Denunciar también fichas, publicaciones de Comunidad y comentarios, y avisar
-- al admin de cada denuncia (hasta ahora se guardaba y nadie se enteraba).
ALTER TABLE public.content_reports DROP CONSTRAINT IF EXISTS content_reports_content_type_check;
ALTER TABLE public.content_reports ADD CONSTRAINT content_reports_content_type_check
  CHECK (content_type IN ('message', 'review', 'profile', 'anuncio', 'comentario'));

-- Autor real de lo denunciado (NULL si no existe o no es cosa de quien denuncia).
CREATE OR REPLACE FUNCTION public.content_report_autor(p_tipo text, p_id uuid, p_reporter uuid)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT CASE p_tipo
    WHEN 'profile' THEN (SELECT p.user_id FROM public.profiles p WHERE p.user_id = p_id LIMIT 1)
    WHEN 'review' THEN (SELECT r.reviewer_id FROM public.reviews r WHERE r.id = p_id)
    WHEN 'anuncio' THEN COALESCE((SELECT a.user_id FROM public.tablon_anuncios a WHERE a.id = p_id),
                                 (SELECT pp.user_id FROM public.profile_posts pp WHERE pp.id = p_id))
    WHEN 'comentario' THEN (SELECT k.user_id FROM public.comunicado_comentarios k WHERE k.id = p_id)
    WHEN 'message' THEN (SELECT CASE WHEN c.participant_a = p_reporter THEN c.participant_b ELSE c.participant_a END
                           FROM public.conversations c WHERE c.id = p_id AND p_reporter IN (c.participant_a, c.participant_b))
  END
$$;
REVOKE ALL ON FUNCTION public.content_report_autor(text, uuid, uuid) FROM PUBLIC, anon, authenticated;

-- El servidor pone a quién se denuncia; no se fía de lo que mande el cliente.
CREATE OR REPLACE FUNCTION public.content_report_validar()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  NEW.status := 'pending';
  NEW.created_at := now();
  IF (SELECT count(*) FROM public.content_reports
       WHERE reporter_id = NEW.reporter_id AND created_at > now() - interval '1 day') >= 30 THEN
    RAISE EXCEPTION 'demasiadas_denuncias';
  END IF;
  NEW.reported_user_id := public.content_report_autor(NEW.content_type, NEW.content_id, NEW.reporter_id);
  IF NEW.reported_user_id IS NULL THEN RAISE EXCEPTION 'contenido_no_existe'; END IF;
  -- Quien denuncia puede leer su denuncia: no se le descubre al autor de un
  -- comentario anónimo ni al de un trabajo (puede estar oculto sin plan).
  IF (NEW.content_type = 'comentario' AND EXISTS (SELECT 1 FROM public.comunicado_comentarios k WHERE k.id = NEW.content_id AND k.anonimo))
     OR (NEW.content_type = 'anuncio' AND EXISTS (SELECT 1 FROM public.tablon_anuncios a WHERE a.id = NEW.content_id AND a.tipo = 'trabajo')) THEN
    NEW.reported_user_id := NULL;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.content_report_validar() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS trg_content_report_validar ON public.content_reports;
CREATE TRIGGER trg_content_report_validar BEFORE INSERT ON public.content_reports
  FOR EACH ROW EXECUTE FUNCTION public.content_report_validar();

CREATE OR REPLACE FUNCTION public.content_report_aviso()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_que text; v_quien text;
BEGIN
  v_que := CASE NEW.content_type WHEN 'message' THEN 'una conversación' WHEN 'review' THEN 'una reseña'
    WHEN 'profile' THEN 'una ficha' WHEN 'anuncio' THEN 'una publicación' ELSE 'un comentario' END;
  SELECT display_name INTO v_quien FROM profiles
    WHERE user_id = content_report_autor(NEW.content_type, NEW.content_id, NEW.reporter_id) -- solo lo lee el admin
    ORDER BY is_primary DESC NULLS LAST LIMIT 1;
  INSERT INTO notifications (user_id, type, title, body, link)
  SELECT r.user_id, 'admin_comentario', 'Denuncia: revisar en menos de 24 h',
    left('Han denunciado ' || v_que || COALESCE(' de ' || v_quien, '') || '. Motivo: ' || NEW.reason, 240),
    CASE WHEN NEW.content_type = 'profile' THEN '/p/' || NEW.reported_user_id
         WHEN NEW.content_type IN ('anuncio', 'comentario') THEN '/dashboard?view=comunidad'
         ELSE '/dashboard' END
  FROM user_roles r WHERE r.role = 'admin';
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'content_report_aviso: %', SQLERRM; -- la denuncia se guarda igual
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.content_report_aviso() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_content_report_aviso ON public.content_reports;
CREATE TRIGGER trg_content_report_aviso AFTER INSERT ON public.content_reports
  FOR EACH ROW EXECUTE FUNCTION public.content_report_aviso();
