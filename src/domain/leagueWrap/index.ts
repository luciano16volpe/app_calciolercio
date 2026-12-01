// LEGA WRAPPED · motore: aggregazione → premi → record → menzioni → cerimonia.
// Calcolo deterministico sul client a partire dai dati della lega già autorizzati dalle RLS.
import { seasonOf, seasonStatus, type Season, type SeasonStatus } from '../seasons';
import type { Dataset } from '../types';
import { AWARD_DEFS, PAIR_DEFS, pairEntries, type AwardDef, type Entry, type ValueKind, type WrapContext, type WrapSection } from './awards';
import { COPY_GOALS } from './copy/goals';
import { COPY_HORRORS } from './copy/horrors';
import { COPY_PEOPLE } from './copy/people';
import { COPY_VOTES } from './copy/votes';
import type { CopyCatalog, CopySet } from './copyTypes';
import { mean, playerLines, playerNumbers, seasonMatches, type Appearance, type Outcome, type PlayerLine, type PlayerNumbers, type SeasonMatch } from './model';
import { WRAP_THRESHOLDS as T } from './thresholds';

export const WRAP_COPY: CopyCatalog = { ...COPY_GOALS, ...COPY_VOTES, ...COPY_HORRORS, ...COPY_PEOPLE };

export interface WrapWinner {
  keys: string[];
  names: string[];
  value: number;
  valueLabel: string;
  detail?: string;
  /** Record di singola partita: dove e con che esito. */
  matchId?: string;
  date?: string;
  result?: Outcome;
}

export interface RankRow { position: number; keys: string[]; names: string[]; value: number; valueLabel: string; detail?: string }

export interface WrapAward {
  id: string;
  section: WrapSection;
  title: string;
  rule: string;
  winners: WrapWinner[];
  /** Classifica essenziale (al massimo 5 righe, posizioni con ex aequo 1, 1, 3). */
  ranking: RankRow[];
  description: string;
  /** Podio inferiore con media comunque sufficiente: testo non denigratorio. */
  soft?: boolean;
}

export interface WrapMention { id: string; title: string; description: string }

export interface WrapPlayerCard {
  key: string;
  id: string | null;
  name: string;
  numbers: PlayerNumbers;
  awards: string[];
  mention: WrapMention | null;
  topTitle: string | null;
}

export interface LeagueNumbers {
  matches: number;
  players: number;
  goals: number;
  individualGoals: number;
  assist: number;
  mete: number;
  autogol: number;
  rigori: number;
  goalsPerMatch: number | null;
  voteAverage: number | null;
  mostGoals: SeasonMatch[];
  fewestGoals: SeasonMatch[];
  biggestMargin: SeasonMatch[];
  mostNegative: { match: SeasonMatch; events: number }[];
  intro: string[];
}

export interface LeagueWrap {
  leagueId: string;
  season: Season;
  status: SeasonStatus;
  /** Data di calcolo (ISO): per lo stato provvisorio. */
  computedOn: string;
  catalogVersion: number;
  numbers: LeagueNumbers;
  /** Sezioni di questa stagione: circa un terzo, a rotazione tra le stagioni. */
  sections: WrapSection[];
  /** Premi mostrati: quelli delle sezioni della stagione più quelli della cerimonia. */
  awards: WrapAward[];
  /** Tutti i premi calcolati (anche quelli non mostrati in questa stagione). */
  allAwards: WrapAward[];
  /** Record mostrati (vuoto se la sezione record non è di turno). */
  records: WrapAward[];
  /** Tutti i record calcolati. */
  allRecords: WrapAward[];
  cards: WrapPlayerCard[];
  /** Statistiche principali, sempre presenti: capocannoniere, assistman, miglior media. */
  highlights: string[];
  ceremony: string[];
  ceremonyIntro: string;
  /** Sezione coppie omessa quando non ci sono formazioni. */
  hasPairs: boolean;
}

/** Hash stabile (FNV-1a) per scegliere la variante del testo. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

export type CopyContext = Outcome | 'pos' | 'even' | 'neg' | null;

/** Sceglie una variante: stessa lega, stagione, premio, vincitori e versione → stesso testo. */
export function pickCopy(set: CopySet | undefined, seed: string, context: CopyContext, vars: Record<string, string | number> = {}): string {
  if (!set) return '';
  let list: string[];
  if (Array.isArray(set)) list = set;
  else if ('W' in set) list = set[context === 'W' || context === 'L' || context === 'D' ? context : 'W'];
  else list = set[context === 'pos' || context === 'even' || context === 'neg' ? context : 'even'];
  if (!list.length) return '';
  const text = list[hash(seed) % list.length]!;
  const filled = text.replace(/\{(\w+)\}/g, (all, name: string) => name in vars ? String(vars[name]) : all);
  return /\{\w+\}/.test(filled) ? '' : filled;
}

