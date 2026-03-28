-- Fresh Supabase bootstrap for Chorale La Voix Des Anges
-- Run this in Supabase SQL Editor using the project owner/service role.

begin;

create extension if not exists pgcrypto;

-- Optional reset block for re-running this script in an existing project.
-- Uncomment if needed.
-- drop table if exists public.attendance cascade;
-- drop table if exists public.gallery cascade;
-- drop table if exists public.albums cascade;
-- drop table if exists public.rehearsals cascade;
-- drop table if exists public.events cascade;
-- drop table if exists public.repertoire cascade;
-- drop table if exists public.announcements cascade;
-- drop table if exists public.contact_inquiries cascade;
-- drop table if exists public.members cascade;
-- drop table if exists public.site_settings cascade;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  name text generated always as (first_name || ' ' || last_name) stored,
  email text not null unique,
  role text not null default '',
  member_group text[] not null default array['member']::text[],
  voice_part text not null default 'Soprano',
  rank integer not null default 10,
  is_committee boolean not null default false,
  image_url text not null default '',
  status text not null default 'pending' check (status in ('pending', 'active', 'inactive')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_members_updated_at
before update on public.members
for each row execute function public.set_updated_at();

create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null default '',
  type text not null default 'News',
  is_pinned boolean not null default false,
  image_url text not null default '',
  event_date date,
  status text not null default 'Published' check (status in ('Draft', 'Published', 'Archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_announcements_updated_at
before update on public.announcements
for each row execute function public.set_updated_at();

create table if not exists public.repertoire (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  composer text not null,
  category text not null default 'Classical',
  pdf_url text not null default '',
  formats text[] not null default array['PDF']::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_repertoire_updated_at
before update on public.repertoire
for each row execute function public.set_updated_at();

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  date date not null,
  time text not null,
  location text not null,
  description text not null default '',
  type text not null default 'Concert',
  status text not null default 'New',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_events_updated_at
before update on public.events
for each row execute function public.set_updated_at();

create table if not exists public.rehearsals (
  id uuid primary key default gen_random_uuid(),
  day text not null,
  time text not null,
  location text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  event_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_albums_updated_at
before update on public.albums
for each row execute function public.set_updated_at();

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  album_id uuid references public.albums(id) on delete cascade,
  url text not null,
  category text not null,
  event_date date,
  caption text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.members(id) on delete cascade,
  date date not null,
  status text not null check (status in ('Present', 'Absent', 'Excused')),
  committed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (member_id, date)
);

create trigger set_attendance_updated_at
before update on public.attendance
for each row execute function public.set_updated_at();

create table if not exists public.site_settings (
  id integer primary key,
  choir_name text not null default 'Chorale La Voix Des Anges',
  institution text not null default 'RP Huye College',
  contact_email text not null default 'choralelavoixdesanges00@gmail.com',
  maintenance_mode boolean not null default false,
  updated_at timestamptz not null default now(),
  check (id = 1)
);

insert into public.site_settings (id)
values (1)
on conflict (id) do nothing;

create trigger set_site_settings_updated_at
before update on public.site_settings
for each row execute function public.set_updated_at();

create index if not exists idx_members_status on public.members(status);
create index if not exists idx_members_committee on public.members(is_committee);
create index if not exists idx_announcements_status on public.announcements(status);
create index if not exists idx_announcements_event_date on public.announcements(event_date desc);
create index if not exists idx_events_date on public.events(date asc);
create index if not exists idx_gallery_album_id on public.gallery(album_id);
create index if not exists idx_gallery_created_at on public.gallery(created_at desc);
create index if not exists idx_attendance_date on public.attendance(date desc);

-- Enable RLS
alter table public.members enable row level security;
alter table public.contact_inquiries enable row level security;
alter table public.announcements enable row level security;
alter table public.repertoire enable row level security;
alter table public.events enable row level security;
alter table public.rehearsals enable row level security;
alter table public.albums enable row level security;
alter table public.gallery enable row level security;
alter table public.attendance enable row level security;
alter table public.site_settings enable row level security;

drop policy if exists "members_public_active_select" on public.members;
drop policy if exists "members_anon_join_insert" on public.members;
drop policy if exists "members_auth_manage" on public.members;
drop policy if exists "contact_anon_insert" on public.contact_inquiries;
drop policy if exists "contact_auth_manage" on public.contact_inquiries;
drop policy if exists "announcements_public_published_select" on public.announcements;
drop policy if exists "announcements_auth_manage" on public.announcements;
drop policy if exists "repertoire_public_select" on public.repertoire;
drop policy if exists "repertoire_auth_manage" on public.repertoire;
drop policy if exists "events_public_select" on public.events;
drop policy if exists "events_auth_manage" on public.events;
drop policy if exists "rehearsals_public_select" on public.rehearsals;
drop policy if exists "rehearsals_auth_manage" on public.rehearsals;
drop policy if exists "albums_public_select" on public.albums;
drop policy if exists "albums_auth_manage" on public.albums;
drop policy if exists "gallery_public_select" on public.gallery;
drop policy if exists "gallery_auth_manage" on public.gallery;
drop policy if exists "attendance_auth_manage" on public.attendance;
drop policy if exists "site_settings_public_select" on public.site_settings;
drop policy if exists "site_settings_auth_manage" on public.site_settings;

-- MEMBERS
create policy "members_public_active_select"
on public.members
for select
to anon, authenticated
using (status = 'active' or auth.role() = 'authenticated');

create policy "members_anon_join_insert"
on public.members
for insert
to anon, authenticated
with check (status = 'pending');

create policy "members_auth_manage"
on public.members
for all
to authenticated
using (true)
with check (true);

-- CONTACT INQUIRIES
create policy "contact_anon_insert"
on public.contact_inquiries
for insert
to anon, authenticated
with check (true);

create policy "contact_auth_manage"
on public.contact_inquiries
for all
to authenticated
using (true)
with check (true);

-- ANNOUNCEMENTS
create policy "announcements_public_published_select"
on public.announcements
for select
to anon, authenticated
using (status = 'Published' or auth.role() = 'authenticated');

create policy "announcements_auth_manage"
on public.announcements
for all
to authenticated
using (true)
with check (true);

-- REPERTOIRE
create policy "repertoire_public_select"
on public.repertoire
for select
to anon, authenticated
using (true);

create policy "repertoire_auth_manage"
on public.repertoire
for all
to authenticated
using (true)
with check (true);

-- EVENTS
create policy "events_public_select"
on public.events
for select
to anon, authenticated
using (true);

create policy "events_auth_manage"
on public.events
for all
to authenticated
using (true)
with check (true);

-- REHEARSALS
create policy "rehearsals_public_select"
on public.rehearsals
for select
to anon, authenticated
using (true);

create policy "rehearsals_auth_manage"
on public.rehearsals
for all
to authenticated
using (true)
with check (true);

-- ALBUMS
create policy "albums_public_select"
on public.albums
for select
to anon, authenticated
using (true);

create policy "albums_auth_manage"
on public.albums
for all
to authenticated
using (true)
with check (true);

-- GALLERY
create policy "gallery_public_select"
on public.gallery
for select
to anon, authenticated
using (true);

create policy "gallery_auth_manage"
on public.gallery
for all
to authenticated
using (true)
with check (true);

-- ATTENDANCE
create policy "attendance_auth_manage"
on public.attendance
for all
to authenticated
using (true)
with check (true);

-- SITE SETTINGS
create policy "site_settings_public_select"
on public.site_settings
for select
to anon, authenticated
using (true);

create policy "site_settings_auth_manage"
on public.site_settings
for all
to authenticated
using (true)
with check (true);

-- Storage buckets (idempotent)
insert into storage.buckets (id, name, public)
values
  ('MEMBER-PHOTOS', 'MEMBER-PHOTOS', true),
  ('news-images', 'news-images', true),
  ('scores', 'scores', true)
on conflict (id) do nothing;

drop policy if exists "public_read_member_photos" on storage.objects;
drop policy if exists "auth_manage_member_photos" on storage.objects;
drop policy if exists "public_read_news_images" on storage.objects;
drop policy if exists "auth_manage_news_images" on storage.objects;
drop policy if exists "public_read_scores" on storage.objects;
drop policy if exists "auth_manage_scores" on storage.objects;

-- Storage policies
create policy "public_read_member_photos"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'MEMBER-PHOTOS');

create policy "auth_manage_member_photos"
on storage.objects
for all
to authenticated
using (bucket_id = 'MEMBER-PHOTOS')
with check (bucket_id = 'MEMBER-PHOTOS');

create policy "public_read_news_images"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'news-images');

create policy "auth_manage_news_images"
on storage.objects
for all
to authenticated
using (bucket_id = 'news-images')
with check (bucket_id = 'news-images');

create policy "public_read_scores"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'scores');

create policy "auth_manage_scores"
on storage.objects
for all
to authenticated
using (bucket_id = 'scores')
with check (bucket_id = 'scores');

commit;
