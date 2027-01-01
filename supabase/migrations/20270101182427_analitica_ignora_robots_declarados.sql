-- 1 ene 2027: "Online ahora" enseñaba 4 visitantes de "Fuera de España" que eran
-- el mismo robot (ExaSearchBot, desde Amazon en Oregón): cambia de IP en cada
-- visita, así que la huella diaria (IP + navegador) no los une, y el filtro
-- esBot() de src/lib/track.ts no lo para aunque la petición sí diga «bot».
-- Aquí se mira la cabecera user-agent de la petición. No se guarda.
-- «Cubot» es una marca de móviles, no un robot.
-- YA APLICADA en producción el 1 ene 2027 (versión 20270101182427).

create or replace function public.es_robot_declarado()
returns boolean
language plpgsql
stable
set search_path to 'public'
as $$
declare ua text;
begin
  ua := coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'user-agent', '');
  return ua ~* '(bot|crawler|spider|headlesschrome|playstore-google)' and ua !~* 'cubot';
exception when others then
  return false; -- ante la duda, la visita cuenta
end;
$$;

revoke execute on function public.es_robot_declarado() from public, anon, authenticated;

create or replace function public.log_analytics_event(p_event_name text, p_path text default null, p_referrer text default null, p_device text default null, p_session_id text default null)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if public.es_robot_declarado() then return; end if;
  if p_event_name is null or p_event_name not in (
    'page_view', 'signup', 'login', 'flash_request', 'message_sent',
    'profile_view', 'contact_click', 'favorite', 'resources_view',
    'affiliate_click'
  ) then
    return;
  end if;
  insert into public.analytics_events (event_name, path, referrer, device, session_id, user_id)
  values (p_event_name, left(p_path,300), left(p_referrer,200), left(p_device,20), left(p_session_id,64), auth.uid());
end;
$$;

create or replace function public.log_analytics_event(p_event_name text, p_path text default null, p_referrer text default null, p_device text default null, p_session_id text default null, p_detalle text default null)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if public.es_robot_declarado() then return; end if;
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