const it = (n: number, digits: number) => n.toFixed(digits).replace('.', ',');
export function formatValue(value: number, kind: ValueKind): string {
  if (kind === 'int') return String(Math.round(value));
  if (kind === 'pct') return `${Math.round(value * 100)}%`;
  if (kind === 'vote') return Number.isInteger(value * 2) ? it(value, 1) : it(value, 2);
  return it(value, 2);
}

/** Ranking competitivo: valori uguali stessa posizione (1, 1, 3); ordine visivo stabile per nome. */
function rank(entries: Entry[], dir: 'max' | 'min', nameOf: (k: string) => string): Array<Entry & { position: number }> {
  const sorted = [...entries].sort((a, b) => (dir === 'max' ? b.value - a.value : a.value - b.value)
    || a.keys.map(nameOf).join().localeCompare(b.keys.map(nameOf).join(), 'it'));
  let position = 0;
  return sorted.map((e, i) => {
    if (i === 0 || sorted[i - 1]!.value !== e.value) position = i + 1;
    return { ...e, position };
  });
}

const balanceOf = (n: PlayerNumbers | undefined): CopyContext => !n ? null : n.W > n.L ? 'pos' : n.W < n.L ? 'neg' : 'even';

interface Built { awards: WrapAward[]; rankings: Map<string, Array<Entry & { position: number }>> }

