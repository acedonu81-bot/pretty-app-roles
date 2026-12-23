-- Denunciar también fichas, publicaciones de Comunidad y comentarios, y avisar
-- al admin de cada denuncia (hasta ahora se guardaba y nadie se enteraba).
ALTER TABLE public.content_reports DROP CONSTRAINT IF EXISTS content_reports_content_type_check;
ALTER TABLE public.content_reports ADD CONSTRAINT content_reports_content_type_check
  CHECK (content_type IN ('message', 'review', 'profile', 'anuncio', 'comentario'));

CREATE OR REPLACE FUNCTION public.content_report_aviso()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_que text; v_quien text;
BEGIN
  v_que := CASE NEW.content_type WHEN 'message' THEN 'una conversación' WHEN 'review' THEN 'una reseña'
    WHEN 'profile' THEN 'una ficha' WHEN 'anuncio' THEN 'una publicación' ELSE 'un comentario' END;
  SELECT display_name INTO v_quien FROM profiles WHERE user_id = NEW.reported_user_id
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
