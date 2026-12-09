-- 9 dic 2026 (Daniel): en el directorio de DJs del panel ya no hay rotación
-- diaria; los DJs van por escuchas. set_escuchas no se lee directamente (RLS sin
-- políticas), así que esta función da el total de escuchas de cada DJ pedido en
-- una sola llamada. Es la misma cifra que ya es pública en la ficha de cada DJ
-- ("escuchas en total", resumen_artista).
create or replace function public.escuchas_por_dj(p_user_ids uuid[])
returns table (dj_user_id uuid, escuchas integer)
language sql
stable
security definer
set search_path = ''
as $$
  select e.dj_user_id, count(*)::integer
  from public.set_escuchas e
  where e.dj_user_id = any (p_user_ids)
  group by e.dj_user_id;
$$;

revoke all on function public.escuchas_por_dj(uuid[]) from public;
grant execute on function public.escuchas_por_dj(uuid[]) to anon, authenticated;
