import { afterAll, beforeAll, expect, test } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { createTestDatabase } from './database';

const admin = '20000000-0000-4000-8000-000000000001';
const voters = [1, 2, 3, 4].map((n) => `20000000-0000-4000-8000-00000000000${n + 1}`);
const players = ['11', '12'].map((n) => `20000000-0000-4000-8000-0000000000${n}`);
const league = '20000000-0000-4000-8000-000000000020';
let db: PGlite;
let counter = 0;

beforeAll(async () => {
  db = await createTestDatabase();
  await db.exec(`
    insert into auth.users(id,email) values ('${admin}','a@test.invalid'),
      ${voters.map((v, i) => `('${v}','v${i}@test.invalid')`).join(',')};
    insert into leagues(id,name,owner_id,created_by) values ('${league}','Esiti','${admin}','${admin}');
    insert into players(id,name,created_by) values
      ('${players[0]}','Uno','${admin}'), ('${players[1]}','Due','${admin}');
  `);
}, 60_000);
afterAll(async () => { await db.close(); });

interface Case {
  votes: number[]; g?: number; a?: number; m?: number; ag?: number; rs?: number;
  scoreA: number | null; scoreB: number | null; statsConfirmed?: boolean;
  fixedKeeper?: 'A' | 'B'; rosterRole?: 'POR' | 'DIF' | 'MED' | 'ATT';
  history?: ReadonlyArray<number | { rating?: number; editor?: number; date?: string; fixedKeeper?: boolean; open?: boolean }>;
}
// Assegna il titolo a un giocatore della squadra A (Blu) e, se richiesto, a uno della squadra B.
async function assign(c: Case, vote = true) {
  counter += 1;
  const match = `20000000-0000-4000-8000-0000000100${String(counter).padStart(2, '0')}`;
  const day = (offset: number) => `2026-03-${String(10 + offset).padStart(2, '0')}`;
  let order = 0;
  for (const entry of c.history ?? []) {
    // Cronologia: dalla più vecchia alla più recente.
    const oldMatch = typeof entry === 'number' ? { rating: entry } : entry;
    const old = (await db.query<{ id: string }>('select gen_random_uuid()::text as id')).rows[0]!.id;
    const date = oldMatch.date ?? `2026-02-${String(10 + order).padStart(2, '0')}`;
    await db.query('insert into matches(id,league_id,date,score_a,score_b,goalkeeper_ids) values ($1,$2,$3,1,0,$4)',
      [old, league, date, oldMatch.fixedKeeper ? [players[0]] : []]);
    await db.query("insert into match_players(match_id,player_id,team,rating,editor_rating) values ($1,$2,'A',$3,$4)",
      [old, players[0], oldMatch.rating ?? null, oldMatch.editor ?? null]);
    // Il risultato apre il sondaggio automaticamente. Lo storico pre-sondaggio usa direttamente il voto salvato.
    if (!oldMatch.open) await db.query('delete from community_vote_settings where match_id=$1', [old]);
    order += 1;
  }
  if (c.rosterRole) await db.query('update players set roles=$1 where id=$2', [[c.rosterRole], players[0]]);
  const keeperIds = c.fixedKeeper ? [players[c.fixedKeeper === 'A' ? 0 : 1]] : [];
  await db.query('insert into matches(id,league_id,date,score_a,score_b,stats_confirmed,goalkeeper_ids) values ($1,$2,$3,$4,$5,$6,$7)',
    [match, league, day(0), c.scoreA, c.scoreB, c.statsConfirmed ?? true, keeperIds]);
  await db.query(`insert into match_players(match_id,player_id,team,goals,assist,meta,autogol,rigori_sbagliati)
    values ($1,$2,'A',$3,$4,$5,$6,$7)`, [match, players[0], c.g ?? 0, c.a ?? 0, c.m ?? 0, c.ag ?? 0, c.rs ?? 0]);
  await db.query("insert into match_players(match_id,player_id,team,goals,assist,meta,autogol,rigori_sbagliati) values ($1,$2,'B',$3,$4,$5,$6,$7)",
    [match, players[1], c.g ?? 0, c.a ?? 0, c.m ?? 0, c.ag ?? 0, c.rs ?? 0]);
  await db.query('insert into community_vote_settings(match_id,started_at) values ($1,now()) on conflict (match_id) do update set started_at=now()', [match]);
  if (vote) {
    for (const [i, rating] of c.votes.entries()) {
      for (const player of players) {
        await db.query('insert into community_votes(match_id,voter_user_id,target_player_id,rating) values ($1,$2,$3,$4)', [match, voters[i], player, rating]);
      }
    }
    await db.query('update community_vote_settings set finalized_at=now() where match_id=$1', [match]);
  }
  return match;
}
const titleOf = async (match: string, player = players[0]) =>
  (await db.query<{ community_title: string | null; community_description: string | null; community_title_rule: number | null; community_title_outcome: string | null }>(
    'select community_title,community_description,community_title_rule,community_title_outcome from match_players where match_id=$1 and player_id=$2', [match, player])).rows[0]!;
