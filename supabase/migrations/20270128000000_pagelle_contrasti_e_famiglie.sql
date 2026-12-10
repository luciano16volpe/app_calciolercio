-- Gli zeri predefiniti non certificano la completezza del tabellino.
alter table public.matches add column if not exists stats_confirmed boolean not null default false;
alter table public.community_title_outcome_variants add column if not exists joke_family text;

-- Alcune metafore già presenti nel catalogo hanno una famiglia riconoscibile.
-- I testi ambigui restano senza famiglia invece di essere accorpati automaticamente.
update public.community_title_outcome_variants v set joke_family = case
  when text ~ 'bilancio|fatturat|aziend|contabil|amministrator|reparto|sindacat|contratt|conto comune|saldo' then 'ufficio'
  when text ~ 'verbale|notai|fascicolo|certificat|protocollo|comunicato|referto' then 'verbale'
  when text ~ 'compito|professor|scuola|registro|promoss|a settembre' then 'scuola'
  when text ~ 'bigliett|cartolin|treno|autobus|carrozza|passegger|fermata' then 'viaggio'
  when text ~ 'film|cinema|spettacolo|protagonist|comparsa|figurant|sceneggiat' then 'cinema'
  when text ~ 'miracol|dio del|messia|profezi|apostol' then 'epica'
  when text ~ 'cantiere|geometr|progett|fabbric|collaudo|catena di montaggio' then 'officina'
end
from (select id, lower(title || ' ' || description) text from public.community_title_outcome_variants) source
where v.id=source.id and v.joke_family is null;

insert into public.community_title_rules(id,priority,predicate) values
  (101,835,$p$result_kind='LOSS' and g>=3 and g<=gf and ga-gf=1$p$),
  (102,685,$p$result_kind='DRAW' and g>=2 and g<=gf$p$),
  (103,752,$p$result_kind='WIN' and v<=5.5 and gf-ga>=3$p$),
  (104,820,$p$result_kind='LOSS' and v>=8 and ga-gf>=3$p$),
  (105,700,$p$result_kind='DRAW' and gf=0 and ga=0 and v>=7.5$p$),
  (106,735,$p$result_kind='WIN' and g>=1 and g<=gf and ag>=1 and ag<=ga$p$),
  (107,710,$p$result_kind='LOSS' and a>=2 and a<=gf and ga-gf=1$p$),
  (108,765,$p$result_kind='WIN' and v>=7 and v<8 and v-mp3>=1.5$p$),
  (109,710,$p$result_kind='WIN' and gf-ga=1 and v>=7.8 and v<8.5 and g=0 and a=0 and m=0 and ag=0 and rs=0$p$),
  (110,675,$p$result_kind='WIN' and g>=2 and g<=gf and v<=6.5$p$)
on conflict (id) do update set priority=excluded.priority,predicate=excluded.predicate,active=true;

