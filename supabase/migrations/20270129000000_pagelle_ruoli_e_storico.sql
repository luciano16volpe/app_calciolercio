-- I portieri fissi sono quelli indicati nella partita. Per gli altri vale il ruolo primario in rosa.
insert into public.community_title_rules(id,priority,predicate) values
  (111,885,$p$fixed_keeper and result_kind='DRAW' and gf=0 and ga=0 and v>=7.5$p$),
  (112,850,$p$fixed_keeper and result_kind='WIN' and ga=0 and v>=7.5$p$),
  (113,875,$p$fixed_keeper and result_kind='LOSS' and ga-gf>=3 and v>=8$p$),
  (114,905,$p$fixed_keeper and g>=1 and g<=gf$p$),
  (115,865,$p$fixed_keeper and v>=7.5 and v-keeper_mp3>=1.5$p$),
  (116,815,$p$not fixed_keeper and roster_role='DIF' and g>=2 and g<=gf$p$),
  (117,785,$p$not fixed_keeper and roster_role='MED' and a>=3 and a<=gf and v>=7$p$),
  (118,770,$p$not fixed_keeper and roster_role='ATT' and a>=2 and a<=gf and g=0$p$),
  (119,840,$p$season_votes>=4 and v>=7.5 and v-season_best>=0.1$p$),
  (120,775,$p$v>=8 and v-mp3>=1.5$p$)
on conflict (id) do update set priority=excluded.priority,predicate=excluded.predicate,active=true;

