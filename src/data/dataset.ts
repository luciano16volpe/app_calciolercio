// Dal database ai dati che usa la logica (src/domain): rosa, partite con le squadre, pagelle.
// Funzione pura: non parla con Supabase, riceve le righe già lette.
import type { Dataset, Match, Player, Rating } from '../domain/types';
import { formatTime } from '../domain/format';
import type { Database } from './types';

type Tables = Database['public']['Tables'];

export interface DbRows {
  players: Pick<Tables['players']['Row'], 'id' | 'name' | 'roles' | 'stats'>[];
  matches: (Pick<Tables['matches']['Row'], 'id' | 'date' | 'notes' | 'score_a' | 'score_b' | 'pred' | 'pred_rank'> & Partial<Pick<Tables['matches']['Row'], 'play_time' | 'place' | 'place_lat' | 'place_lng' | 'place_url' | 'ratings_skipped' | 'betting_enabled' | 'goalkeeper_ids' | 'stats_confirmed'>>)[];
  matchPlayers: (Pick<
    Tables['match_players']['Row'],
    'match_id' | 'player_id' | 'team' | 'position' | 'rating' | 'goals' | 'assist' | 'autogol' | 'meta' | 'rigori_sbagliati'
  > & Partial<Pick<Tables['match_players']['Row'], 'titolo' | 'descrizione' | 'editor_rating' | 'community_title' | 'community_description'>> & { has_text?: boolean }
  )[];
}

/**
 * Righe del database → `Dataset`. Le squadre sono in ordine di posto; le pagelle sono quelle dei giocatori
 * che hanno almeno un voto, un gol/assist/… o un titolo/descrizione (come nel foglio Google, dove una pagella
 * esiste solo se è stata compilata); i risultati vuoti restano `null`.
 */
export function dbToDataset(rows: DbRows): Dataset {
  const players: Player[] = rows.players.map((p) => ({
    id: p.id,
    name: p.name,
    roles: p.roles,
    stats: p.stats,
  }));
  const nameOf = new Map(players.map((p) => [p.id, p.name]));

  const mpByMatch = new Map<string, DbRows['matchPlayers']>();
  for (const mp of rows.matchPlayers) (mpByMatch.get(mp.match_id) ?? mpByMatch.set(mp.match_id, []).get(mp.match_id)!).push(mp);

  const matches: Match[] = [];
  const ratings: Rating[] = [];
  // ordine stabile: per data, poi per id
  const sorted = [...rows.matches].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  for (const m of sorted) {
    const list = (mpByMatch.get(m.id) ?? []).slice().sort((a, b) => a.position - b.position);
    const team = (t: string) => list.filter((x) => x.team === t).map((x) => ({ id: x.player_id, name: nameOf.get(x.player_id) ?? '' }));
    matches.push({
      id: m.id,
      date: m.date,
      notes: m.notes ?? '',
      time: formatTime(m.play_time),
      place: m.place ?? '',
      placeLat: m.place_lat ?? null,
      placeLng: m.place_lng ?? null,
      placeUrl: m.place_url ?? null,
      ratingsSkipped: m.ratings_skipped === true,
      statsConfirmed: m.stats_confirmed === true,
      bettingEnabled: m.betting_enabled !== false,
      goalkeeperIds: m.goalkeeper_ids ?? [],
      teamA: team('A'),
      teamB: team('B'),
      scoreA: m.score_a,
      scoreB: m.score_b,
      pred: m.pred,
      predRank: m.pred_rank,
    });
    for (const x of list) {
      const hasData = x.rating != null || x.editor_rating != null || x.goals || x.assist || x.autogol || x.meta || x.rigori_sbagliati || x.titolo || x.descrizione || x.has_text || x.community_title;
      if (!hasData) continue;
      ratings.push({
        matchId: m.id,
        player: nameOf.get(x.player_id) ?? '',
        playerId: x.player_id,
        rating: x.rating,
        editorRating: x.editor_rating ?? null,
        communityTitle: x.community_title ?? null,
        communityDescription: x.community_description ?? null,
        notes: x.descrizione ?? '',
        hasText: x.has_text ?? !!(String(x.titolo ?? '').trim() || String(x.descrizione ?? '').trim()),
        goals: x.goals,
        autogol: x.autogol,
        meta: x.meta,
        assist: x.assist,
        rigoriSbagliati: x.rigori_sbagliati,
        titolo: x.titolo ?? '',
      });
    }
  }
  return { players, matches, ratings };
}
