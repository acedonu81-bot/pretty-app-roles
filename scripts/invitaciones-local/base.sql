-- Lo mínimo de Supabase que necesitan las invitaciones, para la base local de pruebas.
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create role authenticator login password 'local' noinherit; grant anon, authenticated, service_role to authenticator;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claims', true)::json->>'sub', '')::uuid $$;
grant usage on schema auth, public to anon, authenticated, service_role;
-- Como en Supabase: una tabla nueva nace con permisos para todos; la migración tiene que quitarlos.
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
create table public.analytics_events (id bigserial, event_name text, path text, referrer text, device text, session_id text, user_id uuid, detalle text, created_at timestamptz default now());
create table public.user_roles (user_id uuid, role text);
create table public.profiles (user_id uuid, display_name text, is_primary boolean);
create table public.flash_bookings (requester_name text, requester_contact text, created_at timestamptz default now());
create table public.stripe_eventos (id text primary key, tipo text, creado_en timestamptz default now());
create function public.es_admin() returns boolean language sql stable security definer set search_path to 'public' as
$$ select exists (select 1 from user_roles r where r.user_id = auth.uid() and r.role = 'admin') $$;