export function leagueWrap(data: Dataset, leagueId: string, seasonKey: string, options: { rosterIds?: string[]; today?: string; /** solo questi giocatori (collegati a un account) ricevono premi, schede e menzioni */ linkedIds?: string[] } = {}): LeagueWrap | null {
  const season = data.matches.map((m) => seasonOf(m.date)).find((s) => s?.key === seasonKey) ?? null;
  if (!season) return null;
  const today = options.today ?? new Date().toISOString().slice(0, 10);
  const matches = seasonMatches(data, season);
  const allLines = playerLines(data, season, matches, options.rosterIds);
  const linked = options.linkedIds ? new Set(options.linkedIds) : null;
  const lines = linked ? allLines.filter((l) => l.id !== null && linked.has(l.id)) : allLines;
  const nums = new Map(lines.map((l) => [l.key, playerNumbers(l)]));
  const ctx: WrapContext = { lines, nums, matches };
  const nameOf = (k: string) => lines.find((l) => l.key === k)?.name ?? k.replace(/^name:/, '');
  const seedBase = `${leagueId}|${season.key}|v${T.catalogVersion}`;

  const built: Built = { awards: [], rankings: new Map() };
  const evaluate = (def: Omit<AwardDef, 'entries'>, entries: Entry[]): WrapAward | null => {
    // Premi di conteggio: nessun vincitore se l'evento non si è mai verificato.
    const valid = def.zeroBased || def.dir === 'min' ? entries : entries.filter((e) => e.value > 0);
    if (!valid.length) return null;
    const ranked = def.multi ? valid.map((e) => ({ ...e, position: 1 })) : rank(valid, def.dir, nameOf);
    built.rankings.set(def.id, ranked);
    const top = ranked.filter((e) => e.position === 1);
    const winners: WrapWinner[] = top.map((e) => ({
      keys: e.keys, names: e.keys.map(nameOf), value: e.value, valueLabel: formatValue(e.value, def.kind), detail: e.detail,
      matchId: e.app?.matchId ?? e.match?.id, date: e.app?.date ?? e.match?.date, result: e.app?.result,
    }));
    const first = top[0]!;
    const context: CopyContext = def.copy === 'match' ? first.app?.result ?? null : def.copy === 'balance' ? balanceOf(nums.get(first.keys[0]!)) : null;
    return {
      id: def.id, section: def.section, title: def.title, rule: def.rule, winners,
      ranking: (def.multi ? [] : ranked.slice(0, 5)).map((e) => ({ position: e.position, keys: e.keys, names: e.keys.map(nameOf), value: e.value, valueLabel: formatValue(e.value, def.kind), detail: e.detail })),
      description: pickCopy(WRAP_COPY[def.id], `${seedBase}|${def.id}|${top.map((e) => e.keys.join('+')).join(',')}`, context),
    };
  };

  for (const def of AWARD_DEFS) { const a = evaluate(def, def.entries(ctx)); if (a) built.awards.push(a); }
  built.awards.push(...votePodiums(ctx, nameOf, seedBase));
  const hasPairs = matches.some((m) => m.teamA.length > 1 || m.teamB.length > 1);
  if (hasPairs) {
    const pe = pairEntries(ctx);
    for (const def of PAIR_DEFS) { const a = evaluate(def, pe[def.id] ?? []); if (a) built.awards.push(a); }
  }
  const allRecords = buildRecords(ctx, nameOf, seedBase, built.awards);
  // Ogni stagione mostra un terzo delle sezioni e della cerimonia, a rotazione: in tre stagioni escono tutte.
  const available = WRAP_SECTIONS.filter((s) => s === 'records' ? allRecords.length > 0 : built.awards.some((a) => a.section === s));
  const sections = rotate(available, season.ord, Math.max(1, Math.round(available.length / 3)));
  const ceremony = [...CEREMONY_CORE, ...rotate(CEREMONY_ROTATING.filter((id) => built.awards.some((a) => a.id === id)), season.ord, 3)]
    .filter((id) => built.awards.some((a) => a.id === id));
  const highlights = HIGHLIGHTS.filter((id) => built.awards.some((a) => a.id === id));
  const awards = built.awards.filter((a) => sections.includes(a.section) || ceremony.includes(a.id) || highlights.includes(a.id));
  const records = sections.includes('records') ? allRecords : [];
  const awardsByKey = new Map<string, string[]>();
  for (const a of awards) for (const w of a.winners) for (const k of w.keys) awardsByKey.set(k, [...(awardsByKey.get(k) ?? []), a.id]);
  const cards = lines.map((line): WrapPlayerCard => {
    const n = nums.get(line.key)!;
    const won = awardsByKey.get(line.key) ?? [];
    return {
      key: line.key, id: line.id, name: line.name, numbers: n, awards: won,
      mention: won.length ? null : mentionFor(line, n, built.rankings, `${seedBase}|${line.key}`),
      topTitle: topTitle(line.apps),
    };
  });
  return {
    leagueId, season, status: seasonStatus(season, today), computedOn: today, catalogVersion: T.catalogVersion,
    // I totali della lega (gol, assist, partite) restano quelli veri, anche con chi non ha un account.
    numbers: leagueNumbers({ ...ctx, lines: allLines }, seedBase, season.ord), sections, awards, allAwards: built.awards, records, allRecords, cards, hasPairs, highlights, ceremony,
    ceremonyIntro: pickCopy(WRAP_COPY.CEREMONY_OPEN, `${seedBase}|CEREMONY`, null),
  };
}

