-- Correo demostrado (28 dic 2026). Tiene que estar aplicada ANTES de apagar
-- "Confirm email" en Supabase; con la confirmación encendida también funciona.
--
-- El problema: sin confirmación, cualquiera puede abrir una cuenta con el correo de
-- otra persona y su propia contraseña. Cuando el dueño del correo llega después
-- (confirma una solicitud, entra con Google, recupera la contraseña), todo lo suyo
-- iba a parar a esa cuenta, y quien la abrió seguía entrando con su contraseña.
--
-- La regla: la primera vez que el dueño del correo demuestra que es suyo, se cierra
-- todo lo que hubiera preparado antes (contraseña, sesiones, accesos y avisos).
--
-- Qué lo demuestra: haber pulsado un enlace que solo llega a su correo, o entrar con
-- Google o Apple con ese mismo correo.
-- Qué NO: email_confirmed_at (sin confirmación se rellena solo), entrar con
-- contraseña, ni el método 'otp', que es el del enlace firmado de /acceso. Ese enlace
-- también viaja por WhatsApp, y el teléfono lo puso quien rellenó el formulario.

-- 1. Apunte ------------------------------------------------------------------

create table if not exists public.correos_demostrados (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Correo que se demostró. Si la cuenta cambia de correo, este apunte deja de valer.
  email text not null,
  via text not null,
  demostrado_at timestamptz not null default now(),
  -- Cuándo se cerraron las sesiones anteriores (null = no había nada que cerrar).
  sesiones_cerradas_at timestamptz
);
alter table public.correos_demostrados enable row level security;
revoke all on public.correos_demostrados from public, anon, authenticated;
comment on table public.correos_demostrados is
  'Cuentas cuyo dueño ha demostrado que el correo es suyo. Solo servidor.';

-- 2. Cierre de lo anterior ---------------------------------------------------

