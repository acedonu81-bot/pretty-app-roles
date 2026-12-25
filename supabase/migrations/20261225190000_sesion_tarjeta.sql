-- El DJ elige qué sesión suena con el play de su tarjeta (25 dic 2026).
-- Sin elegir (null), la última añadida, como hasta ahora.
-- Aplicar ANTES de desplegar: el directorio pide esta columna.
alter table public.profiles add column if not exists sesion_tarjeta_url text;
