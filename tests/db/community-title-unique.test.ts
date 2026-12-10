import { readFileSync } from 'node:fs';
import { afterEach, expect, test } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { createTestDatabase } from './database';

// Regola: nella stessa partita due giocatori non ricevono lo stesso titolo dei votanti.
const admin = '30000000-0000-4000-8000-000000000001';
const voters = [1, 2, 3].map((n) => `30000000-0000-4000-8000-00000000000${n + 1}`);
const ids = ['11', '12', '13', '14', '15', '16'].map((n) => `30000000-0000-4000-8000-0000000000${n}`);
const league = '30000000-0000-4000-8000-000000000020';
let db: PGlite | null = null;
afterEach(async () => { await db?.close(); db = null; });

async function setup(lastMigration?: string) {
  db = await createTestDatabase(lastMigration);
  await db.exec(`
    insert into auth.users(id,email) values ('${admin}','a@test.invalid'),
      ${voters.map((v, i) => `('${v}','v${i}@test.invalid')`).join(',')};
    insert into leagues(id,name,owner_id,created_by) values ('${league}','Doppioni','${admin}','${admin}');
    insert into players(id,name,created_by) values ${ids.map((id, i) => `('${id}','G${i}','${admin}')`).join(',')};
  `);
  return db;
}

interface Row { team: 'A' | 'B'; vote: number; g?: number; a?: number }
async function play(d: PGlite, rows: Row[], scoreA: number, scoreB: number) {
  const match = '30000000-0000-4000-8000-000000000100';
  await d.query('insert into matches(id,league_id,date,score_a,score_b) values ($1,$2,$3,$4,$5)', [match, league, '2026-11-20', scoreA, scoreB]);
  for (const [i, r] of rows.entries())
    await d.query('insert into match_players(match_id,player_id,team,goals,assist) values ($1,$2,$3,$4,$5)', [match, ids[i], r.team, r.g ?? 0, r.a ?? 0]);
  await d.query('insert into community_vote_settings(match_id,started_at) values ($1,now()) on conflict (match_id) do update set started_at=now()', [match]);
  for (const [i, r] of rows.entries())
    for (const voter of voters)
      await d.query('insert into community_votes(match_id,voter_user_id,target_player_id,rating) values ($1,$2,$3,$4)', [match, voter, ids[i], r.vote]);
  await d.query('update community_vote_settings set finalized_at=now() where match_id=$1', [match]);
  return match;
}
const titles = async (d: PGlite, match: string) => (await d.query<{ player_id: string; community_title: string; community_description: string; community_title_rule: number; community_title_variant: string }>(
  'select player_id,community_title,community_description,community_title_rule,community_title_variant from match_players where match_id=$1 order by player_id', [match])).rows;

test('compagni con le stesse statistiche ricevono titoli diversi della stessa fascia', async () => {
  const d = await setup();
  const match = await play(d, [
    { team: 'A', vote: 6.5 }, { team: 'A', vote: 6.5 }, { team: 'A', vote: 6.5 },
    { team: 'B', vote: 6.5 }, { team: 'B', vote: 6.5 },
  ], 3, 1);
  const rows = await titles(d, match);
  expect(rows.every((r) => r.community_title_rule === 7)).toBe(true);
  expect(new Set(rows.map((r) => r.community_title)).size).toBe(5);
  expect(new Set(rows.map((r) => r.community_description)).size).toBe(5);
  // Titolo e descrizione restano in coppia, come nel catalogo.
  for (const r of rows) {
    const cat = await d.query<{ title: string; description: string }>('select title,description from community_title_outcome_variants where id=$1', [r.community_title_variant]);
    expect(r.community_title).toBe(cat.rows[0]!.title);
    expect(r.community_description).toContain(`${cat.rows[0]!.description} Voto `);
  }
});

