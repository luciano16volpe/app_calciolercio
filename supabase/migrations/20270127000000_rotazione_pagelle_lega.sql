-- Sei nuove coppie per esito per le quattro regole più frequenti.
with additions(rule_id, outcome, titles, descriptions) as (values
  (65,'WIN',array['Il Collaudo Superato','Il Notaio della Tripletta','La Fabbrica Senza Scarti','Il Cecchino Puntuale','Il Contabile del Tabellino','Il Geometra della Rete'],array[
    'Almeno tre gol, nessun incidente a verbale. La vittoria esce dal collaudo con il bollino verde.',
    'Certifica almeno tre reti e una vittoria. Gli avversari possono ritirare la copia conforme.',
    'La linea produce gol senza scarti. A fine turno esce anche una vittoria.',
    'Tre o più consegne a destinazione, zero resi. Il servizio porta a casa la partita.',
    'Almeno tre voci all’attivo e nessun errore registrato. Il bilancio di squadra torna in utile.',
    'Prende le misure alla porta e ci infila almeno tre palloni. Il progetto si chiude con una vittoria.']),
  (65,'LOSS',array['Il Collaudo in Trasferta','Il Notaio della Sconfitta','Il Reparto in Attivo','Il Tiratore Senza Copertura','Il Bilancio a Due Velocità','Il Geometra del Cantiere Perso'],array[
    'Il suo collaudo passa con almeno tre gol. Il risultato della squadra non ottiene il certificato.',
    'Almeno tre reti certificate, nessun errore a verbale. Anche la sconfitta purtroppo è autentica.',
    'Il suo reparto produce almeno tre gol puliti. Il resto dell’azienda chiude in perdita.',
    'Almeno tre centri e zero errori registrati. Il tabellone gli dice che serviva la scorta.',
    'Conto personale immacolato, almeno tre reti. Il bilancio di squadra resta in rosso.',
    'La sua parte del progetto fila liscia e vale almeno tre gol. Il cantiere però non si salva.']),
  (65,'DRAW',array['Il Collaudo in Sospeso','Il Notaio del Punto','La Catena in Equilibrio','Il Tiratore in Tregua','La Partita Doppia','Il Geometra della Linea Mediana'],array[
    'Almeno tre gol e nessun errore registrato. Il collaudo si chiude con una firma per parte.',
    'Mettere a verbale almeno tre gol e un pareggio. Nessuna correzione a penna.',
    'La catena sforna almeno tre reti pulite. Gli altri tengono il conto in perfetto equilibrio.',
    'Almeno tre centri senza sbavature a referto. Alla fine le squadre si stringono la mano alla pari.',
    'Lui registra almeno tre gol. Le due colonne del risultato restano perfettamente uguali.',
    'Disegna almeno tre reti senza errori a referto. L’unica linea che non sposta è quella del pareggio.']),
  (7,'WIN',array['Il Sei in Carrozza','Il Compito in Cassaforte','Il Vincitore in Incognito','Il Tornello del Successo','La Promozione di Gruppo','Il Presente sul Verbale'],array[
    'Fa una partita sufficiente e sale sul treno della vittoria. Il biglietto era di seconda classe.',
    'Consegna un compito sufficiente. I compagni mettono la vittoria in cassaforte.',
    'Sufficiente al voto, discreto nei festeggiamenti. La vittoria è intestata anche a lui.',
    'Passa il tornello con la sufficienza. Dall’altra parte c’è già la squadra che festeggia.',
    'Il professore scrive sufficiente. Sul registro di classe compare anche una vittoria.',
    'Il comunicato ufficiale conferma una vittoria e una prestazione sufficiente. Nessun’altra dichiarazione.']),
  (7,'LOSS',array['Il Sei Sotto la Pioggia','Il Compito Senza Bonus','Il Passeggero del Ritorno','La Sufficienza in Saldo','Il Rapporto di Fine Turno','La Promozione Senza Festa'],array[
    'La sufficienza gli fa da ombrello. Il risultato della squadra si bagna lo stesso.',
    'Il compito passa, il tabellone no. Niente bonus per aver rispettato la consegna.',
    'Sufficienza in tasca sul viaggio di ritorno. Per la vittoria ha sbagliato coincidenza.',
    'Porta a casa la sufficienza. Il risultato non era compreso nell’offerta.',
    'Fine turno: prestazione sufficiente e sconfitta. La direzione rimanda i festeggiamenti.',
    'Il voto basta per essere promosso. Il risultato basta per spegnere la musica.']),
  (7,'DRAW',array['Il Sei alla Pari','Il Compito Senza Supplemento','L’Inquilino della Metà','Il Punto da Protocollo','Il Registro in Pareggio','Il Biglietto di Andata e Ritorno'],array[
    'Prestazione sufficiente, risultato pari. Nessuno al tavolo trova il resto da dare.',
    'Consegna un compito sufficiente. Il pareggio non richiede una pagina in più.',
    'Prende casa nella fascia della sufficienza. Il risultato lo divide con gli altri.',
    'Verbale approvato: pagella sufficiente e un punto per parte. Fine della riunione.',
    'Il registro dice sufficiente. Il tabellone dice pari. Per una volta nessuno vuole contestare.',
    'Parte con una prestazione sufficiente. Torna con un pareggio e senza sovrapprezzo.']),
  (72,'WIN',array['Il Viaggio Gratis','La Riserva del Tabellino','Il Comparsa in Parata','Il Testimone della Vittoria','Il Festeggiato Fuori Campo','Il Figurante in Copertina'],array[
    'Sotto la sufficienza e nessun evento a referto. L’autobus dei vincitori gli apre comunque le porte.',
    'Il tabellino delle giocate non lo nomina. Quello della vittoria lo accoglie senza fare domande.',
    'Nessun evento registrato, pagella insufficiente. La comparsa sfila lo stesso con i protagonisti.',
    'Ha un’insufficienza e un tabellino individuale vuoto. Può testimoniare che la squadra ha vinto.',
    'Le statistiche non hanno trovato nulla da segnare. Il gruppo però gli tiene un posto alla festa.',
    'Sotto il sei, senza eventi. In copertina ci finisce lo stesso di fianco a chi ha vinto.']),
  (72,'LOSS',array['La Statua in Distinta','Il Figurante Senza Battute','Il Turno a Vuoto','Il Fascicolo Bianco','Il Presente Non Percettibile','La Comparsa Senza Titoli'],array[
    'In distinta c’è, a referto non lascia eventi. L’insufficienza arriva insieme alla sconfitta.',
    'Nessuna battuta, nessun evento, voto sotto il sei. Anche il film di squadra finisce male.',
    'Turno senza eventi registrati e pagella insufficiente. Il reparto chiude sconfitto.',
    'Fascicolo individuale vuoto a parte l’insufficienza. Il risultato ci aggiunge una sconfitta.',
    'Presente nell’elenco, assente dalle statistiche. Il risultato e la pagella non gli danno una mano.',
    'Sotto la sufficienza e senza eventi a referto. Nei titoli di coda compare anche la sconfitta.']),
  (72,'DRAW',array['Il Figurante della Tregua','La Firma Senza Traccia','Lo Zero in Condominio','Il Fotogramma Vuoto','Il Pareggio in Silenzioso','Il Modulo Non Compilato'],array[
    'Nessun evento, voto insufficiente. La tregua tra le squadre gli evita il finale peggiore.',
    'Firma la presenza senza lasciare eventi a referto. Sotto il sei, ma almeno si finisce pari.',
    'Zero eventi a tabellino e voto insufficiente. Il pareggio è una spesa divisa tra tutti.',
    'Nel suo fotogramma non succede nulla di registrabile. Pagella sotto il sei, film senza vincitore.',
    'Il referto individuale è in modalità silenziosa e il voto è insufficiente. Il tabellone annuncia parità.',
    'Il modulo degli eventi resta vuoto. Il voto è insufficiente, mentre le squadre chiudono alla pari.']),
  (11,'WIN',array['La Firma del Vincitore','Il Timbro in Rete','Il Francobollo del Successo','Il Biglietto con Gol','Il Deposito da Un Gol','L’Autografo Vincente'],array[
    'Segna una rete e mette la firma su una vittoria di squadra.',
    'Timbra il cartellino con un gol. Il turno dei suoi finisce in festa.',
    'Un gol affranca la sua cartolina. La squadra la spedisce con una vittoria.',
    'Il suo contributo al tabellino è un gol. Il biglietto della squadra porta alla vittoria.',
    'Versa una rete sul conto comune. Alla chiusura la squadra ritira una vittoria.',
    'Un solo gol, ma c’è il suo autografo sul referto della vittoria.']),
  (11,'LOSS',array['La Firma sul Referto Sbagliato','Il Timbro Senza Premio','La Cartolina dalla Sconfitta','Il Biglietto Bucato','Il Credito Non Riscosso','L’Autografo nella Pioggia'],array[
    'Lascia la sua firma con un gol. Il referto finale racconta comunque una sconfitta.',
    'Timbra con una rete. A fine turno il premio partita va agli altri.',
    'Segna una volta e manda una cartolina dal tabellino. Il timbro postale dice sconfitta.',
    'Un gol gli buca il biglietto. La squadra scende comunque alla fermata della sconfitta.',
    'Mette una rete a credito. Il saldo della squadra non basta per evitare la sconfitta.',
    'Firma un gol e torna in spogliatoio con una sconfitta. L’autografo regge, il tabellone no.']),
  (11,'DRAW',array['La Firma in Coabitazione','Il Timbro della Tregua','La Cartolina a Due Indirizzi','Il Biglietto da Un Punto','Il Deposito in Pari','L’Autografo sul Pareggio'],array[
    'Segna una rete e firma il referto. Sul risultato finale c’è la firma di entrambe le squadre.',
    'Timbra una volta in porta. La partita si chiude con un armistizio.',
    'Una rete sulla cartolina. Il risultato finale ha due destinatari alla pari.',
    'Il suo biglietto personale vale un gol. La partita restituisce un punto per parte.',
    'Deposita un gol nel conto comune. I conti delle squadre si chiudono uguali.',
    'Firma una rete sul tabellino. La partita resta senza vincitore, ma l’autografo è autentico.'])
)
insert into public.community_title_outcome_variants(id,rule_id,outcome,title,description)
select 'R'||lpad(rule_id::text,3,'0')||'_'||outcome||'_ROT'||pos,
  rule_id,outcome,title,description