async function cleanup() {
  await db.exec("delete from matches; update players set roles='{}' where cardinality(roles)>0");
}

const rotationRules = [7, 11, 65, 72];

test('catalogo: 120 regole, 560 varianti e testi di catalogo di al massimo 20 parole', async () => {
  const { rows } = await db.query<{ rule_id: number; outcome: string; title: string; description: string }>(
    'select rule_id,outcome,title,description from community_title_outcome_variants where active');
  expect(rows).toHaveLength(560);
  expect(new Set(rows.map((r) => r.rule_id)).size).toBe(120);
  for (const [outcome, count] of [['WIN', 190], ['LOSS', 186], ['DRAW', 184]] as const) {
    expect(rows.filter((r) => r.outcome === outcome)).toHaveLength(count);
    for (let rule = 1; rule <= 100; rule += 1)
      expect(rows.filter((r) => r.outcome === outcome && r.rule_id === rule), `R${rule} ${outcome}`)
        .toHaveLength((rule <= 10 ? 5 : 1) + (rotationRules.includes(rule) ? 6 : 0));
  }
  // Nessun titolo ripetuto dentro lo stesso esito: altrimenti il controllo dei doppioni non servirebbe.
  for (const outcome of ['WIN', 'LOSS', 'DRAW']) {
    const titles = rows.filter((r) => r.outcome === outcome).map((r) => r.title);
    expect(new Set(titles).size, outcome).toBe(titles.length);
  }
  for (const r of rows) {
    expect(r.title.trim()).not.toBe('');
    expect(r.description.trim().split(/\s+/).length, r.title).toBeLessThanOrEqual(20);
  }
  const ids = (await db.query<{ id: string }>('select id from community_title_outcome_variants')).rows;
  expect(new Set(ids.map((r) => r.id)).size).toBe(560);
});

