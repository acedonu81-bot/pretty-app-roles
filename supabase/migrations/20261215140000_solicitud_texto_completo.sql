create table if not exists public.solicitud_texto_completo (
  created_by uuid not null,
  event_date text not null,
  event_location text not null,
  texto text not null,
  created_at timestamptz not null default now(),
  primary key (created_by, event_date, event_location)
);
alter table public.solicitud_texto_completo enable row level security;
-- El texto original del cliente (con su contacto si lo escribió) solo lo ve el propio cliente,
-- un admin, o un profesional de esa solicitud que ya dijo que puede (o más avanzado).
create policy "texto completo: cliente, admin o profesional que puede"
on public.solicitud_texto_completo for select to authenticated
using (
  created_by = (select auth.uid())
  or public.has_role((select auth.uid()), 'admin')
  or exists (
    select 1 from public.flash_bookings fb
    where fb.created_by = solicitud_texto_completo.created_by
      and fb.event_date = solicitud_texto_completo.event_date
      and fb.event_location = solicitud_texto_completo.event_location
      and fb.professional_user_id = (select auth.uid())
      and fb.status in ('disponible','confirmed','accepted','completed','closed')
  )
);
