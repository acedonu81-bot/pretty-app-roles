-- El registro de consultas desde asistentes de IA no caducaba nunca (28 dic 2026).
-- La política de privacidad dice 12 meses para las búsquedas y 30 días para lo que se
-- cuenta al asistente de voz. Desde hoy no entran datos personales (paraLog); quedan
-- 2 filas antiguas con ellos, que se limpian en la primera pasada.
select cron.schedule('caducidad-mcp-query-log', '23 4 * * *', $$
  delete from public.mcp_query_log where created_at < now() - interval '12 months';
  update public.mcp_query_log
     set raw_params = raw_params - array['nombre_solicitante', 'contacto_solicitante', 'descripcion', 'professional_name']
   where created_at < now() - interval '30 days'
     and raw_params ?| array['nombre_solicitante', 'contacto_solicitante', 'descripcion', 'professional_name'];
$$);