// [voti dei votanti, contatori, cronologia, [titolo vittoria, sconfitta, pareggio], regola attesa]
const acceptance: Array<[string, Omit<Case, 'scoreA' | 'scoreB'>, number, [string, string, string]]> = [
  ['V=9 G=5 A=5', { votes: [9], g: 5, a: 5 }, 70, ['Il Cheat Code', 'Il Giocatore Definitivo nel Film Sbagliato', 'Il Cheat Code Senza Finale']],
  ['V=8,5 G=5 A=5', { votes: [8.5], g: 5, a: 5 }, 64, ['L\'Imprenditore del Gol', 'L\'Amministratore del Fallimento', 'Il Monopolista Senza Maggioranza']],
  ['V=7,5 G=5', { votes: [7.5], g: 5 }, 65, ['Precisione Tedesca', 'La Precisione Inutile', 'Il Perfettino senza Premio']],
  ['V=7,75 zero', { votes: [7.5, 8] }, 67, ['Il Muro di Berlino', 'Il Muro di Berlino Caduto', 'La Fortezza in Tregua']],
  ['V=8,75 zero', { votes: [8.5, 9] }, 68, ['L\'Eroe Silenzioso', 'L\'Eroe Senza Finale', 'Il Lavoratore Invisibile']],
  ['V=5,25 zero', { votes: [5, 5.5] }, 72, ['L\'NPC Vincente', 'L\'NPC', 'Il Figurante in Parità']],
  ['V=6,5 tutti i contatori', { votes: [6.5], g: 1, a: 1, m: 1, ag: 1, rs: 1 }, 77, ['Il Bingo Vincente', 'Il Bingo dei Disgraziati', 'La Tombola Senza Premio']],
  ['V=4,5 M3 AG1 RS1', { votes: [4.5], m: 3, ag: 1, rs: 1 }, 80, ['L\'Apocalisse Sventata', 'L\'Apocalisse', 'Il Danno Collaterale Contenuto']],
  ['V=8 G=1 VP=4,8', { votes: [8], g: 1, history: [4.8] }, 81, ['L\'Araba Fenice', 'L\'Araba Fenice con le Ali Bruciate', 'Il Risorto a Metà']],
  ['V=6,5 zero', { votes: [6.5] }, 7, ['Il Minimo Sindacale', 'Il Compitino Bocciato', 'Il Sei da Condominio']],
];
const outcomes = [['WIN', 2, 1], ['LOSS', 1, 2], ['DRAW', 1, 1]] as const;

test.each(acceptance)('accettazione %s: regola, titolo e descrizione per ogni esito', async (_name, input, rule, titles) => {
  for (const [index, [outcome, scoreA, scoreB]] of outcomes.entries()) {
    const match = await assign({ ...input, scoreA, scoreB });
    const row = await titleOf(match);
    expect(row.community_title_rule, outcome).toBe(rule);
    expect(row.community_title_outcome).toBe(outcome);
    if (!rotationRules.includes(rule)) expect(row.community_title).toBe(titles[index]);
    const catalog = await db.query<{ description: string }>(
      'select description from community_title_outcome_variants where rule_id=$1 and outcome=$2 and title=$3', [rule, outcome, row.community_title]);
    expect(catalog.rows).toHaveLength(1);
    expect(row.community_description).toMatch(`${catalog.rows[0]!.description} Voto `);
    await cleanup();
  }
});

test('esito sconosciuto o voto assente: nessun titolo definitivo', async () => {
  const noResult = await assign({ votes: [8], scoreA: null, scoreB: null });
  expect((await titleOf(noResult)).community_title).toBeNull();
  await cleanup();
  const notFinalized = await assign({ votes: [8], scoreA: 2, scoreB: 1 }, false);
  expect((await titleOf(notFinalized)).community_title).toBeNull();
  await cleanup();
});

test('squadre opposte con statistiche identiche ricevono esiti e titoli diversi', async () => {
  const match = await assign({ votes: [6.5], scoreA: 3, scoreB: 1 });
  await db.query('select assign_community_title($1,$2)', [match, players[1]]);
  const blu = await titleOf(match, players[0]);
  const bianchi = await titleOf(match, players[1]);
  expect([blu.community_title_outcome, bianchi.community_title_outcome]).toEqual(['WIN', 'LOSS']);
  expect(blu.community_title).not.toBe(bianchi.community_title);
  expect(blu.community_description).not.toBe(bianchi.community_description);
  await cleanup();
});

test('ricalcolo idempotente e correzione ufficiale WIN → LOSS aggiorna titolo e descrizione insieme', async () => {
  const match = await assign({ votes: [6.5], scoreA: 2, scoreB: 1 });
  const first = await titleOf(match);
  await db.query('select assign_community_title($1,$2)', [match, players[0]]);
  expect(await titleOf(match)).toEqual(first);
  await db.query('update matches set score_a=0,score_b=1 where id=$1', [match]);
  const corrected = await titleOf(match);
  expect(corrected.community_title_outcome).toBe('LOSS');
  expect(corrected.community_title_rule).toBe(7);
  expect(corrected.community_description).not.toBe(first.community_description);
  // Cambio di squadra: la stessa partita diventa una vittoria per chi passa ai Bianchi.
  const teammate = await titleOf(match, players[1]);
  await db.query("update match_players set team='B' where match_id=$1 and player_id=$2", [match, players[0]]);
  const moved = await titleOf(match);
  expect(moved.community_title_outcome).toBe('WIN');
  expect(moved.community_title_rule).toBe(7);
  expect((await titleOf(match, players[1])).community_title).toBe(teammate.community_title);
  expect(moved.community_title).not.toBe(teammate.community_title);
  await cleanup();
});

