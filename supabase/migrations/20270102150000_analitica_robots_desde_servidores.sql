-- 1 ene 2027: robots que se presentan como un Chrome normal pero entran desde
-- proveedores de servidores (Alibaba, Tencent, BytePlus, Amazon, Google, Meta).
-- /api/geo lo sabe por la IP (no se guarda) y el navegador marca su propia sesión.
-- La sesión marcada pierde las visitas sin cuenta que llevara y no guarda más.
-- Quien tiene la sesión iniciada cuenta siempre, entre por donde entre.

create table if not exists public.analytics_sesion_servidor (
  session_id text primary key,
  created_at timestamptz not null default now()
);
alter table public.analytics_sesion_servidor enable row level security;
revoke all on public.analytics_sesion_servidor from anon, authenticated;
-- Sin policies a propósito: solo se toca desde funciones SECURITY DEFINER.
create index if not exists analytics_sesion_servidor_created_idx
  on public.analytics_sesion_servidor (created_at);

create or replace function public.marcar_sesion_servidor(p_session_id text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  -- 'no-session' es el id común de quien bloquea el almacenamiento: nunca se marca.
  if p_session_id is null or length(p_session_id) < 12 or length(p_session_id) > 64 then return; end if;
  if auth.uid() is not null then return; end if;
  if exists (
    select 1 from public.analytics_events e
    where e.created_at > now() - interval '1 day' and e.session_id = p_session_id and e.user_id is not null
  ) then return; end if;
  insert into public.analytics_sesion_servidor (session_id) values (p_session_id)
  on conflict (session_id) do nothing;
  delete from public.analytics_events e
  where e.session_id = p_session_id and e.user_id is null and e.created_at > now() - interval '1 hour';
  if random() < 0.02 then
    delete from public.analytics_sesion_servidor where created_at < now() - interval '90 days';
  end if;
end;
$$;
revoke execute on function public.marcar_sesion_servidor(text) from public;
grant execute on function public.marcar_sesion_servidor(text) to anon, authenticated;

create or replace function public.log_analytics_event(p_event_name text, p_path text default null, p_referrer text default null, p_device text default null, p_session_id text default null, p_detalle text default null)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if public.es_robot_declarado() then return; end if;
  if auth.uid() is null and exists (
    select 1 from public.analytics_sesion_servidor s where s.session_id = left(p_session_id, 64)
  ) then return; end if;
  if p_event_name is null or p_event_name not in (
    'page_view', 'signup', 'login', 'flash_request', 'message_sent',
    'profile_view', 'contact_click', 'favorite', 'resources_view',
    'affiliate_click', 'search', 'search_sin_resultados', 'filtro_rol',
    'cta_click', 'auth_field_touched', 'auth_paso', 'pwa_installed',
    'pwa_session', 'partner_click', 'invitacion_paso'
  ) then
    return;
  end if;
  insert into public.analytics_events (event_name, path, referrer, device, session_id, user_id, detalle)
  values (p_event_name, left(p_path,300), left(p_referrer,200), left(p_device,20), left(p_session_id,64), auth.uid(), left(p_detalle,120));
end;
$$;
