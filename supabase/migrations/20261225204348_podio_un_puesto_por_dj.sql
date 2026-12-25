-- Podio: cada DJ ocupa un solo puesto, con su set más escuchado (25 dic 2026).
-- Antes un DJ con dos sets ocupaba dos puestos y uno de los números no salía
-- en ninguna ficha del directorio.
create or replace function public.podio_sets()
returns table (puesto integer, set_url text, dj_user_id uuid, nombre text, foto text, escuchas integer)
language sql
stable
security definer
set search_path = ''
as $$
  with cuenta as (
    select e.set_url, e.dj_user_id, count(*)::integer as escuchas, min(e.created_at) as primera
    from public.set_escuchas e
    where e.created_at > now() - interval '30 days'
    group by e.set_url, e.dj_user_id
  ), vivos as (
    select c.*, p.display_name, p.photo_url
    from cuenta c
    join lateral (
      select pr.display_name, pr.photo_url from public.profiles pr
      where pr.user_id = c.dj_user_id and pr.role = 'dj' and c.set_url = any (pr.audio_session_urls)
      order by pr.created_at limit 1
    ) p on true
  ), mejor as (
    select distinct on (v.dj_user_id) v.*
    from vivos v
    order by v.dj_user_id, v.escuchas desc, v.primera asc
  )
  select (row_number() over (order by m.escuchas desc, m.primera asc))::integer, m.set_url, m.dj_user_id, m.display_name, m.photo_url, m.escuchas
  from mejor m
  order by m.escuchas desc, m.primera asc
  limit 3;
$$;