test('le ultime due partite proteggono titolo e descrizione anche se assegnati a un altro giocatore', async () => {
  const first = await assign({ votes: [6.5], scoreA: 2, scoreB: 1 });
  const previous = await titleOf(first);
  const middle = await assign({ votes: [7], scoreA: 2, scoreB: 1 });
  await db.query('begin');
  try {
    // Lascia in catalogo il testo precedente più un testo nuovo, entrambi validi.
    const fresh = await db.query<{ id: string; title: string; description: string }>(
      'select id,title,description from community_title_outcome_variants where rule_id=7 and outcome=$1 and title<>$2 order by id limit 1',
      ['WIN', previous.community_title]);
    const variant = fresh.rows[0]!;
    await db.query("update community_title_outcome_variants set active=false where rule_id=7 and outcome='WIN' and id<>$1 and title<>$2",
      [variant.id, previous.community_title]);
    const next = await assign({ votes: [6.5], scoreA: 1, scoreB: 2 });
    expect((await titleOf(next, players[1])).community_title).toBe(variant.title);
    expect((await titleOf(next, players[1])).community_description).toContain(`${variant.description} Voto `);
    expect((await titleOf(middle)).community_title_rule).toBe(6);
  } finally {
    await db.query('rollback');
    await cleanup();
  }
});

test('le regole comuni compatibili alternano il fatto raccontato mantenendo esito e dati della partita', async () => {
  const first = await assign({ votes: [6.5], g: 1, a: 1, scoreA: 2, scoreB: 1 });
  expect((await titleOf(first)).community_title_rule).toBe(61);
  const next = await assign({ votes: [6.5], g: 1, a: 1, scoreA: 2, scoreB: 1 });
  const second = await titleOf(next);
  expect(second.community_title_outcome).toBe('WIN');
  expect([7, 11, 21]).toContain(second.community_title_rule);
  await cleanup();
});

test('il contrasto tra tripletta e sconfitta usa i numeri e il risultato dal punto di vista del giocatore', async () => {
  const match = await assign({ votes: [7.5], g: 3, scoreA: 7, scoreB: 8, statsConfirmed: false });
  const row = await titleOf(match);
  expect(row.community_title_rule).toBe(101);
  expect(row.community_description).toContain('3 gol');
  expect(row.community_description).toContain('7–8');
  expect(row.community_description).not.toContain('{{');
  await cleanup();
});

test('uno zero predefinito non diventa un fatto, uno zero confermato può entrare in pagella', async () => {
  const match = await assign({ votes: [8], scoreA: 2, scoreB: 1, statsConfirmed: false });
  expect((await titleOf(match)).community_title_rule).toBe(5);
  await db.query('update matches set stats_confirmed=true where id=$1', [match]);
  expect((await titleOf(match)).community_title_rule).toBe(109);
  await cleanup();
});

test('la famiglia ruota anche quando si tratta di un titolo diverso della stessa regola', async () => {
  const first = await assign({ votes: [7.5], scoreA: 7, scoreB: 8 });
  const input = { votes: [7.5], g: 3, scoreA: 7, scoreB: 8 };
  await db.query('begin');
  let family: string;
  const familyAt = async (id: string) => (await db.query<{ joke_family: string }>(`
    select v.joke_family from match_players mp join community_title_outcome_variants v on v.id=mp.community_title_variant
    where mp.match_id=$1 and mp.player_id=$2
  `, [id, players[0]])).rows[0]!.joke_family;
  try {
    family = await familyAt(await assign(input));
  } finally {
    await db.query('rollback');
  }
  counter -= 1; // Stesso ID della partita di prova: cambia soltanto la famiglia già vista.
  await db.query('update match_players set community_title=null where match_id=$1', [first]);
  await db.query(`update match_players mp set community_title=v.title, community_description=v.description, community_title_variant=v.id
    from community_title_outcome_variants v where mp.match_id=$1 and mp.player_id=$2 and v.id=$3`,
    [first, players[1], family === 'ufficio' ? 'R106_WIN_01' : 'R104_LOSS_01']);
  expect(await familyAt(await assign(input))).not.toBe(family);
  await cleanup();
});

