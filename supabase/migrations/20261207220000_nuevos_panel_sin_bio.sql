-- 7 dic 2026: "Nuevo en XPEAK" ya no exige biografía, solo foto y nombre: salir ahí anima a
-- quien acaba de entrar a seguir completando la ficha.
CREATE OR REPLACE FUNCTION public.nuevos_profesionales_panel()
RETURNS TABLE(user_id uuid, display_name text, role text, zone text,
              photo_url text, portada_url text, creado timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
#variable_conflict use_column
BEGIN
  IF auth.uid() IS NULL OR COALESCE((auth.jwt()->>'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'Solo con sesión';
  END IF;
  RETURN QUERY
  SELECT x.user_id, x.display_name, x.role, x.zone, x.photo_url, x.portada_url, x.creado
    FROM (
      SELECT DISTINCT ON (p.user_id)
             p.user_id,
             trim(p.display_name) AS display_name,
             p.role,
             p.zone,
             p.photo_url,
             (SELECT u FROM unnest(p.portfolio_urls) AS u WHERE u LIKE 'https://%' LIMIT 1) AS portada_url,
             p.created_at AS creado
        FROM public.profiles p
        JOIN auth.users au ON au.id = p.user_id
       WHERE p.created_at > now() - interval '7 days'
         AND p.validation_status = 'approved'
         AND p.is_public
         AND NOT p.is_seed
         AND NOT p.is_seed_profile
         AND NOT p.ai_moderation_flagged
         AND p.role IS NOT NULL
         AND p.role NOT IN ('pending', 'empresario')
         AND length(trim(COALESCE(p.display_name, ''))) > 1
         AND length(trim(COALESCE(p.photo_url, ''))) > 5
         AND (au.email_confirmed_at IS NOT NULL
              OR au.raw_user_meta_data->>'alta_asistida' = 'true')
         AND COALESCE(au.email, '') NOT ILIKE '%@xpeak.es'
         AND COALESCE(au.email, '') NOT ILIKE '%@xpeak.site'
         AND NOT EXISTS (SELECT 1 FROM public.user_roles ur
                          WHERE ur.user_id = p.user_id AND ur.role::text = 'admin')
       ORDER BY p.user_id, p.is_primary DESC, p.created_at DESC
    ) x
   ORDER BY x.creado DESC
   LIMIT 5;
END;
$function$;

INSERT INTO supabase_migrations.schema_migrations (version, name)
VALUES ('20261207220000', 'nuevos_panel_sin_bio') ON CONFLICT (version) DO NOTHING;
