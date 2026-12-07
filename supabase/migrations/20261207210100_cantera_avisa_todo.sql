-- 7 dic 2026: la Cantera avisa de cualquier cosa que suba un DJ, no solo sesiones:
-- también foto de perfil, fotos del portfolio y vídeo de presentación.
CREATE OR REPLACE FUNCTION public.cantera_avisos()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_nombre text := COALESCE(NULLIF(trim(NEW.display_name), ''), 'Un DJ');
  v_que text[] := ARRAY[]::text[];
BEGIN
  IF NEW.experience_level = 'emergente' THEN
    IF COALESCE(array_length(NEW.audio_session_urls, 1), 0) > COALESCE(array_length(OLD.audio_session_urls, 1), 0)
       OR COALESCE(array_length(NEW.video_session_urls, 1), 0) > COALESCE(array_length(OLD.video_session_urls, 1), 0)
       OR (NULLIF(NEW.audio_embed_url, '') IS NOT NULL AND NEW.audio_embed_url IS DISTINCT FROM OLD.audio_embed_url)
    THEN v_que := v_que || 'una sesión'::text; END IF;
    IF (NULLIF(NEW.photo_url, '') IS NOT NULL AND NEW.photo_url IS DISTINCT FROM OLD.photo_url)
       OR COALESCE(array_length(NEW.portfolio_urls, 1), 0) > COALESCE(array_length(OLD.portfolio_urls, 1), 0)
    THEN v_que := v_que || 'fotos'::text; END IF;
    IF NULLIF(NEW.bio_video_url, '') IS NOT NULL AND NEW.bio_video_url IS DISTINCT FROM OLD.bio_video_url
    THEN v_que := v_que || 'un vídeo'::text; END IF;

    IF array_length(v_que, 1) > 0 THEN
      INSERT INTO notifications (user_id, type, title, body, link)
      SELECT r.user_id, 'admin_cantera_sesion', 'Novedad en la Cantera',
        v_nombre || ' ha subido ' || array_to_string(v_que, ' y ') || '.',
        '/dashboard?view=admin&tab=emergentes'
      FROM user_roles r WHERE r.role = 'admin' AND r.user_id <> NEW.user_id;
    END IF;
  END IF;

  IF NEW.experience_level = 'emergente' AND OLD.experience_level IS NULL
     AND auth.uid() IS DISTINCT FROM NEW.user_id
  THEN
    INSERT INTO notifications (user_id, type, title, body, link)
    VALUES (NEW.user_id, 'cantera_entrada', 'Ahora estás en la Cantera XPEAK',
      'Estamos revisando uno a uno los perfiles de DJ. Tu perfil pasa a la Cantera XPEAK, el sitio de los DJs que empiezan y tienen proyección. Sube tus sesiones: las escuchamos y, cuando tu nivel lo demuestre, pasas al directorio de DJs.',
      '/dashboard?view=emergentes');
  END IF;

  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'cantera_avisos: %', SQLERRM;
  RETURN NEW;
END $function$;

DROP TRIGGER IF EXISTS trg_cantera_avisos ON public.profiles;
CREATE TRIGGER trg_cantera_avisos
AFTER UPDATE OF audio_session_urls, video_session_urls, audio_embed_url, experience_level, photo_url, portfolio_urls, bio_video_url ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.cantera_avisos();

INSERT INTO supabase_migrations.schema_migrations (version, name)
VALUES ('20261207210100', 'cantera_avisa_todo') ON CONFLICT (version) DO NOTHING;