test('pareggio: squadre diverse con lo stesso esito non si ripetono', async () => {
  const d = await setup();
  const match = await play(d, [{ team: 'A', vote: 7 }, { team: 'B', vote: 7 }], 2, 2);
  const rows = await titles(d, match);
  expect(rows.every((r) => r.community_title_rule === 6)).toBe(true);
  expect(rows[1]!.community_title).not.toBe(rows[0]!.community_title);
});

test('regola speciale senza testi liberi: ripiega sulle altre regole compatibili', async () => {
  const d = await setup();
  // Voto 5,5 con 2 gol: R020 (priorità 620), poi R012 (260), poi la fascia R008 (110).
  const match = await play(d, [{ team: 'A', vote: 5.5, g: 2 }, { team: 'A', vote: 5.5, g: 2 }, { team: 'A', vote: 5.5, g: 2 }], 1, 1);
  const rows = await titles(d, match);
  expect(rows.map((r) => r.community_title_rule)).toEqual([20, 12, 8]);
  expect(rows[0]!.community_title).toBe('Gol Senza Gloria');
  expect(rows[1]!.community_title).toBe('Doppia Penetrazione Incompiuta');
  expect(new Set(rows.map((r) => r.community_title)).size).toBe(3);
});

test('chi ha il voto più alto sceglie per primo', async () => {
  const d = await setup();
  // Entrambi compatibili con R020, che ha un solo testo per la sconfitta.
  const match = await play(d, [{ team: 'A', vote: 5, g: 2 }, { team: 'A', vote: 5.5, g: 2 }], 4, 5);
  const rows = await titles(d, match);
  expect(rows[1]!.community_title_rule).toBe(20);
  expect(rows[0]!.community_title_rule).toBe(12);
});

test('ultima risorsa: finiti i testi liberi il titolo può ripetersi, senza errori', async () => {
  const d = await setup();
  // Simula un catalogo esaurito con due soli testi disponibili per questo voto ed esito.
  await d.exec(`update community_title_outcome_variants set active=false
    where rule_id=7 and outcome='DRAW' and id not in ('R007_DRAW_01','R007_DRAW_02')`);
  const match = await play(d, Array.from({ length: 6 }, (_, i) => ({ team: (i % 2 ? 'B' : 'A') as 'A' | 'B', vote: 6.5 })), 0, 0);
  const rows = await titles(d, match);
  expect(rows.every((r) => r.community_title_rule === 7)).toBe(true);
  expect(new Set(rows.map((r) => r.community_title)).size).toBe(2);
});

test('ricalcolo stabile: stessa partita, stessi titoli', async () => {
  const d = await setup();
  const match = await play(d, [{ team: 'A', vote: 6.5 }, { team: 'A', vote: 6.5 }, { team: 'B', vote: 6.5 }], 2, 1);
  const before = await titles(d, match);
  await d.query('select assign_community_titles_for_match($1)', [match]);
  expect(await titles(d, match)).toEqual(before);
  for (const r of before) await d.query('select assign_community_title($1,$2)', [match, r.player_id]);
  expect(await titles(d, match)).toEqual(before);
});

test('partite già votate: la migrazione cambia solo i doppioni', async () => {
  const d = await setup('20270124000000_wrap_solo_collegati.sql');
  const match = await play(d, [{ team: 'A', vote: 6.5 }, { team: 'A', vote: 6.5 }, { team: 'A', vote: 8 }], 2, 1);
  const before = await titles(d, match);
  expect(before[0]!.community_title).toBe(before[1]!.community_title);
  await d.exec(readFileSync('supabase/migrations/20270125000000_titoli_diversi_stessa_partita.sql', 'utf8'));
  const after = await titles(d, match);
  expect(after[0]).toEqual(before[0]);
  expect(after[2]).toEqual(before[2]);
  expect(after[1]!.community_title).not.toBe(before[1]!.community_title);
  expect(after[1]!.community_title_rule).toBe(7);
  await d.exec(readFileSync('supabase/migrations/20270127000000_rotazione_pagelle_lega.sql', 'utf8'));
  expect(await titles(d, match)).toEqual(after);
});
