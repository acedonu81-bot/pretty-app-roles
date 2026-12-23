-- 16 dic 2026: el admin necesita saber quién tiene teléfono. Está en profile_private_data
-- (solo lo lee el dueño) y en alert_preferences.whatsapp_phone; esta función se lo da solo al admin.
create or replace function public.panel_admin_telefonos()
returns table(user_id uuid, telefono text, whatsapp text)
language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.es_admin() then raise exception 'Solo admin'; end if;
  return query
    select coalesce(p.user_id, a.user_id), nullif(trim(p.phone), ''), nullif(trim(a.whatsapp_phone), '')
    from public.profile_private_data p
    full join public.alert_preferences a on a.user_id = p.user_id
    where nullif(trim(p.phone), '') is not null or nullif(trim(a.whatsapp_phone), '') is not null;
end;
$$;
revoke all on function public.panel_admin_telefonos() from public, anon;
grant execute on function public.panel_admin_telefonos() to authenticated;
