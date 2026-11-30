import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../app/auth';
import { validVote } from '../domain/stats';
import { supabase } from './supabase';

export interface WrapVoteBias {
  name: string;
  votes: number;
  /** Differenza media dal voto degli altri nella stessa partita. */
  delta: number;
  /** Quota dei voti sopra o sotto la media degli altri. */
  percent: number;
}

export interface WrapVoteInsights {
  rated_matches: number;
  favored: WrapVoteBias | null;
  penalized: WrapVoteBias | null;
}

export function usePlayerWrapVotes(leagueId: string, playerId: string, start: string | undefined, end: string | undefined) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['player-wrap-votes', leagueId, playerId, start, end, user?.id],
    enabled: !!user && !!leagueId && !!playerId && !!start && !!end,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('player_wrap_vote_insights', {
        p_league: leagueId, p_player: playerId, p_start: start!, p_end: end!,
      });
      if (error) throw error;
      return data as unknown as WrapVoteInsights | null;
    },
    staleTime: 5 * 60_000,
    retry: false,
  });
}

interface WrapPagellaText { matchId: string; title: string; description: string }

/** Gli ID sono in ordine cronologico. Nel Wrap compare il testo più recente per fonte. */
export function usePlayerWrapTexts(playerId: string, matchIds: string[], textVersion?: string) {
  const { user } = useAuth();
  const ids = matchIds.join(',');
  return useQuery({
    queryKey: ['player-wrap-official-texts', user?.id, playerId, textVersion, ids],
    enabled: !!user && !!playerId && matchIds.length > 0,
    queryFn: async ({ signal }) => {
      const { data, error } = await supabase.from('match_players')
        .select('match_id, rating, editor_rating, community_title, community_description, titolo, descrizione')
        .eq('player_id', playerId).in('match_id', matchIds).abortSignal(signal);
      if (error) throw error;
      const byMatch = new Map((data ?? []).map((row) => [row.match_id, row]));
      const communityTexts: WrapPagellaText[] = [];
      const editorCandidates: WrapPagellaText[] = [];
      // Dal più recente: il primo di ogni fonte è quello mostrato, il conteggio serve a scegliere la fonte più ricca.
      for (const matchId of [...matchIds].reverse()) {
        const row = byMatch.get(matchId);
        if (!row || validVote(row.rating) === null) continue;
        const communityTitle = row.community_title?.trim() ?? '';
        const communityDescription = row.community_description?.trim() ?? '';
        if (communityTitle || communityDescription) {
          communityTexts.push({ matchId, title: communityTitle, description: communityDescription });
          continue;
        }
        if (row.editor_rating !== null) continue;
        const title = row.titolo?.trim() ?? '';
        const description = row.descrizione?.trim() ?? '';
        if (title || description) editorCandidates.push({ matchId, title, description });
      }
      // Anche un sondaggio senza descrizione può aver prodotto il voto ufficiale: conta solo dove non c'era votazione.
      const polls = await Promise.all(editorCandidates.map((text) =>
        supabase.rpc('community_voting_enabled', { p_match: text.matchId }).abortSignal(signal)));
      const historicalTexts = editorCandidates.filter((_text, i) => polls[i]!.data === false && !polls[i]!.error);
      return {
        community: communityTexts[0] ?? null, communityCount: communityTexts.length,
        historical: historicalTexts[0] ?? null, historicalCount: historicalTexts.length,
      };
    },
    staleTime: 5 * 60_000,
    retry: false,
  });
}
