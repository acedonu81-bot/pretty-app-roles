-- 22 dic 2026 (Daniel): el alta guarda la ficha antes del pago, y quien se echaba atrás en
-- Stripe se quedaba publicado en nivel base. Ahora la ficha no se ve hasta que hay plan.
-- Quien ya estaba dado de alta antes de esta migración no se toca.

-- Misma regla que src/lib/altaDePago.ts.
CREATE OR REPLACE FUNCTION public.es_zona_de_pago(p_zone text)
RETURNS boolean
LANGUAGE sql STABLE SET search_path TO 'public'
AS $$
  -- Se buscan las palabras en todo el texto, no con city_ref_from_zone: esa devuelve la
  -- primera ciudad que encuentra y «Elche y Madrid» se libraba.
  SELECT lower(public.unaccent_immutable(coalesce(p_zone, ''))) ~ '(mostoles|alcala de henares|getafe|leganes|alcorcon|fuenlabrada|torrejon|parla|alcobendas|las rozas|pozuelo|majadahonda|rivas|madrid|badalona|hospitalet|sabadell|terrassa|sitges|mataro|manresa|barcelona)'
      OR translate(lower(public.unaccent_immutable(btrim(coalesce(p_zone, '')))), '’', '''') = ANY (ARRAY[
        'san sebastian de los reyes', 'coslada', 'aranjuez',
        'tarrasa', 'santa coloma de gramenet', 'cornella de llobregat', 'cornella',
        'sant boi de llobregat', 'sant cugat del valles', 'sant cugat', 'rubi', 'viladecans',
        'castelldefels', 'gava', 'el prat de llobregat', 'granollers', 'cerdanyola del valles',
        'mollet del valles', 'esplugues de llobregat', 'vilanova i la geltru', 'vic', 'igualada',
        'vilafranca del penedes']);
$$;

CREATE OR REPLACE FUNCTION public.profiles_alta_de_pago()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $$
DECLARE
  -- Momento en que se activa: las fichas anteriores no entran al cambiar de ciudad.
  c_inicio constant timestamptz := timestamptz '2026-12-22T10:18:38Z';
  c_oficios constant text[] := ARRAY['dj', 'disco-movil'];
  v_libre boolean := auth.uid() IS NULL OR public.has_role(auth.uid(), 'admin');
  v_es boolean := coalesce(NEW.role, '') = ANY (c_oficios) OR coalesce(NEW.roles, '{}') && c_oficios;
  v_era boolean := false;
  v_nueva boolean := true;
BEGIN
  -- Nadie se quita las marcas desde la app; el admin o un SQL sí puede eximir a alguien.
  IF TG_OP = 'INSERT' THEN
    IF NOT v_libre THEN NEW.alta_de_pago := false; END IF;
    NEW.oculta_por_pago := false;
  ELSE
    IF NOT v_libre THEN NEW.alta_de_pago := OLD.alta_de_pago; END IF;
    NEW.oculta_por_pago := OLD.oculta_por_pago;
    v_era := coalesce(OLD.role, '') = ANY (c_oficios) OR coalesce(OLD.roles, '{}') && c_oficios;
    v_nueva := OLD.created_at >= c_inicio;
  END IF;

  -- Alta: ficha nueva, o una anterior que pasa ahora a ser DJ o disco móvil. Si quien
  -- escribe acaba de quitar la marca a propósito (admin), no se vuelve a poner.
  IF v_es AND public.es_zona_de_pago(NEW.zone)
     AND NOT coalesce(NEW.is_seed, false) AND NOT coalesce(NEW.is_seed_profile, false)
     AND (TG_OP = 'INSERT'
          OR (NOT v_era)
          OR (v_nueva AND (NEW.zone IS DISTINCT FROM OLD.zone OR NEW.role IS DISTINCT FROM OLD.role
                           OR NEW.roles IS DISTINCT FROM OLD.roles))) THEN
    NEW.alta_de_pago := true;
  END IF;

  IF NEW.alta_de_pago AND v_es AND public.es_zona_de_pago(NEW.zone)
     AND coalesce(public.plan_para_limites(NEW.id, NEW.subscription_tier), 'free') = 'free' THEN
    -- Si ya estaba oculta por otro motivo (la persona o el admin), se queda así al pagar.
    IF NOT NEW.oculta_por_pago AND coalesce(NEW.is_public, true) THEN
      NEW.oculta_por_pago := true;
    END IF;
    NEW.is_public := false;
  ELSIF NEW.oculta_por_pago THEN
    NEW.oculta_por_pago := false;
    NEW.is_public := true;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.profiles_alta_de_pago() FROM PUBLIC, anon, authenticated;

-- Después de profiles_set_region y de trg_proteger_campos_al_crear_perfil (orden alfabético).
DROP TRIGGER IF EXISTS zzz_profiles_alta_de_pago ON public.profiles;
CREATE TRIGGER zzz_profiles_alta_de_pago
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.profiles_alta_de_pago();

-- Un plan regalado (redes_fundadores) caduca sin tocar la ficha: cada noche se repasan
-- las marcadas que no cuadran y el trigger las oculta o las publica.
SELECT cron.schedule('xpeak-alta-de-pago', '20 3 * * *', $c$
  UPDATE public.profiles p
     SET oculta_por_pago = p.oculta_por_pago
   WHERE p.alta_de_pago
     AND ((p.is_public AND coalesce(public.plan_para_limites(p.id, p.subscription_tier), 'free') = 'free')
       OR (p.oculta_por_pago AND coalesce(public.plan_para_limites(p.id, p.subscription_tier), 'free') <> 'free'));
$c$);
