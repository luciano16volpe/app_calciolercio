import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../app/auth';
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

/** I titoli delle pagelle sono caricati a parte rispetto ai numeri della lega. */
export interface WrapPagellaText { communityTitle: string; communityDescription: string; editorTitle: string; editorDescription: string }

export function usePlayerWrapTexts(playerId: string, matchIds: string[], textVersion?: string) {
  const { user } = useAuth();
  const ids = matchIds.join(',');
  return useQuery({
    queryKey: ['player-wrap-texts', user?.id, playerId, textVersion, ids],
    enabled: !!user && !!playerId && matchIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase.from('match_players')
        .select('match_id, community_title, community_description, titolo, descrizione').eq('player_id', playerId).in('match_id', matchIds);
      if (error) throw error;
      return Object.fromEntries((data ?? []).map((row) => [row.match_id, {
        communityTitle: row.community_title?.trim() ?? '', communityDescription: row.community_description?.trim() ?? '',
        editorTitle: row.titolo?.trim() ?? '', editorDescription: row.descrizione?.trim() ?? '',
      }])) as Record<string, WrapPagellaText>;
    },
    staleTime: 5 * 60_000,
    retry: false,
  });
}
