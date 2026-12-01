-- Il Wrap considera solo i giocatori collegati a un account: questa funzione dice quali sono,
-- tra quelli della lega e quelli che vi hanno giocato. Non rivela quale account (solo sì/no),
-- come già fa players_unclaimed per «Questo sono io».
create or replace function public.league_linked_players(l uuid)
returns table (player_id uuid)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.league_visible(l) then raise exception 'Permesso negato'; end if;
  return query
    select p.id from players p
     where p.user_id is not null
       and (exists (select 1 from league_players lp where lp.league_id = l and lp.player_id = p.id)
         or exists (select 1 from match_players mp join matches m on m.id = mp.match_id where m.league_id = l and mp.player_id = p.id));
end $$;
revoke all on function public.league_linked_players(uuid) from public, anon;
grant execute on function public.league_linked_players(uuid) to authenticated;
