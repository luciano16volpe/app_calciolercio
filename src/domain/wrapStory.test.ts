import { expect, test } from 'vitest';
import { wrapStory } from './wrapStory';
import type { PlayerWrap } from './playerWrap';

const base: PlayerWrap = { season: 'Estate 26', start: '2026-06-01', end: '2026-08-31', status: 'chiusa', stats: null, timeline: [],
  pairs: { friend: null, cursed: null, nemesis: null, victim: null }, awards: [], feats: [] };

test('il racconto sceglie un numero reale e non inventa premi', () => {
  expect(wrapStory(base)).toMatchObject({ headline: 'La storia deve ancora iniziare.', spotlight: { value: '0' }, winRate: 0 });
  expect(wrapStory({ ...base, stats: { pres: 8, w: 5, goals: 2, assist: 6, meta: 0 } as NonNullable<PlayerWrap['stats']> }))
    .toMatchObject({ headline: 'Hai lasciato il segno.', spotlight: { value: '6', label: 'ASSIST' }, winRate: 63 });
});

test('un premio positivo dà la copertina, un premio negativo no', () => {
  const award = { title: 'Goleador', description: '', value: '4 gol', shame: false };
  expect(wrapStory({ ...base, awards: [award] }).headline).toBe('Una stagione da ricordare.');
  expect(wrapStory({ ...base, awards: [{ ...award, shame: true }] }).headline).toBe('La storia deve ancora iniziare.');
});
