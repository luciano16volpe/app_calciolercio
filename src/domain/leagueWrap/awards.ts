// LEGA WRAPPED · catalogo delle regole dei premi (senza testi: quelli sono in copy/).
import { longestRun, mean, type Appearance, type PlayerLine, type PlayerNumbers, type SeasonMatch } from './model';
import { WRAP_THRESHOLDS as T } from './thresholds';

export type WrapSection = 'goals' | 'assist' | 'votes' | 'trend' | 'horrors' | 'results' | 'presence' | 'pairs' | 'records';
export type CopyMode = 'plain' | 'match' | 'balance';
export type ValueKind = 'int' | 'avg' | 'pct' | 'vote';

/** Un candidato: uno o due giocatori (coppie), un valore e, per i record di partita, la presenza. */
export interface Entry {
  keys: string[];
  value: number;
  app?: Appearance;
  match?: SeasonMatch;
  /** Testo libero per il «perché», es. «8 su 10 presenze». */
  detail?: string;
}

export interface AwardDef {
  id: string;
  section: WrapSection;
  title: string;
  /** Regola in italiano semplice, mostrata in «Perché l'ha vinto». */
  rule: string;
  dir: 'max' | 'min';
  kind: ValueKind;
  copy: CopyMode;
  /** Tutti i candidati sono vincitori (Turista, Ospite Speciale…), senza classifica. */
  multi?: boolean;
  /** Premio basato su un dato pari a zero: niente controllo «almeno un evento». */
  zeroBased?: boolean;
  entries: (ctx: WrapContext) => Entry[];
}

export interface WrapContext {
  lines: PlayerLine[];
  nums: Map<string, PlayerNumbers>;
  matches: SeasonMatch[];
}

const per = (ctx: WrapContext, fn: (n: PlayerNumbers, line: PlayerLine) => number | null | undefined | false, detail?: (n: PlayerNumbers) => string): Entry[] =>
  ctx.lines.flatMap((line) => {
    const n = ctx.nums.get(line.key)!;
    const value = fn(n, line);
    return typeof value === 'number' && Number.isFinite(value) ? [{ keys: [line.key], value, detail: detail?.(n) }] : [];
  });

const perApp = (ctx: WrapContext, fn: (a: Appearance) => number | null): Entry[] =>
  ctx.lines.flatMap((line) => line.apps.flatMap((app) => {
    const value = fn(app);
    return value === null || !Number.isFinite(value) ? [] : [{ keys: [line.key], value, app }];
  }));

const ord = (n: PlayerNumbers) => n.P >= T.minApps;
const ordVotes = (n: PlayerNumbers) => n.P >= T.minApps && n.NV >= T.minVotes;
const sumIn = (line: PlayerLine, result: Appearance['result'], pick: (a: Appearance) => number | null) =>
  line.apps.filter((a) => a.result === result).reduce((s, a) => s + (pick(a) ?? 0), 0);
const countApps = (line: PlayerLine, ok: (a: Appearance) => boolean) => line.apps.filter(ok).length;
const votesIn = (line: PlayerLine, result: Appearance['result']) =>
  line.apps.filter((a) => a.result === result && a.vote !== null).map((a) => a.vote as number);
const diffs = (votes: number[]) => votes.slice(1).map((v, i) => v - votes[i]!);
const share = (n: PlayerNumbers, ok: (v: number) => boolean) => n.NV ? n.votes.filter(ok).length / n.NV : null;
const ofP = (n: PlayerNumbers) => `${n.P} presenze`;

/** Media gol per presenza nella seconda metà meno la prima (presenze con pagella). */
function goalHalves(line: PlayerLine): number | null {
  const goals = line.apps.flatMap((a) => a.g === null ? [] : [a.g]);
  const half = Math.floor(goals.length / 2);
  if (goals.length < T.minVotesTrend || !half) return null;
  return (mean(goals.slice(goals.length - half)) ?? 0) - (mean(goals.slice(0, half)) ?? 0);
}

/** Serie più lunga di partite consecutive della stagione con presenza, dalla prima giocabile. */
function presenceRun(line: PlayerLine, matches: SeasonMatch[]): number {
  if (line.firstEligibleIndex === null) return 0;
  const played = new Set(line.apps.map((a) => a.index));
  return longestRun(matches.slice(line.firstEligibleIndex), (m) => played.has(m.index));
}

/** Più lunga assenza (partite saltate) tra due presenze consecutive. */
function longestGap(line: PlayerLine): number {
  const idx = line.apps.map((a) => a.index).sort((a, b) => a - b);
  return idx.slice(1).reduce((best, i, k) => Math.max(best, i - idx[k]! - 1), 0);
}

