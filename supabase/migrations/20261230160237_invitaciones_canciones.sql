-- Canciones para el DJ (Daniel, 30 dic 2026): los invitados que van piden y votan, quien organiza
-- decide y el DJ lo ve en un enlace de solo lectura. Solo entra la función invitacion-musica.
alter table public.invitaciones
  add column canciones_abiertas boolean not null default true,
  add column canciones_no text[] not null default '{}',
  add column codigo_dj text unique check (codigo_dj ~ '^[A-Za-z0-9_-]{22}$');
-- Las que ya están enviadas no cambian solas: quien organiza lo enciende si quiere.
update public.invitaciones set canciones_abiertas = false;

create table public.invitacion_canciones (
  id uuid primary key default gen_random_uuid(),
  invitacion_id uuid not null references public.invitaciones(id) on delete cascade,
  titulo text not null check (length(titulo) between 1 and 80),
  artista text not null default '' check (length(artista) <= 60),
  clave_t text not null, clave_a text not null, -- sin tildes, versiones ni invitados: para juntar repetidas
  estado text not null default 'normal' check (estado in ('normal', 'fija', 'fuera')),
  navegador text, -- quién la pidió, como resumen; vacío si la puso quien organiza o se retiró
  creada_en timestamptz not null default now(),
  unique (invitacion_id, clave_t, clave_a)
);
create table public.invitacion_votos (
  cancion_id uuid not null references public.invitacion_canciones(id) on delete cascade,
  navegador text not null,
  primary key (cancion_id, navegador)
);
-- Lo que contesta el buscador, para no preguntar dos veces lo mismo. Sin nada de quién busca.
create table public.canciones_busquedas (
  q text primary key check (length(q) <= 80),
  resultados jsonb not null,
  creada_en timestamptz not null default now()
);

do $$ declare t text; begin
  foreach t in array array['invitacion_canciones','invitacion_votos','canciones_busquedas'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

-- Pide una canción. Con p_navegador vacío la pone quien organiza, y entra como «tiene que sonar».
create or replace function public.invitacion_pedir_cancion(p_invitacion uuid, p_navegador text, p_titulo text, p_artista text, p_clave_t text, p_clave_a text)
returns text language plpgsql security definer set search_path to 'public' as $$
declare i invitaciones; c invitacion_canciones;
begin
  select * into i from invitaciones where id = p_invitacion for update;
  if not found or i.estado = 'borrador' then return 'no_disponible'; end if;
  if p_navegador is not null then
    if i.estado <> 'activa' then return 'no_disponible'; end if;
    if not i.canciones_abiertas then return 'cerrada'; end if;
    if not exists (select 1 from invitacion_respuestas where invitacion_id = p_invitacion and navegador = p_navegador and viene) then return 'no_viene'; end if;
  end if;
  -- La misma, o la misma sin artista: quien la escribe a mano no suele ponerlo.
  select * into c from invitacion_canciones where invitacion_id = p_invitacion and clave_t = p_clave_t
    and (clave_a = p_clave_a or clave_a = '' or p_clave_a = '') order by (clave_a = p_clave_a) desc, creada_en limit 1;
  if found then
    if p_navegador is null then update invitacion_canciones set estado = 'fija' where id = c.id; return 'ya'; end if;
    if c.estado = 'fuera' then return 'fuera'; end if;
    insert into invitacion_votos values (c.id, p_navegador) on conflict do nothing;
    return 'ya';
  end if;
  if p_navegador is not null and (select count(*) from invitacion_canciones where invitacion_id = p_invitacion and navegador = p_navegador) >= 3 then return 'tope'; end if;
  if (select count(*) from invitacion_canciones where invitacion_id = p_invitacion) >= 200 then return 'llena'; end if;
  insert into invitacion_canciones (invitacion_id, titulo, artista, clave_t, clave_a, navegador, estado)
    values (p_invitacion, p_titulo, p_artista, p_clave_t, p_clave_a, p_navegador, case when p_navegador is null then 'fija' else 'normal' end)
    returning * into c;
  if p_navegador is not null then insert into invitacion_votos values (c.id, p_navegador); end if;
  return 'ok';
end $$;

-- Pone o quita un voto. Quitarlo de una propia la retira; si otros la votaron, se queda sin dueño.
create or replace function public.invitacion_votar_cancion(p_invitacion uuid, p_navegador text, p_cancion uuid, p_si boolean)
returns text language plpgsql security definer set search_path to 'public' as $$
declare c invitacion_canciones;
begin
  perform 1 from invitaciones where id = p_invitacion and estado = 'activa' and canciones_abiertas for update;
  if not found then return 'cerrada'; end if;
  if not exists (select 1 from invitacion_respuestas where invitacion_id = p_invitacion and navegador = p_navegador and viene) then return 'no_viene'; end if;
  select * into c from invitacion_canciones where id = p_cancion and invitacion_id = p_invitacion and estado <> 'fuera';
  if not found then return 'no_esta'; end if;
  if p_si then insert into invitacion_votos values (c.id, p_navegador) on conflict do nothing; return 'ok'; end if;
  delete from invitacion_votos where cancion_id = c.id and navegador = p_navegador;
  if c.navegador = p_navegador then
    if c.estado = 'fija' or exists (select 1 from invitacion_votos where cancion_id = c.id) then
      update invitacion_canciones set navegador = null where id = c.id;
    else delete from invitacion_canciones where id = c.id; end if;
  end if;
  return 'ok';
end $$;

create or replace function public.invitacion_canciones_lista(p_invitacion uuid, p_navegador text default null)
returns table (id uuid, titulo text, artista text, estado text, votos integer, quien text, mia boolean, votada boolean)
language sql stable security definer set search_path to 'public' as $$
  select c.id, c.titulo, c.artista, c.estado, (select count(*)::int from invitacion_votos v where v.cancion_id = c.id), coalesce(r.nombre, ''),
    coalesce(c.navegador = p_navegador, false), exists (select 1 from invitacion_votos v where v.cancion_id = c.id and v.navegador = p_navegador)
  from invitacion_canciones c left join invitacion_respuestas r on r.invitacion_id = c.invitacion_id and r.navegador = c.navegador
  where c.invitacion_id = p_invitacion order by 5 desc, c.creada_en;
$$;

-- Quitar a un invitado se lleva sus votos y lo que solo quería él.
create or replace function public.invitacion_respuesta_quitada()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  delete from invitacion_votos v using invitacion_canciones c where v.cancion_id = c.id and c.invitacion_id = old.invitacion_id and v.navegador = old.navegador;
  delete from invitacion_canciones c where c.invitacion_id = old.invitacion_id and c.navegador = old.navegador and c.estado = 'normal'
    and not exists (select 1 from invitacion_votos v where v.cancion_id = c.id);
  return null;
end $$;
create trigger invitacion_respuesta_quitada after delete on public.invitacion_respuestas for each row execute function public.invitacion_respuesta_quitada();

revoke all on function public.invitacion_pedir_cancion(uuid, text, text, text, text, text) from public, anon, authenticated;
revoke all on function public.invitacion_votar_cancion(uuid, text, uuid, boolean) from public, anon, authenticated;
revoke all on function public.invitacion_canciones_lista(uuid, text) from public, anon, authenticated;
revoke all on function public.invitacion_respuesta_quitada() from public, anon, authenticated;
grant execute on function public.invitacion_pedir_cancion(uuid, text, text, text, text, text) to service_role;
grant execute on function public.invitacion_votar_cancion(uuid, text, uuid, boolean) to service_role;
grant execute on function public.invitacion_canciones_lista(uuid, text) to service_role;
