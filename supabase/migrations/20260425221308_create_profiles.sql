create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Melodex user',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_display_name_length check (char_length(trim(display_name)) between 1 and 32)
);

insert into public.profiles (
  user_id,
  display_name,
  avatar_url
)
select
  auth_user.id,
  coalesce(
    nullif(trim(auth_user.raw_user_meta_data ->> 'username'), ''),
    nullif(trim(auth_user.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(latest_score.display_name), ''),
    nullif(trim(split_part(auth_user.email, '@', 1)), ''),
    'Melodex user'
  ),
  nullif(
    trim(
      coalesce(
        auth_user.raw_user_meta_data ->> 'avatar_url',
        auth_user.raw_user_meta_data ->> 'picture',
        latest_score.avatar_url
      )
    ),
    ''
  )
from auth.users auth_user
left join lateral (
  select
    score.display_name,
    score.avatar_url
  from public.leaderboard_scores score
  where score.user_id = auth_user.id
  order by score.updated_at desc
  limit 1
) latest_score on true
on conflict (user_id)
do update set
  display_name = excluded.display_name,
  avatar_url = excluded.avatar_url,
  updated_at = now();

create index if not exists profiles_display_name_idx
on public.profiles (display_name);

alter table public.profiles enable row level security;

drop policy if exists "Anyone can view public profiles" on public.profiles;
create policy "Anyone can view public profiles"
on public.profiles
for select
to anon, authenticated
using (true);

drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
on public.profiles
for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
on public.profiles
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

revoke insert, update, delete on public.profiles from anon;
revoke delete on public.profiles from authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
