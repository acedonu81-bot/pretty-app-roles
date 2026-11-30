-- 30 nov 2026: coordenadas de ciudades para repartir la solicitud del particular
-- a los profesionales más cercanos (particular-solicitud). Solo la lee/escribe
-- la clave de servicio. Las regiones (Andalucía, Galicia...) no entran: su
-- centro geográfico engaña en cientos de km.
CREATE TABLE IF NOT EXISTS public.geo_lugares (
  clave text PRIMARY KEY,
  lat double precision,          -- NULL = se buscó y no existe (no repetir)
  lng double precision,
  fuente text NOT NULL DEFAULT 'nominatim',
  creado timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.geo_lugares ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.geo_lugares FROM anon, authenticated;
GRANT ALL ON public.geo_lugares TO service_role;

INSERT INTO public.geo_lugares (clave, lat, lng, fuente) VALUES
('a coruna', 43.3454621, -8.4138519, 'nominatim'),
('alcala de henares', 40.481954, -3.363981, 'nominatim'),
('alicante', 38.3436365, -0.4881708, 'nominatim'),
('badajoz', 38.878187, -6.9701115, 'nominatim'),
('barcelona', 41.3825802, 2.177073, 'nominatim'),
('benicassim', 40.0554183, 0.0644655, 'nominatim'),
('benidorm', 38.5406255, -0.1290929, 'nominatim'),
('bilbao', 43.2630018, -2.9350039, 'nominatim'),
('castellon', 39.9860347, -0.0377354, 'nominatim'),
('castellon de la plana', 39.9860347, -0.0377354, 'nominatim'),
('ciudad real', 38.9597347, -3.8828744, 'nominatim'),
('cordoba', 37.8845813, -4.7760138, 'nominatim'),
('denia', 38.8408382, 0.1061105, 'nominatim'),
('el puerto de santa maria', 36.6004006, -6.2252702, 'nominatim'),
('elda', 38.4789671, -0.7956759, 'nominatim'),
('gijon', 43.5449422, -5.66275, 'nominatim'),
('granada', 37.1734995, -3.5995337, 'nominatim'),
('guadalajara', 40.6328, -3.166, 'manual'),
('huelva', 37.2575874, -6.9484945, 'nominatim'),
('madrid', 40.416782, -3.703507, 'nominatim'),
('malaga', 36.7647913, -4.4422005, 'nominatim'),
('marbella', 36.5074781, -4.8047219, 'nominatim'),
('mostoles', 40.3238525, -3.8649214, 'nominatim'),
('murcia', 37.9347521, -1.1131029, 'nominatim'),
('orihuela', 38.0275575, -0.9130957, 'nominatim'),
('palma', 39.5695818, 2.6500745, 'nominatim'),
('palma de mallorca', 39.5695818, 2.6500745, 'nominatim'),
('pontevedra', 42.428065, -8.6041447, 'nominatim'),
('reus', 41.1555564, 1.1076133, 'nominatim'),
('salamanca', 40.9651572, -5.6640182, 'nominatim'),
('santiago', 42.9064576, -8.5192983, 'nominatim'),
('santiago de compostela', 42.9064576, -8.5192983, 'nominatim'),
('sevilla', 37.3886303, -5.9953403, 'nominatim'),
('sitges', 41.2353596, 1.8114102, 'nominatim'),
('soria', 41.6012505, -2.721938, 'nominatim'),
('tarragona', 41.1172364, 1.2546057, 'nominatim'),
('toledo', 39.8558913, -4.024265, 'nominatim'),
('torrejon de ardoz', 40.4587767, -3.4793343, 'nominatim'),
('valencia', 39.4697065, -0.3763353, 'nominatim'),
('valladolid', 41.6200024, -4.7259906, 'nominatim'),
('villablanca', 37.3028005, -7.3423138, 'nominatim'),
('zaragoza', 41.6488, -0.8891, 'manual')
ON CONFLICT (clave) DO NOTHING;
