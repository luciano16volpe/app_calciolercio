import { describe, expect, test } from 'vitest';
import type { Dataset, Match, Rating } from '../types';
import { AWARD_DEFS, PAIR_DEFS } from './awards';
import { CEREMONY, CEREMONY_CORE, leagueWrap, rotate, WRAP_SECTIONS, MENTION_TITLES, pickCopy, WRAP_COPY, type LeagueWrap } from './index';
import { regressionSlope } from './model';

const SEASON = '2026-AUT';
interface Line { id: string; team: 'A' | 'B'; v?: number | null; g?: number; a?: number; m?: number; ag?: number; rs?: number; noRating?: boolean }
interface Game { date: string; score: [number, number]; lines: Line[] }

function dataset(games: Game[], extraPlayers: string[] = []): Dataset {
  const ids = new Set([...games.flatMap((g) => g.lines.map((l) => l.id)), ...extraPlayers]);
  const players = [...ids].map((id) => ({ id, name: id.toUpperCase(), stats: [] }));
  const matches: Match[] = [];
  const ratings: Rating[] = [];
  games.forEach((game, i) => {
    const id = `m${String(i).padStart(2, '0')}`;
    const team = (t: 'A' | 'B') => game.lines.filter((l) => l.team === t).map((l) => ({ id: l.id, name: l.id.toUpperCase() }));
    matches.push({ id, date: game.date, scoreA: game.score[0], scoreB: game.score[1], teamA: team('A'), teamB: team('B') });
    game.lines.filter((l) => !l.noRating).forEach((l) => ratings.push({ matchId: id, playerId: l.id, player: l.id.toUpperCase(),
      rating: l.v ?? null, goals: l.g ?? 0, assist: l.a ?? 0, meta: l.m ?? 0, autogol: l.ag ?? 0, rigoriSbagliati: l.rs ?? 0 }));
  });
  return { players, matches, ratings };
}
const day = (n: number) => `2026-09-${String(n + 1).padStart(2, '0')}`;
const build = (games: Game[], roster?: string[], extra: string[] = []) =>
  leagueWrap(dataset(games, extra), 'lega-1', SEASON, { rosterIds: roster, today: '2026-12-31' })!;
const award = (w: LeagueWrap, id: string) => w.allAwards.find((a) => a.id === id) ?? w.allRecords.find((a) => a.id === id);
const winners = (w: LeagueWrap, id: string) => award(w, id)?.winners.flatMap((x) => x.keys) ?? [];

/** Stagione tipo: 6 partite con titolari fissi, un occasionale e un ospite. */
function season(): Game[] {
  return Array.from({ length: 6 }, (_, i): Game => ({
    date: day(i * 7), score: i % 3 === 2 ? [2, 2] : [3, 1],
    lines: [
      { id: 'reg1', team: 'A', v: 7 + (i % 2) * 0.5, g: i % 2 ? 2 : 1, a: 1 },
      { id: 'reg2', team: 'A', v: 6, g: 0, a: i === 0 ? 1 : 0 },
      { id: 'reg3', team: 'B', v: 5 + i * 0.5, g: 1, m: i === 1 ? 2 : 0 },
      { id: 'reg4', team: 'B', v: 6.5, a: 2 },
      ...(i < 2 ? [{ id: 'occ', team: 'B' as const, v: 6.5 }] : []),
      ...(i === 3 ? [{ id: 'guest', team: 'A' as const, v: 10 }] : []),
    ],
  }));
}

