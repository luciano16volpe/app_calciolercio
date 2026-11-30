// LEGA WRAPPED · aggregazione: dalle partite della stagione alle righe per giocatore.
// Solo logica pura: nessun DOM, nessun Supabase.
import { hasScore } from '../matches';
import { seasonOf, type Season } from '../seasons';
import { normalizeTeam, playerKey, validVote } from '../stats';
import type { Dataset, Match } from '../types';

export type Outcome = 'W' | 'L' | 'D';

/** Una presenza valida: partita conclusa con risultato, giocatore in una delle due squadre. */
export interface Appearance {
  matchId: string;
  date: string;
  /** Posizione della partita nella stagione (0 = la prima). */
  index: number;
  team: 'A' | 'B';
  result: Outcome;
  goalsFor: number;
  goalsAgainst: number;
  /** null = nessuna pagella per questa presenza (dato sconosciuto, non zero). */
  vote: number | null;
  g: number | null;
  a: number | null;
  m: number | null;
  ag: number | null;
  rs: number | null;
  /** Titolo post-partita dei votanti, se assegnato. */
  title: string;
}

export interface SeasonMatch {
  id: string;
  date: string;
  index: number;
  scoreA: number;
  scoreB: number;
  teamA: string[];
  teamB: string[];
}

export interface PlayerLine {
  key: string;
  /** Id del giocatore in Rosa (null per i vecchi nomi senza scheda). */
  id: string | null;
  name: string;
  apps: Appearance[];
  /** Partite della stagione durante l'appartenenza alla lega (null se non determinabile). */
  eligible: number | null;
  /** Indici delle partite della stagione giocabili dal giocatore (dalla sua prima presenza in lega). */
  firstEligibleIndex: number | null;
}