/** Podi della media voto (migliori e peggiori) su una sola classifica reale. */
function votePodiums(ctx: WrapContext, nameOf: (k: string) => string, seedBase: string): WrapAward[] {
  const eligible: Entry[] = ctx.lines.flatMap((l) => {
    const n = ctx.nums.get(l.key)!;
    const share = n.E ? n.NV / n.E : 1;
    return n.P >= T.minApps && n.NV >= T.minVotes && share >= T.minVoteShareForPodium && n.MV !== null
      ? [{ keys: [l.key], value: n.MV, detail: `${n.NV} voti in ${n.P} presenze` }] : [];
  });
  if (!eligible.length) return [];
  const best = rank(eligible, 'max', nameOf);
  const worst = rank(eligible, 'min', nameOf);
  const ranking = (list: typeof best) => list.slice(0, 5).map((e) => ({ position: e.position, keys: e.keys, names: e.keys.map(nameOf), value: e.value, valueLabel: formatValue(e.value, 'vote'), detail: e.detail }));
  const out: WrapAward[] = [];
  const podiumKeys = new Set<string>();
  const add = (id: string, title: string, rule: string, list: typeof best, position: number, isBin: boolean) => {
    let group = list.filter((e) => e.position === position);
    // Con pochi candidati i podi si sovrappongono: niente bidone a chi è già sul podio dei migliori.
    if (isBin) group = group.filter((e) => !podiumKeys.has(e.keys[0]!));
    if (!group.length) return;
    if (!isBin) group.forEach((e) => podiumKeys.add(e.keys[0]!));
    const soft = isBin && group.every((e) => e.value >= 6);
    const n = ctx.nums.get(group[0]!.keys[0]!);
    out.push({
      id, section: 'votes', title, rule, soft,
      winners: group.map((e) => ({ keys: e.keys, names: e.keys.map(nameOf), value: e.value, valueLabel: formatValue(e.value, 'vote'), detail: e.detail })),
      ranking: ranking(list),
      description: pickCopy(WRAP_COPY[soft ? 'BIN_SUFFICIENT' : id], `${seedBase}|${id}|${group.map((e) => e.keys[0]).join(',')}`, balanceOf(n)),
    });
  };
  const rule = `Media voto (almeno ${T.minApps} presenze, ${T.minVotes} voti e il ${T.minVoteShareForPodium * 100}% delle partite giocabili con voto).`;
  add('GOLD_BALL', 'Pallone d\'Oro', `Migliore ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`, best, 1, false);
  add('SILVER_BALL', 'Pallone d\'Argento', `Seconda ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`, best, 2, false);
  add('BRONZE_BALL', 'Pallone di Bronzo', `Terza ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`, best, 3, false);
  add('GOLD_BIN', 'Bidone d\'Oro', `Peggiore ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`, worst, 1, true);
  add('SILVER_BIN', 'Bidone d\'Argento', `Seconda peggiore ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`, worst, 2, true);
  add('BRONZE_BIN', 'Bidone di Bronzo', `Terza peggiore ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`, worst, 3, true);
  return out;
}

/** Record: riferimenti ai premi di singola partita più alcuni record di partita specifici. */
function buildRecords(ctx: WrapContext, nameOf: (k: string) => string, seedBase: string, awards: WrapAward[]): WrapAward[] {
  const refs = ['BOX_MONSTER', 'ASSIST_SINGLE', 'APOLLO', 'SABOTEUR', 'CURSED_SPOT', 'BEST_VOTE', 'WORST_VOTE']
    .flatMap((id) => awards.filter((a) => a.id === id));
  const perApp = (fn: (a: Appearance) => number | null, filter: (a: Appearance) => boolean = () => true) => ctx.lines.flatMap((l) => l.apps.filter(filter)
    .flatMap((a) => { const v = fn(a); return v === null ? [] : [{ keys: [l.key], value: v, app: a }]; }));
  const make = (id: string, title: string, rule: string, entries: Entry[], dir: 'max' | 'min', kind: ValueKind, copyMode: 'plain' | 'match', positive = true): WrapAward | null => {
    const valid = positive ? entries.filter((e) => e.value > 0) : entries;
    if (!valid.length) return null;
    const ranked = rank(valid, dir, nameOf);
    const top = ranked.filter((e) => e.position === 1);
    return {
      id, section: 'records', title, rule,
      winners: top.map((e) => ({ keys: e.keys, names: e.keys.map(nameOf), value: e.value, valueLabel: formatValue(e.value, kind), detail: e.detail, matchId: e.app?.matchId ?? e.match?.id, date: e.app?.date ?? e.match?.date, result: e.app?.result })),
      ranking: [],
      description: pickCopy(WRAP_COPY[id], `${seedBase}|${id}|${top.map((e) => `${e.keys.join('+')}@${e.app?.matchId ?? e.match?.id ?? ''}`).join(',')}`, copyMode === 'match' ? top[0]!.app?.result ?? null : null),
    };
  };
  const margin = make('REC_MARGIN', 'La goleada', 'La partita con la differenza reti più alta.',
    ctx.matches.map((m) => ({ keys: [], value: Math.abs(m.scoreA - m.scoreB), match: m, detail: `${m.scoreA}-${m.scoreB}` })), 'max', 'int', 'plain');
  const titles = new Map<string, number>();
  ctx.lines.forEach((l) => l.apps.forEach((a) => { if (a.title) titles.set(a.title, (titles.get(a.title) ?? 0) + 1); }));
  const topTitles = [...titles].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'it'));
  const titleRecord: WrapAward | null = topTitles.length ? {
    id: 'REC_TOP_TITLE', section: 'records', title: 'Il titolo più assegnato', rule: 'Il titolo post-partita dei votanti uscito più volte nella stagione.',
    winners: topTitles.filter(([, n]) => n === topTitles[0]![1]).map(([title, n]) => ({ keys: [], names: [title], value: n, valueLabel: String(n), detail: n === 1 ? 'una volta' : `${n} volte` })),
    ranking: [], description: pickCopy(WRAP_COPY.REC_TOP_TITLE, `${seedBase}|REC_TOP_TITLE|${topTitles[0]![0]}`, null),
  } : null;
  return [...refs, ...[
    margin,
    make('REC_POS_MATCH', 'Il tabellino d\'oro', 'Più gol + assist di un giocatore in una partita.', perApp((a) => a.g === null ? null : a.g + (a.a ?? 0)), 'max', 'int', 'match'),
    make('REC_NEG_MATCH', 'La serata da dimenticare', 'Più mete + autogol + rigori sbagliati di un giocatore in una partita.', perApp((a) => a.m === null ? null : a.m + (a.ag ?? 0) + (a.rs ?? 0)), 'max', 'int', 'match'),
    make('REC_BEST_IN_DEFEAT', 'Il migliore dei perdenti', 'Il voto più alto in una squadra sconfitta.', perApp((a) => a.vote, (a) => a.result === 'L'), 'max', 'vote', 'plain'),
    make('REC_WORST_IN_WIN', 'Il peggiore dei vincitori', 'Il voto più basso in una squadra vincente.', perApp((a) => a.vote, (a) => a.result === 'W'), 'min', 'vote', 'plain', false),
    titleRecord,
  ].filter((r): r is WrapAward => r !== null)];
}