insert into public.community_title_outcome_variants(id,rule_id,outcome,joke_family,title,description) values
  ('R101_LOSS_01',101,'LOSS','ufficio','Il reparto in utile','{{g}} gol nel {{score}}. Il reparto ha fatto fatturato, l’azienda ha chiuso in perdita.'),
  ('R101_LOSS_02',101,'LOSS','cinema','Il protagonista del finale sbagliato','Fa {{g}} gol, finisce {{score}}. La sceneggiatura gli doveva almeno un finale diverso.'),
  ('R102_DRAW_01',102,'DRAW','verbale','Il reclamo dell’attaccante','A referto: {{g}} gol nel {{score}}. Il reclamo per la mancata vittoria è agli atti.'),
  ('R102_DRAW_02',102,'DRAW','viaggio','Il viaggio con coincidenza persa','Carica {{g}} gol sul treno del {{score}}. La coincidenza per la vittoria parte senza di lui.'),
  ('R103_WIN_01',103,'WIN','scuola','L’insufficienza in gita premio','Prende {{v}}, la squadra vince {{score}}. La gita di classe si fa lo stesso.'),
  ('R103_WIN_02',103,'WIN','telecronaca','Applausi dal tabellone','Dal campo arriva un {{v}}, dal tabellone un {{score}}. Il pubblico applaude la squadra.'),
  ('R104_LOSS_01',104,'LOSS','cinema','L’ottima recensione del flop','Voto {{v}}, sconfitta {{score}}. La critica salva l’attore, il film esce dalle sale.'),
  ('R104_LOSS_02',104,'LOSS','officina','Il motore superstite','Voto {{v}} nel {{score}}. Il motore passa il collaudo, la macchina rientra sul carro attrezzi.'),
  ('R105_DRAW_01',105,'DRAW','telecronaca','La voce del tabellone muto','Voto {{v}} nello {{score}}. La telecronaca ha trovato un protagonista anche senza gol.'),
  ('R105_DRAW_02',105,'DRAW','verbale','Menzione a porte chiuse','Il verbale segna {{score}} e un {{v}} in pagella. Per il gol si riconvoca la riunione.'),
  ('R106_WIN_01',106,'WIN','ufficio','Il doppio conto','{{g}} gol, {{ag}} autogol e vittoria {{score}}. Ha mosso soldi su entrambi i conti.'),
  ('R106_WIN_02',106,'WIN','telecronaca','Il corrispondente delle due porte','{{g}} gol e {{ag}} autogol nel {{score}}. Una telecamera sola non gli bastava.'),
  ('R107_LOSS_01',107,'LOSS','viaggio','Il corriere del punto mancato','Consegna {{a}} assist nel {{score}}. La spedizione è arrivata, il pareggio risulta ancora in viaggio.'),
  ('R107_LOSS_02',107,'LOSS','ufficio','L’assistenza clienti senza rimborso','{{a}} assist e sconfitta {{score}}. L’assistenza funziona, il pareggio non rientra nella garanzia.'),
  ('R108_WIN_01',108,'WIN','scuola','L’interrogazione di riscatto','Da {{mp3}} di media nelle ultime tre a {{v}}. La risalita coincide col {{score}}.'),
  ('R108_WIN_02',108,'WIN','officina','Il tagliando riuscito','Dopo tre partite a {{mp3}} di media, esce con {{v}} e vittoria {{score}}. L’officina richiude.'),
  ('R109_WIN_01',109,'WIN','verbale','La presenza che fa fede','Nel {{score}} nessun evento individuale a referto, ma prende {{v}}. La pagella mette la firma.'),
  ('R109_WIN_02',109,'WIN','cinema','I titoli di coda lo premiano','Nel {{score}} nessun evento a referto, ma voto {{v}}. Il premio arriva dopo i titoli di coda.'),
  ('R110_WIN_01',110,'WIN','telecronaca','Le reti e le pagelle litigano','{{g}} gol nel {{score}}, voto {{v}}. Tabellino e pagella si rifiutano di parlare al microfono insieme.'),
  ('R110_WIN_02',110,'WIN','scuola','Il compito con le reti','{{g}} gol e vittoria {{score}}. Sul foglio, però, c’è {{v}}. La revisione del compito è richiesta.')
on conflict (id) do update set title=excluded.title,description=excluded.description,joke_family=excluded.joke_family,active=true;

