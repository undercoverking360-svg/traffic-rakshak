-- =============================================================================
-- Traffic Rakshak — Supabase / PostgreSQL Database Schema
-- Run this script inside your Supabase SQL Editor (Dashboard -> SQL Editor)
-- Designed with Row Level Security (RLS), indexes, and triggers.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  email text,
  state text,
  district text,
  city_village text,
  pincode text,
  avatar_url text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. VIDEOS (Latest updates, 3D animated lessons, Cloudinary/GitHub/YT URLs)
create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Latest Updates',
  duration text default '05:00',
  views_count integer not null default 0,
  author text not null default 'Traffic Rakshak Academy',
  is_3d boolean not null default false,
  is_featured boolean not null default false,
  video_url text not null,
  thumbnail_url text,
  description text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_videos_category on public.videos (category);
create index if not exists idx_videos_created_at on public.videos (created_at desc);

-- 3. PDF BOOKS (Book Mode reader + hosted PDF URL)
create table if not exists public.pdf_books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  category text not null default 'Official Guide',
  author text not null default 'Traffic Rakshak Editorial',
  cover_color text default 'from-blue-600 to-indigo-900',
  pdf_url text,
  description text,
  pages jsonb not null default '[]'::jsonb,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pdf_books_category on public.pdf_books (category);

