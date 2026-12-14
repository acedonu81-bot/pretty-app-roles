-- La política de privacidad promete borrar a los 90 días lo escrito en el formulario.
-- Hasta ahora solo se borraba al entrar un borrador nuevo: sin visitas, se quedaba.
select cron.schedule('borrar-borradores-90-dias', '17 4 * * *',
  $$delete from public.solicitudes_borrador where created_at < now() - interval '90 days'$$);
