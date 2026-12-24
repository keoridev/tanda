-- База профориентации. Выполнить один раз: Supabase → SQL Editor → Run.

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table public.teachers (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  direction_id text not null check (char_length(direction_id) <= 60),
  org text not null default 'comtehno' check (org in ('comtehno', 'muit')),
  active boolean not null default true,
  -- карточка для учеников: фото, предмет, рассказ о себе (см. TeacherProfile)
  profile jsonb not null default '{}' check (octet_length(profile::text) <= 400000),
  created_at timestamptz not null default now()
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  phone text not null check (phone ~ '^\+?[0-9]{9,15}$'),
  school text not null check (char_length(btrim(school)) between 1 and 100),
  teacher_id uuid references public.teachers (id),
  direction_id text not null check (char_length(direction_id) <= 60),
  match_percent integer not null check (match_percent between 0 and 100),
  org text not null default 'comtehno' check (org in ('comtehno', 'muit')),
  top_skills text[] not null default '{}'
);
create index on public.applications (created_at);
create index on public.applications (teacher_id);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

alter table public.admins enable row level security;
alter table public.teachers enable row level security;
alter table public.applications enable row level security;

-- Сначала забираем все права, потом выдаём только нужные.
revoke all on public.admins, public.teachers, public.applications
  from anon, authenticated;

-- Ученик (без входа): видит действующих преподавателей и может только отправить заявку.
grant select (id, name, direction_id, active, org, profile) on public.teachers to anon;
grant insert (name, phone, school, teacher_id, direction_id, match_percent, org, top_skills)
  on public.applications to anon;

create policy "students see active teachers" on public.teachers
  for select to anon using (active);
create policy "students send applications" on public.applications
  for insert to anon with check (true);

-- Администратор (вошёл и есть в таблице admins).
grant select, insert, update on public.teachers to authenticated;
grant select, delete on public.applications to authenticated;

create policy "admins manage teachers" on public.teachers
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admins read applications" on public.applications
  for select to authenticated using (public.is_admin());
create policy "admins delete applications" on public.applications
  for delete to authenticated using (public.is_admin());