create or replace function public.assign_community_title(p_match uuid,p_player uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  current_match record; v numeric; prev numeric[]; vp numeric; vpp numeric; vp3 numeric; vp4 numeric;
  mv numeric; mp3 numeric; mp5 numeric; cnt integer; r record; matching integer[] := '{}';
  chosen record; context jsonb; applies boolean; outcome_now text; rendered text; score_text text; vote_text text; stats_text text;
  common_rules constant integer[] := array[5,6,7,8,9,11,12,21,22,31,32,61,72];
begin
  select case when m.stats_confirmed then mp.goals else nullif(mp.goals,0) end g,
    case when m.stats_confirmed then mp.assist else nullif(mp.assist,0) end a,
    case when m.stats_confirmed then mp.meta else nullif(mp.meta,0) end m,
    case when m.stats_confirmed then mp.autogol else nullif(mp.autogol,0) end ag,
    case when m.stats_confirmed then mp.rigori_sbagliati else nullif(mp.rigori_sbagliati,0) end rs,
    case when mp.team='A' then m.score_a else m.score_b end gf,
    case when mp.team='A' then m.score_b else m.score_a end ga,
    m.date,m.league_id into current_match
  from match_players mp join matches m on m.id=mp.match_id
  where mp.match_id=p_match and mp.player_id=p_player;
  if not found then return; end if;
  v := public.community_raw_rating(p_match,p_player);
  outcome_now := public.community_title_outcome(p_match,p_player);
  if v is null or outcome_now is null then
    update match_players set community_title=null,community_description=null,community_title_rule=null,
      community_title_outcome=null,community_title_variant=null,community_title_catalog=null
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
    'vpp',vpp,'vp3',vp3,'vp4',vp4,'cnt',cnt,'gf',current_match.gf,'ga',current_match.ga,'result_kind',outcome_now);
  -- Tutte le regole vere, dalla più forte alla più debole.
  for r in select ru.id, ru.predicate from community_title_rules ru where ru.active
    and exists (select 1 from community_title_outcome_variants o
      where o.rule_id=ru.id and o.outcome=outcome_now and o.active)
    order by ru.priority desc, ru.id asc loop
    execute 'select coalesce(('||r.predicate||'),false) from jsonb_to_record($1) as vars(
      v numeric,g int,a int,m int,ag int,rs int,mv numeric,mp3 numeric,mp5 numeric,vp numeric,
      vpp numeric,vp3 numeric,vp4 numeric,cnt int,gf int,ga int,result_kind text)'
      into applies using context;
    if applies then matching := array_append(matching, r.id); end if;
  end loop;
  if cardinality(matching)=0 then raise exception 'Nessuna regola per il voto % e l''esito %',v,outcome_now; end if;
  -- La rotazione tiene conto dei testi assegnati a tutti i giocatori della lega.
  with recent_matches as (
    select m.id from matches m
    where m.league_id=current_match.league_id and (m.date,m.id)<(current_match.date,p_match)
      and m.score_a is not null and m.score_b is not null
    order by m.date desc,m.id desc
    limit 2
  ), used_texts as (
    select mp.community_title title, mp.community_description description,
      mp.community_title_rule rule_id, mp.community_title_variant variant_id, saved.joke_family, mp.match_id=p_match same_match
    from match_players mp
    left join community_title_outcome_variants saved on saved.id=mp.community_title_variant
    where mp.community_title is not null
      and (mp.match_id in (select id from recent_matches)
        or (mp.match_id=p_match and mp.player_id<>p_player))
  )
  select o.id,o.title,o.description,o.rule_id into chosen
  from community_title_outcome_variants o
  cross join lateral (
    select count(*) filter (where u.same_match and (u.variant_id=o.id or u.title=o.title or u.description=o.description)) duplicates,
      count(*) filter (where not u.same_match and (u.variant_id=o.id or u.title=o.title or u.description=o.description)) replays,
      count(*) filter (where u.rule_id=o.rule_id) rule_uses,
      count(*) filter (where u.joke_family=o.joke_family) family_uses
    from used_texts u
  ) counts
  where o.rule_id=any(matching) and o.outcome=outcome_now and o.active
  order by counts.duplicates, (counts.replays>0),
    -- Se c’è un testo fresco, le prestazioni particolari mantengono la loro regola.
    case when matching[1]=any(common_rules) then (not (o.rule_id=any(common_rules)))
         else (o.rule_id<>matching[1]) end,
    counts.replays, counts.family_uses,
    case when matching[1]=any(common_rules) and o.rule_id=any(common_rules) then counts.rule_uses else 0 end,
    array_position(matching,o.rule_id),
    md5(p_match::text||p_player::text||o.id||'league-rotation'), o.id
  limit 1;

  score_text := current_match.gf::text||'–'||current_match.ga::text;
  vote_text := replace(trim_scale(round(v,2))::text,'.',',');
  if chosen.rule_id >= 101 then
    rendered := replace(replace(replace(replace(replace(replace(chosen.description,
      '{{score}}',score_text),'{{v}}',vote_text),
      '{{g}}',coalesce(current_match.g::text,'')),'{{a}}',coalesce(current_match.a::text,'')),
      '{{ag}}',coalesce(current_match.ag::text,'')),'{{mp3}}',coalesce(replace(round(mp3,1)::text,'.',','),''));
  else
    stats_text := concat_ws(' · ',
      case when current_match.g>0 then current_match.g||' gol' end,
      case when current_match.a>0 then current_match.a||' assist' end,
      case when current_match.m=1 then '1 meta' when current_match.m>1 then current_match.m||' mete' end,
      case when current_match.ag>0 then current_match.ag||' autogol' end,
      case when current_match.rs=1 then '1 rigore sbagliato' when current_match.rs>1 then current_match.rs||' rigori sbagliati' end);
    rendered := concat_ws(' · ',chosen.description||' Voto '||vote_text, 'Risultato '||score_text, nullif(stats_text,''))||'.';
  end if;
  update match_players set community_title=chosen.title,community_description=rendered,
    community_title_rule=chosen.rule_id,community_title_outcome=outcome_now,community_title_variant=chosen.id,
    community_title_catalog=3
  where match_id=p_match and player_id=p_player;