insert into public.community_title_outcome_variants(id,rule_id,outcome,joke_family,title,description) values
  ('R111_DRAW_01',111,'DRAW','verbale','Il custode degli zeri','Portiere fisso, {{score}} e voto {{v}}. Il verbale concede un solo numero diverso da zero.'),
  ('R111_DRAW_02',111,'DRAW','cinema','Il protagonista del film muto','Nello {{score}}, il portiere fisso prende {{v}}. Per gli effetti sonori ripassare alla prossima partita.'),
  ('R112_WIN_01',112,'WIN','ufficio','Lo zero in cassaforte','Portiere fisso, vittoria {{score}} e voto {{v}}. La squadra mette in banca la vittoria e uno zero.'),
  ('R112_WIN_02',112,'WIN','officina','La serratura di serie','Il portiere fisso prende {{v}} nel {{score}}. Il tabellone avversario resta bloccato sullo zero.'),
  ('R113_LOSS_01',113,'LOSS','cinema','Il portiere salvato dalla critica','Portiere fisso, sconfitta {{score}} e voto {{v}}. La recensione del protagonista è migliore di quella del film.'),
  ('R113_LOSS_02',113,'LOSS','scuola','Il promosso nella classe rimandata','{{v}} al portiere fisso nel {{score}}. È la pagella che la squadra appenderebbe in corridoio.'),
  ('R114_WIN_01',114,'WIN','ufficio','I guanti in doppio turno','Portiere fisso, {{g}} gol nel {{score}}. A fine partita presenterà due fogli presenze.'),
  ('R114_WIN_02',114,'WIN','telecronaca','La vittoria con i guanti sul tabellino','Portiere fisso e {{g}} gol nel {{score}}. I guanti entrano anche nella sigla dei marcatori.'),
  ('R114_LOSS_01',114,'LOSS','ufficio','Il reparto porta in trasferta','Portiere fisso, {{g}} gol nella sconfitta {{score}}. Il reparto porta ha aperto una filiale offensiva.'),
  ('R114_LOSS_02',114,'LOSS','cinema','Il cameo dei guanti','Il portiere fisso firma {{g}} gol nel {{score}}. Bella comparsa, il finale resta da riscrivere.'),
  ('R114_DRAW_01',114,'DRAW','viaggio','Il portiere con bagaglio offensivo','Portiere fisso, {{g}} gol nel {{score}}. I guanti viaggiano con bagaglio a mano e firma sul tabellino.'),
  ('R114_DRAW_02',114,'DRAW','verbale','La firma fuori reparto','{{g}} gol da portiere fisso nel {{score}}. Il referto chiede un secondo timbro.'),
  ('R115_WIN_01',115,'WIN','officina','Il tagliando dei guanti','Portiere fisso, {{v}} nel {{score}}, da {{keeper_mp3}} nelle ultime tre da fisso. Collaudo superato.'),
  ('R115_WIN_02',115,'WIN','scuola','Il salto di classe tra i pali','Da {{keeper_mp3}} nelle ultime tre da fisso a {{v}} nel {{score}}. Promosso con i guanti.'),
  ('R115_LOSS_01',115,'LOSS','verbale','Il progresso messo agli atti','Portiere fisso, {{v}} nel {{score}} contro {{keeper_mp3}} nelle ultime tre da fisso. Il miglioramento è a verbale.'),
  ('R115_LOSS_02',115,'LOSS','cinema','Il sequel migliore col finale amaro','Portiere fisso. Da {{keeper_mp3}} nelle ultime tre da fisso a {{v}} nel {{score}}. Il sequel paga.'),
  ('R115_DRAW_01',115,'DRAW','telecronaca','Il sorpasso in pagella','Portiere fisso, {{v}} nel {{score}}, sopra il {{keeper_mp3}} delle ultime tre da fisso. È un sorpasso in pagella.'),
  ('R115_DRAW_02',115,'DRAW','viaggio','Il pareggio con promozione a bordo','Da {{keeper_mp3}} nelle ultime tre da fisso a {{v}} nel {{score}}. I guanti salgono di classe.'),
  ('R116_WIN_01',116,'WIN','ufficio','La trasferta del reparto difesa','Difensore di ruolo, {{g}} gol e vittoria {{score}}. Il reparto attacco ha chiesto una fattura.'),
  ('R116_WIN_02',116,'WIN','telecronaca','Il marcatore del reparto sbagliato','Difensore di ruolo e {{g}} gol nel {{score}}. La telecronaca ha dovuto riscrivere la presentazione.'),
  ('R116_LOSS_01',116,'LOSS','ufficio','Il bilancio del difensore offensivo','Difensore di ruolo, {{g}} gol nella sconfitta {{score}}. La riga delle entrate almeno torna.'),
  ('R116_LOSS_02',116,'LOSS','officina','Il ricambio offensivo','Difensore di ruolo, {{g}} gol nel {{score}}. Il pezzo di ricambio funziona, il collaudo di squadra resta aperto.'),
  ('R116_DRAW_01',116,'DRAW','verbale','Il difensore a referto doppio','Difensore di ruolo, {{g}} gol nel {{score}}. Sul foglio marcatori ha chiesto una riga più lunga.'),
  ('R116_DRAW_02',116,'DRAW','viaggio','Il biglietto di sola andata in attacco','Difensore di ruolo, {{g}} gol nel {{score}}. Il biglietto d’andata lo timbra da marcatore.'),
  ('R117_WIN_01',117,'WIN','viaggio','La centrale delle coincidenze','Centrocampista di ruolo, {{a}} assist nel {{score}}. Stavolta tutte le coincidenze per la vittoria erano in orario.'),
  ('R117_WIN_02',117,'WIN','officina','Il capofficina degli assist','Centrocampista di ruolo, {{a}} assist nel {{score}}. Il reparto consegne chiude il turno con una vittoria.'),
  ('R117_LOSS_01',117,'LOSS','viaggio','Il centralino dei treni persi','Centrocampista di ruolo, {{a}} assist nel {{score}}. Le consegne sono arrivate, il risultato no.'),
  ('R117_LOSS_02',117,'LOSS','ufficio','Le consegne senza premio produzione','Centrocampista di ruolo, {{a}} assist nella sconfitta {{score}}. Il premio produzione è finito nel cassetto.'),
  ('R117_DRAW_01',117,'DRAW','verbale','L’assist protocollato in pareggio','Centrocampista di ruolo, {{a}} assist nel {{score}}. Il verbale registra tutte le consegne e rinvia la vittoria.'),
  ('R117_DRAW_02',117,'DRAW','officina','Il nastro degli assist','Centrocampista di ruolo, {{a}} assist nel {{score}}. Il nastro trasportatore funziona, il tabellone non concede vincitori.'),
  ('R118_WIN_01',118,'WIN','ufficio','L’attaccante con delega al gol','Attaccante di ruolo, zero gol e {{a}} assist nel {{score}}. Ha delegato le firme ai compagni.'),
  ('R118_WIN_02',118,'WIN','cinema','L’attaccante passato ai titoli di coda','Attaccante di ruolo, zero gol e {{a}} assist nel {{score}}. I compagni prendono gli applausi, lui firma la produzione.'),
  ('R118_LOSS_01',118,'LOSS','viaggio','L’attaccante dei pacchi consegnati','Attaccante di ruolo, zero gol e {{a}} assist nel {{score}}. I pacchi partono, la vittoria non arriva.'),
  ('R118_LOSS_02',118,'LOSS','ufficio','La delega senza dividendi','Attaccante di ruolo, zero gol e {{a}} assist nel {{score}}. La delega funziona, i dividendi saltano.'),
  ('R118_DRAW_01',118,'DRAW','telecronaca','La firma prima del marcatore','Attaccante di ruolo, zero gol e {{a}} assist nel {{score}}. In telecronaca lo annunciano un passaggio prima.'),
  ('R118_DRAW_02',118,'DRAW','verbale','L’attaccante in copia conoscenza','Attaccante di ruolo, zero gol e {{a}} assist nel {{score}}. I marcatori firmano, lui è in copia.'),
  ('R119_WIN_01',119,'WIN','verbale','Il primato con timbro e vittoria','{{v}} nel {{score}}, oltre il precedente massimo stagionale di {{season_best}}. Il record è agli atti.'),
  ('R119_WIN_02',119,'WIN','scuola','Il nuovo numero sul registro','{{v}} nel {{score}}, nuovo massimo stagionale dopo {{season_best}}. Sul registro hanno lasciato il posto alla prossima impresa.'),
  ('R119_LOSS_01',119,'LOSS','cinema','Il record nel film del giorno dopo','{{v}} nel {{score}}, sopra il massimo stagionale di {{season_best}}. La squadra salta il finale, lui tiene la recensione.'),
  ('R119_LOSS_02',119,'LOSS','ufficio','Il primato a bilancio separato','{{v}} nel {{score}}, oltre il massimo stagionale di {{season_best}}. Il bilancio individuale chiude in attivo.'),
  ('R119_DRAW_01',119,'DRAW','telecronaca','Il primato in parità','{{v}} nel {{score}}, oltre il massimo stagionale di {{season_best}}. Il pareggio dura solo sul tabellone.'),
  ('R119_DRAW_02',119,'DRAW','verbale','L’aggiornamento del massimo personale','{{v}} nel {{score}}, contro {{season_best}} di massimo stagionale. Il verbale cambia un numero solo.'),
  ('R120_WIN_01',120,'WIN','officina','Il salto dopo il tagliando','Da {{mp3}} di media nelle ultime tre a {{v}} nel {{score}}. Il motore torna a girare.'),
  ('R120_WIN_02',120,'WIN','scuola','La media rifatta in un colpo','{{v}} nel {{score}}, dopo {{mp3}} di media nelle ultime tre. Stavolta l’interrogazione vale una copertina.'),
  ('R120_LOSS_01',120,'LOSS','viaggio','La risalita con coincidenza mancata','{{v}} nel {{score}}, dopo {{mp3}} di media nelle ultime tre. La risalita c’è, il treno della vittoria è partito.'),
  ('R120_LOSS_02',120,'LOSS','cinema','Il riscatto con finale amaro','Da {{mp3}} di media nelle ultime tre a {{v}} nel {{score}}. Si salva la trama personale.'),
  ('R120_DRAW_01',120,'DRAW','telecronaca','Il progresso fuori dal tabellone','Da {{mp3}} di media nelle ultime tre a {{v}} nel {{score}}. Il salto si vede in pagella.'),
  ('R120_DRAW_02',120,'DRAW','officina','Il pareggio con marcia in più','{{v}} nel {{score}}, dopo {{mp3}} di media nelle ultime tre. La marcia in più è sul suo cruscotto.')