-- p_via: 'formulario' (enlace "Confirmar y enviar"), 'google', 'recovery', 'magiclink',
--        'email/signup' o 'email_change'.
-- p_sesion: la sesión que se está abriendo ahora mismo, que no se cierra.
-- Devuelve {ok, nueva, clave_anulada, telefono_libre, desde}:
--   ok = false: no se sabe de quién es la cuenta; quien llama no debe guardar nada en ella.
--   telefono_libre: el teléfono guardado es de antes de demostrar el correo; se puede cambiar.
create or replace function public.demostrar_correo(p_user uuid, p_via text, p_sesion uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c record;
  d public.correos_demostrados;
  v_formulario boolean;
  v_tenia_clave boolean;
  v_cerradas integer := 0;
  v_whatsapp boolean := false;
  v_avisar_clave boolean;
begin
  select u.id, lower(trim(u.email)) as email, coalesce(u.encrypted_password, '') <> '' as clave,
         u.raw_user_meta_data ->> 'particular' as particular,
         u.raw_app_meta_data ->> 'alta' as alta
    into c
    from auth.users u
   where u.id = p_user
     for update;
  if not found or coalesce(c.email, '') = '' then
    return jsonb_build_object('ok', false);
  end if;
  -- app_metadata solo la escribe el servidor; user_metadata la puede inventar quien se registra.
  v_formulario := coalesce(c.alta, '') = 'formulario';

  select * into d from public.correos_demostrados where user_id = p_user;

  if d.user_id is not null and d.email = c.email then
    -- Ya demostrado. Queda un caso: cuenta nacida del formulario que se demostró entrando
    -- con Google y conserva el WhatsApp que escribió quien rellenó aquel formulario.
    if p_via = 'formulario' then
      update public.alert_preferences a
         set whatsapp_activo = false, whatsapp_phone = null, updated_at = now()
       where a.user_id = p_user
         and (a.whatsapp_activo or a.whatsapp_phone is not null)
         and coalesce(a.whatsapp_optin_at, '-infinity') < d.demostrado_at;
      v_whatsapp := found;
    end if;
    return jsonb_build_object('ok', true, 'nueva', false, 'clave_anulada', false,
                              'telefono_libre', v_whatsapp, 'desde', now());
  end if;

  -- Quien confirma su alta o su cambio de correo es quien puso la contraseña: se apunta
  -- y no se le toca nada.
  if p_via in ('email/signup', 'email_change') then
    insert into public.correos_demostrados as x (user_id, email, via)
    values (p_user, c.email, p_via)
    on conflict (user_id) do update set email = excluded.email, via = excluded.via;
    v_tenia_clave := false;
  else
    v_tenia_clave := c.clave;

    update auth.users
       set encrypted_password = null,
           confirmation_token = '', recovery_token = '', reauthentication_token = '',
           email_change = '', email_change_token_new = '', email_change_token_current = '',
           email_change_confirm_status = 0,
           phone_change = '', phone_change_token = ''
     where id = p_user;
    -- Un cambio de correo a medias acabaría llevándose la cuenta a otro buzón.
    delete from auth.one_time_tokens where user_id = p_user;
    -- Un "vincular con Google" a medias metería la cuenta de Google de otro.
    delete from auth.flow_state where linking_target_id = p_user;
    delete from auth.identities i
     where i.user_id = p_user and i.provider <> 'email'
       and lower(trim(coalesce(i.identity_data ->> 'email', ''))) <> c.email;
    delete from auth.mfa_factors where user_id = p_user;
    if to_regclass('auth.webauthn_credentials') is not null then
      execute 'delete from auth.webauthn_credentials where user_id = $1' using p_user;
    end if;

    -- Los refresh_tokens caen con su sesión. "is distinct from" para que sin p_sesion caigan todas.
    delete from auth.sessions s where s.user_id = p_user and s.id is distinct from p_sesion;
    get diagnostics v_cerradas = row_count;
    delete from public.push_subscriptions where user_id = p_user;

    -- WhatsApp: fuera, salvo en la cuenta del formulario cuando solo entra (es el número
    -- que dejó para recibir los presupuestos). Al confirmar otra solicitud vale lo que diga esa.
    if p_via = 'formulario' or not v_formulario then
      update public.alert_preferences a
         set whatsapp_activo = false, whatsapp_phone = null, updated_at = now()
       where a.user_id = p_user and (a.whatsapp_activo or a.whatsapp_phone is not null);
      v_whatsapp := found;
      -- Sin fila de preferencias, el aviso al cliente usa el teléfono privado (_shared/whatsapp.ts).
      if c.particular = 'true' then
        insert into public.alert_preferences (user_id, whatsapp_activo)
        select p_user, false from public.profile_private_data p
         where p.user_id = p_user and p.phone is not null
        on conflict (user_id) do nothing;
      end if;
    else
      -- El número se queda, pero como heredado. Esa fecha la puede escribir quien estuviera
      -- dentro: con una futura, su enlace de WhatsApp pasaría por puesto por el dueño.
      update public.alert_preferences a
         set whatsapp_optin_at = least(a.whatsapp_optin_at, now() - interval '1 second')
       where a.user_id = p_user and a.whatsapp_optin_at is not null;
    end if;

    insert into public.correos_demostrados as x (user_id, email, via, sesiones_cerradas_at)
    values (p_user, c.email, p_via, case when v_tenia_clave or v_cerradas > 0 then now() end)
    on conflict (user_id) do update
       set email = excluded.email, via = excluded.via, demostrado_at = now(),
           sesiones_cerradas_at = coalesce(excluded.sesiones_cerradas_at, x.sesiones_cerradas_at);

    -- La contraseña de una cuenta del formulario es aleatoria: nadie la ha usado. Y quien la
    -- está recuperando va a poner otra ahora mismo.
    v_avisar_clave := v_tenia_clave and p_via <> 'recovery' and coalesce(c.particular, '') <> 'true';
    if p_via <> 'formulario' and (v_avisar_clave or v_whatsapp) then
      insert into public.notifications (user_id, type, title, body, link)
      values (p_user, 'seguridad', 'Hemos protegido tu cuenta',
              concat_ws(' ',
                case when v_avisar_clave then 'Tu contraseña anterior ya no vale. Si quieres usar una, pídela en «¿Olvidaste tu contraseña?».' end,
                case when v_whatsapp then 'Vuelve a activar los avisos por WhatsApp en Ajustes.' end),
              '/dashboard?view=settings');
    end if;
  end if;

  -- Solicitudes sin dueño con este correo (antes se reclamaban al registrarse, cuando
  -- todavía no se sabía si el correo era suyo).
  update public.flash_bookings
     set created_by = p_user
   where created_by is null and lower(trim(requester_contact)) = c.email;

  return jsonb_build_object('ok', true, 'nueva', true,
                            'clave_anulada', v_tenia_clave and coalesce(c.particular, '') <> 'true',
                            'telefono_libre', p_via = 'formulario', 'desde', now());
end;
$$;
revoke all on function public.demostrar_correo(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.demostrar_correo(uuid, text, uuid) to service_role;

-- 3. Entradas que lo demuestran ----------------------------------------------

-- Supabase apunta en mfa_amr_claims cómo se ha entrado, en la misma operación en la que
-- abre la sesión: si esto falla, no se entra. Con los enlaces de correo el navegador que
-- los pidió tiene que ser el que los abre (PKCE), así que quien entra es el dueño.
create or replace function public.anotar_correo_demostrado()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  c record;
begin
  select u.id, lower(trim(u.email)) as email, u.created_at, u.confirmation_sent_at
    into c
    from auth.sessions s join auth.users u on u.id = s.user_id
   where s.id = new.session_id;
  if not found then
    return new;
  end if;

  if new.authentication_method = 'oauth' then
    -- Google o Apple con el MISMO correo de la cuenta. Con otro correo no demuestra nada.
    if exists (select 1 from auth.identities i
                where i.user_id = c.id and i.provider in ('google', 'apple')
                  and lower(trim(i.identity_data ->> 'email')) = c.email
                  and coalesce(i.identity_data ->> 'email_verified', 'true') = 'true') then
      perform public.demostrar_correo(c.id, 'google', new.session_id);
    end if;
  elsif new.authentication_method = 'email/signup' then
    -- Si la cuenta ya existía sin confirmar, Supabase conserva la contraseña de quien se
    -- registró primero, que puede ser otro: esa no se da por buena.
    if c.confirmation_sent_at < c.created_at + interval '1 minute' then
      perform public.demostrar_correo(c.id, 'email/signup', new.session_id);
    end if;
  else
    perform public.demostrar_correo(c.id, new.authentication_method, new.session_id);
  end if;
  return new;
end;
$$;
revoke all on function public.anotar_correo_demostrado() from public, anon, authenticated;

create or replace trigger anotar_correo_demostrado
  after insert on auth.mfa_amr_claims
  for each row
  when (new.authentication_method in ('oauth', 'email/signup', 'recovery', 'magiclink', 'email_change'))
  execute function public.anotar_correo_demostrado();

-- Reclamar solicitudes sin dueño pasa a hacerse al demostrar el correo.
drop trigger if exists reclamar_solicitudes_al_registrarse on auth.users;
drop function if exists public.reclamar_solicitudes_huerfanas();

-- 4. Sesiones cerradas -------------------------------------------------------

-- Al cerrar una sesión, su pase sigue valiendo hasta una hora. En las cuentas donde se han
-- cerrado sesiones se comprueba que la de quien pregunta siga abierta; en las demás, nada.
create or replace function public.sesion_vigente()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (select 1 from public.correos_demostrados d
                      where d.user_id = auth.uid() and d.sesiones_cerradas_at is not null)
      or exists (select 1 from auth.sessions s
                  where s.id = nullif(auth.jwt() ->> 'session_id', '')::uuid and s.user_id = auth.uid());
$$;
revoke all on function public.sesion_vigente() from public, anon;
grant execute on function public.sesion_vigente() to authenticated, service_role;

-- "restrictive": se suma a las reglas que ya hay, no abre nada nuevo.
do $$
declare
  t text;
begin
  -- Todo lo privado de una persona. Lo público del directorio y la comunidad no hace falta.
  foreach t in array array['conversations', 'messages', 'flash_bookings', 'notifications',
                           'profile_private_data', 'alert_preferences', 'push_subscriptions',
                           'solicitud_texto_completo', 'event_requests', 'event_request_responses',
                           'event_request_slots', 'acuerdo_respuestas', 'contracts', 'calendar_events',
                           'availability', 'fan_messages', 'suscripciones', 'apple_suscripciones',
                           'redes_profesional', 'trayectoria_eventos', 'viaje_extranjero'] loop
    execute format('drop policy if exists "sesion vigente" on public.%I', t);
    execute format('create policy "sesion vigente" on public.%I as restrictive for all to authenticated '
                   'using ((select public.sesion_vigente())) with check ((select public.sesion_vigente()))', t);
  end loop;
  -- La ficha se lee en el directorio; lo que se corta es cambiarla.
  drop policy if exists "sesion vigente" on public.profiles;
  create policy "sesion vigente" on public.profiles as restrictive for update to authenticated
    using ((select public.sesion_vigente())) with check ((select public.sesion_vigente()));
end $$;

-- A dónde se mandan los avisos se comprueba además al guardar: un cambio enviado justo
-- mientras se cierran las sesiones pasaría la regla de arriba con la foto de antes.
-- "for key share" choca solo con el "for update" de demostrar_correo: si se está cerrando
-- ahora mismo, este cambio se rechaza (nowait, para no esperarse el uno al otro).
create or replace function public.avisos_con_sesion_vigente()
returns trigger
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'authenticated' then
    return new;
  end if;
  perform 1 from auth.users u where u.id = new.user_id for key share nowait;
  if not public.sesion_vigente() then
    raise exception 'Sesión cerrada' using errcode = '42501';
  end if;
  -- Cuándo se puso el WhatsApp lo dice el servidor, no el navegador: de esa fecha depende
  -- que sus enlaces abran la cuenta.
  if tg_table_name = 'alert_preferences' then
    if tg_op = 'INSERT' then
      if new.whatsapp_optin_at is not null then new.whatsapp_optin_at := now(); end if;
    elsif (new.whatsapp_optin_at, new.whatsapp_phone, new.whatsapp_activo)
          is distinct from (old.whatsapp_optin_at, old.whatsapp_phone, old.whatsapp_activo) then
      new.whatsapp_optin_at := case when new.whatsapp_activo then now() else old.whatsapp_optin_at end;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.avisos_con_sesion_vigente() from public, anon, authenticated;
create or replace trigger avisos_con_sesion_vigente before insert or update on public.alert_preferences
  for each row execute function public.avisos_con_sesion_vigente();
create or replace trigger avisos_con_sesion_vigente before insert or update on public.push_subscriptions
  for each row execute function public.avisos_con_sesion_vigente();

-- Estas dos se saltan las reglas de las tablas y devuelven datos privados.
create or replace function public.my_profile()
returns jsonb
language sql
stable security definer
set search_path to 'public'
as $$
  SELECT to_jsonb(p) || jsonb_build_object('email', pd.email, 'phone', pd.phone, 'birthday', pd.birthday)
  FROM public.profiles p
  LEFT JOIN public.profile_private_data pd ON pd.user_id = p.user_id
  WHERE p.user_id = auth.uid() AND (SELECT public.sesion_vigente());
$$;

create or replace function public.contactos_solicitudes()
returns table (id uuid, requester_contact text)
language sql
stable security definer
set search_path to 'public'
as $$
  select f.id, f.requester_contact
    from public.flash_bookings f
   where (select public.sesion_vigente())
     and (f.created_by = auth.uid()
      or (f.professional_user_id = auth.uid()
          and f.status in ('disponible', 'confirmed', 'accepted', 'completed', 'closed')))
$$;

-- 5. Enlaces firmados de acceso ---------------------------------------------

-- Los enlaces de los correos llevan la cuenta, no el buzón. Si la cuenta cambia de correo,
-- los que se mandaron al anterior dejan de valer.
create table if not exists public.correos_cambiados (
  user_id uuid primary key references auth.users (id) on delete cascade,
  cambiado_at timestamptz not null default now()
);
alter table public.correos_cambiados enable row level security;
revoke all on public.correos_cambiados from public, anon, authenticated;

create or replace function public.anotar_cambio_de_correo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.correos_cambiados (user_id, cambiado_at) values (new.id, now())
  on conflict (user_id) do update set cambiado_at = excluded.cambiado_at;
  return new;
end;
$$;
revoke all on function public.anotar_cambio_de_correo() from public, anon, authenticated;

create or replace trigger anotar_cambio_de_correo
  after update of email on auth.users
  for each row
  when (lower(old.email) is distinct from lower(new.email))
  execute function public.anotar_cambio_de_correo();

-- Si un enlace firmado puede abrir la cuenta. Devuelve null (no), '*' (sí) o el único
-- teléfono desde el que vale; quien llama comprueba que el enlace se mandó a ese.
-- p_canal: 'e' = mandado a su correo. Cualquier otro, por WhatsApp: vale mientras el dueño
-- del correo no haya aparecido; después, solo si el número lo ha puesto él (posterior a
-- demostrar el correo) y el enlace es de después.
create or replace function public.acceso_enlace(p_user uuid, p_firmado timestamptz, p_canal text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when exists (select 1 from public.correos_cambiados c
                  where c.user_id = p_user and p_firmado <= c.cambiado_at) then null
    when p_canal = 'e' then '*'
    when not exists (select 1 from public.correos_demostrados d where d.user_id = p_user) then '*'
    else (select a.whatsapp_phone
            from public.correos_demostrados d
            join public.alert_preferences a on a.user_id = d.user_id
           where d.user_id = p_user and a.whatsapp_activo
             and a.whatsapp_optin_at >= d.demostrado_at and p_firmado >= a.whatsapp_optin_at)
  end;
$$;
revoke all on function public.acceso_enlace(uuid, timestamptz, text) from public, anon, authenticated;
grant execute on function public.acceso_enlace(uuid, timestamptz, text) to service_role;

-- 6. Cuentas que ya existen --------------------------------------------------

-- Las del formulario de solicitudes se marcan donde solo escribe el servidor. Las crea
-- XPEAK, así que nunca han recibido el correo de confirmación de Supabase.
update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"alta":"formulario"}'::jsonb
 where raw_user_meta_data ->> 'particular' = 'true' and confirmation_sent_at is null
   and coalesce(raw_app_meta_data ->> 'alta', '') <> 'formulario';

-- Las que ya funcionan siguen igual: no se les cierra nada. Con fecha de su alta para que
-- valgan los WhatsApp y enlaces que ya tienen. Quedan fuera (se comprobarán la primera vez
-- que entren por su correo o con Google) las que nadie ha verificado y no tienen ficha.
insert into public.correos_demostrados (user_id, email, via, demostrado_at)
select u.id, lower(trim(u.email)), 'previa', u.created_at
  from auth.users u
 where coalesce(trim(u.email), '') <> ''
   and u.email_confirmed_at is not null
   and (
     exists (select 1 from auth.identities i
              where i.user_id = u.id and i.provider in ('google', 'apple')
                and lower(trim(i.identity_data ->> 'email')) = lower(trim(u.email)))
     -- Confirmaron su correo (obligatorio desde el 21 oct 2026).
     or (u.created_at >= '2026-10-21 09:28+00' and u.confirmation_sent_at is not null
         -- Activada a mano el 28 dic, sin pulsar el enlace.
         and u.id <> 'f5ccdb3d-88a3-4342-8742-9b1069f7b4dc')
     -- Profesionales y organizadores de antes de pedir confirmación.
     or (u.created_at < '2026-10-21 09:28+00'
         and exists (select 1 from public.profiles p
                      where p.user_id = u.id and p.role not in ('pending', 'particular')))
   )
on conflict (user_id) do nothing;