end $$;
revoke all on function public.assign_community_title(uuid,uuid) from public,anon,authenticated;

create or replace function public.community_titles_on_result_change()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if (new.score_a,new.score_b,new.stats_confirmed) is distinct from (old.score_a,old.score_b,old.stats_confirmed)
    and exists (select 1 from community_vote_settings c where c.match_id=new.id and c.finalized_at is not null) then
    perform public.assign_community_titles_for_match(new.id);
  end if;
  return new;
end $$;
drop trigger if exists community_titles_after_result on public.matches;
create trigger community_titles_after_result
after update of score_a,score_b,stats_confirmed on public.matches
for each row execute function public.community_titles_on_result_change();

-- Il salvataggio admin aggiorna una sola volta le pagelle, dopo tutti i contatori.
create or replace function public.refresh_community_titles_after_stats(p_match uuid)
returns void language plpgsql security definer set search_path=public as $$
begin
  if auth.uid() is null or not exists (
    select 1 from matches m where m.id=p_match and public.is_league_admin(m.league_id)
  ) then raise exception 'Partita non trovata o permesso negato'; end if;
  if exists (select 1 from community_vote_settings c where c.match_id=p_match and c.finalized_at is not null) then
    perform public.assign_community_titles_for_match(p_match);
  end if;
end $$;
revoke all on function public.refresh_community_titles_after_stats(uuid) from public,anon;
grant execute on function public.refresh_community_titles_after_stats(uuid) to authenticated;

