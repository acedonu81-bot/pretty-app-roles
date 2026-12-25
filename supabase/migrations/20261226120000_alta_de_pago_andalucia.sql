-- 26 dic 2026 (Daniel): DJs y discos móviles de Andalucía también entran pagando.
-- Misma regla que src/lib/altaDePago.ts. Las fichas anteriores no se tocan.
CREATE OR REPLACE FUNCTION public.es_zona_de_pago(p_zone text)
RETURNS boolean
LANGUAGE sql STABLE SET search_path TO 'public'
AS $$
  -- Se buscan las palabras en todo el texto, no con city_ref_from_zone: esa devuelve la
  -- primera ciudad que encuentra y «Elche y Madrid» se libraba.
  SELECT lower(public.unaccent_immutable(coalesce(p_zone, ''))) ~ '(mostoles|alcala de henares|getafe|leganes|alcorcon|fuenlabrada|torrejon|parla|alcobendas|las rozas|pozuelo|majadahonda|rivas|madrid|badalona|hospitalet|sabadell|terrassa|sitges|mataro|manresa|barcelona|sevilla|malaga|granada|cordoba|cadiz|huelva|jaen|almeria|andaluc)'
      OR regexp_replace(translate(lower(public.unaccent_immutable(btrim(coalesce(p_zone, '')))), '’', ''''), '^otra:\s*', '') = ANY (ARRAY[
        'san sebastian de los reyes', 'coslada', 'aranjuez',
        'tarrasa', 'santa coloma de gramenet', 'cornella de llobregat', 'cornella',
        'sant boi de llobregat', 'sant cugat del valles', 'sant cugat', 'rubi', 'viladecans',
        'castelldefels', 'gava', 'el prat de llobregat', 'granollers', 'cerdanyola del valles',
        'mollet del valles', 'esplugues de llobregat', 'vilanova i la geltru', 'vic', 'igualada',
        'vilafranca del penedes',
        -- Andalucía
        'dos hermanas', 'alcala de guadaira', 'utrera', 'mairena del aljarafe', 'ecija', 'la rinconada', 'marbella', 'jerez de la frontera', 'jerez', 'algeciras', 'san fernando', 'el puerto de santa maria', 'chiclana', 'chiclana de la frontera', 'la linea de la concepcion', 'sanlucar de barrameda', 'puerto real', 'fuengirola', 'torremolinos', 'benalmadena', 'estepona', 'mijas', 'velez-malaga', 'rincon de la victoria', 'antequera', 'ronda', 'nerja', 'motril', 'almunecar', 'armilla', 'roquetas de mar', 'el ejido', 'vicar', 'nijar', 'adra', 'linares', 'ubeda', 'andujar', 'lucena', 'puente genil', 'montilla', 'lepe', 'almonte', 'isla cristina', 'ayamonte', 'moguer']);
$$;

-- El formulario de teléfono de /para-djs también admite Andalucía.
ALTER TABLE public.dj_contactos DROP CONSTRAINT IF EXISTS dj_contactos_ciudad_check;
ALTER TABLE public.dj_contactos ADD CONSTRAINT dj_contactos_ciudad_check
  CHECK (ciudad IN ('Madrid', 'Barcelona', 'Andalucía', 'Otra'));
