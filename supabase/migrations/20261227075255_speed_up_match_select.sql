-- is_match_member() / is_game_member() take a per-row argument, so the SELECT
-- policies ran a SECURITY DEFINER function once for every row read. Look up
-- the ids the session can read once per query instead. The visible rows are
-- unchanged. Write policies touch few rows and keep the per-row helpers.

create or replace function private.member_match_ids()
returns setof uuid
language sql
stable
security definer
set search_path to ''
rows 200
as $function$
  select m.id
  from public.matches m
  where m.created_by = (select public.current_profile_id())
  union
  select mp.match_id
  from public.match_players mp
  where mp.player_id = (select public.current_profile_id());
$function$;

create or replace function private.member_game_ids()
returns setof uuid
language sql
stable
security definer
set search_path to ''
rows 2000
as $function$
  select g.id
  from public.games g
  where g.match_id in (select private.member_match_ids());
$function$;

revoke all on function private.member_match_ids() from public;
revoke all on function private.member_game_ids() from public;
grant execute on function private.member_match_ids() to authenticated;
grant execute on function private.member_game_ids() to authenticated;

-- INSERT ... RETURNING cannot see the new row through member_match_ids(),
-- so creators are still matched on the row's own created_by.
alter policy "Users can select their own matches"
  on public.matches
  using (
    created_by = (select public.current_profile_id())
    or id in (select private.member_match_ids())
  );

alter policy "Users can select players of their matches"
  on public.match_players
  using (match_id in (select private.member_match_ids()));

alter policy "Users can select games of their matches"
  on public.games
  using (match_id in (select private.member_match_ids()));

alter policy "Users can select rules of their matches"
  on public.rules
  using (match_id in (select private.member_match_ids()));

alter policy "Users can select scores of their games"
  on public.game_players
  using (game_id in (select private.member_game_ids()));

-- Lets the match list read newest first and stop at its limit, instead of
-- building every match before sorting.
create index if not exists matches_created_at_idx
  on public.matches (created_at desc);