test.each([
  [102, { votes: [7], g: 2, scoreA: 3, scoreB: 3 }, '2 gol'],
  [103, { votes: [5.5], scoreA: 5, scoreB: 2 }, '5,5'],
  [104, { votes: [8.5], scoreA: 2, scoreB: 5 }, '8,5'],
  [105, { votes: [7.5], scoreA: 0, scoreB: 0 }, '7,5'],
  [106, { votes: [7], g: 1, ag: 1, scoreA: 4, scoreB: 3 }, '1 autogol'],
  [107, { votes: [7], a: 2, scoreA: 2, scoreB: 3 }, '2 assist'],
  [108, { votes: [7.5], history: [5.5, 6, 6], scoreA: 3, scoreB: 2 }, '5,8'],
  [110, { votes: [6.5], g: 2, scoreA: 3, scoreB: 2 }, '6,5'],
] satisfies Array<[number, Case, string]>)('contrasto R%s con i dati ufficiali', async (rule, input, fact) => {
  const match = await assign({ ...input, statsConfirmed: false });
  const row = await titleOf(match);
  expect(row.community_title_rule).toBe(rule);
  expect(row.community_description).toContain(fact);
  expect(row.community_description).toContain(`${input.scoreA}–${input.scoreB}`);
  expect(row.community_description).not.toContain('{{');
  await cleanup();
});

test.each([
  [111, { votes: [7.5], scoreA: 0, scoreB: 0, fixedKeeper: 'A' }, 'portiere fisso'],
  [112, { votes: [7.5], scoreA: 2, scoreB: 0, fixedKeeper: 'A' }, 'portiere fisso'],
  [113, { votes: [8], scoreA: 2, scoreB: 5, fixedKeeper: 'A' }, 'portiere fisso'],
  [114, { votes: [7], g: 1, scoreA: 2, scoreB: 3, fixedKeeper: 'A' }, '1 gol'],
  [115, { votes: [7.5], scoreA: 2, scoreB: 1, fixedKeeper: 'A', history: [
    { rating: 5.5, fixedKeeper: true }, { rating: 6, fixedKeeper: true }, { rating: 6, fixedKeeper: true }, 8.5,
  ] }, '5,8'],
  [116, { votes: [7], g: 2, scoreA: 3, scoreB: 2, rosterRole: 'DIF' }, 'difensore di ruolo'],
  [117, { votes: [7.5], a: 3, scoreA: 4, scoreB: 4, rosterRole: 'MED' }, '3 assist'],
  [118, { votes: [7], a: 2, scoreA: 4, scoreB: 2, rosterRole: 'ATT' }, 'zero gol e 2 assist'],
  [120, { votes: [8], scoreA: 2, scoreB: 2, history: [5.5, 6, 6] }, '5,8'],
] satisfies Array<[number, Case, string]>)('pagella R%s personalizzata con fatti verificabili', async (rule, input, fact) => {
  const match = await assign(input);
  const row = await titleOf(match);
  expect(row.community_title_rule).toBe(rule);
  expect(row.community_description?.toLowerCase()).toContain(fact);
  expect(row.community_description).toContain(`${input.scoreA}–${input.scoreB}`);
  expect(row.community_description).not.toContain('{{');
  await cleanup();
});

