-- Titoli e descrizioni dei votanti: separati dal testo della redazione.
alter table public.match_players
  add column if not exists community_title text,
  add column if not exists community_description text,
  add column if not exists community_title_rule integer;

create table if not exists public.community_title_rules (
  id integer primary key,
  priority integer not null,
  predicate text not null,
  active boolean not null default true
);
create table if not exists public.community_title_variants (
  rule_id integer not null references public.community_title_rules(id) on delete cascade,
  title text not null,
  primary key (rule_id, title)
);
alter table public.community_title_rules enable row level security;
alter table public.community_title_variants enable row level security;
revoke all on public.community_title_rules, public.community_title_variants from public, anon, authenticated;

-- Le condizioni usano soltanto le colonne numeriche del contesto costruito dal server.
-- Priorità: casi eccezionali 100, storici 90/70/60, combinazioni 80, eventi 50, voto 10.
insert into public.community_title_rules(id,priority,predicate) values
  (1,10,'v = 10'),(2,10,'v >= 9.5 and v < 10'),(3,10,'v >= 9 and v < 9.5'),
  (4,10,'v >= 8.5 and v < 9'),(5,10,'v >= 8 and v < 8.5'),(6,10,'v >= 7 and v < 8'),
  (7,10,'v >= 6 and v < 7'),(8,10,'v >= 5 and v < 6'),(9,10,'v >= 4 and v < 5'),(10,10,'v < 4'),
  (11,50,'g = 1'),(12,50,'g = 2'),(13,50,'g = 3'),(14,50,'g = 4'),(15,50,'g = 5'),
  (16,50,'g = 6'),(17,50,'g = 7'),(18,50,'g >= 8'),(19,80,'g >= 3 and v >= 8.5'),(20,80,'g >= 2 and v < 6'),
  (21,50,'a = 1'),(22,50,'a = 2'),(23,50,'a = 3'),(24,50,'a = 4'),(25,50,'a = 5'),
  (26,50,'a >= 6'),(27,80,'a >= 3 and v >= 8'),(28,80,'a >= 2 and g = 0'),
  (29,80,'a >= 4 and v >= 8.5'),(30,80,'a >= 3 and v < 6'),
  (31,50,'m = 1'),(32,50,'m = 2'),(33,50,'m = 3'),(34,50,'m = 4'),(35,50,'m = 5'),
  (36,50,'m >= 6'),(37,80,'m >= 2 and g = 0'),(38,80,'m >= 3 and m > g'),
  (39,80,'m >= 3 and v < 6'),(40,80,'m >= 3 and v >= 8'),
  (41,50,'ag = 1'),(42,50,'ag = 2'),(43,50,'ag = 3'),(44,50,'ag >= 4'),
  (45,80,'ag = 1 and g = 1'),(46,80,'ag >= 1 and g >= 2'),
  (47,80,'ag >= 1 and g = 0 and a = 0'),(48,80,'ag > g and ag >= 2'),
  (49,80,'ag >= 1 and v < 5'),(50,80,'ag >= 1 and v >= 8'),
  (51,50,'rs = 1'),(52,50,'rs = 2'),(53,50,'rs >= 3'),
  (54,80,'rs = 1 and g = 0'),(55,80,'rs >= 1 and a >= 2'),
  (56,80,'rs >= 1 and v < 5'),(57,80,'rs >= 1 and g >= 3'),
  (58,80,'rs >= 2 and v < 6'),(59,80,'rs >= 1 and m >= 3'),(60,80,'rs >= 1 and v >= 8'),
  (61,80,'g = 1 and a = 1'),(62,80,'g >= 2 and a >= 2'),
  (63,100,'g >= 3 and a >= 3'),(64,100,'g + a >= 8'),
  (65,80,'g >= 3 and m = 0 and ag = 0 and rs = 0'),
  (66,80,'g >= 2 and m = 0 and rs = 0 and v >= 8'),
  (67,80,'v >= 7.5 and g = 0 and a = 0 and ag = 0 and m = 0 and rs = 0'),
  (68,100,'v >= 8.5 and g = 0 and a = 0 and ag = 0 and m = 0 and rs = 0'),
  (69,100,'g + a >= 5 and v >= 9'),
  (70,100,'g >= 3 and a >= 3 and v >= 9 and m = 0 and ag = 0 and rs = 0'),
  (71,80,'g = 0 and a = 0 and v < 5'),
  (72,80,'g = 0 and a = 0 and m = 0 and ag = 0 and rs = 0 and v < 6'),
  (73,80,'g = 0 and a = 0 and m >= 2 and v < 6'),
  (74,80,'ag >= 1 and rs >= 1'),(75,100,'ag >= 1 and rs >= 1 and m >= 1'),
  (76,80,'g >= 1 and a >= 1 and m >= 1 and ag >= 1'),
  (77,100,'g >= 1 and a >= 1 and m >= 1 and ag >= 1 and rs >= 1'),
  (78,80,'m + ag + rs >= 4 and g + a = 0'),
  (79,80,'g + a >= 4 and m + ag + rs >= 3'),
  (80,100,'m + ag + rs >= 5 and v < 5'),
  (81,60,'vp < 5 and v >= 8'),(82,60,'v - vp >= 3'),(83,60,'vp - v >= 3'),
  (84,60,'v > vp and vp > vpp and v - vpp >= 1.5'),
  (85,60,'v < vp and vp < vpp and vpp - v >= 1.5'),
  (86,90,'vp4 is not null and least(v,vp,vpp,vp3,vp4) >= 6 and greatest(v,vp,vpp,vp3,vp4) - least(v,vp,vpp,vp3,vp4) <= 0.5'),
  (87,60,'vpp is not null and (v-vp)*(vp-vpp) < 0 and abs(v-vp) >= 2 and abs(vp-vpp) >= 2'),
  (88,60,'vpp is not null and least(v,vp,vpp) >= 8'),
  (89,90,'vp4 is not null and least(v,vp,vpp,vp3,vp4) >= 8'),
  (90,90,'vp4 is not null and greatest(v,vp,vpp,vp3,vp4) < 6'),
  (91,70,'cnt >= 5 and mv < 6 and v >= 8'),
  (92,70,'cnt >= 5 and mv >= 7.5 and v < 5.5'),
  (93,70,'cnt >= 5 and v - mv >= 2'),(94,70,'cnt >= 5 and mv - v >= 2'),
  (95,70,'cnt >= 5 and mv >= 7.5 and abs(v-mv) <= 0.25'),
  (96,70,'cnt >= 5 and mv < 6 and abs(v-mv) <= 0.25'),
  (97,70,'mp3 is not null and v - mp3 >= 2 and v >= 7.5'),
  (98,70,'mp3 is not null and mp3 - v >= 2 and v < 6'),
  (99,90,'cnt >= 6 and mp5 is not null and mp5 < 6.5 and v >= 9'),
  (100,90,'cnt >= 6 and mp5 is not null and mp5 >= 8.5 and mv >= 8.5 and v >= 9');