from additions
cross join lateral unnest(titles,descriptions) with ordinality as variant(title,description,pos)
on conflict (id) do update set title=excluded.title,description=excluded.description,active=true;

create or replace function public.assign_community_title(p_match uuid,p_player uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  current_match record; v numeric; prev numeric[]; vp numeric; vpp numeric; vp3 numeric; vp4 numeric;
  mv numeric; mp3 numeric; mp5 numeric; cnt integer; r record; matching integer[] := '{}';
  chosen record; context jsonb; applies boolean; outcome_now text;
  common_rules constant integer[] := array[5,6,7,8,9,11,12,21,22,31,32,61,72];
begin
  select coalesce(mp.goals,0) g,coalesce(mp.assist,0) a,coalesce(mp.meta,0) m,
    coalesce(mp.autogol,0) ag,coalesce(mp.rigori_sbagliati,0) rs,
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
    'vpp',vpp,'vp3',vp3,'vp4',vp4,'cnt',cnt);
  -- Tutte le regole vere, dalla più forte alla più debole.
  for r in select ru.id, ru.predicate from community_title_rules ru where ru.active
    and exists (select 1 from community_title_outcome_variants o
      where o.rule_id=ru.id and o.outcome=outcome_now and o.active)
    order by ru.priority desc, ru.id asc loop
    execute 'select coalesce(('||r.predicate||'),false) from (select
      ($1->>''v'')::numeric v,($1->>''g'')::integer g,($1->>''a'')::integer a,
      ($1->>''m'')::integer m,($1->>''ag'')::integer ag,($1->>''rs'')::integer rs,
      ($1->>''mv'')::numeric mv,($1->>''mp3'')::numeric mp3,($1->>''mp5'')::numeric mp5,
      ($1->>''vp'')::numeric vp,($1->>''vpp'')::numeric vpp,($1->>''vp3'')::numeric vp3,
      ($1->>''vp4'')::numeric vp4,($1->>''cnt'')::integer cnt) vars'
      into applies using context;
    if applies then matching := array_append(matching, r.id); end if;
  end loop;
  if cardinality(matching)=0 then raise exception 'Nessuna regola per il voto % e l''esito %',v,outcome_now; end if;
  -- Count titles across the whole league, not just for this player.
  with recent_matches as (
    select m.id from matches m
    where m.league_id=current_match.league_id and (m.date,m.id)<(current_match.date,p_match)
      and m.score_a is not null and m.score_b is not null
    order by m.date desc,m.id desc
    limit 2
  ), used_texts as (
    select mp.community_title title, mp.community_description description,
      mp.community_title_rule rule_id, mp.match_id=p_match same_match
    from match_players mp
    where mp.community_title is not null
      and (mp.match_id in (select id from recent_matches)
        or (mp.match_id=p_match and mp.player_id<>p_player))
  )
  select o.id,o.title,o.description,o.rule_id into chosen
  from community_title_outcome_variants o
  cross join lateral (
    select count(*) filter (where u.same_match and (u.title=o.title or u.description=o.description)) duplicates,
      count(*) filter (where not u.same_match and (u.title=o.title or u.description=o.description)) replays,
      count(*) filter (where u.rule_id=o.rule_id) rule_uses
    from used_texts u
  ) counts
  where o.rule_id=any(matching) and o.outcome=outcome_now and o.active
  order by counts.duplicates, (counts.replays>0),
    -- Keep distinctive performances on their main rule when a fresh text is available.
    case when matching[1]=any(common_rules) then (not (o.rule_id=any(common_rules)))
         else (o.rule_id<>matching[1]) end,
    counts.replays,
    case when matching[1]=any(common_rules) and o.rule_id=any(common_rules) then counts.rule_uses else 0 end,
    array_position(matching,o.rule_id),
    md5(p_match::text||p_player::text||o.id||'league-rotation'), o.id
  limit 1;

  update match_players set community_title=chosen.title,community_description=chosen.description,
    community_title_rule=chosen.rule_id,community_title_outcome=outcome_now,community_title_variant=chosen.id,
    community_title_catalog=2
  where match_id=p_match and player_id=p_player;
end $$;
revoke all on function public.assign_community_title(uuid,uuid) from public,anon,authenticated;
