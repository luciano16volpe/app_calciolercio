import { expect, test } from 'vitest';
import { wrapPages } from './wrapPages';
import type { PlayerWrap } from './playerWrap';

const base: PlayerWrap = { season: 'Estate 26', start: '2026-06-01', end: '2026-08-31', status: 'chiusa', stats: null, timeline: [],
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

test('le pagine senza dati non compaiono nel Wrap', () => {
  expect(wrapPages(base).map((page) => page.kind)).toEqual(['cover']);
});

test('le pagine di coppie e votazioni compaiono solo quando hanno contenuto', () => {
  const withSeason = { ...base, stats: { pres: 3 } as PlayerWrap['stats'] };
  expect(wrapPages(withSeason).map((page) => page.kind)).toEqual(['cover', 'impact', 'record']);
  const withPairs = { ...withSeason, pairs: { ...base.pairs, friend: { name: 'Amico', n: 3, w: 2, d: 0, l: 1 } } };
  expect(wrapPages(withPairs).map((page) => page.kind)).toEqual(['cover', 'impact', 'record', 'pairs']);
  const withVotes = { ...withPairs, timeline: [{ matchId: 'm1', date: '2026-06-10', result: 'W' as const,
    vote: 7, editorVote: null, performance: 7.5, goals: 1, assist: 0, meta: 0, title: '' }] };
  expect(wrapPages(withVotes).map((page) => page.kind)).toEqual(['cover', 'impact', 'record', 'pairs', 'votes']);
});