describe('LEGA WRAPPED', () => {
  test('ogni giocatore del perimetro ha un premio o una menzione, compreso chi non ha giocato', () => {
    const games = season();
    // Il fantasma ha giocato nella stagione precedente: iscrizione accertata dalla storia.
    games.unshift({ date: '2026-07-01', score: [1, 0], lines: [{ id: 'ghost', team: 'A', v: 6 }, { id: 'reg1', team: 'B', v: 6 }] });
    const w = build(games, ['reg1', 'reg2', 'reg3', 'reg4', 'occ', 'guest', 'ghost']);
    expect(w.cards.map((c) => c.key).sort()).toEqual(['ghost', 'guest', 'occ', 'reg1', 'reg2', 'reg3', 'reg4']);
    for (const card of w.cards) expect(card.awards.length > 0 || card.mention !== null, card.key).toBe(true);
    expect(winners(w, 'LEAGUE_GHOST')).toEqual(['ghost']);
    expect(w.cards.find((c) => c.key === 'ghost')!.numbers.MV).toBeNull();
  });

  test('una presenza con 10: record del voto singolo, non il Pallone d\'Oro', () => {
    const w = build(season());
    expect(winners(w, 'BEST_VOTE')).toEqual(['guest']);
    expect(winners(w, 'GOLD_BALL')).not.toContain('guest');
    expect(winners(w, 'SPECIAL_GUEST')).toEqual(['guest']);
  });

  test('parità: ex aequo con ranking competitivo 1, 1, 3', () => {
    const games: Game[] = Array.from({ length: 5 }, (_, i) => ({ date: day(i), score: [2, 1], lines: [
      { id: 'x', team: 'A', v: 7, g: 1 }, { id: 'y', team: 'A', v: 7, g: 1 }, { id: 'z', team: 'B', v: 6, g: i === 0 ? 1 : 0 }] }));
    const w = build(games);
    const boot = award(w, 'GOLDEN_BOOT')!;
    expect(boot.winners.flatMap((x) => x.keys).sort()).toEqual(['x', 'y']);
    expect(boot.ranking.map((r) => r.position)).toEqual([1, 1, 3]);
  });

  test('media voto senza voti mancanti e senza arrotondamenti intermedi', () => {
    const games: Game[] = Array.from({ length: 6 }, (_, i) => ({ date: day(i), score: [1, 0], lines: [
      { id: 'p', team: 'A', v: i === 2 ? null : [6.5, 7, 0, 7.5, 8, 6.75][i]! }, { id: 'q', team: 'B', v: 6, noRating: i === 0 }] }));
    const w = build(games);
    const p = w.cards.find((c) => c.key === 'p')!.numbers;
    expect(p.NV).toBe(5);
    expect(p.MV).toBeCloseTo((6.5 + 7 + 7.5 + 8 + 6.75) / 5, 10);
    expect(w.cards.find((c) => c.key === 'q')!.numbers.complete).toBe(false);
  });

  test('deviazione standard, metà stagione, regressione e serie interrotte da un voto mancante', () => {
    const votes = [5, 5.5, 8, 8.5, null, 8, 9, 9.5];
    const games: Game[] = votes.map((v, i) => ({ date: day(i), score: [1, 0], lines: [{ id: 'p', team: 'A', v }, { id: 'q', team: 'B', v: 6 }] }));
    const w = build(games);
    const n = w.cards.find((c) => c.key === 'p')!.numbers;
    const valid = votes.filter((v): v is number => v !== null);
    const mv = valid.reduce((s, v) => s + v, 0) / valid.length;
    expect(n.sd).toBeCloseTo(Math.sqrt(valid.reduce((s, v) => s + (v - mv) ** 2, 0) / valid.length), 10);
    // 7 voti: prime 3 e ultime 3, il voto centrale escluso.
    expect(n.halves!.first).toBeCloseTo((5 + 5.5 + 8) / 3, 10);
    expect(n.halves!.second).toBeCloseTo((8 + 9 + 9.5) / 3, 10);
    expect(regressionSlope([1, 2, 3])).toBeCloseTo(1, 10);
    // La serie di voti ≥ 8 è interrotta dalla presenza senza voto: 2 e poi 3.
    expect(award(w, 'TERMINATOR')!.winners[0]!.value).toBe(3);
    expect(winners(w, 'PHOENIX')).toEqual(['p']);
    expect(winners(w, 'BENJAMIN_BUTTON')).toEqual(['p']);
  });

  test('nessuna meta, autogol o rigore sbagliato: nessun vincitore fittizio', () => {
    const games: Game[] = Array.from({ length: 5 }, (_, i) => ({ date: day(i), score: [2, 1], lines: [{ id: 'x', team: 'A', v: 7, g: 2 }, { id: 'y', team: 'B', v: 6, g: 1 }] }));
    const w = build(games);
    for (const id of ['NASA', 'APOLLO', 'TROJAN_HORSE', 'SABOTEUR', 'BAGGIO', 'CURSED_SPOT', 'WALKING_DISASTER', 'SHAME_TREBLE', 'REC_NEG_MATCH']) expect(award(w, id), id).toBeUndefined();
  });

  test('5 gol e 5 assist in una sconfitta: testo del ramo sconfitta', () => {
    const games: Game[] = [{ date: day(0), score: [5, 6], lines: [{ id: 'star', team: 'A', v: 9, g: 5, a: 5 }, { id: 'b', team: 'B', v: 7, g: 6 }] }];
    const w = build(games);
    const record = award(w, 'REC_POS_MATCH')!;
    expect(record.winners[0]!.result).toBe('L');
    expect((WRAP_COPY.REC_POS_MATCH as { L: string[] }).L).toContain(record.description);
  });

  test('vittoria con insufficienza: passeggero di lusso, mai trascinatore', () => {
    const games: Game[] = Array.from({ length: 3 }, (_, i) => ({ date: day(i), score: [3, 0], lines: [{ id: 'lazy', team: 'A', v: 5 }, { id: 'top', team: 'A', v: 8.5 }, { id: 'c', team: 'B', v: 6 }] }));
    const w = build(games);
    expect(winners(w, 'LUXURY_PASSENGER')).toEqual(['lazy']);
    expect(winners(w, 'DRAGGER')).toEqual(['top']);
  });

  test('iscritto a stagione avanzata: le partite precedenti non sono assenze', () => {
    const games: Game[] = Array.from({ length: 10 }, (_, i) => ({ date: day(i), score: [1, 0], lines: [
      { id: 'old', team: 'A', v: 6 }, ...(i >= 8 ? [{ id: 'late', team: 'B' as const, v: 6 }] : [])] }));
    const w = build(games);
    const late = w.cards.find((c) => c.key === 'late')!.numbers;
    expect(late.E).toBe(2);
    expect(late.PR).toBe(1);
    expect(winners(w, 'TOURIST')).not.toContain('late');
    expect(winners(w, 'FIELD_EMPLOYEE').sort()).toEqual(['late', 'old']);
  });

  test('stagione assente o partite senza risultato, nessun NaN o Infinity', () => {
    expect(leagueWrap({ players: [], matches: [], ratings: [] }, 'l', SEASON)).toBeNull();
    const data = dataset([{ date: day(0), score: [1, 0], lines: [{ id: 'x', team: 'A', v: 6 }] }]);
    data.matches.push({ id: 'senza', date: day(1), scoreA: null, scoreB: null, teamA: [{ id: 'x', name: 'X' }], teamB: [] });
    const w = leagueWrap(data, 'l', SEASON, { today: '2026-10-01' })!;
    expect(w.status).toBe('in corso');
    expect(w.numbers.matches).toBe(1);
    expect(JSON.stringify(w)).not.toMatch(/NaN|Infinity|null,"valueLabel"/);
  });

  test('coppie non duplicate e soglia minima rispettata', () => {
    const games: Game[] = Array.from({ length: 5 }, (_, i) => ({ date: day(i), score: [2, 0], lines: [
      { id: 'a', team: 'A', v: 7, g: 1 }, { id: 'b', team: 'A', v: 7, g: 1 }, { id: 'c', team: 'B', v: 6 }, { id: 'd', team: 'B', v: 6 }] }));
    const w = build(games);
    const common = award(w, 'COMMON_LAW')!;
    expect(common.winners.map((x) => x.keys.join('+')).sort()).toEqual(['a+b', 'c+d']);
    expect(winners(w, 'GOLDEN_PAIR').sort()).toEqual(['a', 'b']);
    const four = build(games.slice(0, 4));
    expect(award(four, 'GOLDEN_PAIR')).toBeUndefined();
    const solo = build([{ date: day(0), score: [1, 0], lines: [{ id: 'a', team: 'A', v: 6 }, { id: 'c', team: 'B', v: 6 }] }]);
    expect(solo.hasPairs).toBe(false);
  });

  test('catalogo dei testi: 5 varianti per ramo, al massimo 20 parole, nessun segnaposto residuo', () => {
    const ids = [...AWARD_DEFS.map((d) => d.id), ...PAIR_DEFS.map((d) => d.id), 'GOLD_BALL', 'SILVER_BALL', 'BRONZE_BALL', 'GOLD_BIN', 'SILVER_BIN', 'BRONZE_BIN', 'BIN_SUFFICIENT',
      'REC_MARGIN', 'REC_POS_MATCH', 'REC_NEG_MATCH', 'REC_BEST_IN_DEFEAT', 'REC_WORST_IN_WIN', 'REC_TOP_TITLE', 'CEREMONY_OPEN',
      'INTRO_GOALS', 'INTRO_MATCHES', 'INTRO_METE', 'INTRO_PLAYERS', ...Object.keys(MENTION_TITLES)];
    for (const id of ids) {
      const set = WRAP_COPY[id];
      expect(set, id).toBeDefined();
      const branches = Array.isArray(set) ? [set] : Object.values(set!);
      for (const list of branches) {
        expect(list.length, id).toBeGreaterThanOrEqual(5);
        for (const text of list) {
          const filled = text.replace(/\{\w+\}/g, '123');
          expect(filled.trim().split(/\s+/).length, `${id}: ${text}`).toBeLessThanOrEqual(20);
          if (!id.startsWith('INTRO_')) expect(text, id).not.toMatch(/[{}]/);
        }
      }
    }
    expect(CEREMONY.every((id) => ids.includes(id))).toBe(true);
    expect(pickCopy(['Testo {mancante}'], 'seme', null)).toBe('');
  });

  test('scelta stabile, calcolo idempotente e dati di partenza intatti', () => {
    const data = dataset(season());
    const before = JSON.stringify(data);
    const one = leagueWrap(data, 'lega-1', SEASON, { today: '2026-12-31' });
    const two = leagueWrap(data, 'lega-1', SEASON, { today: '2026-12-31' });
    expect(two).toEqual(one);
    expect(JSON.stringify(data)).toBe(before);
    const other = leagueWrap(data, 'lega-2', SEASON, { today: '2026-12-31' })!;
    expect(other.awards.map((a) => a.winners)).toEqual(one!.awards.map((a) => a.winners));
    expect(one!.awards.every((a) => a.description.length > 0)).toBe(true);
  });

  test('ogni stagione mostra un terzo delle sezioni, diverse tra stagioni consecutive, tutte in tre stagioni', () => {
    const keys = ['2026-EST', '2026-AUT', '2026-INV'];
    const months = ['2026-07-', '2026-10-', '2026-12-'];
    const games: Game[] = keys.flatMap((_k, s) => season().map((g, i) => ({ ...g, date: `${months[s]}0${i + 1}` })));
    const data = dataset(games);
    const wraps = keys.map((k) => leagueWrap(data, 'lega-1', k, { today: '2027-06-01' })!);
    for (const w of wraps) {
      expect(w.sections.length).toBeLessThanOrEqual(Math.ceil(WRAP_SECTIONS.length / 3));
      expect(w.awards.length).toBeLessThan(w.allAwards.length / 2);
      expect(w.awards.every((a) => w.sections.includes(a.section) || w.ceremony.includes(a.id))).toBe(true);
      expect(w.ceremony.length).toBeLessThanOrEqual(CEREMONY_CORE.length + 3);
      // Capocannoniere, assistman e miglior media ci sono sempre, qualunque sezione sia di turno.
      expect(w.highlights).toEqual(['GOLDEN_BOOT', 'ASSIST_KING', 'GOLD_BALL']);
      expect(w.highlights.every((id) => w.awards.some((a) => a.id === id))).toBe(true);
      for (const card of w.cards) expect(card.awards.length > 0 || card.mention !== null, card.key).toBe(true);
    }
    expect(wraps[0]!.sections).not.toEqual(wraps[1]!.sections);
    expect(wraps[1]!.sections).not.toEqual(wraps[2]!.sections);
    expect(rotate(['a', 'b', 'c', 'd', 'e', 'f'], 0, 2)).toEqual(['a', 'b']);
    expect([0, 1, 2].flatMap((o) => rotate(['a', 'b', 'c', 'd', 'e', 'f'], o, 2)).sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f']);
  });

  test('isolamento delle stagioni: le partite di un\'altra stagione non entrano', () => {
    const games = season();
    games.push({ date: '2026-12-10', score: [9, 0], lines: [{ id: 'reg1', team: 'A', v: 10, g: 9 }] });
    const w = build(games);
    expect(w.numbers.matches).toBe(6);
    expect(award(w, 'BOX_MONSTER')!.winners[0]!.value).toBe(2);
  });

  test('chi non è collegato a un account non compare: niente premi, schede, coppie o classifiche; i totali restano veri', () => {
    const games = season();
    const all = leagueWrap(dataset(games), 'lega-1', SEASON, { today: '2026-12-31' })!;
    const w = leagueWrap(dataset(games), 'lega-1', SEASON, { today: '2026-12-31', linkedIds: ['reg1', 'reg2', 'reg4'] })!;
    const shown = new Set(['reg1', 'reg2', 'reg4']);
    expect(w.cards.map((c) => c.key).sort()).toEqual(['reg1', 'reg2', 'reg4']);
    for (const a of [...w.allAwards, ...w.allRecords]) {
      for (const k of [...a.winners.flatMap((x) => x.keys), ...a.ranking.flatMap((r) => r.keys)]) expect(shown.has(k), a.id + ' ' + k).toBe(true);
    }
    expect(w.numbers).toEqual(all.numbers);
  });
});
