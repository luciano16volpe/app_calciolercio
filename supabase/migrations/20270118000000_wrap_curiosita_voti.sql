-- Curiosità stagionali sui voti espressi dal giocatore collegato all'account.
-- Solo sondaggi finalizzati; stessi permessi dei dettagli voto: Premium o admin.
create function public.player_wrap_vote_insights(
  p_league uuid, p_player uuid, p_start date, p_end date
) returns jsonb language plpgsql stable security definer set search_path=public as $$
declare voter uuid; result jsonb;
begin
  if auth.uid() is null
    or not exists(select 1 from league_members lm where lm.league_id=p_league and lm.user_id=auth.uid())
    or not (public.has_premium(auth.uid()) or public.is_league_admin(p_league))
    or p_start is null or p_end is null or p_start>p_end then
    return null;
  end if;
  select p.user_id into voter from players p
    where p.id=p_player and exists (
      select 1 from match_players mp join matches m on m.id=mp.match_id
      where mp.player_id=p.id and m.league_id=p_league and m.date between p_start and p_end
    );
  if voter is null then return null; end if;

  with compared as (
    select cv.match_id, cv.target_player_id, cv.rating, peers.average_rating
    from community_votes cv
      join matches m on m.id=cv.match_id
      join community_vote_settings settings on settings.match_id=cv.match_id and settings.finalized_at is not null
      join lateral (
        select avg(peer_vote.rating) as average_rating from community_votes peer_vote
        where peer_vote.match_id=cv.match_id and peer_vote.target_player_id=cv.target_player_id
          and peer_vote.voter_user_id<>voter
      ) peers on peers.average_rating is not null
    where cv.voter_user_id=voter and m.league_id=p_league
      and m.date between p_start and p_end
  ), targets as (
    select c.target_player_id, count(*)::integer as votes,
      round(avg(c.rating-c.average_rating),2) as delta,
      round(100.0*count(*) filter(where c.rating>c.average_rating)/count(*))::integer as percent_above,
      round(100.0*count(*) filter(where c.rating<c.average_rating)/count(*))::integer as percent_below
    from compared c group by c.target_player_id having count(*)>=2
  )
  select jsonb_build_object(
    'rated_matches', (select count(distinct match_id) from compared),
    'favored', (select jsonb_build_object('name',p.name,'votes',t.votes,'delta',t.delta,'percent',t.percent_above)
      from targets t join players p on p.id=t.target_player_id where t.delta>0
      order by t.delta desc,t.votes desc,p.name limit 1),
    'penalized', (select jsonb_build_object('name',p.name,'votes',t.votes,'delta',t.delta,'percent',t.percent_below)
      from targets t join players p on p.id=t.target_player_id where t.delta<0
      order by t.delta asc,t.votes desc,p.name limit 1)
  ) into result;
  return result;
end $$;
revoke all on function public.player_wrap_vote_insights(uuid,uuid,date,date) from public,anon;
grant execute on function public.player_wrap_vote_insights(uuid,uuid,date,date) to authenticated;
