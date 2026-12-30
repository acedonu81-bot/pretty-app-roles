-- Las invitaciones admiten 1.000 respuestas en vez de 300 mientras son gratis (Daniel, 30 dic 2026).
-- 1.000 es también lo que devuelve la API de una vez: para subirlo más hay que paginar el panel.
create or replace function public.invitacion_responder(p_invitacion uuid, p_navegador text, p_nombre text, p_viene boolean, p_acompanantes integer)
returns text language plpgsql security definer set search_path to 'public' as $$
begin
  perform 1 from invitaciones where id = p_invitacion and estado = 'activa' for update;
  if not found then return 'no_disponible'; end if;
  update invitacion_respuestas set nombre = p_nombre, viene = p_viene, acompanantes = p_acompanantes, cambiada_en = now()
    where invitacion_id = p_invitacion and navegador = p_navegador;
  if found then return 'ok'; end if;
  if (select count(*) from invitacion_respuestas where invitacion_id = p_invitacion) >= 1000 then return 'lleno'; end if;
  insert into invitacion_respuestas (invitacion_id, navegador, nombre, viene, acompanantes)
    values (p_invitacion, p_navegador, p_nombre, p_viene, p_acompanantes);
  return 'ok';
end $$;
revoke all on function public.invitacion_responder(uuid, text, text, boolean, integer) from public, anon, authenticated;
grant execute on function public.invitacion_responder(uuid, text, text, boolean, integer) to service_role;