insert into public.community_title_variants(rule_id,title)
select id,title from (values
  (1,'Il Dio del Calcetto','L’Essere Supremo'),(2,'Il Marziano','Fuori Categoria'),
  (3,'Il Fenomeno','Il Prescelto'),(4,'Illegale','Il Galáctico'),
  (5,'Il Fuoriclasse','L’Imperatore'),(6,'Il Professionista','Garanzia di Qualità'),
  (7,'Il Compitino','Il Minimo Sindacale'),(8,'Rimandato a Settembre','Il Vorrei ma Non Posso'),
  (9,'Il Cono Arancione','Il Passeggero'),(10,'Errore 404','Il Disastro Nucleare'),
  (11,'L’Unico Colpo','One Shot'),(12,'Doppietta Espresso','Doppia Penetrazione'),
  (13,'Tripletta Imperiale','Il Tridente'),(14,'Poker d’Assi','Le Quattro Stagioni'),
  (15,'La Manita','Cinque Sberle'),(16,'Il Cannoniere','L’Artiglieria Pesante'),
  (17,'La Mitragliatrice','Il Bombardiere'),(18,'La Fabbrica dei Gol','Gol a Km Zero'),
  (19,'Haaland di Periferia','Il Mostro d’Area'),(20,'Il Bomber Incompreso','Gol Senza Gloria'),
  (21,'Il Cameriere','Il Porgipalloni'),(22,'Il Postino','Il Corriere Espresso'),
  (23,'Babbo Natale','Il Benefattore'),(24,'Amazon Prime','Il Distributore Automatico'),
  (25,'L’Ufficio Regali','Il Generoso'),(26,'Il Re degli Assist','La Fabbrica delle Occasioni'),
  (27,'Il Regista','Il Direttore d’Orchestra'),(28,'L’Altruista','Il Gol lo Fai Tu'),
  (29,'Il Geometra','Pirlo del Quartiere'),(30,'Il Santo Donatore','Il Servo della Gleba'),
  (31,'Il Rugbista','Cambio di Sport'),(32,'Il Pilota di Droni','Il Lanciatore di Aquiloni'),
  (33,'Il Terrore dei Piccioni','Contraerea'),(34,'Il Lanciatore Orbitale','SpaceX'),
  (35,'La NASA','Il Programma Apollo'),(36,'Houston, Abbiamo un Problema','L’Agenzia Spaziale'),
  (37,'Il Cecchino Bendato','Il Mirino Difettoso'),(38,'Il Re del Sei Nazioni','Il Calciatore di Rugby'),
  (39,'Il Dirottatore','Il Geometra Ubriaco'),(40,'Il Genio Incompreso','L’Artista dell’Imprecisione'),
  (41,'Il Cavallo di Troia','L’Agente Infiltrato'),(42,'Il Doppio Agente','L’Agente Segreto'),
  (43,'Il Bomber Avversario','Il Traditore della Patria'),(44,'Il Nemico Interno','Il Sabotatore Supremo'),
  (45,'Il Giano Bifronte','Gol a Doppio Senso'),(46,'Il Bomber Indifferenziato','Basta che Entri'),
  (47,'Il Dodicesimo Avversario','Il Compagno Sbagliato'),(48,'L’Autolesionista','Il Fuoco Amico'),
  (49,'Il Disastro Ambulante','La Catastrofe'),(50,'Il Peccatore Redento','L’Errore Perdonato'),
  (51,'Il Dischetto Maledetto','Undici Metri di Vergogna'),(52,'Il Recidivo','Sbagliare è Umano, Perseverare…'),
  (53,'Il Nemico del Dischetto','Il Rigore Proibito'),(54,'Baggio ’94','La Maledizione Americana'),
  (55,'Il Rigore di Beneficenza','Il Donatore di Occasioni'),(56,'Il Braccino Corto','Il Dischetto di Cristallo'),
  (57,'Il Rigore Ininfluente','Il Bomber Perdonato'),(58,'La Pressione Atmosferica','Il Crollo del Dischetto'),
  (59,'Il Rigore sulla Luna','Il Penalista Spaziale'),(60,'Il Rigore Assolto','Il Colpevole Graziato'),
  (61,'Il Tuttofare','Il Coltellino Svizzero'),(62,'Il Maestro','Il Giocatore Completo'),
  (63,'Il Dominatore','Il Padrone del Campo'),(64,'Il Monopolista','L’Imprenditore del Gol'),
  (65,'Il Perfettino','Precisione Tedesca'),(66,'L’Infallibile','Il Chirurgo'),
  (67,'Il Muro di Berlino','La Fortezza'),(68,'L’Eroe Silenzioso','Il Lavoratore Invisibile'),
  (69,'Il Supereroe','L’Avenger'),(70,'Il Giocatore Definitivo','Il Cheat Code'),
  (71,'Il Fantasma','Il Desaparecido'),(72,'L’NPC','Il Figurante'),
  (73,'La Modalità Aereo','Il Wi-Fi Senza Internet'),(74,'Il Pacchetto Disastro','La Combo Maledetta'),
  (75,'Il Tris della Vergogna','Il Triplete al Contrario'),(76,'L’Artista del Caos','L’Imprevedibile'),
  (77,'Il Bingo','La Tombola'),(78,'Il Re Mida al Contrario','Il Distruttore'),
  (79,'Il Genio e la Sregolatezza','Dottor Jekyll e Mister Hyde'),(80,'Il Danno Collaterale','L’Apocalisse'),
  (81,'L’Araba Fenice','Il Risorto'),(82,'Dalle Stalle alle Stelle','La Rinascita'),
  (83,'Dalle Stelle alle Stalle','La Caduta dell’Impero'),(84,'Il Benjamin Button','L’Evoluzione'),
  (85,'Il Declino','La Parabola Discendente'),(86,'L’Orologio Svizzero','La Costante Matematica'),
  (87,'Le Montagne Russe','L’Effetto Yo-Yo'),(88,'Il Terminator','La Macchina Perfetta'),
  (89,'L’Immortale','Il Tiranno'),(90,'La Crisi Infinita','Il Tunnel Senza Uscita'),
  (91,'Il Miracolato','Il Risveglio della Forza'),(92,'Il Talento Sprecato','Il Campione in Ferie'),
  (93,'L’Overperformer','Oltre Ogni Aspettativa'),(94,'L’Underperformer','L’Occasione Mancata'),
  (95,'La Solita Garanzia','Usato Sicuro'),(96,'Il Mai Una Gioia','La Solita Minestra'),
  (97,'Il Cambio di Marcia','Il Turbo'),(98,'Il Motore Fuso','La Retromarcia'),
  (99,'Il Nuovo Re','L’Ascesa al Trono'),(100,'La Leggenda del Calcetto','Il Pallone d’Oro')
) as titles(id,t1,t2)
cross join lateral (values (t1),(t2)) as variants(title);

