-- Contacto de una solicitud solo para quien debe verlo (7 dic 2026). Paso 1 de 2:
-- se aplica ANTES de desplegar la web y send-email; no quita nada todavía.
-- Quien la creó lo ve siempre; el profesional, desde que dice que está disponible.
create or replace function public.contactos_solicitudes()
returns table (id uuid, requester_contact text)
language sql stable security definer set search_path to 'public'
as $$
  select f.id, f.requester_contact
    from public.flash_bookings f
   where f.created_by = auth.uid()
      or (f.professional_user_id = auth.uid()
          and f.status in ('disponible', 'confirmed', 'accepted', 'completed', 'closed'))
$$;
revoke all on function public.contactos_solicitudes() from public, anon;
grant execute on function public.contactos_solicitudes() to authenticated;
