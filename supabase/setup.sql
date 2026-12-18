-- Barangay Satan website — database setup
-- Run once in Supabase > SQL Editor.

-- ADMINS: only users listed here can edit content.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
-- Make every account that already exists in Authentication an admin.
insert into public.admins (user_id) select id from auth.users on conflict do nothing;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- CONTENT TABLES
create table if not exists public.settings (
  key text primary key,
  value text
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'announcement' check (type in ('announcement','activity','advisory')),
  post_date date not null default current_date,
  when_text text,
  where_text text,
  body text not null default '',
  image_url text,
  created_at timestamptz default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  tag text default 'Community',
  date_label text,
  sort int default 0,
  created_at timestamptz default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  category text,
  title text not null,
  description text,
  image_url text,
  featured boolean default false,
  sort int default 0
);

create table if not exists public.officials (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  position text,
  photo_url text,
  sort int default 0
);

create table if not exists public.hotlines (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mobile text,
  tel text,
  email text,
  grp text default 'Barangay' check (grp in ('Barangay','Municipal')),
  sort int default 0
);

create table if not exists public.sitios (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  note text,
  sort int default 0
);

-- SECURITY: everyone can read, only admins can write
do $$
declare t text;
begin
  foreach t in array array['settings','posts','gallery','programs','officials','hotlines','sitios'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "public read" on public.%I', t);
    execute format('drop policy if exists "admin write" on public.%I', t);
    execute format('create policy "public read" on public.%I for select using (true)', t);
    execute format('create policy "admin write" on public.%I for all using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

alter table public.admins enable row level security;
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

-- PHOTO STORAGE
insert into storage.buckets (id, name, public) values ('media','media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
drop policy if exists "media admin insert" on storage.objects;
drop policy if exists "media admin update" on storage.objects;
drop policy if exists "media admin delete" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