/** Il titolo post-partita più frequente di un giocatore (a parità, il più recente). */
function topTitle(apps: Appearance[]): string | null {
  const count = new Map<string, number>();
  apps.forEach((a) => { if (a.title) count.set(a.title, (count.get(a.title) ?? 0) + 1); });
  let best: string | null = null, n = 0;
  [...apps].reverse().forEach((a) => { const c = a.title ? count.get(a.title)! : 0; if (c > n) { best = a.title; n = c; } });
  return best;
}

export const MENTION_TITLES: Record<string, string> = {
  MEDIOCRITY_SURVIVOR: 'Il Sopravvissuto alla Mediocrità', UNEXPRESSED_TALENT: 'Il Talento Inespresso', HONEST_WORKER: 'L\'Onesto Lavoratore',
  POLITICAL_SEVEN: 'Il Sette Politico', UNION_SIX: 'Il Sei Sindacale', ETERNAL_SECOND: 'L\'Eterno Secondo', MISTER_NOBODY: 'Il Signor Nessuno',
  SUNDAY_MAN: 'L\'Uomo della Domenica', SIDE_CHARACTER: 'Il Personaggio Secondario', UNSOLVED_MYSTERY: 'Il Mistero Irrisolto',
};

/** Menzione per chi non ha vinto premi: la più specifica tra quelle vere, in ordine fisso. */
function mentionFor(line: PlayerLine, n: PlayerNumbers, rankings: Map<string, Array<Entry & { position: number }>>, seed: string): WrapMention {
  const second = [...rankings.values()].some((list) => list.some((e) => e.position === 2 && e.keys.includes(line.key)));
  const best = n.best ?? -Infinity;
  const checks: Array<[string, boolean]> = [
    ['MEDIOCRITY_SURVIVOR', n.MV !== null && n.MV < 6 && best >= 8],
    ['UNEXPRESSED_TALENT', n.MV !== null && n.MV < 7 && best >= 8],
    ['HONEST_WORKER', n.MV !== null && n.MV >= 6 && n.NV >= T.minVotes && n.sd !== null && n.sd <= 0.5],
    ['POLITICAL_SEVEN', n.MV !== null && n.MV >= 6.75 && n.MV <= 7.25],
    ['UNION_SIX', n.MV !== null && n.MV >= 6 && n.MV < 6.25],
    ['ETERNAL_SECOND', second],
    ['MISTER_NOBODY', n.P > 0 && n.complete && n.G + n.A + n.M + n.AG + n.RS === 0],
    ['SUNDAY_MAN', n.PR !== null && n.PR > 0 && n.PR <= T.partTimeShare && n.MV !== null && n.MV >= 6],
    ['SIDE_CHARACTER', n.PR !== null && n.PR > T.partTimeShare],
  ];
  const id = checks.find(([, ok]) => ok)?.[0] ?? 'UNSOLVED_MYSTERY';
  return { id, title: MENTION_TITLES[id]!, description: pickCopy(WRAP_COPY[id], `${seed}|${id}`, null) };
}

