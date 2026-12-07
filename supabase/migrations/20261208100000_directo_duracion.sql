-- Directos (8 dic 2026): el profesional elige cuánto dura (1 a 4 h) y se apaga solo a esa hora.
-- Aplicar ANTES de desplegar el front (la web pide live_ends_at).
alter table public.profiles add column if not exists live_ends_at timestamptz;
grant select (live_ends_at) on public.profiles to anon, authenticated;
grant update (live_ends_at) on public.profiles to authenticated;

create or replace function public.profiles_validar_directo()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.is_live is not true then
    new.live_ends_at := null;
    return new;
  end if;

  if tg_op = 'UPDATE'
     and old.is_live is not distinct from new.is_live
     and old.stream_url is not distinct from new.stream_url
     and old.stream_title is not distinct from new.stream_title
     and old.live_started_at is not distinct from new.live_started_at
     and old.live_ends_at is not distinct from new.live_ends_at
     and old.role is not distinct from new.role then
    return new;
  end if;

  if new.role in ('empresario', 'particular') then
    raise exception 'Este tipo de cuenta no puede hacer directos';
  end if;
  if new.stream_url is null
     or new.stream_url !~* '^(https?://)?([a-z0-9-]+\.)*(twitch\.tv|youtube\.com|youtu\.be)(:[0-9]+)?([/?#]|$)'
        and new.stream_url !~* '^(https?://)?(www\.)?hearthis\.at(:[0-9]+)?/(?!live(/|\?|#|$))[^/?#\s]+'
     or new.stream_url ~ '[\s\\]' then
    raise exception 'El enlace del directo debe ser de Twitch, YouTube o Hearthis';
  end if;
  if new.stream_title is not null and length(new.stream_title) > 80 then
    raise exception 'El título del directo admite 80 caracteres como máximo';
  end if;

  if tg_op = 'INSERT' or old.is_live is distinct from true
     or old.live_started_at is distinct from new.live_started_at then
    new.live_started_at := now();
    -- Una web sin actualizar no manda la hora de fin (o llega una ya pasada): 2 horas.
    if new.live_ends_at is null or new.live_ends_at <= now() then
      new.live_ends_at := now() + interval '2 hours';
    end if;
  end if;
  -- Nunca más de 4 horas por delante, tampoco al alargar.
  new.live_ends_at := least(coalesce(new.live_ends_at, now() + interval '2 hours'), now() + interval '4 hours');
  return new;
end;
$$;

-- Los que estuvieran encendidos al aplicar esto reciben su hora de fin.
update public.profiles set live_ends_at = now() + interval '2 hours'
where is_live and live_ends_at is null;

-- Apaga de verdad los directos cumplidos (la web ya los oculta al llegar la hora).
select cron.schedule('apagar-directos-cumplidos', '*/5 * * * *',
  $$update public.profiles set is_live = false, live_started_at = null where is_live and live_ends_at <= now()$$);