create or replace function public.save_match_ratings(p_match uuid, p_rows jsonb, p_header jsonb default null, p_untouched_texts uuid[] default '{}')
returns void language plpgsql security invoker set search_path=public as $$
declare lid uuid; r record; affected integer; expected integer; previous_header record; stats_changed boolean;
begin
  select league_id into lid from matches where id = p_match;
  if auth.uid() is null or lid is null or not public.is_league_admin(lid) then
    raise exception 'Partita non trovata o permesso negato'; end if;
  select score_a,score_b,stats_confirmed into previous_header from matches where id = p_match for update;
  if not found then raise exception 'Partita non trovata'; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' then raise exception 'Pagelle non valide'; end if;
  if exists (select 1 from jsonb_array_elements(p_rows) x group by x->>'player_id' having count(*) > 1)
     or exists (select 1 from jsonb_array_elements(p_rows) x where not exists (
       select 1 from match_players mp where mp.match_id = p_match and mp.player_id = (x->>'player_id')::uuid)) then
    raise exception 'Giocatore duplicato o non presente nella partita'; end if;
  select exists (
    select 1 from match_players mp
    left join jsonb_to_recordset(p_rows) as entry(player_id uuid,goals smallint,assist smallint,autogol smallint,meta smallint,rigori_sbagliati smallint)
      on entry.player_id=mp.player_id
    where mp.match_id=p_match and (mp.goals,mp.assist,mp.autogol,mp.meta,mp.rigori_sbagliati)
      is distinct from (coalesce(entry.goals,0),coalesce(entry.assist,0),coalesce(entry.autogol,0),coalesce(entry.meta,0),coalesce(entry.rigori_sbagliati,0))
  ) into stats_changed;
  select count(*) into expected from match_players where match_id = p_match;
  update match_players mp set goals = 0, assist = 0, autogol = 0, meta = 0, rigori_sbagliati = 0,
    titolo = case when mp.player_id = any(coalesce(p_untouched_texts, '{}')) then mp.titolo else null end,
    descrizione = case when mp.player_id = any(coalesce(p_untouched_texts, '{}')) then mp.descrizione else null end
    where mp.match_id = p_match and not exists (
      select 1 from jsonb_array_elements(p_rows) x where (x->>'player_id')::uuid = mp.player_id);
  get diagnostics affected = row_count;
  if exists (select 1 from jsonb_array_elements(p_rows) x where x ? 'editor_rating' and nullif(x->>'editor_rating','') is not null and ((x->>'editor_rating')::numeric < 1 or (x->>'editor_rating')::numeric > 10 or (x->>'editor_rating')::numeric * 2 <> trunc((x->>'editor_rating')::numeric * 2))) then raise exception 'Voto editoriale non valido'; end if;
  for r in select * from jsonb_to_recordset(p_rows) as x(
    player_id uuid, rating numeric, editor_rating numeric, goals smallint, assist smallint, autogol smallint,
    meta smallint, rigori_sbagliati smallint, titolo text, descrizione text, write_text boolean)
  loop
    update match_players set goals = r.goals, assist = r.assist, autogol = r.autogol, meta = r.meta, rigori_sbagliati = r.rigori_sbagliati,
      editor_rating = case when exists (select 1 from jsonb_array_elements(p_rows) x where (x->>'player_id')::uuid=r.player_id and x ? 'editor_rating') then r.editor_rating else editor_rating end,
      titolo = case when r.write_text then nullif(r.titolo, '') else titolo end,
      descrizione = case when r.write_text then nullif(r.descrizione, '') else descrizione end
      where match_id = p_match and player_id = r.player_id;
    if not found then raise exception 'Pagella non salvata'; end if;
    affected := affected + 1;
  end loop;
  if affected <> expected then raise exception 'Pagelle non salvate'; end if;
  if p_header is not null then
    update matches set stats_confirmed = coalesce((p_header->>'stats_confirmed')::boolean, stats_confirmed),
      score_a = (p_header->>'score_a')::smallint,
      score_b = (p_header->>'score_b')::smallint, notes = nullif(btrim(p_header->>'notes'), ''),
      play_time = (p_header->>'play_time')::time, place = nullif(btrim(p_header->>'place'), ''),
      place_lat = (p_header->>'place_lat')::double precision, place_lng = (p_header->>'place_lng')::double precision,
      place_url = nullif(btrim(p_header->>'place_url'), '') where id = p_match;
    if not found then raise exception 'Risultato non salvato'; end if;
  end if;
  -- Quando cambiano risultato o conferma, il trigger della partita ha già ricalcolato i titoli.
  if stats_changed and exists(select 1 from matches m where m.id=p_match
    and (m.score_a,m.score_b,m.stats_confirmed) is not distinct from
        (previous_header.score_a,previous_header.score_b,previous_header.stats_confirmed)) then
    perform public.refresh_community_titles_after_stats(p_match);
  end if;
end $$;
