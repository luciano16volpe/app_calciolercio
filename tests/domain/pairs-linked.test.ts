import { expect, test } from 'vitest';
import { playerPairs } from '../../src/domain/pairs';
import type { Dataset, Match } from '../../src/domain/types';

const P = (id: string) => ({ id, name: id.toUpperCase() });
function data(): Dataset {
  // «me» vince sempre con «free» (senza account) e quasi sempre con «acc» (con account).
  const matches: Match[] = Array.from({ length: 4 }, (_, i) => ({
    id: `m${i}`, date: `2026-09-0${i + 1}`, scoreA: 3, scoreB: i === 3 ? 4 : 1,
    teamA: [P('me'), P('free'), P('acc')], teamB: [P('rival'), P('freerival')],
  }));
  return { players: ['me', 'free', 'acc', 'rival', 'freerival'].map((id) => ({ ...P(id), stats: [] })), matches, ratings: [] };
}

test('coppie del Wrap: senza filtro contano tutti, con il filtro solo i giocatori collegati a un account', () => {
  const me = P('me');
  const all = playerPairs(data(), me);
  expect([all.friend?.playerId, all.victim?.playerId].every(Boolean)).toBe(true);
  const onlyLinked = playerPairs(data(), me, new Set(['me', 'acc', 'rival']));
  expect(onlyLinked.friend?.playerId).toBe('acc');
  expect(onlyLinked.victim?.playerId).toBe('rival');
  for (const mate of Object.values(onlyLinked)) if (mate) expect(['acc', 'rival']).toContain(mate.playerId);
});