-- 4. NOTICE BOARD & ACCIDENT CASE STUDIES
create table if not exists public.notices (
  id uuid primary key default gen_random_uuid(),
  notice_type text not null default 'case-study' check (notice_type in ('case-study', 'awareness')),
  state text not null default 'All India',
  location text,
  severity text not null default 'Info' check (severity in ('Info', 'Medium', 'High', 'Critical')),
  title text not null,
  summary text not null,
  safety_lesson text,
  animation_type text default 'fog-collision',
  image_url text,
  video_url text,
  published_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_notices_state on public.notices (state);
create index if not exists idx_notices_published on public.notices (published_date desc);

-- 5. YATAYAT SYMBOLS
create table if not exists public.traffic_symbols (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  category text not null check (category in ('Mandatory', 'Cautionary', 'Informatory')),
  name_en text not null,
  name_hi text not null,
  image_url text,
  rule_description text not null,
  created_at timestamptz not null default now()
);

-- 6. STATE-WISE OFFLINE MAPS
create table if not exists public.offline_maps (
  id uuid primary key default gen_random_uuid(),
  state_code text unique not null check (char_length(state_code) = 2),
  state_name text not null,
  pack_size_mb integer not null default 25,
  map_pack_url text,
  highways jsonb not null default '[]'::jsonb,
  cities jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- 7. COMMUNITY OPINIONS (Traffic Rakshak Family Wall)
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  author_name text not null,
  author_avatar text,
  location text,
  message text not null,
  link_url text,
  image_url text,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_community_posts_created on public.community_posts (created_at desc);

-- 8. LIVE COMMUNITY CHAT MESSAGES
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  sender_name text not null,
  message text not null,
  is_bot boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_created on public.chat_messages (created_at desc);

-- 9. FAVORITES (Per-user Favorite Videos & PDFs)
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  item_type text not null check (item_type in ('video', 'pdf', 'symbol')),
  item_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

create index if not exists idx_favorites_user on public.favorites (user_id);

-- =============================================================================
-- HELPER FUNCTIONS & TRIGGERS
-- =============================================================================

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Auto-create profile when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, phone, state, district, city_village, pincode, avatar_url)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'state',
    new.raw_user_meta_data ->> 'district',
    new.raw_user_meta_data ->> 'city',
    new.raw_user_meta_data ->> 'pincode',
    coalesce(new.raw_user_meta_data ->> 'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_videos_updated on public.videos;
create trigger trg_videos_updated before update on public.videos
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_pdfs_updated on public.pdf_books;
create trigger trg_pdfs_updated before update on public.pdf_books
  for each row execute function public.handle_updated_at();

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.videos enable row level security;
alter table public.pdf_books enable row level security;
alter table public.notices enable row level security;
alter table public.traffic_symbols enable row level security;
alter table public.offline_maps enable row level security;
alter table public.community_posts enable row level security;
alter table public.chat_messages enable row level security;
alter table public.favorites enable row level security;

-- Profiles: users read/insert/update own profile; admins read all
create policy "Users view own profile" on public.profiles
  for select using (auth.uid() = id or public.is_admin());
create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Educational Content: Public read, Admin write
create policy "Public read videos" on public.videos for select using (true);
create policy "Admin manage videos" on public.videos for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read pdf_books" on public.pdf_books for select using (true);
create policy "Admin manage pdf_books" on public.pdf_books for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read notices" on public.notices for select using (true);
create policy "Admin manage notices" on public.notices for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read symbols" on public.traffic_symbols for select using (true);
create policy "Admin manage symbols" on public.traffic_symbols for all using (public.is_admin()) with check (public.is_admin());

create policy "Public read offline_maps" on public.offline_maps for select using (true);
create policy "Admin manage offline_maps" on public.offline_maps for all using (public.is_admin()) with check (public.is_admin());

-- Community Posts & Chat: Public read, authenticated insert, owner/admin delete
create policy "Public read posts" on public.community_posts for select using (true);
create policy "Auth insert posts" on public.community_posts for insert with check (auth.uid() is not null);
create policy "Owner or admin delete posts" on public.community_posts for delete using (auth.uid() = user_id or public.is_admin());

create policy "Public read chats" on public.chat_messages for select using (true);
create policy "Auth insert chats" on public.chat_messages for insert with check (auth.uid() is not null);
create policy "Owner or admin delete chats" on public.chat_messages for delete using (auth.uid() = user_id or public.is_admin());

-- Favorites: strict owner access
create policy "Owner read favorites" on public.favorites for select using (auth.uid() = user_id);
create policy "Owner manage favorites" on public.favorites for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- =============================================================================
-- EXPLICIT DATA API GRANTS (Required on new Supabase projects)
-- RLS policies above still enforce row-level security.
-- =============================================================================
grant usage on schema public to anon, authenticated;

-- Public read access for educational content
grant select on public.videos, public.pdf_books, public.notices, public.traffic_symbols, public.offline_maps, public.community_posts, public.chat_messages to anon, authenticated;

-- Authenticated write access (enforced by RLS)
grant select, insert, update on public.profiles to authenticated;
grant insert, update, delete on public.videos, public.pdf_books, public.notices, public.traffic_symbols, public.offline_maps to authenticated;
grant insert, delete on public.community_posts, public.chat_messages to authenticated;
grant select, insert, update, delete on public.favorites to authenticated;

-- =============================================================================
-- SUPABASE STORAGE BUCKET FOR ADMIN DIRECT UPLOADS (Videos, Images, PDFs, Maps)
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('traffic-media', 'traffic-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read traffic-media" on storage.objects;
create policy "Public read traffic-media"
  on storage.objects for select
  using (bucket_id = 'traffic-media');

drop policy if exists "Admin upload traffic-media" on storage.objects;
create policy "Admin upload traffic-media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'traffic-media' and public.is_admin());

drop policy if exists "Admin update traffic-media" on storage.objects;
create policy "Admin update traffic-media"
  on storage.objects for update to authenticated
  using (bucket_id = 'traffic-media' and public.is_admin());

drop policy if exists "Admin delete traffic-media" on storage.objects;
create policy "Admin delete traffic-media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'traffic-media' and public.is_admin());

-- =============================================================================
-- USER AVATARS BUCKET (Compressed ~7 KB/user profile photos for millions of users)
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users upload own avatar" on storage.objects;
create policy "Users upload own avatar"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users update own avatar" on storage.objects;
create policy "Users update own avatar"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