const num = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '') return null;
  const n = parseInt(String(value), 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const byDate = (a: { date?: string; id: string }, b: { date?: string; id: string }) =>
  (a.date ?? '').localeCompare(b.date ?? '') || a.id.localeCompare(b.id);

/** Partite valide della stagione: con data della stagione e risultato ufficiale, in ordine cronologico stabile. */
export function seasonMatches(data: Dataset, season: Season): SeasonMatch[] {
  const keyOf = (team: Match['teamA']) => normalizeTeam(team).map((p) => playerKey(data.players, p.id, p.name).key);
  return data.matches
    .filter((m) => seasonOf(m.date)?.key === season.key && hasScore(m))
    .sort(byDate)
    .map((m, index) => ({
      id: m.id, date: m.date ?? '', index,
      scoreA: parseInt(String(m.scoreA), 10), scoreB: parseInt(String(m.scoreB), 10),
      teamA: [...new Set(keyOf(m.teamA))], teamB: [...new Set(keyOf(m.teamB))],
    }));
}

/**
 * Righe per giocatore. Il perimetro comprende chi ha giocato nella stagione e chi è in Rosa
 * avendo già giocato nella lega prima della fine della stagione (iscrizione accertata dalla storia).
 * L'appartenenza inizia con la prima presenza in lega: le partite precedenti non sono assenze.
 */
export function playerLines(data: Dataset, season: Season, matches: SeasonMatch[], rosterIds?: string[]): PlayerLine[] {
  const firstDate = new Map<string, string>();
  for (const m of [...data.matches].filter(hasScore).sort(byDate)) {
    for (const p of [...normalizeTeam(m.teamA), ...normalizeTeam(m.teamB)]) {
      const { key } = playerKey(data.players, p.id, p.name);
      if (!firstDate.has(key) && m.date) firstDate.set(key, m.date);
    }
  }
  const ratingOf = new Map<string, Dataset['ratings'][number]>();
  for (const r of data.ratings) ratingOf.set(`${r.matchId}|${playerKey(data.players, r.playerId, r.player).key}`, r);
  const lines = new Map<string, PlayerLine>();
  const nameOf = (key: string) => data.players.find((p) => p.id === key)?.name ?? key.replace(/^name:/, '');
  const ensure = (key: string): PlayerLine => {
    let line = lines.get(key);
    if (!line) {
      line = { key, id: data.players.some((p) => p.id === key) ? key : null, name: nameOf(key), apps: [], eligible: null, firstEligibleIndex: null };
      lines.set(key, line);
    }
    return line;
  };
  for (const m of matches) {
    for (const team of ['A', 'B'] as const) {
      for (const key of team === 'A' ? m.teamA : m.teamB) {
        const goalsFor = team === 'A' ? m.scoreA : m.scoreB;
        const goalsAgainst = team === 'A' ? m.scoreB : m.scoreA;
        const r = ratingOf.get(`${m.id}|${key}`);
        ensure(key).apps.push({
          matchId: m.id, date: m.date, index: m.index, team,
          result: goalsFor > goalsAgainst ? 'W' : goalsFor < goalsAgainst ? 'L' : 'D',
          goalsFor, goalsAgainst,
          vote: r ? validVote(r.rating) : null,
          g: r ? num(r.goals) ?? 0 : null, a: r ? num(r.assist) ?? 0 : null, m: r ? num(r.meta) ?? 0 : null,
          ag: r ? num(r.autogol) ?? 0 : null, rs: r ? num(r.rigoriSbagliati) ?? 0 : null,
          title: typeof r?.communityTitle === 'string' ? r.communityTitle.trim() : '',
        });
      }
    }
  }
  for (const id of rosterIds ?? []) {
    const first = firstDate.get(id);
    if (first && first <= season.end) ensure(id);
  }
  for (const line of lines.values()) {
    const first = firstDate.get(line.key);
    if (!first) continue;
    const from = matches.findIndex((m) => m.date >= first);
    line.firstEligibleIndex = from < 0 ? null : from;
    line.eligible = from < 0 ? 0 : matches.length - from;
  }
  return [...lines.values()].sort((a, b) => a.name.localeCompare(b.name, 'it'));
}

/** Numeri per giocatore usati da premi, menzioni e schede. Medie e percentuali null se non calcolabili. */
export interface PlayerNumbers {
  P: number;
  NV: number;
  votes: number[];
  MV: number | null;
  best: number | null;
  worst: number | null;
  G: number; A: number; M: number; AG: number; RS: number;
  /** true se ogni presenza ha la pagella (contatori certi). */
  complete: boolean;
  W: number; L: number; D: number;
  WR: number | null;
  E: number | null;
  PR: number | null;
  sd: number | null;
  halves: { first: number; second: number; delta: number } | null;
  slope: number | null;
}

export const mean = (xs: number[]): number | null => xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null;

export function playerNumbers(line: PlayerLine): PlayerNumbers {
  const apps = line.apps;
  const votes = apps.flatMap((a) => a.vote === null ? [] : [a.vote]);
  const sum = (pick: (a: Appearance) => number | null) => apps.reduce((s, a) => s + (pick(a) ?? 0), 0);
  const MV = mean(votes);
  const W = apps.filter((a) => a.result === 'W').length;
  const L = apps.filter((a) => a.result === 'L').length;
  const D = apps.filter((a) => a.result === 'D').length;
  const half = Math.floor(votes.length / 2);
  const first = mean(votes.slice(0, half));
  const second = mean(votes.slice(votes.length - half));
  return {
    P: apps.length, NV: votes.length, votes, MV,
    best: votes.length ? Math.max(...votes) : null,
    worst: votes.length ? Math.min(...votes) : null,
    G: sum((a) => a.g), A: sum((a) => a.a), M: sum((a) => a.m), AG: sum((a) => a.ag), RS: sum((a) => a.rs),
    complete: apps.every((a) => a.g !== null),
    W, L, D,
    WR: apps.length ? W / apps.length : null,
    E: line.eligible,
    PR: line.eligible ? apps.length / line.eligible : null,
    sd: MV === null ? null : Math.sqrt(votes.reduce((s, v) => s + (v - MV) ** 2, 0) / votes.length),
    halves: half > 0 && first !== null && second !== null ? { first, second, delta: second - first } : null,
    slope: regressionSlope(votes),
  };
}

/** Pendenza dei voti rispetto all'indice cronologico della presenza con voto (minimi quadrati). */
export function regressionSlope(votes: number[]): number | null {
  const n = votes.length;
  if (n < 2) return null;
  const mx = (n - 1) / 2;
  const my = votes.reduce((s, v) => s + v, 0) / n;
  let num = 0, den = 0;
  votes.forEach((v, i) => { num += (i - mx) * (v - my); den += (i - mx) ** 2; });
  return den ? num / den : null;
}

/** Serie più lunga di elementi consecutivi che soddisfano la condizione. */
export function longestRun<T>(items: T[], ok: (item: T) => boolean): number {
  let best = 0, run = 0;
  for (const item of items) { run = ok(item) ? run + 1 : 0; best = Math.max(best, run); }
  return best;
}
