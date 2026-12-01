import { alboSeasons, AWARDS, FEATS, type AlboRow } from './awards';
import { hasScore } from './matches';
import { playerPairs, type PairMate } from './pairs';
import { todayRome } from './profile';
import { getPlayerMatchResult, mvpPerf, playerKey, playerSeason, seasonStats, validVote, type PlayerSeason } from './stats';
import { previousSeason, seasonOf, type Season, type SeasonStatus } from './seasons';
import type { Dataset, Player } from './types';

export interface PlayerWrap {
  season: string;
  start: string;
  end: string;
  status: SeasonStatus;
  stats: PlayerSeason | null;
  timeline: WrapMatch[];
  pairs: { friend: PairMate | null; cursed: PairMate | null; nemesis: PairMate | null; victim: PairMate | null };
  awards: Array<{ title: string; description: string; value: string; shame: boolean }>;
  feats: Array<{ title: string; description: string; count: number }>;
}

export interface WrapMatch {
  matchId: string;
  date: string;
  result: 'W' | 'D' | 'L';
  vote: number | null;
  performance: number | null;
  goals: number;
  assist: number;
  meta: number;
  title: string;
}

/** Il voto ufficiale comprende le pagelle storiche e, per le nuove partite, il risultato del sondaggio. */
export function wrapVoteSummary(stats: PlayerSeason | null | undefined) {
  const votes = stats?.votes ?? [];
  let latest: PlayerSeason['votes'][number] | null = null;
  let best: number | null = null;
  for (const vote of votes) {
    if (!latest || vote.date > latest.date || (vote.date === latest.date && vote.matchId > latest.matchId)) latest = vote;
    if (best === null || vote.v > best) best = vote.v;
  }
  return { latest, best, average: stats?.voteAvg ?? null, count: votes.length };
}

/** Ultima stagione terminata della lega, con numeri delle sole partite giocate e premi dell'Albo. */
/** Stagione del banner: dal quinto giorno prima della fine al quinto giorno dopo. */
export function wrapBannerSeason(today = todayRome()): Season | null {
  const current = seasonOf(today);
  if (!current) return null;
  const day = (end: string, offset: number) => {
    const date = new Date(`${end}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10);
  };
  return [current, previousSeason(current)].find((season) => season && today >= day(season.end, -5) && today <= day(season.end, 5)) ?? null;
}

export function playerWrap(data: Dataset, player: Pick<Player, 'id' | 'name'>, albo: AlboRow[] = [], today = todayRome(), aliases: string[] = [], previewSeasonKey?: string, linkedIds?: string[]): PlayerWrap | null {
  const season = alboSeasons(data, albo, today).find((item) => (previewSeasonKey ? item.key === previewSeasonKey : item.status !== 'in corso') &&
    data.matches.some((match) => seasonOf(match.date)?.key === item.key && hasScore(match)));
  if (!season) return null;
  const names = new Set([playerKey(data.players, player.id, player.name).name, ...aliases]);
  const matches = data.matches.filter((match) => seasonOf(match.date)?.key === season.key && hasScore(match));
  const ids = new Set(matches.map((match) => match.id));
  const completed: Dataset = { ...data, matches, ratings: data.ratings.filter((rating) => ids.has(rating.matchId)) };
  const stats = playerSeason(completed, player, seasonStats(completed));
  const key = playerKey(data.players, player.id, player.name).key;
  const timeline = matches.flatMap((match): WrapMatch[] => {
    const result = getPlayerMatchResult(match, player.id, player.name);
    if (!result) return [];
    const rating = completed.ratings.find((row) => row.matchId === match.id && playerKey(data.players, row.playerId, row.player).key === key);
    return [{ matchId: match.id, date: match.date ?? '', result,
      vote: validVote(rating?.rating), performance: rating ? mvpPerf(rating) : null,
      goals: Number(rating?.goals) || 0, assist: Number(rating?.assist) || 0, meta: Number(rating?.meta) || 0,
      title: typeof rating?.communityTitle === 'string' ? rating.communityTitle.trim() : '' }];
  }).sort((a, b) => a.date.localeCompare(b.date) || a.matchId.localeCompare(b.matchId));
  return {
    season: season.label,
    start: season.start,
    end: season.end,
    status: season.status as SeasonStatus,
    stats,
    timeline,
    // Nelle coppie del Wrap compaiono solo i giocatori collegati a un account.
    pairs: playerPairs(completed, player, linkedIds ? new Set(linkedIds) : undefined),
    awards: season.awards.filter((award) => award.winners.some((winner) => names.has(winner) || winner.split(' & ').some((part) => names.has(part))))
      .map((award) => ({ title: award.t, description: AWARDS.find((def) => def.k === award.k)?.d ?? '', value: award.value, shame: award.shame })),
    feats: FEATS.flatMap((feat) => {
      const count = season.feats[feat.k]?.find((item) => names.has(item.name))?.count ?? 0;
      return count ? [{ title: feat.t, description: feat.d, count }] : [];
    }),
  };
}