-- La media non arrotondata applica la stessa esclusione degli estremi del voto ufficiale.
create function public.community_raw_rating(p_match uuid,p_player uuid)
returns numeric language sql stable security definer set search_path=public as $$
  with ballot as (
    select rating, count(*) over () as n,
      row_number() over(order by rating,voter_user_id) as lo,
      row_number() over(order by rating desc,voter_user_id desc) as hi
    from community_votes where match_id=p_match and target_player_id=p_player
  )
  select avg(rating) from ballot where n<5 or (lo>1 and hi>1);
$$;
revoke all on function public.community_raw_rating(uuid,uuid) from public,anon,authenticated;

create function public.assign_community_title(p_match uuid,p_player uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  current_match record; v numeric; prev numeric[]; vp numeric; vpp numeric; vp3 numeric; vp4 numeric;
  mv numeric; mp3 numeric; mp5 numeric; cnt integer; r record; picked integer; chosen text;
  context jsonb; applies boolean; facts text[] := '{}'; caption text; recent text[];
begin
  select coalesce(mp.goals,0) g,coalesce(mp.assist,0) a,coalesce(mp.meta,0) m,
    coalesce(mp.autogol,0) ag,coalesce(mp.rigori_sbagliati,0) rs,
    m.date,m.league_id into current_match
  from match_players mp join matches m on m.id=mp.match_id
  where mp.match_id=p_match and mp.player_id=p_player;
  if not found then return; end if;
  v := public.community_raw_rating(p_match,p_player);
  if v is null then
    update match_players set community_title=null,community_description=null,community_title_rule=null
    where match_id=p_match and player_id=p_player;
    return;
  end if;
  select coalesce(array_agg(h.vote order by h.date desc,h.match_id desc),'{}'::numeric[]) into prev
  from (
    select coalesce(public.community_raw_rating(mp.match_id,mp.player_id),mp.rating) vote,
      m.date,mp.match_id
    from match_players mp join matches m on m.id=mp.match_id
    where mp.player_id=p_player and m.league_id=current_match.league_id
      and (m.date,m.id)<(current_match.date,p_match)
      and mp.rating is not null
  ) h;
  cnt := cardinality(prev)+1;
  vp := prev[1]; vpp := prev[2]; vp3 := prev[3]; vp4 := prev[4];
  mv := (v + coalesce((select sum(x) from unnest(prev) x),0))/cnt;
  if cardinality(prev)>=3 then mp3 := (prev[1]+prev[2]+prev[3])/3; end if;
  if cardinality(prev)>=5 then mp5 := (prev[1]+prev[2]+prev[3]+prev[4]+prev[5])/5; end if;
  context := jsonb_build_object('v',v,'g',current_match.g,'a',current_match.a,'m',current_match.m,
    'ag',current_match.ag,'rs',current_match.rs,'mv',mv,'mp3',mp3,'mp5',mp5,'vp',vp,
    'vpp',vpp,'vp3',vp3,'vp4',vp4,'cnt',cnt);
  for r in select id, predicate from community_title_rules where active
    order by priority desc, length(predicate) desc, id desc loop
    -- Le regole sono scritte solo dalle migrazioni; nessun utente ha INSERT/UPDATE sul catalogo.
    execute 'select coalesce(('||r.predicate||'),false) from (select
      ($1->>''v'')::numeric v,($1->>''g'')::integer g,($1->>''a'')::integer a,
      ($1->>''m'')::integer m,($1->>''ag'')::integer ag,($1->>''rs'')::integer rs,
      ($1->>''mv'')::numeric mv,($1->>''mp3'')::numeric mp3,($1->>''mp5'')::numeric mp5,
      ($1->>''vp'')::numeric vp,($1->>''vpp'')::numeric vpp,($1->>''vp3'')::numeric vp3,
      ($1->>''vp4'')::numeric vp4,($1->>''cnt'')::integer cnt) vars'
      into applies using context;
    if applies then picked := r.id; exit; end if;
  end loop;
  if picked is null then raise exception 'Nessuna regola per il voto %',v; end if;
  select coalesce(array_agg(community_title),'{}'::text[]) into recent from (
    select prior.community_title from match_players prior join matches m on m.id=prior.match_id
    where prior.player_id=p_player and m.league_id=current_match.league_id
      and (m.date,m.id)<(current_match.date,p_match)
    order by m.date desc,m.id desc limit 3
  ) last_three;
  select title into chosen from community_title_variants
    where rule_id=picked order by (title=any(recent)),random() limit 1;
  if chosen is null then raise exception 'Titoli mancanti per la regola %',picked; end if;
  if current_match.g>0 then facts := array_append(facts,current_match.g||' gol'); end if;
  if current_match.a>0 then facts := array_append(facts,current_match.a||' assist'); end if;
  if current_match.m>0 then facts := array_append(facts,current_match.m||' mete (conclusioni sbagliate)'); end if;
  if current_match.ag>0 then facts := array_append(facts,current_match.ag||' autogol'); end if;
  if current_match.rs>0 then facts := array_append(facts,current_match.rs||' rigori sbagliati'); end if;
  caption := 'Voto dei votanti: '||replace(to_char(v,'FM999990.00'),'.',',')||
    ' nella partita del '||to_char(current_match.date,'DD/MM/YYYY')||'. '||
    case when cardinality(facts)>0 then 'Nel tabellino: '||array_to_string(facts,', ')||'.'
      else 'Nessun gol, assist, meta, autogol o rigore sbagliato registrato.' end;
  if picked between 81 and 85 and vp is not null then
    caption := caption||' Il voto della partita precedente era '||replace(to_char(vp,'FM999990.00'),'.',',')||'.';
  elsif picked between 86 and 90 then
    caption := caption||' Il titolo considera anche i voti delle partite precedenti.';
  elsif picked between 91 and 100 then
    caption := caption||' La media voto dopo questa partita è '||replace(to_char(mv,'FM999990.00'),'.',',')||'.';
  end if;
  update match_players set community_title=chosen,community_description=caption,community_title_rule=picked
  where match_id=p_match and player_id=p_player;
