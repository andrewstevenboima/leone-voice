-- Leone Voice database. Paste into Supabase > SQL Editor and run once.
-- Safe to run again.
create table if not exists public.editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,90}$'),
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (category in ('news','culture','voices')),
  body text not null check (char_length(body) <= 40000),
  photo text not null default '', photo_caption text not null default '',
  audio text not null default '', video text not null default '', author text not null default 'Leone Voice',
  status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists posts_newest on public.posts (published_at desc);
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  is_live boolean not null default false, live_since timestamptz,
  show_title text not null default '', youtube_live text not null default '', facebook_live text not null default '', tiktok_live text not null default '',
  youtube_channel text not null default '',
  facebook_page text not null default '', tiktok_handle text not null default '',
  next_show text not null default ''
);
insert into public.settings (id) values (1) on conflict do nothing;
create table if not exists public.tips (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(message) between 10 and 5000),
  place text not null default '' check (char_length(place) <= 120),
  name text not null default '' check (char_length(name) <= 120),
  contact text not null default '' check (char_length(contact) <= 200),
  created_at timestamptz not null default now()
);

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.editors where user_id = (select auth.uid())) $$;

alter table public.editors  enable row level security;  -- no rules: only the dashboard can change it
alter table public.posts    enable row level security;
alter table public.settings enable row level security;
alter table public.tips     enable row level security;

revoke all on public.editors, public.posts, public.settings, public.tips from anon, authenticated;
grant select on public.posts, public.settings to anon, authenticated;
grant insert, update, delete on public.posts to authenticated;
grant update on public.settings to authenticated;
grant insert (message, place, name, contact) on public.tips to anon, authenticated;
grant select, delete on public.tips to authenticated;
grant execute on function public.is_editor() to anon, authenticated;

drop policy if exists "read published" on public.posts;
create policy "read published" on public.posts for select using (status = 'published' or (select public.is_editor()));
drop policy if exists "editors write" on public.posts;
create policy "editors write" on public.posts for all to authenticated using ((select public.is_editor())) with check ((select public.is_editor()));
drop policy if exists "read settings" on public.settings;
create policy "read settings" on public.settings for select using (true);
drop policy if exists "editors set" on public.settings;
create policy "editors set" on public.settings for update to authenticated using ((select public.is_editor())) with check ((select public.is_editor()));
drop policy if exists "anyone sends" on public.tips;
create policy "anyone sends" on public.tips for insert with check (true);
drop policy if exists "editors read tips" on public.tips;
create policy "editors read tips" on public.tips for select to authenticated using ((select public.is_editor()));
drop policy if exists "editors delete tips" on public.tips;
create policy "editors delete tips" on public.tips for delete to authenticated using ((select public.is_editor()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 26214400, array['image/jpeg','audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','video/mp4','video/quicktime','video/webm']) on conflict (id) do nothing;
drop policy if exists "editors upload media" on storage.objects;
create policy "editors upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_editor()));