on conflict (id) do update set title=excluded.title,description=excluded.description,joke_family=excluded.joke_family,active=true;

create or replace function public.assign_community_title(p_match uuid,p_player uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  current_match record; v numeric; prev numeric[]; vp numeric; vpp numeric; vp3 numeric; vp4 numeric;
  mv numeric; mp3 numeric; mp5 numeric; cnt integer; r record; matching integer[] := '{}';
  keeper_prev numeric[]; keeper_mp3 numeric; season_key text; season_best numeric; season_votes integer;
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
    m.date,m.league_id,p.roles[1] roster_role,mp.player_id=any(m.goalkeeper_ids) fixed_keeper,
    coalesce(mp.community_title_catalog,0)<4
      and (mp.community_title is not null or mp.community_description is not null) legacy_text
    into current_match
  from match_players mp join matches m on m.id=mp.match_id
  join players p on p.id=mp.player_id
  where mp.match_id=p_match and mp.player_id=p_player;
  if not found or current_match.legacy_text then return; end if;
  v := public.community_raw_rating(p_match,p_player);
  outcome_now := public.community_title_outcome(p_match,p_player);
  if v is null or outcome_now is null then
    update match_players set community_title=null,community_description=null,community_title_rule=null,
      community_title_outcome=null,community_title_variant=null,community_title_catalog=null
    where match_id=p_match and player_id=p_player;
    return;
  end if;
  season_key := public.season_key_for_date(current_match.date);
  select coalesce(array_agg(h.vote order by h.date desc,h.match_id desc),'{}'::numeric[]),
    array_agg(h.vote order by h.date desc,h.match_id desc) filter (where h.fixed_keeper),
    max(h.vote) filter (where h.season=season_key),
    count(*) filter (where h.season=season_key)
    into prev,keeper_prev,season_best,season_votes
  from (
    select case when c.finalized_at is not null
           then coalesce(public.community_raw_rating(mp.match_id,mp.player_id),mp.rating)
           else mp.rating end vote,
      m.date,mp.match_id,public.season_key_for_date(m.date) season,
      current_match.fixed_keeper and mp.player_id=any(m.goalkeeper_ids) fixed_keeper
    from match_players mp join matches m on m.id=mp.match_id
    left join community_vote_settings c on c.match_id=m.id
    where mp.player_id=p_player and m.league_id=current_match.league_id
      and (m.date,m.id)<(current_match.date,p_match)
      and m.score_a is not null and m.score_b is not null and mp.rating is not null
      and (c.finalized_at is not null or c.started_at is null)
  ) h;
  cnt := cardinality(prev)+1;
  vp := prev[1]; vpp := prev[2]; vp3 := prev[3]; vp4 := prev[4];
  mv := (v + coalesce((select sum(x) from unnest(prev) x),0))/cnt;
  if cardinality(prev)>=3 then mp3 := (prev[1]+prev[2]+prev[3])/3; end if;
  if cardinality(prev)>=5 then mp5 := (prev[1]+prev[2]+prev[3]+prev[4]+prev[5])/5; end if;
  if cardinality(keeper_prev)>=3 then keeper_mp3 := (keeper_prev[1]+keeper_prev[2]+keeper_prev[3])/3; end if;
  context := jsonb_build_object('v',v,'g',current_match.g,'a',current_match.a,'m',current_match.m,
    'ag',current_match.ag,'rs',current_match.rs,'mv',mv,'mp3',mp3,'mp5',mp5,'vp',vp,
    'vpp',vpp,'vp3',vp3,'vp4',vp4,'cnt',cnt,'gf',current_match.gf,'ga',current_match.ga,'result_kind',outcome_now,
    'fixed_keeper',current_match.fixed_keeper,'roster_role',current_match.roster_role,
    'keeper_mp3',keeper_mp3,'season_best',season_best,'season_votes',season_votes);
  -- Tutte le regole vere, dalla più forte alla più debole.
  for r in select ru.id, ru.predicate from community_title_rules ru where ru.active
    and exists (select 1 from community_title_outcome_variants o
      where o.rule_id=ru.id and o.outcome=outcome_now and o.active)
    order by ru.priority desc, ru.id asc loop
    execute 'select coalesce(('||r.predicate||'),false) from jsonb_to_record($1) as vars(
      v numeric,g int,a int,m int,ag int,rs int,mv numeric,mp3 numeric,mp5 numeric,vp numeric,
      vpp numeric,vp3 numeric,vp4 numeric,cnt int,gf int,ga int,result_kind text,
      fixed_keeper boolean,roster_role text,keeper_mp3 numeric,season_best numeric,season_votes int)'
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
    rendered := replace(replace(chosen.description,'{{score}}',score_text),'{{v}}',vote_text);
    rendered := replace(rendered,'{{g}}',coalesce(current_match.g::text,''));
    rendered := replace(rendered,'{{a}}',coalesce(current_match.a::text,''));
    rendered := replace(rendered,'{{ag}}',coalesce(current_match.ag::text,''));
    rendered := replace(rendered,'{{mp3}}',coalesce(replace(round(mp3,1)::text,'.',','),''));
    rendered := replace(rendered,'{{keeper_mp3}}',coalesce(replace(round(keeper_mp3,1)::text,'.',','),''));
    rendered := replace(rendered,'{{season_best}}',coalesce(replace(trim_scale(round(season_best,2))::text,'.',','),''));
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
    community_title_catalog=4
  where match_id=p_match and player_id=p_player;