/** Ordine delle sezioni tematiche del racconto. */
export const WRAP_SECTIONS: WrapSection[] = ['goals', 'assist', 'votes', 'trend', 'horrors', 'results', 'presence', 'pairs', 'records'];

/** Cerimonia: quattro premi sempre presenti, più tre a rotazione tra gli altri. */
/** Statistiche principali mostrate in ogni stagione, in una pagina fissa. */
export const HIGHLIGHTS = ['GOLDEN_BOOT', 'ASSIST_KING', 'GOLD_BALL'];

export const CEREMONY_CORE = ['GOLD_BALL', 'GOLD_BIN', 'GOLDEN_BOOT', 'ASSIST_KING'];
export const CEREMONY_ROTATING = ['SILVER_BALL', 'BRONZE_BALL', 'SILVER_BIN', 'BRONZE_BIN', 'PROPHET', 'DEFEATED_GLADIATOR', 'PHOENIX', 'DECLINE',
  'SWISS_WATCH', 'ROLLER_COASTER', 'WALKING_DISASTER', 'NASA', 'INFILTRATOR', 'LEAGUE_GHOST', 'LOYAL', 'GOLDEN_PAIR'];
/** Tutti i premi che possono comparire nella cerimonia. */
export const CEREMONY = [...CEREMONY_CORE, ...CEREMONY_ROTATING];

/** `count` elementi consecutivi (circolari) a partire da una posizione che avanza di stagione in stagione. */
export function rotate<T>(items: T[], seasonOrd: number, count: number): T[] {
  if (!items.length) return [];
  const n = Math.min(count, items.length);
  const start = ((seasonOrd * n) % items.length + items.length) % items.length;
  return Array.from({ length: n }, (_, i) => items[(start + i) % items.length]!);
}

function leagueNumbers(ctx: WrapContext, seedBase: string, seasonOrd: number): LeagueNumbers {
  const { matches, lines } = ctx;
  const all = lines.flatMap((l) => l.apps);
  const sum = (pick: (a: Appearance) => number | null) => all.reduce((s, a) => s + (pick(a) ?? 0), 0);
  const goalsOf = (m: SeasonMatch) => m.scoreA + m.scoreB;
  const extreme = (fn: (m: SeasonMatch) => number, dir: 1 | -1) => {
    if (!matches.length) return [];
    const target = dir === 1 ? Math.max(...matches.map(fn)) : Math.min(...matches.map(fn));
    return matches.filter((m) => fn(m) === target);
  };
  const negByMatch = matches.map((m) => ({ match: m, events: all.filter((a) => a.matchId === m.id).reduce((s, a) => s + (a.m ?? 0) + (a.ag ?? 0) + (a.rs ?? 0), 0) }));
  const maxNeg = Math.max(0, ...negByMatch.map((x) => x.events));
  const goals = matches.reduce((s, m) => s + goalsOf(m), 0);
  const players = lines.filter((l) => l.apps.length > 0).length;
  const mete = sum((a) => a.m);
  const vars = { gol: goals, partite: matches.length, mete, giocatori: players };
  return {
    matches: matches.length, players, goals, individualGoals: sum((a) => a.g), assist: sum((a) => a.a), mete,
    autogol: sum((a) => a.ag), rigori: sum((a) => a.rs),
    goalsPerMatch: matches.length ? goals / matches.length : null,
    voteAverage: mean(all.flatMap((a) => a.vote === null ? [] : [a.vote])),
    mostGoals: extreme(goalsOf, 1), fewestGoals: extreme(goalsOf, -1),
    biggestMargin: extreme((m) => Math.abs(m.scoreA - m.scoreB), 1),
    mostNegative: maxNeg > 0 ? negByMatch.filter((x) => x.events === maxNeg) : [],
    // Una sola frase d'apertura, diversa di stagione in stagione.
    intro: rotate((['INTRO_MATCHES', 'INTRO_GOALS', 'INTRO_METE', 'INTRO_PLAYERS'] as const).filter((id) => id !== 'INTRO_METE' || mete > 1), seasonOrd, 1)
      .map((id) => pickCopy(WRAP_COPY[id], `${seedBase}|${id}`, null, vars)).filter(Boolean),
  };
}
