-- Un DJ de Las Palmas de Gran Canaria salía en Palma (Baleares): "las palmas" contiene "palma"
-- y la línea de Baleares se miraba antes. Canarias pasa delante en las dos funciones.
-- Aplicada en producción el 1 ene 2027.
DO $mig$
DECLARE
  d text; n text;
BEGIN
  d := pg_get_functiondef('public.city_ref_from_zone(text)'::regprocedure);
  n := replace(d, $a$  IF z ~ '(maspalomas|gran canaria|las palmas)' THEN RETURN 'Las Palmas'; END IF;
$a$, '');
  n := replace(n, $a$  IF z ~ '(magaluf|calvia|manacor|palma|mallorca)'$a$, $b$  -- Antes que Palma: "las palmas" y "la palma" contienen "palma".
  IF z ~ '(maspalomas|gran canaria|las palmas)' THEN RETURN 'Las Palmas'; END IF;
  IF z ~ '\mla palma\M' THEN RETURN 'La Palma'; END IF;
  IF z ~ '(magaluf|calvia|manacor|palma|mallorca)'$b$);
  IF position('\mla palma\M' in n) = 0 OR position('las palmas)' in n) = 0 THEN RAISE EXCEPTION 'city_ref_from_zone no es la esperada'; END IF;
  EXECUTE n;

  d := pg_get_functiondef('public.region_from_zone(text)'::regprocedure);
  n := replace(d, $a$  -- Islas Baleares
$a$, $b$  -- Antes que Baleares: "las palmas" y "la palma" contienen "palma".
  IF z ~ '(las palmas|gran canaria|\mla palma\M)' THEN RETURN 'Canarias'; END IF;
  -- Islas Baleares
$b$);
  IF n = d THEN RAISE EXCEPTION 'region_from_zone no es la esperada'; END IF;
  EXECUTE n;
END
$mig$;

-- Recalcula solo las fichas mal situadas (el trigger profiles_set_region hace el resto).
UPDATE public.profiles SET zone = zone
 WHERE city_ref IS DISTINCT FROM public.city_ref_from_zone(zone)
    OR region IS DISTINCT FROM public.region_from_zone(zone);
