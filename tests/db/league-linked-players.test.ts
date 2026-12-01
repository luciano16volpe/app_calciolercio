import { afterAll, beforeAll, expect, test } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { createTestDatabase } from './database';

let db: PGlite;
const a = '00000000-0000-4000-8000-000000000051';
const b = '00000000-0000-4000-8000-000000000052';
const outsider = '00000000-0000-4000-8000-000000000053';
const la = '00000000-0000-4000-8000-000000000061';
const linked = '00000000-0000-4000-8000-000000000071';
const free = '00000000-0000-4000-8000-000000000072';
const former = '00000000-0000-4000-8000-000000000073';

beforeAll(async () => {
  db = await createTestDatabase();
  await db.exec(`insert into auth.users(id,email) values ('${a}','a@example.invalid'),('${b}','b@example.invalid'),('${outsider}','o@example.invalid');
    insert into leagues(id,name,owner_id,created_by) values ('${la}','A','${a}','${a}');
    insert into league_members(league_id,user_id,role) values ('${la}','${a}','admin') on conflict (league_id,user_id) do update set role='admin';
    insert into players(id,name,created_by,user_id) values ('${linked}','Marco','${a}','${a}'),('${free}','Luca','${a}',null),('${former}','Gino','${a}','${b}');
    insert into league_players(league_id,player_id) values ('${la}','${linked}'),('${la}','${free}');
    insert into matches(id,league_id,date,score_a,score_b) values ('00000000-0000-4000-8000-000000000081','${la}','2026-09-01',3,1);
    insert into match_players(match_id,player_id,team) values ('00000000-0000-4000-8000-000000000081','${former}','A');`);
}, 60_000);
afterAll(async () => { await db?.close(); });

test('il Wrap riconosce solo i giocatori collegati a un account, anche chi ha lasciato la lega', async () => {
  await db.exec(`select set_config('request.jwt.claim.sub','${a}',false); set role authenticated`);
  const ids = (await db.query<{ player_id: string }>('select player_id from league_linked_players($1) order by player_id', [la])).rows.map((r) => r.player_id);
  expect(ids).toEqual([linked, former]);
  await db.exec(`reset role; select set_config('request.jwt.claim.sub','${outsider}',false); set role authenticated`);
  await expect(db.query('select * from league_linked_players($1)', [la])).rejects.toThrow(/Permesso negato/);
  await db.exec('reset role');
});
