import { readFileSync, writeFileSync } from 'node:fs';

// In ordine di numero del catalogo: due descrizioni per ognuna delle 100 regole.
const descriptions = [
  `Prestazione divina. Anche il concetto di perfezione si inchina davanti alla sua pagella.`,
  `Ha raggiunto un livello di superiorità incompatibile con il calcetto amatoriale.`,
  `Evidentemente proveniente da un pianeta in cui il calcio si gioca diversamente.`,
  `Il suo talento meriterebbe un campionato diverso. O almeno avversari più competitivi.`,
  `Una prestazione da applausi, di quelle che fanno dimenticare quanto costa l'affitto del campo.`,
  `Le antiche profezie parlavano di lui. Finalmente abbiamo capito perché.`,
  `Una prestazione talmente superiore da meritare un'indagine della federazione.`,
  `Per una sera, il calcetto di periferia ha avuto la sua stella internazionale.`,
  `Classe, qualità e una pagella che non lascia spazio alle discussioni.`,
  `Si prende il campo, la scena e una valutazione degna del suo impero.`,
  `Prestazione di qualità. Peccato che a fine partita non arrivi lo stipendio.`,
  `Una prestazione certificata, affidabile e conforme agli standard del buon calcetto.`,
  `Fa quello che deve, senza entusiasmare troppo né provocare danni irreparabili.`,
  `Prestazione sufficiente. Ha rispettato gli obblighi contrattuali senza concedere straordinari.`,
  `La sufficienza resta un obiettivo da raggiungere. Consigliato un corso di recupero.`,
  `Le intenzioni probabilmente c'erano. Il risultato, purtroppo, non è pervenuto.`,
  `Una prestazione che ricorda pericolosamente l'attrezzatura utilizzata durante il riscaldamento.`,
  `Ha partecipato al viaggio, ma difficilmente qualcuno gli affiderebbe il volante.`,
  `Prestazione calcistica non trovata. Riprovare alla prossima partita.`,
  `Una pagella che richiede l'intervento delle autorità competenti e un piano di bonifica.`,
  `Un gol, una firma, una piccola traccia lasciata nella storia della partita.`,
  `Un solo gol, sufficiente per iscrivere il proprio nome nel tabellino.`,
  `Due gol serviti direttamente sul campo. Caldi, puntuali e senza bisogno di prenotazione.`,
  `Due incursioni vincenti nelle difese avversarie. Il nome dice già abbastanza.`,
  `Tre gol per ricordare a tutti chi comanda quando si tratta di segnare.`,
  `Tre reti, tre colpi, una sola identità offensiva.`,
  `Cala quattro carte vincenti e trasforma la partita nel proprio tavolo da gioco.`,
  `Quattro gol, uno per stagione. Una prestazione completa come una pizza ben condita.`,
  `Cinque gol. Stavolta le dita di una mano servono davvero per tenere il conto.`,
  `Cinque reti recapitate agli avversari, senza particolare attenzione alla loro autostima.`,
  `Sei gol in una sola partita. Il reparto offensivo può dichiararsi pienamente operativo.`,
  `Sei colpi a segno. Gli avversari avrebbero preferito una serata più tranquilla.`,
  `Sette gol e una frequenza realizzativa decisamente poco rispettosa degli avversari.`,
  `Sette reti. Una produzione offensiva che merita una categoria statistica tutta sua.`,
  `La produzione industriale di reti procede senza interruzioni, ben oltre qualsiasi normale capacità produttiva.`,
  `Produce gol direttamente sul campo, in quantità abbondanti e senza intermediari.`,
  `Numerosi gol e una pagella stellare. Manchester potrebbe iniziare a interessarsi.`,
  `Segna ripetutamente e convince anche i giudici più severi. Una serata da vero predatore.`,
  `Segna più volte, ma evidentemente i gol non bastano a conquistare i suoi compagni.`,
  `Le reti arrivano, gli applausi molto meno. La pagella presenta un conto salato.`,
  `Serve un pallone vincente direttamente al tavolo del compagno. Servizio incluso.`,
  `Consegna al compagno l'occasione giusta per entrare nel tabellino.`,
  `Due consegne effettuate con successo. Entrambe recapitate all'indirizzo del gol.`,
  `Due assist consegnati puntualmente, senza ritardi né costi di spedizione.`,
  `Distribuisce tre regali ai compagni. Evidentemente per lui è già Natale.`,
  `Tre assist donati alla causa comune. Un esempio di generosità calcistica.`,
  `Quattro consegne vincenti nella stessa serata. Abbonamento decisamente conveniente.`,
  `Basta farsi trovare pronti: dalla macchina escono assist in quantità industriali.`,
  `Cinque assist confezionati con cura e distribuiti ai fortunati destinatari.`,
  `Cinque volte preferisce regalare la gloria ai compagni. Meriterebbe una detrazione fiscale.`,
  `Trasforma i compagni in marcatori con una frequenza impressionante.`,
  `Produce assist senza sosta. Il reparto commerciale della squadra ringrazia.`,
  `Costruisce gol per gli altri e raccoglie una pagella da protagonista assoluto.`,
  `Dirige la sinfonia offensiva, facendo suonare ai compagni le note più importanti.`,
  `Non segna personalmente, ma contribuisce alla felicità realizzativa di almeno due compagni.`,
  `Rinuncia alla gloria personale per distribuire occasioni vincenti agli altri.`,
  `Disegna geometrie perfette, distribuisce assist e ottiene una valutazione all'altezza del progetto.`,
  `Qualità e assist da grande regista, con un ingaggio decisamente più accessibile.`,
  `Regala assist a tutti, ma nessuno sembra disposto a ricambiare con una buona pagella.`,
  `Lavora per la gloria degli altri e riceve in cambio una misera insufficienza.`,
  `Una conclusione che avrebbe probabilmente riscosso maggiore successo in un campo da rugby.`,
  `Per un istante dimentica le regole del calcetto e si dedica a una disciplina alternativa.`,
  `Due palloni spediti nello spazio aereo locale. Autorizzazioni di volo ancora da verificare.`,
  `Due conclusioni prendono il volo. Manca soltanto il filo per recuperarle.`,
  `Tre mete e una crescente preoccupazione tra i volatili della zona.`,
  `Tre lanci diretti verso obiettivi situati ben oltre la normale altezza della porta.`,
  `Quattro palloni candidati ufficialmente all'ingresso nell'orbita terrestre.`,
  `Quattro lanci completati. Il programma spaziale procede meglio di quello calcistico.`,
  `Cinque missioni spaziali finanziate direttamente con il costo del campo.`,
  `Cinque tentativi di raggiungere la Luna. Il pallone potrebbe essere ancora in viaggio.`,
  `Il numero di palloni lanciati verso il cielo ha superato ogni ragionevole previsione.`,
  `Lancia palloni nello spazio con una produttività degna di un ente governativo.`,
  `La mira non collabora. Almeno due mete e nessuna rete all'attivo.`,
  `Il bersaglio rimane inviolato, mentre il cielo riceve ripetute visite indesiderate.`,
  `Più mete che gol. La federazione del rugby osserva con crescente interesse.`,
  `Il suo rendimento suggerisce che la porta dovrebbe avere due pali molto più alti.`,
  `Spedisce ripetutamente il pallone verso destinazioni alternative e compromette la propria pagella.`,
  `Le traiettorie sfidano la geometria. Anche la pagella certifica il fallimento del progetto.`,
  `Spedisce diversi palloni in cielo, ma riesce comunque a conquistare una pagella eccellente.`,
  `Le sue mete sono opere astratte. Il resto della prestazione conquista comunque la critica.`,
  `Penetra nella propria difesa e consegna agli avversari un regalo completamente inatteso.`,
  `Un gol nella porta sbagliata alimenta sospetti sulla sua reale appartenenza societaria.`,
  `Due autogol. La sua lealtà calcistica meriterebbe un approfondimento investigativo.`,
  `Porta a termine due missioni a favore degli avversari senza cambiare maglietta.`,
  `Tre gol nella porta sbagliata. Gli avversari potrebbero offrirgli direttamente un contratto.`,
  `Tre autogol e una reputazione calcistica da ricostruire con estrema pazienza.`,
  `La minaccia più concreta per la propria squadra indossa incredibilmente la stessa maglietta.`,
  `La quantità di autogol rende difficile distinguere il calcetto da un'operazione di sabotaggio.`,
  `Un gol per parte. Riesce a soddisfare entrambe le tifoserie nella stessa serata.`,
  `Segna in entrambe le direzioni, interpretando il concetto di imparzialità calcistica.`,
  `Segna più volte senza applicare particolari distinzioni tra porta amica e avversaria.`,
  `L'importante è vedere la rete gonfiarsi. La destinazione del pallone è un dettaglio secondario.`,
  `Nessun contributo offensivo positivo, ma almeno un prezioso regalo alla squadra avversaria.`,
  `L'unico contributo al tabellino dei gol favorisce direttamente chi indossa l'altra maglietta.`,
  `Segna più nella propria porta che in quella avversaria. Una strategia discutibile.`,
  `Il reparto offensivo colpisce ripetutamente le proprie linee difensive.`,
  `Un autogol e una pagella pesantemente insufficiente. Combinazione da dimenticare.`,
  `L'autogol contribuisce a una serata che difficilmente entrerà nell'album dei bei ricordi.`,
  `Commette il peccato dell'autogol, ma conquista comunque una pagella eccellente.`,
  `Anche un autogol può essere perdonato quando il resto della prestazione convince tutti.`,
  `Il dischetto si trasforma improvvisamente nel luogo meno accogliente dell'intero campo.`,
  `Un rigore sbagliato e una distanza simbolica destinata a tormentarlo fino alla prossima partita.`,
  `Sbaglia una volta, poi concede il bis. La seconda possibilità non produce risultati migliori.`,
  `Due rigori sbagliati dimostrano che anche gli errori possono diventare una tradizione.`,
  `Almeno tre rigori falliti. Il rapporto con il dischetto appare definitivamente compromesso.`,
  `Dopo tutti questi errori, sarebbe opportuno rivalutare democraticamente il ruolo di rigorista.`,
  `Un rigore sbagliato e nessun gol a compensare. Il fantasma di Pasadena aleggia sul campo.`,
  `Il dischetto evoca vecchi traumi calcistici, senza concedere nemmeno la consolazione di una rete.`,
  `Sbaglia dal dischetto, ma distribuisce assist ai compagni per compensare la donazione.`,
  `Regala occasioni vincenti agli amici e almeno una soddisfazione agli avversari.`,
  `Fallisce dal dischetto e conclude la serata con una pagella decisamente preoccupante.`,
  `Il rigore fallito accompagna una prestazione fragile, certificata da una pesante insufficienza.`,
  `Sbaglia dal dischetto, ma segna abbastanza da rendere l'errore meno evidente.`,
  `Almeno tre gol gli garantiscono l'assoluzione per il rigore fallito.`,
  `Due o più rigori sbagliati e una pagella che precipita sotto la sufficienza.`,
  `Ripetuti errori dal dischetto accompagnano una prestazione complessivamente insufficiente.`,
  `Rigori sbagliati e numerose mete. Il programma spaziale ha trovato un nuovo finanziatore.`,
  `Alterna errori dal dischetto e lanci extraterrestri con una certa disinvoltura.`,
  `Il rigore sbagliato finisce in prescrizione grazie a un'ottima prestazione complessiva.`,
  `Colpevole dal dischetto, innocente secondo una pagella che premia il resto della serata.`,
  `Segna e manda in gol un compagno. Due servizi al prezzo di uno.`,
  `Un gol e un assist: dispone degli strumenti necessari per contribuire in modi differenti.`,
  `Segna più volte e insegna ai compagni come fare altrettanto. Lezione di calcio completata.`,
  `Alterna gol e assist con la naturalezza di chi conosce perfettamente il mestiere.`,
  `Produce gol e assist in quantità impressionanti, monopolizzando gran parte della scena offensiva.`,
  `Distribuisce reti e assist come se il campo fosse una proprietà privata.`,
  `Accentra la produzione offensiva con numeri che potrebbero attirare l'attenzione dell'antitrust.`,
  `Fatturato offensivo impressionante. Gol e assist fanno registrare un bilancio particolarmente redditizio.`,
  `Segna ripetutamente senza sporcare il tabellino con mete, autogol o rigori sbagliati.`,
  `Produzione offensiva elevata e nessun errore registrato. Efficienza degna della migliore ingegneria tedesca.`,
  `Segna più volte, evita mete e rigori sbagliati, conquistando una pagella eccellente.`,
  `Incide sul risultato con precisione chirurgica, senza sbagliare dal dischetto né spedire palloni in cielo.`,
  `Non compare nelle statistiche offensive, ma conquista una grande pagella attraverso il proprio contributo al gioco.`,
  `Nessun evento registrato, nessun errore statistico e una valutazione che testimonia una prestazione solidissima.`,
  `Non ha bisogno di gol o assist per far riconoscere il valore della sua prestazione.`,
  `Le statistiche non raccontano nulla, ma la pagella racconta una serata straordinaria.`,
  `Numerosi contributi offensivi e una pagella eccezionale. Manca soltanto il mantello.`,
  `Gol, assist e una valutazione da supereroe. Pronto per la prossima missione.`,
  `Gol, assist, pagella stellare e nessun errore registrato. Difficile immaginare una prestazione più completa.`,
  `Numeri impressionanti e nessun errore. Qualcuno controlli che non abbia attivato i trucchi.`,
  `Nessun gol, nessun assist e una pagella che certifica una presenza quasi paranormale.`,
  `Scompare dalle statistiche positive e lascia dietro di sé soltanto una pesante insufficienza.`,
  `Nessun evento registrato e una prestazione insufficiente. Sembra controllato direttamente dall'intelligenza artificiale.`,
  `Compare nel cast della partita, ma il suo personaggio non riceve battute significative.`,
  `Disconnesso dal gioco e particolarmente attivo nello spedire palloni verso il cielo.`,
  `Risulta collegato al campo, ma nessun contributo offensivo positivo riesce a raggiungere la rete.`,
  `Autogol e rigore sbagliato inclusi nella stessa prestazione. Un'offerta che nessuno aveva richiesto.`,
  `Riesce a combinare due degli eventi calcistici più indesiderati nella stessa serata.`,
  `Autogol, rigore sbagliato e meta. Tre modi differenti per complicarsi la vita.`,
  `Conquista contemporaneamente tre traguardi che qualsiasi calciatore preferirebbe evitare.`,
  `Segna, serve assist, realizza autogol e mete. La sua interpretazione del calcio è decisamente sperimentale.`,
  `Può regalare gioie o dolori a entrambe le squadre. Nessuno sa quale sarà la prossima mossa.`,
  `Completa tutte le categorie statistiche disponibili. Una serata da cartella vincente.`,
  `Gol, assist, mete, autogol e rigori sbagliati. Non manca davvero nulla.`,
  `Ogni contributo registrato peggiora la situazione. Il talento della trasformazione funziona al contrario.`,
  `Accumula eventi negativi senza produrre gol o assist. Un bilancio impossibile da difendere.`,
  `Produce numerose gioie offensive, accompagnandole con una quantità altrettanto significativa di momenti discutibili.`,
  `Alterna contributi decisivi ed errori clamorosi. Due giocatori completamente diversi nello stesso corpo.`,
  `Numerosi errori e una pagella disastrosa. La squadra potrebbe richiedere un risarcimento.`,
  `Gli errori si moltiplicano, la pagella precipita e ogni speranza di redenzione viene rimandata.`,
  `Risorge dalle ceneri della precedente prestazione e torna a brillare con una pagella eccellente.`,
  `Dopo essere stato calcisticamente dichiarato morto, torna in campo e compie il miracolo.`,
  `Un miglioramento impressionante rispetto all'ultima partita. La riabilitazione calcistica è ufficialmente completata.`,
  `Cancella il ricordo della precedente prestazione con un salto di qualità impressionante.`,
  `La gloria della precedente partita lascia spazio a una caduta tanto rapida quanto dolorosa.`,
  `Il prestigio conquistato nella partita precedente crolla sotto il peso della nuova pagella.`,
  `Migliora partita dopo partita, sfidando il normale processo di deterioramento calcistico.`,
  `Tre prestazioni in crescita. Il processo evolutivo sembra finalmente procedere nella direzione corretta.`,
  `Tre partite consecutive in peggioramento. La curva delle prestazioni non promette nulla di buono.`,
  `Continua a perdere punti partita dopo partita. Qualcuno trovi urgentemente il pulsante di risalita.`,
  `Cinque prestazioni positive e quasi identiche. La regolarità è diventata il suo marchio di fabbrica.`,
  `Cambiano le partite, ma il suo rendimento rimane praticamente invariato.`,
  `Sale, scende e cambia direzione. Seguire le sue pagelle richiede uno stomaco particolarmente resistente.`,
  `Il rendimento oscilla violentemente. Prevedere la prossima prestazione è ormai diventato impossibile.`,
  `Tre prestazioni eccellenti consecutive. Sembra programmato per ottenere risultati senza conoscere stanchezza.`,
  `Tre partite di altissimo livello. Il sistema funziona senza apparenti malfunzionamenti.`,
  `Cinque prestazioni consecutive eccellenti. La sua supremazia sembra resistere al passare del tempo.`,
  `Mantiene standard elevatissimi per cinque partite consecutive. Il suo dominio non conosce tregua.`,
  `Cinque insufficienze consecutive. La luce in fondo al tunnel continua a essere un miraggio.`,
  `Quinta prestazione insufficiente consecutiva. Il navigatore suggerisce di ricalcolare completamente il percorso.`,
  `Una media insufficiente viene improvvisamente illuminata da una prestazione che nessuno avrebbe osato prevedere.`,
  `Dopo un rendimento complessivamente deludente, scopre finalmente il proprio potenziale calcistico.`,
  `Possiede una media da grande giocatore, ma questa sera decide di non utilizzarne le potenzialità.`,
  `La reputazione rimane eccellente. La prestazione odierna, invece, sembra aver preso un giorno di permesso.`,
  `Supera abbondantemente i propri standard abituali e regala una prestazione decisamente sopra le aspettative.`,
  `La sua pagella supera nettamente il rendimento abituale. Anche i pronostici devono essere riscritti.`,
  `Rimane abbondantemente sotto i propri standard. Una versione economicamente ridotta del giocatore abituale.`,
  `Una prestazione nettamente inferiore alle proprie possibilità. Il potenziale resta inutilizzato.`,
  `Conferma gli elevati standard del proprio rendimento. Nessuna sorpresa, soltanto qualità consolidata.`,
  `Mantiene la propria ottima media con una prestazione affidabile e senza particolari sorprese.`,
  `Conferma il rendimento insufficiente a cui ha ormai abituato il pubblico.`,
  `La pagella ripropone fedelmente il consueto rendimento negativo. Il menù non cambia mai.`,
  `Abbandona il ritmo delle ultime partite e accelera improvvisamente verso una prestazione di grande qualità.`,
  `Attiva una potenza inaspettata e supera nettamente il rendimento delle ultime tre apparizioni.`,
  `Il rendimento crolla rispetto alle ultime partite. Necessaria una revisione completa prima della prossima uscita.`,
  `Invece di progredire, arretra vistosamente rispetto alle prestazioni recenti.`,
  `Dopo cinque partite mediocri, conquista improvvisamente una pagella degna del trono.`,
  `Sovverte completamente il proprio rendimento recente e firma una prestazione da sovrano.`,
  `Conferma un rendimento storico straordinario con un'altra prestazione destinata a essere ricordata.`,
  `Una carriera amatoriale di altissimo livello impreziosita da un'altra pagella semplicemente eccezionale.`,
];

