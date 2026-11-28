import { expect, test } from 'vitest';
import { wrapPages } from './wrapPages';
import type { PlayerWrap } from './playerWrap';

const base: PlayerWrap = { season: 'Estate 26', start: '2026-06-01', end: '2026-08-31', status: 'chiusa', stats: null,
  pairs: { friend: null, cursed: null, nemesis: null, victim: null }, awards: [], feats: [] };

test('il Wrap distribuisce tutti i premi e le imprese senza perderne', () => {
  const awards = Array.from({ length: 7 }, (_, i) => ({ title: `Premio ${i}`, description: '', value: '', shame: false }));
  const feats = Array.from({ length: 9 }, (_, i) => ({ title: `Impresa ${i}`, description: '', count: 1 }));
  const pages = wrapPages({ ...base, awards, feats });
  expect(pages.filter((page) => page.kind === 'awards').flatMap((page) => page.items)).toEqual(awards);
  expect(pages.filter((page) => page.kind === 'feats').flatMap((page) => page.items)).toEqual(feats);
  expect(pages.filter((page) => page.kind === 'awards').every((page) => page.items.length <= 2)).toBe(true);
  expect(pages.filter((page) => page.kind === 'feats').every((page) => page.items.length <= 4)).toBe(true);
});

test('anche senza premi resta una pagina conclusiva', () => {
  expect(wrapPages(base).map((page) => page.kind)).toEqual(['cover', 'impact', 'record', 'pairs', 'votes', 'awards']);
});