end $$;
revoke all on function public.assign_community_title(uuid,uuid) from public,anon,authenticated;

create function public.community_titles_on_vote_state()
returns trigger language plpgsql security definer set search_path=public as $$
declare player record;
begin
  if old.finalized_at is null and new.finalized_at is not null then
    for player in select player_id from match_players where match_id=new.match_id order by player_id loop
      perform public.assign_community_title(new.match_id,player.player_id);
    end loop;
  elsif old.finalized_at is not null and new.finalized_at is null then
    update match_players set community_title=null,community_description=null,community_title_rule=null
    where match_id=new.match_id;
  end if;
  return new;
end $$;
create trigger community_titles_after_finalization
after update of finalized_at on public.community_vote_settings
for each row execute function public.community_titles_on_vote_state();

-- Titoli anche per le votazioni già concluse, in ordine di partita.
do $$ declare item record; begin
  for item in select mp.match_id,mp.player_id from match_players mp
    join community_vote_settings c on c.match_id=mp.match_id and c.finalized_at is not null
    join matches m on m.id=mp.match_id
    where mp.rating is not null and mp.community_title is null
    order by m.date,m.id,mp.player_id loop
    perform public.assign_community_title(item.match_id,item.player_id);
  end loop;
end $$;

create or replace view public.match_player_summaries with (security_invoker=true) as
select match_id,player_id,team,position,rating,goals,assist,autogol,meta,rigori_sbagliati,
  (btrim(coalesce(titolo,''))<>'' or btrim(coalesce(descrizione,''))<>'' or editor_rating is not null) as has_text,
  editor_rating,community_title,community_description
from public.match_players;
grant select on public.match_player_summaries to authenticated;
notify pgrst, 'reload schema';
