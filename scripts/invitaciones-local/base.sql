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

-- El chat, con los mismos permisos que en producción (copiados el 30 dic 2026).
create table public.profiles (id uuid primary key default gen_random_uuid(), user_id uuid not null, display_name text, role text, photo_url text, is_primary boolean default true, validation_status text default 'approved');
create table public.conversations (id uuid primary key default gen_random_uuid(), participant_a uuid, participant_b uuid, created_at timestamptz default now(), last_message_at timestamptz default now(), deleted_by_a boolean not null default false, deleted_by_b boolean not null default false, unique (participant_a, participant_b));
create table public.messages (id uuid primary key default gen_random_uuid(), conversation_id uuid references conversations(id) on delete cascade, sender_id uuid, content text not null check (char_length(content) between 1 and 1000), read boolean default false, created_at timestamptz default now(), deleted_at timestamptz, photo_url text, video_url text);
create table public.blocked_users (id uuid primary key default gen_random_uuid(), blocker_id uuid not null, blocked_id uuid not null);
alter table profiles enable row level security; alter table conversations enable row level security; alter table messages enable row level security; alter table blocked_users enable row level security;
create policy ver on profiles for select to authenticated using (validation_status = 'approved' or auth.uid() = user_id);
create policy ver on blocked_users for select to authenticated using (auth.uid() = blocker_id);
create policy ver on conversations for select to authenticated using (auth.uid() in (participant_a, participant_b));
create policy tocar on conversations for update to authenticated using (auth.uid() in (participant_a, participant_b)) with check (auth.uid() in (participant_a, participant_b));
create policy ver on messages for select to authenticated using (exists (select 1 from conversations c where c.id = conversation_id and auth.uid() in (c.participant_a, c.participant_b)));
create policy crear on messages for insert to authenticated with check (sender_id = auth.uid()
  and exists (select 1 from conversations c where c.id = conversation_id and auth.uid() in (c.participant_a, c.participant_b))
  and not exists (select 1 from blocked_users b join conversations c on c.id = conversation_id where (b.blocker_id = c.participant_a and b.blocked_id = c.participant_b) or (b.blocker_id = c.participant_b and b.blocked_id = c.participant_a)));
