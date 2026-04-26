grant select, insert, update, delete on public.leaderboard_scores to service_role;
grant select, insert, update, delete on public.profiles to service_role;

grant execute on function public.submit_leaderboard_score(uuid, text, integer, integer, integer, text, text) to service_role;

grant select on public.leaderboard_scores to authenticated;
grant select on public.profiles to anon, authenticated;
