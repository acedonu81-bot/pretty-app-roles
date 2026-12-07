-- Paso 2 de 2: se aplica DESPUÉS de desplegar la web y send-email.
-- Deja de poder leerse flash_bookings.requester_contact por la API.
-- OJO: desde aquí, una columna NUEVA de flash_bookings necesita su
-- "grant select (columna)" o la web no podrá leerla.
do $$
declare cols text;
begin
  select string_agg(quote_ident(column_name), ', ' order by ordinal_position) into cols
    from information_schema.columns
   where table_schema = 'public' and table_name = 'flash_bookings'
     and column_name <> 'requester_contact';
  revoke select on public.flash_bookings from anon, authenticated;
  execute format('grant select (%s) on public.flash_bookings to anon, authenticated', cols);
end $$;