export const AWARD_DEFS: AwardDef[] = [
  // ---- Marcatori ----
  { id: 'GOLDEN_BOOT', section: 'goals', title: 'Scarpa d\'Oro', rule: 'Più gol in stagione.', dir: 'max', kind: 'int', copy: 'balance',
    entries: (c) => per(c, (n) => n.G, ofP) },
  { id: 'SNIPER', section: 'goals', title: 'Il Cecchino', rule: `Migliore media gol per presenza (almeno ${T.minApps} presenze).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => ord(n) && n.G > 0 && n.G / n.P, (n) => `${n.G} gol in ${n.P} presenze`) },
  { id: 'BOX_MONSTER', section: 'goals', title: 'Il Mostro d\'Area', rule: 'Più gol in una sola partita.', dir: 'max', kind: 'int', copy: 'match',
    entries: (c) => perApp(c, (a) => a.g) },
  { id: 'GOAL_STREAK', section: 'goals', title: 'Il Bomber Serial Killer', rule: 'Più presenze consecutive con almeno un gol.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = longestRun(l.apps, (a) => (a.g ?? 0) >= 1); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'GOAL_FACTORY', section: 'goals', title: 'La Fabbrica dei Gol', rule: 'Più partite con almeno tre gol.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => countApps(l, (a) => (a.g ?? 0) >= 3)) },
  { id: 'LOST_CAUSE_SCORER', section: 'goals', title: 'Il Bomber delle Cause Perse', rule: 'Più gol nelle sconfitte.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => sumIn(l, 'L', (a) => a.g)) },
  { id: 'WINNING_SCORER', section: 'goals', title: 'Il Cannoniere Vincente', rule: 'Più gol nelle vittorie.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => sumIn(l, 'W', (a) => a.g)) },
  { id: 'BLANKS', section: 'goals', title: 'Il Bomber a Salve', rule: `Media gol per presenza più bassa tra chi ha segnato (almeno ${T.minApps} presenze).`, dir: 'min', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => ord(n) && n.complete && n.G > 0 && n.G / n.P, (n) => `${n.G} gol in ${n.P} presenze`) },
  { id: 'GOAL_VIRGIN', section: 'goals', title: 'Il Vergine del Gol', rule: `Zero gol con più presenze (almeno ${T.minApps}).`, dir: 'max', kind: 'int', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => ord(n) && n.complete && n.G === 0 && n.P) },
  { id: 'SCORER_AWAKENING', section: 'goals', title: 'Il Risveglio del Bomber', rule: `Media gol cresciuta di almeno ${T.minHalfDelta} a partita tra prima e seconda metà delle sue presenze.`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (_n, l) => { const d = goalHalves(l); return d !== null && d >= T.minHalfDelta && d; }) },
  // ---- Assist ----
  { id: 'ASSIST_KING', section: 'assist', title: 'Assistman dell\'Anno', rule: 'Più assist in stagione.', dir: 'max', kind: 'int', copy: 'balance',
    entries: (c) => per(c, (n) => n.A, ofP) },
  { id: 'ASSIST_RATE', section: 'assist', title: 'Amazon Prime', rule: `Migliore media assist per presenza (almeno ${T.minApps} presenze).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => ord(n) && n.A > 0 && n.A / n.P, (n) => `${n.A} assist in ${n.P} presenze`) },
  { id: 'ASSIST_SINGLE', section: 'assist', title: 'Babbo Natale', rule: 'Più assist in una sola partita.', dir: 'max', kind: 'int', copy: 'match',
    entries: (c) => perApp(c, (a) => a.a) },
  { id: 'GENEROUS', section: 'assist', title: 'Il Generoso', rule: 'Più assist che gol, con la differenza maggiore (almeno 5 assist).', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.A >= 5 && n.A > n.G && n.A - n.G, (n) => `${n.A} assist, ${n.G} gol`) },
  { id: 'ASSIST_STREAK', section: 'assist', title: 'Il Regista', rule: 'Più presenze consecutive con almeno un assist.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = longestRun(l.apps, (a) => (a.a ?? 0) >= 1); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'ALTRUIST', section: 'assist', title: 'L\'Altruista', rule: 'Più assist senza segnare nemmeno un gol.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.complete && n.G === 0 && n.A) },
  { id: 'ASSIST_IN_DEFEAT', section: 'assist', title: 'Il Servo della Gleba', rule: 'Più assist nelle sconfitte.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => sumIn(l, 'L', (a) => a.a)) },
  { id: 'STINGY', section: 'assist', title: 'Il Tirchio', rule: `Zero assist con più presenze (almeno ${T.minApps}).`, dir: 'max', kind: 'int', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => ord(n) && n.complete && n.A === 0 && n.P) },
  { id: 'SWISS_KNIFE', section: 'assist', title: 'Il Coltellino Svizzero', rule: 'Il miglior equilibrio tra gol e assist (il più alto dei due valori minori).', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => Math.min(n.G, n.A), (n) => `${n.G} gol, ${n.A} assist`) },
  { id: 'GOAL_ENTREPRENEUR', section: 'assist', title: 'L\'Imprenditore del Gol', rule: 'Più gol più assist.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.G + n.A, (n) => `${n.G} gol, ${n.A} assist`) },
  // ---- Pagelle (i podi della media sono calcolati a parte) ----
  { id: 'BEST_VOTE', section: 'votes', title: 'Il Dio del Calcetto', rule: 'Il voto più alto della stagione in una partita.', dir: 'max', kind: 'vote', copy: 'match', zeroBased: true,
    entries: (c) => perApp(c, (a) => a.vote) },
  { id: 'WORST_VOTE', section: 'votes', title: 'Il Disastro Nucleare', rule: 'Il voto più basso della stagione in una partita.', dir: 'min', kind: 'vote', copy: 'match',
    entries: (c) => perApp(c, (a) => a.vote) },
  { id: 'PROFESSIONAL', section: 'votes', title: 'Il Professionista', rule: `Più alta quota di voti da 7 in su (almeno ${T.minVotes} voti).`, dir: 'max', kind: 'pct', copy: 'plain',
    entries: (c) => per(c, (n) => ordVotes(n) && share(n, (v) => v >= 7)) },
  { id: 'CIVIL_SERVANT', section: 'votes', title: 'Il Dipendente Statale', rule: `Più alta quota di voti tra 6 e 6,5 escluso (almeno ${T.minVotes} voti).`, dir: 'max', kind: 'pct', copy: 'plain',
    entries: (c) => per(c, (n) => ordVotes(n) && share(n, (v) => v >= 6 && v < 6.5)) },
  { id: 'FAILED', section: 'votes', title: 'Il Bocciato', rule: 'Più voti insufficienti (sotto il 6).', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.votes.filter((v) => v < 6).length, (n) => `su ${n.NV} voti`) },
  { id: 'NEVER_JOY', section: 'votes', title: 'Il Mai Una Gioia', rule: `Più alta quota di insufficienze (almeno ${T.minVotes} voti).`, dir: 'max', kind: 'pct', copy: 'plain',
    entries: (c) => per(c, (n) => ordVotes(n) && share(n, (v) => v < 6)) },
  { id: 'FLAWLESS', section: 'votes', title: 'L\'Infallibile', rule: `Nessuna insufficienza, con più voti (almeno ${T.minVotes}).`, dir: 'max', kind: 'int', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => ordVotes(n) && n.votes.every((v) => v >= 6) && n.NV) },
  { id: 'OCCASIONAL_STAR', section: 'votes', title: 'Il Fenomeno Occasionale', rule: `Miglior voto più lontano sopra la propria media (almeno ${T.minVotes} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => ordVotes(n) && n.best !== null && n.MV !== null && n.best - n.MV) },
  { id: 'CHAMPION_ON_HOLIDAY', section: 'votes', title: 'Il Campione in Ferie', rule: `Peggior voto più lontano sotto la propria media (almeno ${T.minVotes} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => ordVotes(n) && n.worst !== null && n.MV !== null && n.MV - n.worst) },
  // ---- Andamento ----
  { id: 'ROLLER_COASTER', section: 'trend', title: 'Le Montagne Russe', rule: `Voti più variabili: deviazione standard più alta (almeno ${T.minVotesVariability} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesVariability && n.sd) },
  { id: 'SWISS_WATCH', section: 'trend', title: 'L\'Orologio Svizzero', rule: `Voti più costanti: deviazione standard più bassa (almeno ${T.minVotesVariability} voti).`, dir: 'min', kind: 'avg', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => n.NV >= T.minVotesVariability && n.sd) },
  { id: 'YO_YO', section: 'trend', title: 'L\'Effetto Yo-Yo', rule: `Più alta differenza media tra un voto e il successivo (almeno ${T.minVotesVariability} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesVariability && mean(diffs(n.votes).map(Math.abs))) },
  { id: 'TWO_FACES', section: 'trend', title: 'Il Doppio Volto', rule: 'Più passaggi diretti tra un voto sotto il 6 e uno da 7,5 in su (in entrambe le direzioni).', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesVariability && n.votes.slice(1).filter((v, i) => { const p = n.votes[i]!; return (p < 6 && v >= 7.5) || (p >= 7.5 && v < 6); }).length) },
  { id: 'PHOENIX', section: 'trend', title: 'L\'Araba Fenice', rule: `Media della seconda metà più alta della prima di almeno ${T.minHalfDelta} (almeno ${T.minVotesTrend} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesTrend && n.halves !== null && n.halves.delta >= T.minHalfDelta && n.halves.delta) },
  { id: 'DECLINE', section: 'trend', title: 'Il Declino', rule: `Media della seconda metà più bassa della prima di almeno ${T.minHalfDelta} (almeno ${T.minVotesTrend} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesTrend && n.halves !== null && -n.halves.delta >= T.minHalfDelta && -n.halves.delta) },
  { id: 'STABLE_TO_STARS', section: 'trend', title: 'Dalle Stalle alle Stelle', rule: `Il salto in su più grande tra due voti consecutivi (almeno ${T.minJump} punto).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => { const d = Math.max(...diffs(n.votes), -Infinity); return n.NV >= T.minVotesConsecutive && d >= T.minJump && d; }) },
  { id: 'STARS_TO_STABLE', section: 'trend', title: 'Dalle Stelle alle Stalle', rule: `Il crollo più grande tra due voti consecutivi (almeno ${T.minJump} punto).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => { const d = -Math.min(...diffs(n.votes), Infinity); return n.NV >= T.minVotesConsecutive && d >= T.minJump && d; }) },
  { id: 'TERMINATOR', section: 'trend', title: 'Il Terminator', rule: 'La serie più lunga di voti da 8 in su (una presenza senza voto interrompe la serie).', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = longestRun(l.apps, (a) => a.vote !== null && a.vote >= 8); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'ENDLESS_CRISIS', section: 'trend', title: 'La Crisi Infinita', rule: 'La serie più lunga di voti sotto il 6 (una presenza senza voto interrompe la serie).', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = longestRun(l.apps, (a) => a.vote !== null && a.vote < 6); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'DIESEL', section: 'trend', title: 'Il Diesel', rule: `Miglioramento tra le due metà con seconda metà da 7 in su (almeno ${T.minVotesTrend} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesTrend && n.halves !== null && n.halves.delta >= T.minHalfDelta && n.halves.second >= 7 && n.halves.delta) },
  { id: 'BLOWN_ENGINE', section: 'trend', title: 'Il Motore Fuso', rule: `Peggioramento tra le due metà con seconda metà sotto il 6 (almeno ${T.minVotesTrend} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesTrend && n.halves !== null && -n.halves.delta >= T.minHalfDelta && n.halves.second < 6 && -n.halves.delta) },
  { id: 'BENJAMIN_BUTTON', section: 'trend', title: 'Il Benjamin Button', rule: `Voti in crescita costante: pendenza di almeno +${T.minSlope} a presenza (almeno ${T.minVotesTrend} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesTrend && n.slope !== null && n.slope >= T.minSlope && n.slope) },
  { id: 'TITANIC', section: 'trend', title: 'Il Titanic', rule: `Voti in calo costante: pendenza di almeno −${T.minSlope} a presenza (almeno ${T.minVotesTrend} voti).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => n.NV >= T.minVotesTrend && n.slope !== null && -n.slope >= T.minSlope && -n.slope) },
  // ---- Museo degli orrori ----
  { id: 'NASA', section: 'horrors', title: 'La NASA', rule: 'Più mete (palloni spediti in cielo).', dir: 'max', kind: 'int', copy: 'plain', entries: (c) => per(c, (n) => n.M, ofP) },
  { id: 'SPACEX', section: 'horrors', title: 'SpaceX', rule: `Più mete per presenza (almeno ${T.minApps} presenze).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => ord(n) && n.M > 0 && n.M / n.P, (n) => `${n.M} mete in ${n.P} presenze`) },
  { id: 'APOLLO', section: 'horrors', title: 'Il Programma Apollo', rule: 'Più mete in una sola partita.', dir: 'max', kind: 'int', copy: 'match', entries: (c) => perApp(c, (a) => a.m) },
  { id: 'SIX_NATIONS', section: 'horrors', title: 'Il Re del Sei Nazioni', rule: 'Più mete che gol, con la differenza maggiore.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.M - n.G, (n) => `${n.M} mete, ${n.G} gol`) },
  { id: 'PIGEON_TERROR', section: 'horrors', title: 'Il Terrore dei Piccioni', rule: 'Più partite con almeno una meta.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => countApps(l, (a) => (a.m ?? 0) >= 1)) },
  { id: 'BLIND_SNIPER', section: 'horrors', title: 'Il Cecchino Bendato', rule: 'Più mete senza segnare nemmeno un gol.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.complete && n.G === 0 && n.M) },
  { id: 'TROJAN_HORSE', section: 'horrors', title: 'Il Cavallo di Troia', rule: 'Più autogol.', dir: 'max', kind: 'int', copy: 'plain', entries: (c) => per(c, (n) => n.AG, ofP) },
  { id: 'INFILTRATOR', section: 'horrors', title: 'L\'Agente Infiltrato', rule: `Più autogol per presenza (almeno ${T.minApps} presenze).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (n) => ord(n) && n.AG > 0 && n.AG / n.P, (n) => `${n.AG} autogol in ${n.P} presenze`) },
  { id: 'SABOTEUR', section: 'horrors', title: 'Il Sabotatore', rule: 'Più autogol in una sola partita.', dir: 'max', kind: 'int', copy: 'match', entries: (c) => perApp(c, (a) => a.ag) },
  { id: 'FRIENDLY_FIRE', section: 'horrors', title: 'Il Fuoco Amico', rule: 'Più autogol nelle sconfitte.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => sumIn(l, 'L', (a) => a.ag)) },
  { id: 'BAGGIO', section: 'horrors', title: 'Baggio \'94', rule: 'Più rigori sbagliati.', dir: 'max', kind: 'int', copy: 'plain', entries: (c) => per(c, (n) => n.RS, ofP) },
  { id: 'CURSED_SPOT', section: 'horrors', title: 'Il Dischetto Maledetto', rule: 'Più rigori sbagliati in una sola partita.', dir: 'max', kind: 'int', copy: 'match', entries: (c) => perApp(c, (a) => a.rs) },
  { id: 'REPEAT_OFFENDER', section: 'horrors', title: 'Il Recidivo', rule: 'Più partite con almeno un rigore sbagliato.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => countApps(l, (a) => (a.rs ?? 0) >= 1)) },
  { id: 'WALKING_DISASTER', section: 'horrors', title: 'Il Disastro Ambulante', rule: 'Più eventi negativi: mete + autogol + rigori sbagliati.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.M + n.AG + n.RS, (n) => `${n.M} mete, ${n.AG} autogol, ${n.RS} rigori sbagliati`) },
  { id: 'SHAME_TREBLE', section: 'horrors', title: 'Il Triplete della Vergogna', rule: 'Più partite con almeno una meta, un autogol e un rigore sbagliato insieme.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => countApps(l, (a) => (a.m ?? 0) >= 1 && (a.ag ?? 0) >= 1 && (a.rs ?? 0) >= 1)) },
  { id: 'REVERSE_MIDAS', section: 'horrors', title: 'Il Re Mida al Contrario', rule: 'Eventi negativi (mete + autogol + rigori sbagliati) meno gol e assist: il saldo più alto.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (n) => n.M + n.AG + n.RS - n.G - n.A) },
  // ---- Risultati ----
  { id: 'WINNER', section: 'results', title: 'Il Vincente', rule: 'Più vittorie.', dir: 'max', kind: 'int', copy: 'plain', entries: (c) => per(c, (n) => n.W, ofP) },
  { id: 'KING_MIDAS', section: 'results', title: 'Re Mida', rule: `Migliore percentuale di vittorie (almeno ${T.minApps} presenze).`, dir: 'max', kind: 'pct', copy: 'plain',
    entries: (c) => per(c, (n) => ord(n) && n.W > 0 && n.WR, (n) => `${n.W} vittorie su ${n.P}`) },
  { id: 'BORN_LOSER', section: 'results', title: 'Il Perdente Nato', rule: 'Più sconfitte.', dir: 'max', kind: 'int', copy: 'plain', entries: (c) => per(c, (n) => n.L, ofP) },
  { id: 'JINX', section: 'results', title: 'Il Portasfiga', rule: `Peggiore percentuale di vittorie (almeno ${T.minApps} presenze).`, dir: 'min', kind: 'pct', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => ord(n) && n.WR, (n) => `${n.W} vittorie su ${n.P}`) },
  { id: 'PROPHET', section: 'results', title: 'Il Profeta in Patria', rule: `Migliore media voto nelle vittorie (almeno ${T.minVotesInOutcome} voti).`, dir: 'max', kind: 'vote', copy: 'plain',
    entries: (c) => per(c, (_n, l) => { const v = votesIn(l, 'W'); return v.length >= T.minVotesInOutcome && mean(v); }) },
  { id: 'DEFEATED_GLADIATOR', section: 'results', title: 'Il Gladiatore Sconfitto', rule: `Migliore media voto nelle sconfitte (almeno ${T.minVotesInOutcome} voti).`, dir: 'max', kind: 'vote', copy: 'plain',
    entries: (c) => per(c, (_n, l) => { const v = votesIn(l, 'L'); return v.length >= T.minVotesInOutcome && mean(v); }) },
  { id: 'MARTYR', section: 'results', title: 'Il Martire', rule: `Media voto nelle sconfitte più alta che nelle vittorie (almeno ${T.minVotesPerOutcome} voti per gruppo).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (_n, l) => { const w = votesIn(l, 'W'), lo = votesIn(l, 'L'); if (w.length < T.minVotesPerOutcome || lo.length < T.minVotesPerOutcome) return null; const d = mean(lo)! - mean(w)!; return d > 0 && d; }) },
  { id: 'LUXURY_PASSENGER', section: 'results', title: 'Il Passeggero di Lusso', rule: 'Più vittorie con un voto sotto il 6.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => countApps(l, (a) => a.result === 'W' && a.vote !== null && a.vote < 6)) },
  { id: 'DRAGGER', section: 'results', title: 'Il Trascinatore', rule: 'Più vittorie con un voto da 8 in su.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => countApps(l, (a) => a.result === 'W' && a.vote !== null && a.vote >= 8)) },
  { id: 'DEADWEIGHT', section: 'results', title: 'La Zavorra', rule: 'Più sconfitte con un voto sotto il 6.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => countApps(l, (a) => a.result === 'L' && a.vote !== null && a.vote < 6)) },
  { id: 'INVINCIBLE', section: 'results', title: 'L\'Invincibile', rule: 'La serie più lunga di presenze senza sconfitte.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = longestRun(l.apps, (a) => a.result !== 'L'); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'CURSED', section: 'results', title: 'Il Maledetto', rule: 'La serie più lunga di sconfitte consecutive.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = longestRun(l.apps, (a) => a.result === 'L'); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'SURVIVOR', section: 'results', title: 'Il Sopravvissuto', rule: 'La serie più lunga di vittorie consecutive.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = longestRun(l.apps, (a) => a.result === 'W'); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'SERIAL_DRAWER', section: 'results', title: 'Il Pareggiatore Seriale', rule: 'Più pareggi.', dir: 'max', kind: 'int', copy: 'plain', entries: (c) => per(c, (n) => n.D, ofP) },
  { id: 'GLORYLESS_BOMBER', section: 'results', title: 'Il Bomber Senza Gloria', rule: `Migliore media di gol + assist nelle sconfitte (almeno ${T.minAppsInDefeat} sconfitte con pagella).`, dir: 'max', kind: 'avg', copy: 'plain',
    entries: (c) => per(c, (_n, l) => { const lost = l.apps.filter((a) => a.result === 'L' && a.g !== null); return lost.length >= T.minAppsInDefeat && mean(lost.map((a) => (a.g ?? 0) + (a.a ?? 0))); }) },
  // ---- Presenze ----
  { id: 'VETERAN', section: 'presence', title: 'Il Veterano', rule: 'Più presenze.', dir: 'max', kind: 'int', copy: 'plain', entries: (c) => per(c, (n) => n.P) },
  { id: 'LOYAL', section: 'presence', title: 'Il Fedelissimo', rule: `Più alta quota di presenze sulle partite giocabili da quando è nella lega (almeno ${T.minApps} partite giocabili).`, dir: 'max', kind: 'pct', copy: 'plain',
    entries: (c) => per(c, (n) => n.P > 0 && (n.E ?? 0) >= T.minApps && n.PR, (n) => `${n.P} su ${n.E}`) },
  { id: 'FIELD_EMPLOYEE', section: 'presence', title: 'Il Dipendente del Campo', rule: 'Presente a tutte le partite giocabili.', dir: 'max', kind: 'int', copy: 'plain', multi: true,
    entries: (c) => per(c, (n) => n.E !== null && n.E > 0 && n.P === n.E && n.P) },
  { id: 'STAKHANOVITE', section: 'presence', title: 'Lo Stakanovista', rule: 'La serie più lunga di partite consecutive della lega con presenza.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => c.lines.flatMap((l) => { const v = presenceRun(l, c.matches); return v >= T.minStreak ? [{ keys: [l.key], value: v }] : []; }) },
  { id: 'TOURIST', section: 'presence', title: 'Il Turista', rule: `Presente al massimo al ${T.touristShare * 100}% delle partite giocabili.`, dir: 'max', kind: 'pct', copy: 'plain', multi: true,
    entries: (c) => per(c, (n) => n.PR !== null && n.P > 0 && n.PR <= T.touristShare && n.PR, (n) => `${n.P} su ${n.E}`) },
  { id: 'SPECIAL_GUEST', section: 'presence', title: 'L\'Ospite Speciale', rule: 'Una sola presenza.', dir: 'max', kind: 'int', copy: 'plain', multi: true, entries: (c) => per(c, (n) => n.P === 1 && 1) },
  { id: 'EXTRA', section: 'presence', title: 'La Comparsa', rule: 'Due presenze.', dir: 'max', kind: 'int', copy: 'plain', multi: true, entries: (c) => per(c, (n) => n.P === 2 && 2) },
  { id: 'DESAPARECIDO', section: 'presence', title: 'Il Desaparecido', rule: 'La pausa più lunga (partite saltate) tra due presenze, poi il ritorno come Figliol Prodigo.', dir: 'max', kind: 'int', copy: 'plain',
    entries: (c) => per(c, (_n, l) => longestGap(l)) },
  { id: 'LEAGUE_GHOST', section: 'presence', title: 'Il Fantasma della Lega', rule: 'Nella lega, ma nessuna presenza in stagione.', dir: 'max', kind: 'int', copy: 'plain', multi: true, zeroBased: true,
    entries: (c) => per(c, (n) => n.P === 0 && n.E !== null && n.E > 0 && 0) },
  { id: 'CAMEO_OF_YEAR', section: 'presence', title: 'Il Cammeo dell\'Anno', rule: `Miglior voto singolo tra chi ha da 1 a ${T.cameoMaxApps} presenze.`, dir: 'max', kind: 'vote', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => n.P >= 1 && n.P <= T.cameoMaxApps && n.best) },
  { id: 'DISASTROUS_CAMEO', section: 'presence', title: 'Il Cameo Disastroso', rule: `Peggior voto singolo tra chi ha da 1 a ${T.cameoMaxApps} presenze.`, dir: 'min', kind: 'vote', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => n.P >= 1 && n.P <= T.cameoMaxApps && n.worst) },
  { id: 'FIXED_TERM_TALENT', section: 'presence', title: 'Il Talento a Tempo Determinato', rule: `Migliore media tra chi ha meno di ${T.minVotes} voti.`, dir: 'max', kind: 'vote', copy: 'plain', zeroBased: true,
    entries: (c) => per(c, (n) => n.NV >= 1 && n.NV < T.minVotes && n.MV, (n) => `${n.NV} voti`) },
  { id: 'PART_TIME', section: 'presence', title: 'Il Part-Time', rule: `Presente tra il ${T.touristShare * 100}% e il ${T.partTimeShare * 100}% delle partite giocabili.`, dir: 'max', kind: 'pct', copy: 'plain', multi: true,
    entries: (c) => per(c, (n) => n.PR !== null && n.PR > T.touristShare && n.PR <= T.partTimeShare && n.PR, (n) => `${n.P} su ${n.E}`) },
];

export const PAIR_DEFS: Array<Omit<AwardDef, 'entries'>> = [
  { id: 'GOLDEN_PAIR', section: 'pairs', title: 'La Coppia d\'Oro', rule: `Migliore percentuale di vittorie insieme (almeno ${T.minPairMatches} partite).`, dir: 'max', kind: 'pct', copy: 'plain' },
  { id: 'PERFECT_MARRIAGE', section: 'pairs', title: 'Il Matrimonio Perfetto', rule: 'Più vittorie nella stessa squadra.', dir: 'max', kind: 'int', copy: 'plain' },
  { id: 'BONNIE_CLYDE', section: 'pairs', title: 'Bonnie e Clyde', rule: 'Più gol segnati in due nelle partite giocate insieme.', dir: 'max', kind: 'int', copy: 'plain' },
  { id: 'COMMON_LAW', section: 'pairs', title: 'La Coppia di Fatto', rule: 'Più partite nella stessa squadra.', dir: 'max', kind: 'int', copy: 'plain' },
  { id: 'NEEDED_DIVORCE', section: 'pairs', title: 'Il Divorzio Necessario', rule: `Più alta percentuale di sconfitte insieme (almeno ${T.minPairMatches} partite).`, dir: 'max', kind: 'pct', copy: 'plain' },
  { id: 'TWO_DISASTERS', section: 'pairs', title: 'I Due Disastri', rule: `Peggiore media dei voti dei due giocando insieme (almeno ${T.minPairMatches} partite con entrambi i voti).`, dir: 'min', kind: 'vote', copy: 'plain' },
  { id: 'SWORN_ENEMIES', section: 'pairs', title: 'Nemici Giurati', rule: 'La coppia che si è affrontata più volte.', dir: 'max', kind: 'int', copy: 'plain' },
  { id: 'NEMESIS', section: 'pairs', title: 'La Nemesi', rule: `Più alta percentuale di vittorie contro lo stesso avversario (almeno ${T.minPairMatches} incontri).`, dir: 'max', kind: 'pct', copy: 'plain' },
  { id: 'REGULAR_CUSTOMER', section: 'pairs', title: 'Il Cliente Abituale', rule: 'Più sconfitte contro lo stesso avversario.', dir: 'max', kind: 'int', copy: 'plain' },
];

/** Candidati dei premi di coppia, calcolati solo dalle formazioni effettive. */
export function pairEntries(ctx: WrapContext): Record<string, Entry[]> {
  const appOf = new Map<string, Appearance>();
  ctx.lines.forEach((l) => l.apps.forEach((a) => appOf.set(`${a.matchId}|${l.key}`, a)));
  type Mate = { n: number; w: number; l: number; goals: number; both: number[] };
  const mates = new Map<string, Mate>();
  const rivals = new Map<string, { n: number; w: number; l: number }>();
  for (const m of ctx.matches) {
    for (const team of [m.teamA, m.teamB]) {
      for (let i = 0; i < team.length; i++) for (let j = i + 1; j < team.length; j++) {
        const [x, y] = [team[i]!, team[j]!].sort();
        const ax = appOf.get(`${m.id}|${x}`), ay = appOf.get(`${m.id}|${y}`);
        if (!ax || !ay) continue;
        const rec = mates.get(`${x}|${y}`) ?? { n: 0, w: 0, l: 0, goals: 0, both: [] };
        rec.n++;
        if (ax.result === 'W') rec.w++;
        if (ax.result === 'L') rec.l++;
        rec.goals += (ax.g ?? 0) + (ay.g ?? 0);
        if (ax.vote !== null && ay.vote !== null) rec.both.push((ax.vote + ay.vote) / 2);
        mates.set(`${x}|${y}`, rec);
      }
    }
    for (const x of m.teamA) for (const y of m.teamB) {
      for (const [p, q] of [[x, y], [y, x]] as const) {
        const ap = appOf.get(`${m.id}|${p}`);
        if (!ap || !appOf.has(`${m.id}|${q}`)) continue;
        const rec = rivals.get(`${p}|${q}`) ?? { n: 0, w: 0, l: 0 };
        rec.n++;
        if (ap.result === 'W') rec.w++;
        if (ap.result === 'L') rec.l++;
        rivals.set(`${p}|${q}`, rec);
      }
    }
  }
  const mateList = [...mates].map(([k, v]) => ({ keys: k.split('|'), ...v }));
  const rivalList = [...rivals].map(([k, v]) => ({ keys: k.split('|'), ...v }));
  const out = <R extends { keys: string[] }>(list: R[], fn: (r: R) => number | false, detail?: (r: R) => string): Entry[] =>
    list.flatMap((r) => { const v = fn(r); return typeof v === 'number' && Number.isFinite(v) ? [{ keys: r.keys, value: v, detail: detail?.(r) }] : []; });
  const min = T.minPairMatches;
  return {
    GOLDEN_PAIR: out(mateList, (r) => r.n >= min && r.w > 0 && r.w / r.n, (r) => `${r.w} vittorie su ${r.n}`),
    PERFECT_MARRIAGE: out(mateList, (r) => r.w, (r) => `su ${r.n} partite insieme`),
    BONNIE_CLYDE: out(mateList, (r) => r.goals, (r) => `in ${r.n} partite insieme`),
    COMMON_LAW: out(mateList, (r) => r.n),
    NEEDED_DIVORCE: out(mateList, (r) => r.n >= min && r.l > 0 && r.l / r.n, (r) => `${r.l} sconfitte su ${r.n}`),
    TWO_DISASTERS: out(mateList, (r) => r.both.length >= min && mean(r.both)!, (r) => `${r.both.length} partite con entrambi i voti`),
    SWORN_ENEMIES: out(rivalList.filter((r) => r.keys[0]! < r.keys[1]!), (r) => r.n),
    NEMESIS: out(rivalList, (r) => r.n >= min && r.w > 0 && r.w / r.n, (r) => `${r.w} vittorie su ${r.n} incontri`),
    REGULAR_CUSTOMER: out(rivalList, (r) => r.l, (r) => `su ${r.n} incontri`),
  };
}
