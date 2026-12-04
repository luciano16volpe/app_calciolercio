import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../app/auth';
import { supabase } from './supabase';
import type { Json } from './types';

export interface CommunityVoteState {
  enabled: boolean;
  is_open: boolean;
  finalized: boolean;
  open_until: string | null;
  can_activate: boolean;
  can_vote: boolean;
  /** solo l'admin della lega, finché la votazione è aperta */
  can_close: boolean;
  /** solo l'admin, finché la votazione è aperta e ha una scadenza: sposta la chiusura di 4 ore */
  can_postpone: boolean;
  /** ore di posticipo già aggiunte dall'admin */
  postponed_hours: number;
  /** solo l'admin: la votazione è chiusa (o scaduta) e si può riaprire */
  can_reopen: boolean;
  /** riaperta dall'admin: nessuna scadenza, la chiude lui */
  reopened: boolean;
  closed_early_at: string | null;
  closed_early_by_name: string | null;
  has_premium: boolean;
  my_player_id: string | null;
  my_votes: Record<string, number>;
}

export interface CommunityVoteDetail {
  voter_name: string;
  target_name: string;
  rating: number;
}

export interface CommunityVoteProgress {
  eligible: number;
  voted: number;
  remaining: number;
  /** solo admin: chi ancora manca (premium=false: non può votare senza Premium) */
  missing?: { name: string; premium: boolean }[];
  /** solo admin: chi non può votare e perché */
  cannot_vote?: { name: string; reason: string }[];
}

export interface CommunityVoteDisagreement {
  player_id: string;
  dispersion: number;
  votes: number;
}

export function useCommunityVoteDisagreement(matchId: string, finalized: boolean) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['community-vote-disagreement', matchId, user?.id],
    enabled: !!user && !!matchId && finalized,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('community_vote_disagreement', { p_match: matchId });
      if (error) throw error;
      return data as CommunityVoteDisagreement | null;
    },
  });
}

export const communityVoteKey = (matchId: string, userId?: string) => ['community-vote', matchId, userId] as const;
export const communityVoteProgressKey = (matchId: string, userId?: string) => ['community-vote-progress', matchId, userId] as const;

export function useCommunityVoteState(matchId: string) {
  const { user } = useAuth();
  return useQuery({
    queryKey: communityVoteKey(matchId, user?.id),
    enabled: !!user && !!matchId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('community_vote_state', { p_match: matchId });
      if (error) throw error;
      return data as CommunityVoteState | null;
    },
    staleTime: 0,
    refetchInterval: 60_000,
  });
}

export function useCommunityVoteProgress(matchId: string, isOpen: boolean, enabled = true) {
  const { user } = useAuth();
  return useQuery({
    queryKey: communityVoteProgressKey(matchId, user?.id),
    enabled: !!user && !!matchId && enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('community_vote_progress', { p_match: matchId });
      if (error) throw error;
      return data as unknown as CommunityVoteProgress;
    },
    staleTime: 0,
    refetchInterval: isOpen ? 15_000 : false,
  });
}

export async function enableCommunityVoting(matchId: string) {
  const { error } = await supabase.rpc('enable_community_voting', { p_match: matchId });
  if (error) throw error;
}

/** Riapre una votazione chiusa: le medie vengono ritirate e resta aperta finché l'admin non la richiude (solo admin). */
export async function reopenCommunityVoting(matchId: string) {
  const { error } = await supabase.rpc('reopen_community_voting', { p_match: matchId });
  if (error) throw error;
}

/** Chiude subito la votazione e pubblica le medie (solo admin). Un secondo tocco non fa nulla. */
export async function closeCommunityVoting(matchId: string) {
  const { error } = await supabase.rpc('close_community_voting', { p_match: matchId });
  if (error) throw error;
}

/** Sposta la chiusura della votazione di 4 ore (solo admin). Restituisce la nuova scadenza. */
export async function postponeCommunityVoting(matchId: string): Promise<string> {
  const { data, error } = await supabase.rpc('postpone_community_voting', { p_match: matchId });
  if (error) throw error;
  return data as string;
}

export async function fetchCommunityVoteDetails(matchId: string): Promise<CommunityVoteDetail[]> {
  const { data, error } = await supabase.rpc('community_vote_details', { p_match: matchId });
  if (error) throw error;
  return data as unknown as CommunityVoteDetail[];
}

export async function submitCommunityVotes(matchId: string, votes: { player_id: string; rating: number }[]) {
  const { error } = await supabase.rpc('submit_community_votes', { p_match: matchId, p_votes: votes as Json });
  if (error) throw error;
}
