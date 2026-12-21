-- 21 dic 2026: de qué anuncio viene cada solicitud (p. ej. meta|xpeak_madrid|reel), para medir
-- lo que trae cada campaña. Columna nueva SIN grant de select: solo se lee con la clave de servicio
-- o desde SQL (misma regla que el resto de columnas privadas, ver 20261207200100).
alter table public.flash_bookings add column if not exists origen text;
