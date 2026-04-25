create table if not exists public.leaderboard_scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mode text not null check (mode in ('health', 'timer')),
  score integer not null check (score >= 0),
  rounds_played integer not null check (rounds_played >= 0),
  accuracy integer not null check (accuracy >= 0 and accuracy <= 100),
  display_name text not null default 'Melodex user',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leaderboard_scores_user_mode_key unique (user_id, mode)
);

create index if not exists leaderboard_scores_mode_score_idx
on public.leaderboard_scores (mode, score desc, updated_at asc);

alter table public.leaderboard_scores enable row level security;

drop policy if exists "Authenticated users can view leaderboard scores" on public.leaderboard_scores;
create policy "Authenticated users can view leaderboard scores"
on public.leaderboard_scores
for select
to authenticated
using (true);

revoke insert, update, delete on public.leaderboard_scores from anon, authenticated;
grant select on public.leaderboard_scores to authenticated;

create or replace function public.submit_leaderboard_score(
  p_user_id uuid,
  p_mode text,
  p_score integer,
  p_rounds_played integer,
  p_accuracy integer,
  p_display_name text,
  p_avatar_url text
)
returns table (
  id uuid,
  user_id uuid,
  mode text,
  score integer,
  rounds_played integer,
  accuracy integer,
  display_name text,
  avatar_url text,
  created_at timestamptz,
  updated_at timestamptz,
  is_new_best boolean
)
language plpgsql
set search_path = public
as $$
declare
  saved_score public.leaderboard_scores%rowtype;
begin
  if p_mode not in ('health', 'timer') then
    raise exception 'Invalid leaderboard mode: %', p_mode;
  end if;

  if p_score < 0 or p_rounds_played < 0 or p_accuracy < 0 or p_accuracy > 100 then
    raise exception 'Invalid leaderboard score payload.';
  end if;

  insert into public.leaderboard_scores (
    user_id,
    mode,
    score,
    rounds_played,
    accuracy,
    display_name,
    avatar_url
  )
  values (
    p_user_id,
    p_mode,
    p_score,
    p_rounds_played,
    p_accuracy,
    coalesce(nullif(trim(p_display_name), ''), 'Melodex user'),
    nullif(trim(p_avatar_url), '')
  )
  on conflict on constraint leaderboard_scores_user_mode_key
  do update set
    score = excluded.score,
    rounds_played = excluded.rounds_played,
    accuracy = excluded.accuracy,
    display_name = excluded.display_name,
    avatar_url = excluded.avatar_url,
    updated_at = now()
  where excluded.score > leaderboard_scores.score
  returning * into saved_score;

  if found then
    return query
    select
      saved_score.id,
      saved_score.user_id,
      saved_score.mode,
      saved_score.score,
      saved_score.rounds_played,
      saved_score.accuracy,
      saved_score.display_name,
      saved_score.avatar_url,
      saved_score.created_at,
      saved_score.updated_at,
      true;

    return;
  end if;

  select *
  into saved_score
  from public.leaderboard_scores existing_score
  where existing_score.user_id = p_user_id
    and existing_score.mode = p_mode;

  return query
  select
    saved_score.id,
    saved_score.user_id,
    saved_score.mode,
    saved_score.score,
    saved_score.rounds_played,
    saved_score.accuracy,
    saved_score.display_name,
    saved_score.avatar_url,
    saved_score.created_at,
    saved_score.updated_at,
    false;
end;
$$;

revoke all on function public.submit_leaderboard_score(uuid, text, integer, integer, integer, text, text) from public;
grant execute on function public.submit_leaderboard_score(uuid, text, integer, integer, integer, text, text) to service_role;