const source = readFileSync(new URL('../supabase/migrations/20270119000000_titoli_pagelle_votanti.sql', import.meta.url), 'utf8');
const catalog = source.split('select id,title from (values')[1]?.split(') as titles(id,t1,t2)')[0] ?? '';
const rules = [...catalog.matchAll(/\((\d+),'([^']*)','([^']*)'\)/g)]
  .map(([, id, first, second]) => ({ id: Number(id), first, second }));
if (rules.length !== 100 || descriptions.length !== 200 || rules.some((rule, index) => rule.id !== index + 1)) {
  throw new Error(`Catalogo incompleto: ${rules.length} regole, ${descriptions.length} descrizioni`);
}
const tooLong = descriptions.findIndex((description) => description.trim().split(/\s+/).length > 20);
if (tooLong >= 0) throw new Error(`Descrizione ${tooLong + 1} oltre 20 parole`);
const quote = (value) => `'${value.replaceAll("'", "''")}'`;
const rows = rules.flatMap((rule, index) => [rule.first, rule.second].map((title, variant) =>
  `  (${rule.id},${quote(title)},${quote(descriptions[index * 2 + variant])})`));
const sql = `-- Descrizioni statiche dei 200 titoli dei votanti; si possono aggiungere alternative senza cambiare il motore.
create table if not exists public.community_title_descriptions (
  rule_id integer not null,
  title text not null,
  description text not null check (btrim(description) <> ''),
  primary key (rule_id,title,description),
  foreign key (rule_id,title) references public.community_title_variants(rule_id,title) on delete cascade
);
alter table public.community_title_descriptions enable row level security;
revoke all on public.community_title_descriptions from public,anon,authenticated;

insert into public.community_title_descriptions(rule_id,title,description) values
${rows.join(',\n')}
on conflict (rule_id,title,description) do nothing;

do $$ begin
  if (select count(*) from public.community_title_descriptions) < 200
    or exists (select 1 from public.community_title_variants v where not exists (
      select 1 from public.community_title_descriptions d where d.rule_id=v.rule_id and d.title=v.title)) then
    raise exception 'Catalogo delle descrizioni incompleto';
  end if;
end $$;

create or replace function public.sync_community_title_description()
returns trigger language plpgsql security definer set search_path=public as $$
declare chosen text;
begin
  if new.community_title is null then
    new.community_description := null;
  else
    select d.description into chosen from public.community_title_descriptions d
      where d.rule_id=new.community_title_rule and d.title=new.community_title
      order by random() limit 1;
    if chosen is not null then new.community_description := chosen; end if;
  end if;
  return new;
end $$;
revoke all on function public.sync_community_title_description() from public,anon,authenticated;
drop trigger if exists sync_community_title_description on public.match_players;
create trigger sync_community_title_description
before update of community_title on public.match_players
for each row execute function public.sync_community_title_description();

-- Sostituisce i testi generici dei titoli già assegnati nelle partite passate.
update public.match_players mp set community_title=mp.community_title
where mp.community_title is not null and not exists (
  select 1 from public.community_title_descriptions d
  where d.rule_id=mp.community_title_rule and d.title=mp.community_title
    and d.description=mp.community_description);
`;
writeFileSync(new URL('../supabase/migrations/20270120000000_descrizioni_titoli_votanti.sql', import.meta.url), sql, 'utf8');