end $$;
revoke all on function public.assign_community_title(uuid,uuid) from public,anon,authenticated;

-- I ricalcoli e le riaperture rispettano le pagelle già assegnate con i cataloghi precedenti.
create or replace function public.assign_community_titles_for_match(p_match uuid)
returns void language plpgsql security definer set search_path=public as $$
declare player record;
begin
  update match_players set community_title=null,community_description=null,community_title_rule=null,
    community_title_outcome=null,community_title_variant=null,community_title_catalog=null
  where match_id=p_match and community_title_catalog>=4;
  for player in select mp.player_id from match_players mp
    where mp.match_id=p_match and mp.community_title is null and mp.community_description is null
    order by public.community_raw_rating(p_match,mp.player_id) desc nulls last, mp.player_id loop
    perform public.assign_community_title(p_match,player.player_id);
  end loop;
end $$;

create or replace function public.community_titles_on_vote_state()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if old.finalized_at is null and new.finalized_at is not null then
    perform public.assign_community_titles_for_match(new.match_id);
  elsif old.finalized_at is not null and new.finalized_at is null then
    update match_players set community_title=null,community_description=null,community_title_rule=null,
      community_title_outcome=null,community_title_variant=null,community_title_catalog=null
    where match_id=new.match_id and community_title_catalog>=4;
  end if;
  return new;
end $$;
