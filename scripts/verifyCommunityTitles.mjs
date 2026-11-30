import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const db = new PGlite();
const league = '11111111-1111-4111-8111-111111111111';
const player = '22222222-2222-4222-8222-222222222222';
const match = '33333333-3333-4333-8333-333333333333';
const voter = '44444444-4444-4444-8444-444444444444';
const historical = '66666666-6666-4666-8666-666666666666';
try {
  await db.exec(`
    create role anon; create role authenticated;
    create table matches(id uuid primary key,league_id uuid,date date);
    create table match_players(match_id uuid,player_id uuid,team text,position int,rating numeric,
      goals int default 0,assist int default 0,meta int default 0,autogol int default 0,
      rigori_sbagliati int default 0,editor_rating numeric,titolo text,descrizione text,
      primary key(match_id,player_id));
    create table community_vote_settings(match_id uuid primary key,finalized_at timestamptz);
    create table community_votes(match_id uuid,target_player_id uuid,voter_user_id uuid,rating numeric);
  `);
  await db.query('insert into matches values($1,$2,$3)', [historical, league, '2026-11-20']);
  await db.query('insert into match_players(match_id,player_id,team,position,rating) values($1,$2,$3,$4,$5)',
    [historical, player, 'A', 1, 7.5]);
  await db.query('insert into community_vote_settings values($1,now())', [historical]);
  await db.query('insert into community_votes values($1,$2,$3,$4)', [historical, player, voter, 7.5]);
  await db.exec(readFileSync(new URL('../supabase/migrations/20270119000000_titoli_pagelle_votanti.sql', import.meta.url), 'utf8'));
  const descriptionMigration = readFileSync(new URL('../supabase/migrations/20270120000000_descrizioni_titoli_votanti.sql', import.meta.url), 'utf8');
  // Riproduce il caso in cui la tabella esiste già ma il resto della migrazione non è stato completato.
  await db.exec(`create table community_title_descriptions (
    rule_id integer not null,title text not null,description text not null,
    primary key(rule_id,title,description),
    foreign key(rule_id,title) references community_title_variants(rule_id,title) on delete cascade)`);
  await db.exec(descriptionMigration);
  const backfill = await db.query('select community_title from match_players where match_id=$1', [historical]);
  if (!backfill.rows[0].community_title) throw new Error('I voti già conclusi non hanno ricevuto un titolo');
  const descriptions = await db.query('select count(*) as total from community_title_descriptions');
  if (Number(descriptions.rows[0].total) !== 200) throw new Error('Descrizioni incomplete');
  const historicalDescription = await db.query(`select mp.community_description,d.description from match_players mp
    join community_title_descriptions d on d.rule_id=mp.community_title_rule and d.title=mp.community_title
    where mp.match_id=$1`, [historical]);
  if (historicalDescription.rows[0].community_description !== historicalDescription.rows[0].description)
    throw new Error('La descrizione precedente non è stata aggiornata');
  await db.exec(descriptionMigration);
  const repeatedMigration = await db.query('select community_description from match_players where match_id=$1', [historical]);
  if (repeatedMigration.rows[0].community_description !== historicalDescription.rows[0].description)
    throw new Error('Rieseguire la migrazione ha cambiato una pagella già completa');
  const counts = await db.query('select (select count(*) from community_title_rules) rules,(select count(*) from community_title_variants) titles');
  if (Number(counts.rows[0].rules) !== 100 || Number(counts.rows[0].titles) !== 200) throw new Error('Catalogo incompleto');
  const predicates = await db.query('select id,predicate from community_title_rules order by id');
  for (const rule of predicates.rows) {
    await db.query(`select (${rule.predicate}) as applies from (select 7::numeric v,0 g,0 a,0 m,0 ag,0 rs,
      7::numeric mv,null::numeric mp3,null::numeric mp5,null::numeric vp,null::numeric vpp,
      null::numeric vp3,null::numeric vp4,1 cnt) vars`);
  }
  await db.query('insert into matches values($1,$2,$3)', [match, league, '2026-11-30']);
  await db.query('insert into match_players(match_id,player_id,team,position,rating,goals,assist,titolo,descrizione) values($1,$2,$3,$4,$5,$6,$7,$8,$9)',
    [match, player, 'A', 1, 8, 3, 3, 'Titolo editore', 'Testo editore']);
  await db.query('insert into community_vote_settings values($1,null)', [match]);
  await db.query('insert into community_votes values($1,$2,$3,$4)', [match, player, voter, 9]);
  await db.query('update community_vote_settings set finalized_at=now() where match_id=$1', [match]);
  const result = await db.query('select community_title_rule,community_title,community_description,titolo,descrizione from match_players where match_id=$1', [match]);
  const row = result.rows[0];
  const selectedDescription = await db.query('select description from community_title_descriptions where rule_id=$1 and title=$2', [70, row.community_title]);
  if (row.community_title_rule !== 70 || !row.community_title || row.community_description !== selectedDescription.rows[0]?.description || row.titolo !== 'Titolo editore' || row.descrizione !== 'Testo editore')
    throw new Error('Titolo votanti o separazione editore errati: ' + JSON.stringify(row));
  const nextMatch = '55555555-5555-4555-8555-555555555555';
  await db.query('insert into matches values($1,$2,$3)', [nextMatch, league, '2026-12-01']);
  await db.query('insert into match_players(match_id,player_id,team,position,rating,goals,assist) values($1,$2,$3,$4,$5,$6,$7)',
    [nextMatch, player, 'A', 1, 9, 3, 3]);
  await db.query('insert into community_vote_settings values($1,null)', [nextMatch]);
  await db.query('insert into community_votes values($1,$2,$3,$4)', [nextMatch, player, voter, 9]);
  await db.query('update community_vote_settings set finalized_at=now() where match_id=$1', [nextMatch]);
  const repeated = await db.query('select community_title_rule,community_title from match_players where match_id=$1', [nextMatch]);
  if (repeated.rows[0].community_title_rule !== 70 || repeated.rows[0].community_title === row.community_title)
    throw new Error('La variante delle ultime tre partite non è stata evitata');
  await db.query('update community_vote_settings set finalized_at=null where match_id=$1', [match]);
  const reopened = await db.query('select community_title,community_description,titolo from match_players where match_id=$1', [match]);
  if (reopened.rows[0].community_title !== null || reopened.rows[0].community_description !== null || reopened.rows[0].titolo !== 'Titolo editore')
    throw new Error('Riapertura non ha ritirato il titolo dei votanti');
  console.log('Catalogo 100/200, descrizioni personalizzate, backfill e riapertura: OK');
} catch (error) { console.error(error.message, error.detail ?? ''); process.exitCode = 1; }
finally { await db.close(); }
