// Posticipo di 4 ore della chiusura del voto ai giocatori (solo admin).
import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { createTestDatabase } from './database';

const admin = '41000000-0000-4000-8000-000000000001';
const voter = '41000000-0000-4000-8000-000000000002';
const league = '41000000-0000-4000-8000-000000000005';
const game = '41000000-0000-4000-8000-000000000010';
const players = [6, 7, 8, 9].map((n) => `41000000-0000-4000-8000-00000000000${n}`);
const matchDate = new Date(Date.now() - 86400_000).toISOString().slice(0, 10);
const HOUR = 3600_000;

let db: PGlite;
beforeAll(async () => { db = await createTestDatabase(); }, 60_000);
afterAll(async () => { await db.close(); });
beforeEach(async () => {
  await db.exec(`begin;
    insert into auth.users(id,email) values ('${admin}','admin-postpone@test.invalid'),('${voter}','voter-postpone@test.invalid');
    insert into leagues(id,name,owner_id,created_by) values ('${league}','Posticipo','${admin}','${admin}');
    insert into league_members(league_id,user_id,role) values ('${league}','${admin}','admin'),('${league}','${voter}','member');
    insert into players(id,name,user_id) values
      ('${players[0]}','Uno','${admin}'),('${players[1]}','Due','${voter}'),('${players[2]}','Tre',null),('${players[3]}','Quattro',null);
    insert into league_players(league_id,player_id) select '${league}',id from players where id in ('${players.join("','")}');
    insert into matches(id,league_id,date,score_a,score_b) values ('${game}','${league}','${matchDate}',3,2);
    insert into match_players(match_id,player_id,team,position) values
      ('${game}','${players[0]}','A',0),('${game}','${players[1]}','A',1),('${game}','${players[2]}','B',0),('${game}','${players[3]}','B',1);
    -- aperta da 11 ore: con le regole normali chiude tra 1 ora
    update community_vote_settings set started_at=now()-interval '11 hours',enabled_by='${admin}' where match_id='${game}';
  `);
});
afterEach(async () => { await db.exec('rollback; reset role;'); });

async function asUser(id: string) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,true)", [id]);
  await db.exec('set local role authenticated');
}
async function asSystem() {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub','',true)");
}
async function denied(run: () => Promise<unknown>, message: RegExp) {
  await db.exec('savepoint check_denied');
  try { await expect(run()).rejects.toThrow(message); } finally { await db.exec('rollback to savepoint check_denied'); }
}
const state = async () => (await db.query<{ s: { open_until: string | null; can_postpone: boolean; postponed_hours: number; is_open: boolean } }>(
  'select community_vote_state($1::uuid) as s', [game])).rows[0]!.s;
const postpone = () => db.query<{ ends: string }>('select postpone_community_voting($1::uuid) as ends', [game]);
const finalizeAt = async (hours: number) => (await db.query<{ n: number }>(
  `select finalize_community_votes(now()+interval '${hours} hours') as n`)).rows[0]!.n;

test('solo l’admin vede e usa «Postponi chiusura 4h»', async () => {
  await asUser(voter);
  expect(await state()).toMatchObject({ can_postpone: false, is_open: true });
  await denied(postpone, /Permesso negato/);
  await asUser(admin);
  expect(await state()).toMatchObject({ can_postpone: true, postponed_hours: 0 });
});

test('ogni tocco sposta la scadenza di 4 ore e il job di chiusura la rispetta', async () => {
  await asUser(admin);
  const before = new Date((await state()).open_until!).getTime();
  const first = new Date((await postpone()).rows[0]!.ends).getTime();
  expect(first - before).toBe(4 * HOUR);
  const after = await state();
  expect(new Date(after.open_until!).getTime()).toBe(first);
  expect(after.postponed_hours).toBe(4);
  await postpone();
  expect((await state()).postponed_hours).toBe(8);
  // scadenza ora: tra 1 + 8 = 9 ore
  await asSystem();
  expect(await finalizeAt(2)).toBe(0);
  expect(await finalizeAt(8.9)).toBe(0);
  // durante il posticipo si può ancora votare
  await asUser(voter);
  await db.query('select submit_community_votes($1::uuid,$2::jsonb)', [game, JSON.stringify([{ player_id: players[0], rating: 7 }])]);
  await asSystem();
  expect(await finalizeAt(9.1)).toBe(1);
});

test('dopo il posticipo l’admin può comunque chiudere subito', async () => {
  await asUser(admin);
  await postpone();
  await db.query('select close_community_voting($1::uuid)', [game]);
  expect(await state()).toMatchObject({ is_open: false, can_postpone: false });
  await denied(postpone, /chiusa/);
});

test('non si posticipa una votazione scaduta né una riaperta senza scadenza', async () => {
  await asSystem();
  await db.query("update community_vote_settings set started_at=now()-interval '13 hours' where match_id=$1", [game]);
  await asUser(admin);
  expect((await state()).can_postpone).toBe(false);
  await denied(postpone, /chiusa/);
  await db.query('select reopen_community_voting($1::uuid)', [game]);
  expect(await state()).toMatchObject({ is_open: true, open_until: null, can_postpone: false });
  await denied(postpone, /non ha una scadenza/);
});
