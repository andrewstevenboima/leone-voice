-- Leone Voice database. Paste into Supabase > SQL Editor and run once.
-- Safe to run again.
create table if not exists public.editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{1,90}$'),
  title text not null check (char_length(title) between 1 and 160),
  category text not null check (category in ('news','announcements','culture','voices')),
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

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  message text not null check (char_length(btrim(message)) between 2 and 1000),
  status text not null default 'pending' check (status in ('pending','approved')),
  created_at timestamptz not null default now()
);
create index if not exists comments_by_post on public.comments (post_id, created_at);
create table if not exists public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  visitor uuid not null,
  primary key (post_id, visitor)
);

create or replace function public.is_editor() returns boolean
language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.editors where user_id = (select auth.uid())) $$;

alter table public.editors  enable row level security;  -- no rules: only the dashboard can change it
alter table public.posts    enable row level security;
alter table public.settings enable row level security;
alter table public.tips     enable row level security;
alter table public.comments enable row level security;
alter table public.likes    enable row level security;  -- no rules: only the two functions below touch it

revoke all on public.editors, public.posts, public.settings, public.tips, public.comments, public.likes from anon, authenticated;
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

-- Comments: anyone can write one on a published post. Readers see it after an editor approves it.
grant select on public.comments to anon, authenticated;
grant insert (post_id, name, message) on public.comments to anon, authenticated;
grant update (status), delete on public.comments to authenticated;
drop policy if exists "read approved" on public.comments;
create policy "read approved" on public.comments for select using (status = 'approved' or (select public.is_editor()));
drop policy if exists "anyone comments" on public.comments;
create policy "anyone comments" on public.comments for insert
  with check (status = 'pending' and exists (select 1 from public.posts p where p.id = post_id and p.status = 'published'));
drop policy if exists "editors approve" on public.comments;
create policy "editors approve" on public.comments for update to authenticated using ((select public.is_editor())) with check ((select public.is_editor()));
drop policy if exists "editors delete comments" on public.comments;
create policy "editors delete comments" on public.comments for delete to authenticated using ((select public.is_editor()));

-- Slows down a flood: at most 20 new comments a minute on one post.
create or replace function public.comment_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.comments c where c.post_id = new.post_id and c.created_at > now() - interval '1 minute') >= 20 then
    raise exception 'Many people are commenting right now. Try again in a minute.';
  end if;
  return new;
end $$;
revoke all on function public.comment_limit() from public, anon, authenticated;
drop trigger if exists comment_limit on public.comments;
create trigger comment_limit before insert on public.comments for each row execute function public.comment_limit();

-- Likes: visitors get the total and their own answer, never the list.
create or replace function public.post_likes(post uuid, visitor uuid) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('count', count(*), 'mine', coalesce(bool_or(l.visitor = post_likes.visitor), false))
  from public.likes l join public.posts p on p.id = l.post_id and p.status = 'published' where l.post_id = post
$$;
create or replace function public.set_like(post uuid, visitor uuid, liked boolean) returns json
language plpgsql security definer set search_path = '' as $$
begin
  if liked then
    insert into public.likes (post_id, visitor) select p.id, set_like.visitor from public.posts p
      where p.id = post and p.status = 'published' and set_like.visitor is not null on conflict do nothing;
  else
    delete from public.likes l where l.post_id = post and l.visitor = set_like.visitor;
  end if;
  return public.post_likes(post, set_like.visitor);
end $$;
grant execute on function public.post_likes(uuid, uuid), public.set_like(uuid, uuid, boolean) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 26214400, array['image/jpeg','audio/mpeg','audio/mp4','audio/aac','audio/ogg','audio/wav','video/mp4','video/quicktime','video/webm']) on conflict (id) do nothing;
drop policy if exists "editors upload media" on storage.objects;
create policy "editors upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_editor()));
