-- 30 nov 2026: "Online ahora" contaba cada pestaña sin login como una persona
-- (session_id vive en sessionStorage, uno por pestaña). Ejemplo real: alguien
-- en País Vasco con dos blogs abiertos en dos pestañas salía como 2.
--
-- /api/geo calcula una huella diaria sha256(sal secreta + fecha + IP + navegador)
-- recortada a 16 hex y solo devuelve eso; la IP no se guarda. Aquí se guarda
-- sesión -> huella, y sin login se agrupa por huella (o por sesión si no hay).
-- Las huellas se borran a los 2 días: cambian cada día y no sirven para más.
-- Mismas firmas que antes en las funciones de online; se mantienen el filtro
-- de captcha_ok y es_trafico_propio.

create table if not exists public.analytics_sesion_visitante (
  session_id text primary key,
  visitante  text not null,
  created_at timestamptz not null default now()
);

alter table public.analytics_sesion_visitante enable row level security;
revoke all on public.analytics_sesion_visitante from anon, authenticated;
-- Sin policies a propósito: solo se toca desde funciones SECURITY DEFINER.

create index if not exists analytics_sesion_visitante_created_idx
  on public.analytics_sesion_visitante (created_at);

create or replace function public.registrar_visitante_sesion(p_session_id text, p_visitante text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if p_session_id is null or length(p_session_id) < 8 or length(p_session_id) > 64 then
    return;
  end if;
  if p_visitante is null or p_visitante !~ '^[0-9a-f]{16}$' then
    return;
  end if;
  insert into public.analytics_sesion_visitante (session_id, visitante)
  values (p_session_id, p_visitante)
  on conflict (session_id) do nothing;
  if random() < 0.02 then
    delete from public.analytics_sesion_visitante where created_at < now() - interval '2 days';
  end if;
end;
$$;

revoke execute on function public.registrar_visitante_sesion(text, text) from public;
grant execute on function public.registrar_visitante_sesion(text, text) to anon, authenticated;

CREATE OR REPLACE FUNCTION public.analytics_online_ahora()
RETURNS TABLE (online bigint)
LANGUAGE sql STABLE SET search_path TO 'public'
AS $function$
  WITH ev AS (
    SELECT e.user_id, e.session_id, v.visitante
    FROM public.analytics_events e
    LEFT JOIN public.analytics_sesion_visitante v ON v.session_id = e.session_id
    WHERE e.created_at >= now() - interval '5 minutes'
      AND e.session_id IS NOT NULL
      AND NOT (e.event_name = 'auth_paso' AND coalesce(e.detalle, '') = 'captcha_ok')
      AND NOT public.es_trafico_propio(e.user_id)
  )
  SELECT count(DISTINCT coalesce(ev.user_id::text, 'v:' || ev.visitante, ev.session_id))::bigint AS online
  FROM ev
  WHERE ev.user_id IS NOT NULL
     OR NOT EXISTS (
       SELECT 1 FROM ev x
       WHERE x.user_id IS NOT NULL
         AND (x.session_id = ev.session_id
              OR (ev.visitante IS NOT NULL AND x.visitante = ev.visitante))
     );
$function$;

CREATE OR REPLACE FUNCTION public.analytics_quien_online()
RETURNS TABLE (
  session_id    text,
  ultima_pagina text,
  device        text,
  hace_segundos int,
  display_name  text,
  rol           text,
  detalle       text
)
LANGUAGE sql STABLE SET search_path TO 'public'
AS $function$
  WITH ev AS (
    SELECT e.session_id, e.path, e.device, e.created_at, e.user_id, e.detalle, v.visitante
    FROM public.analytics_events e
    LEFT JOIN public.analytics_sesion_visitante v ON v.session_id = e.session_id
    WHERE e.created_at >= now() - interval '5 minutes'
      AND e.session_id IS NOT NULL
      AND NOT (e.event_name = 'auth_paso' AND coalesce(e.detalle, '') = 'captcha_ok')
      AND NOT public.es_trafico_propio(e.user_id)
  ),
  ultimos AS (
    SELECT DISTINCT ON (coalesce(ev.user_id::text, 'v:' || ev.visitante, ev.session_id))
      ev.session_id, ev.path, ev.device, ev.created_at, ev.user_id, ev.detalle
    FROM ev
    WHERE ev.user_id IS NOT NULL
       OR NOT EXISTS (
         SELECT 1 FROM ev x
         WHERE x.user_id IS NOT NULL
           AND (x.session_id = ev.session_id
                OR (ev.visitante IS NOT NULL AND x.visitante = ev.visitante))
       )
    ORDER BY coalesce(ev.user_id::text, 'v:' || ev.visitante, ev.session_id), ev.created_at DESC
  )
  SELECT
    u.session_id,
    u.path AS ultima_pagina,
    u.device,
    extract(epoch FROM (now() - u.created_at))::int AS hace_segundos,
    p.display_name,
    p.role AS rol,
    u.detalle
  FROM ultimos u
  LEFT JOIN LATERAL (
    SELECT display_name, role FROM public.profiles
    WHERE profiles.user_id = u.user_id
    ORDER BY is_primary DESC NULLS LAST
    LIMIT 1
  ) p ON u.user_id IS NOT NULL
  ORDER BY u.created_at DESC
  LIMIT 50;
$function$;