test('il portiere dei Bianchi usa il risultato della propria squadra e ha precedenza sul ruolo in rosa', async () => {
  const match = await assign({ votes: [7.5], scoreA: 0, scoreB: 2, fixedKeeper: 'B', rosterRole: 'POR' });
  const blu = await titleOf(match);
  const bianchi = await titleOf(match, players[1]);
  expect(blu.community_title_rule).not.toBe(112);
  expect(bianchi.community_title_rule).toBe(112);
  expect(bianchi.community_description).toContain('2–0');
  await cleanup();

  const keeperWithOutfieldRole = await assign({ votes: [7.5], scoreA: 3, scoreB: 2, fixedKeeper: 'A', rosterRole: 'DIF', g: 2 });
  expect((await titleOf(keeperWithOutfieldRole)).community_title_rule).toBe(114);
  await cleanup();
});

test('i ruoli richiedono un’assegnazione esplicita e lo zero gol richiede la conferma', async () => {
  const flyingKeeper = await assign({ votes: [7.5], scoreA: 0, scoreB: 0, rosterRole: 'POR' });
  expect((await titleOf(flyingKeeper)).community_title_rule).toBe(105);
  await cleanup();

  const unconfirmed = await assign({ votes: [7], scoreA: 4, scoreB: 2, a: 2, rosterRole: 'ATT', statsConfirmed: false });
  expect((await titleOf(unconfirmed)).community_title_rule).not.toBe(118);
  await db.query('update matches set stats_confirmed=true where id=$1', [unconfirmed]);
  expect((await titleOf(unconfirmed)).community_title_rule).toBe(118);
  await cleanup();

  const notEnoughKeeperGames = await assign({ votes: [7.5], scoreA: 2, scoreB: 1, fixedKeeper: 'A', history: [
    { rating: 5.5, fixedKeeper: true }, { rating: 6, fixedKeeper: true }, 6,
  ] });
  expect((await titleOf(notEnoughKeeperGames)).community_title_rule).not.toBe(115);
  await cleanup();
});

test('il primato usa i voti ufficiali precedenti della stessa stagione', async () => {
  const valid = [
    { rating: 8, date: '2026-03-01' }, { rating: 7, date: '2026-03-02' },
    { rating: 7.5, date: '2026-03-03' }, { rating: 8, date: '2026-03-04' },
  ];
  const otherVotes = [
    { rating: 10, date: '2026-02-28' }, { editor: 10, date: '2026-03-05' },
    { rating: 10, open: true, date: '2026-03-06' },
  ];
  for (const [vote, history, record] of [
    [8.5, [...valid, ...otherVotes], true],
    [8, [...valid, ...otherVotes], false],
    [8.5, [...valid.slice(0, 3), ...otherVotes], false],
  ] as const) {
    const match = await assign({ votes: [vote], scoreA: 2, scoreB: 2, history });
    const row = await titleOf(match);
    expect(row.community_title_rule === 119).toBe(record);
    if (record) {
      expect(row.community_description).toContain('8,5');
      expect(row.community_description).toContain('stagionale');
      expect(row.community_description).not.toContain('{{');
    }
    await cleanup();
  }
});

test('ricalcoli e riaperture conservano le pagelle dei cataloghi precedenti', async () => {
  const match = await assign({ votes: [7.5], scoreA: 2, scoreB: 0, fixedKeeper: 'A' });
  await db.query(`update match_players set community_title_catalog=3,community_title='Titolo storico',
    community_description='Descrizione storica' where match_id=$1 and player_id=$2`, [match, players[0]]);
  const saved = await titleOf(match);
  await db.query('update matches set score_a=1,score_b=2 where id=$1', [match]);
  await db.query('select assign_community_title($1,$2)', [match, players[0]]);
  expect(await titleOf(match)).toEqual(saved);
  await db.query('update community_vote_settings set finalized_at=null where match_id=$1', [match]);
  expect(await titleOf(match)).toEqual(saved);
  expect((await titleOf(match, players[1])).community_title).toBeNull();
  await db.query('update community_vote_settings set finalized_at=now() where match_id=$1', [match]);
  expect(await titleOf(match)).toEqual(saved);
  expect((await titleOf(match, players[1])).community_title).toBeTruthy();
  await cleanup();
});
