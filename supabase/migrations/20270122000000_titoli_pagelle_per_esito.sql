-- Titoli e descrizioni dei votanti dipendenti dall'esito della partita (catalogo v2).
-- 100 condizioni x 3 esiti (vittoria, sconfitta, pareggio) = 300 coppie titolo-descrizione.
-- Le assegnazioni già storicizzate non vengono riscritte: si aggiornano solo alla finalizzazione
-- della votazione o dopo una correzione ufficiale di risultato/squadra.
alter table public.match_players
  add column if not exists community_title_outcome text check (community_title_outcome in ('WIN','LOSS','DRAW')),
  add column if not exists community_title_variant text,
  add column if not exists community_title_catalog integer;

create table if not exists public.community_title_outcome_variants (
  id text primary key,
  rule_id integer not null references public.community_title_rules(id) on delete cascade,
  outcome text not null check (outcome in ('WIN','LOSS','DRAW')),
  title text not null check (btrim(title) <> ''),
  description text not null check (btrim(description) <> ''),
  active boolean not null default true,
  unique (rule_id, outcome, title)
);
alter table public.community_title_outcome_variants enable row level security;
revoke all on public.community_title_outcome_variants from public, anon, authenticated;

insert into public.community_title_outcome_variants(id,rule_id,outcome,title,description) values
  ($q$R001_WIN_01$q$,1,'WIN',$q$Il Dio del Calcetto$q$,$q$Dio riposò il settimo giorno. Lui invece si è presentato al campo a dispensare lezioni.$q$),
  ($q$R001_LOSS_01$q$,1,'LOSS',$q$Il Dio Senza Regno$q$,$q$Dieci in pagella, zero gloria collettiva. Nemmeno l'Onnipotente riesce a vincere con questi apostoli.$q$),
  ($q$R001_DRAW_01$q$,1,'DRAW',$q$Il Dio del Pareggio$q$,$q$Dieci in pagella e niente vittoria. Anche i miracoli hanno un limite contrattuale.$q$),
  ($q$R002_WIN_01$q$,2,'WIN',$q$Il Marziano$q$,$q$Un extraterrestre atterrato sul campo giusto per umiliare gli esseri umani.$q$),
  ($q$R002_LOSS_01$q$,2,'LOSS',$q$Il Marziano Abbandonato$q$,$q$Arriva da Marte, gioca da fenomeno e torna a casa sconfitto. Houston, abbiamo una squadra.$q$),
  ($q$R002_DRAW_01$q$,2,'DRAW',$q$L'Alieno in Stallo$q$,$q$Prestazione extraterrestre, risultato terribilmente terrestre. Ripartisce la gloria a metà.$q$),
  ($q$R003_WIN_01$q$,3,'WIN',$q$Il Fenomeno$q$,$q$Per una sera il gruppo WhatsApp ha avuto un giocatore di calcio vero.$q$),
  ($q$R003_LOSS_01$q$,3,'LOSS',$q$Il Fenomeno Senza Trofeo$q$,$q$Pagella da fenomeno, risultato da funerale. Il talento individuale non paga il conto della sconfitta.$q$),
  ($q$R003_DRAW_01$q$,3,'DRAW',$q$Il Fenomeno a Metà$q$,$q$Gioca da fenomeno, ma il tabellone si rifiuta di partecipare alla festa.$q$),
  ($q$R004_WIN_01$q$,4,'WIN',$q$Illegale$q$,$q$Prestazione sospetta. Al prossimo calcetto si presenti direttamente con la provetta dell'antidoping.$q$),
  ($q$R004_LOSS_01$q$,4,'LOSS',$q$Illegale ma Inutile$q$,$q$Una pagella quasi illegale per una vittoria completamente inesistente. Il crimine non paga.$q$),
  ($q$R004_DRAW_01$q$,4,'DRAW',$q$Illegale con la Condizionale$q$,$q$Gran partita, ma nessuna vittoria. La gloria resta agli arresti domiciliari.$q$),
  ($q$R005_WIN_01$q$,5,'WIN',$q$Il Fuoriclasse$q$,$q$Finalmente un fuoriclasse in mezzo a gente che normalmente litiga per la quota del campo.$q$),
  ($q$R005_LOSS_01$q$,5,'LOSS',$q$Il Fuoriclasse dei Perdenti$q$,$q$Ottima pagella, pessimo finale. Fa il fenomeno nel film sbagliato.$q$),
  ($q$R005_DRAW_01$q$,5,'DRAW',$q$Il Fuoriclasse Sospeso$q$,$q$Prestazione da fuoriclasse, festeggiamenti da rimandare alla prossima occasione.$q$),
  ($q$R006_WIN_01$q$,6,'WIN',$q$Il Professionista$q$,$q$Fa il suo lavoro e vince. L'unico professionista che paga per andare a lavorare.$q$),
  ($q$R006_LOSS_01$q$,6,'LOSS',$q$Il Professionista Senza Premio$q$,$q$Buona pagella, nessun premio di produzione. La società ha chiuso in perdita.$q$),
  ($q$R006_DRAW_01$q$,6,'DRAW',$q$Il Professionista in Standby$q$,$q$Buon lavoro, ma niente premio vittoria. Il sindacato prende nota.$q$),
  ($q$R007_WIN_01$q$,7,'WIN',$q$Il Minimo Sindacale$q$,$q$Timbra, prende la sufficienza e vince. La produttività minima ha finalmente dato i suoi frutti.$q$),
  ($q$R007_LOSS_01$q$,7,'LOSS',$q$Il Compitino Bocciato$q$,$q$Fa il minimo indispensabile. Peccato che il minimo non bastasse a evitare la sconfitta.$q$),
  ($q$R007_DRAW_01$q$,7,'DRAW',$q$Il Sei da Condominio$q$,$q$Sufficienza e pareggio: nessuno si lamenta, nessuno organizza una festa.$q$),
  ($q$R008_WIN_01$q$,8,'WIN',$q$Il Passeggero di Prima Classe$q$,$q$Prestazione insufficiente, viaggio vincente. La squadra gli ha pagato pure il biglietto.$q$),
  ($q$R008_LOSS_01$q$,8,'LOSS',$q$Rimandato a Settembre$q$,$q$Nemmeno una raccomandazione del presidente gli avrebbe salvato pagella e risultato.$q$),
  ($q$R008_DRAW_01$q$,8,'DRAW',$q$Il Rimandato con un Punto$q$,$q$Insufficiente, ma il pareggio gli evita almeno il funerale sportivo.$q$),
  ($q$R009_WIN_01$q$,9,'WIN',$q$Il Cono Fortunato$q$,$q$Vince nonostante una prestazione da cono arancione. Persino l'attrezzatura è salita sul carro.$q$),
  ($q$R009_LOSS_01$q$,9,'LOSS',$q$Il Cono Arancione$q$,$q$A Decathlon costa meno. E probabilmente avrebbe fatto una figura di merda più economica.$q$),
  ($q$R009_DRAW_01$q$,9,'DRAW',$q$Il Birillo del Pareggio$q$,$q$Il risultato resta in equilibrio, il suo rendimento invece cade miseramente.$q$),
  ($q$R010_WIN_01$q$,10,'WIN',$q$Il Miracolo dei Compagni$q$,$q$La squadra vince nonostante una pagella che andrebbe smaltita come rifiuto speciale.$q$),
  ($q$R010_LOSS_01$q$,10,'LOSS',$q$Errore 404$q$,$q$Giocatore non trovato. Prestazione non trovata. Vittoria non trovata. Riavviare tutto.$q$),
  ($q$R010_DRAW_01$q$,10,'DRAW',$q$Il Disastro in Equilibrio$q$,$q$Il pareggio è l'unica cosa che impedisce a questa pagella di diventare materiale da obitorio.$q$),
  ($q$R011_WIN_01$q$,11,'WIN',$q$L'Unico Colpo$q$,$q$Una botta e via. Almeno stavolta è riuscito a concludere dalla parte vincente.$q$),
  ($q$R011_LOSS_01$q$,11,'LOSS',$q$Il Gol di Consolazione$q$,$q$La mette dentro una volta. Il risultato finale gli sbatte comunque la porta in faccia.$q$),
  ($q$R011_DRAW_01$q$,11,'DRAW',$q$One Shot a Metà$q$,$q$Una botta e nessuna conquista definitiva. La serata finisce in parità.$q$),
  ($q$R012_WIN_01$q$,12,'WIN',$q$Doppietta Espresso$q$,$q$Due botte e vittoria. Rocco avrebbe apprezzato la produttività.$q$),
  ($q$R012_LOSS_01$q$,12,'LOSS',$q$Doppietta a Vuoto$q$,$q$Due volte dentro, zero soddisfazione finale. Una serata che prometteva decisamente meglio.$q$),
  ($q$R012_DRAW_01$q$,12,'DRAW',$q$Doppia Penetrazione Incompiuta$q$,$q$Due gol, nessun vincitore. Tanto lavoro e l'orgasmo sportivo rimane in sospeso.$q$),
  ($q$R013_WIN_01$q$,13,'WIN',$q$Tripletta Imperiale$q$,$q$Tre reti e vittoria. Finalmente una tripletta che non riguarda le birre ordinate al bar.$q$),
  ($q$R013_LOSS_01$q$,13,'LOSS',$q$Il Tridente Spuntato$q$,$q$Tre gol e sconfitta. Anche il tridente di Poseidone con questa squadra sarebbe diventato una forchetta.$q$),
  ($q$R013_DRAW_01$q$,13,'DRAW',$q$Il Tris Senza Padrone$q$,$q$Tre gol e un pareggio. Il trono resta vacante.$q$),
  ($q$R014_WIN_01$q$,14,'WIN',$q$Poker d'Assi$q$,$q$Quattro gol e vittoria. Gli avversari hanno pagato per sedersi al tavolo sbagliato.$q$),
  ($q$R014_LOSS_01$q$,14,'LOSS',$q$Poker Senza Incasso$q$,$q$Quattro gol e sconfitta. Vince le carte, perde pure le mutande.$q$),
  ($q$R014_DRAW_01$q$,14,'DRAW',$q$Poker con Divisione$q$,$q$Quattro gol, ma il piatto rimane diviso. Il banco non paga nessuno.$q$),
  ($q$R015_WIN_01$q$,15,'WIN',$q$La Manita$q$,$q$Cinque gol e vittoria. Una mano finalmente utilizzata per qualcosa di produttivo.$q$),
  ($q$R015_LOSS_01$q$,15,'LOSS',$q$Cinque Sberle al Vento$q$,$q$Cinque gol e comunque perde. La sesta sberla gliela rifila il tabellone.$q$),
  ($q$R015_DRAW_01$q$,15,'DRAW',$q$La Manita a Metà$q$,$q$Cinque gol per spartirsi il risultato. Una mano intera, mezzo sorriso.$q$),
  ($q$R016_WIN_01$q$,16,'WIN',$q$Il Cannoniere$q$,$q$Sei gol e vittoria. Finalmente qualcuno sa utilizzare il proprio cannone.$q$),
  ($q$R016_LOSS_01$q$,16,'LOSS',$q$Il Cannoniere Senza Vittoria$q$,$q$Sei colpi a segno e perde comunque. Il reparto offensivo chiede spiegazioni al resto dell'esercito.$q$),
  ($q$R016_DRAW_01$q$,16,'DRAW',$q$L'Artiglieria in Tregua$q$,$q$Sei gol e nessun vincitore. Dopo tutto quel casino, hanno firmato un armistizio.$q$),
  ($q$R017_WIN_01$q$,17,'WIN',$q$Il Bombardiere$q$,$q$Sette gol e vittoria. La difesa avversaria è diventata un sito archeologico.$q$),
  ($q$R017_LOSS_01$q$,17,'LOSS',$q$Il Bombardiere Abbattuto$q$,$q$Sette gol non bastano. Il suo bombardamento calcistico termina con un atterraggio di merda.$q$),
  ($q$R017_DRAW_01$q$,17,'DRAW',$q$Sette Colpi di Tregua$q$,$q$Sette gol e pareggio. Un fuoco d'artificio che non incorona nessuno.$q$),
  ($q$R018_WIN_01$q$,18,'WIN',$q$La Fabbrica dei Gol$q$,$q$Produzione industriale di reti e vittoria. L'unico stabilimento che non ha bisogno della cassa integrazione.$q$),
  ($q$R018_LOSS_01$q$,18,'LOSS',$q$La Fabbrica in Fallimento$q$,$q$Produce gol a ciclo continuo e chiude comunque in perdita. L'economia del calcetto fa schifo.$q$),
  ($q$R018_DRAW_01$q$,18,'DRAW',$q$La Fabbrica in Bilancio$q$,$q$Gol prodotti in quantità industriale, risultato in perfetto equilibrio. Nessun dividendo da distribuire.$q$),
  ($q$R019_WIN_01$q$,19,'WIN',$q$Haaland di Periferia$q$,$q$Haaland nel tabellino, quaranta euro di campo nella dichiarazione dei redditi.$q$),
  ($q$R019_LOSS_01$q$,19,'LOSS',$q$Haaland dei Poveri$q$,$q$Segna da Haaland e perde da squadra del dopolavoro. Nemmeno Manchester può salvarlo.$q$),
  ($q$R019_DRAW_01$q$,19,'DRAW',$q$Haaland con il Freno$q$,$q$Segna da fuoriclasse, ma il pareggio gli nega la parte migliore della sceneggiatura.$q$),
  ($q$R020_WIN_01$q$,20,'WIN',$q$Il Bomber Tollerato$q$,$q$Segna più volte, prende un'insufficienza e vince. La squadra ha deciso di sopportarlo.$q$),
  ($q$R020_LOSS_01$q$,20,'LOSS',$q$Il Bomber Incompreso$q$,$q$Segna più volte, prende un’insufficienza e perde. Una tripla figura di merda difficilmente replicabile.$q$),
  ($q$R020_DRAW_01$q$,20,'DRAW',$q$Gol Senza Gloria$q$,$q$Le reti arrivano, la sufficienza no. Il pareggio completa il pacchetto della mediocrità.$q$),
  ($q$R021_WIN_01$q$,21,'WIN',$q$Il Cameriere$q$,$q$Serve un assist e vince. Ovviamente nessuno gli lascia la mancia.$q$),
  ($q$R021_LOSS_01$q$,21,'LOSS',$q$Il Cameriere Licenziato$q$,$q$Serve un gol sul piatto, ma il conto della sconfitta resta sul tavolo.$q$),
  ($q$R021_DRAW_01$q$,21,'DRAW',$q$Il Cameriere del Conto Separato$q$,$q$Un assist e un pareggio. Si divide il conto senza lasciare la mancia.$q$),
  ($q$R022_WIN_01$q$,22,'WIN',$q$Il Postino$q$,$q$Due consegne vincenti. Poste Italiane dovrebbe mandarlo a fare formazione ai dipendenti.$q$),
  ($q$R022_LOSS_01$q$,22,'LOSS',$q$Il Postino del Fallimento$q$,$q$Due assist recapitati correttamente. La vittoria invece risulta dispersa nel centro smistamento.$q$),
  ($q$R022_DRAW_01$q$,22,'DRAW',$q$Il Corriere a Destinazione Incerta$q$,$q$Due consegne completate, ma il risultato resta in giacenza.$q$),
  ($q$R023_WIN_01$q$,23,'WIN',$q$Babbo Natale$q$,$q$Tre regali e vittoria. A gente che probabilmente non meritava nemmeno il carbone.$q$),
  ($q$R023_LOSS_01$q$,23,'LOSS',$q$Babbo Natale Derubato$q$,$q$Regala tre assist e riceve una sconfitta. Persino le renne gli avrebbero dato più soddisfazioni.$q$),
  ($q$R023_DRAW_01$q$,23,'DRAW',$q$Il Natale Senza Cenone$q$,$q$Tre regali, nessuna festa. Almeno il pareggio non rovina completamente le vacanze.$q$),
  ($q$R024_WIN_01$q$,24,'WIN',$q$Amazon Prime$q$,$q$Quattro consegne vincenti. Bezos gli ha già offerto un contratto senza pause bagno.$q$),
  ($q$R024_LOSS_01$q$,24,'LOSS',$q$Amazon Resi$q$,$q$Quattro assist consegnati, vittoria restituita al mittente. Il servizio clienti non risponde.$q$),
  ($q$R024_DRAW_01$q$,24,'DRAW',$q$Amazon Standard$q$,$q$Quattro assist consegnati. La vittoria risulta ancora in consegna.$q$),
  ($q$R025_WIN_01$q$,25,'WIN',$q$Il Generoso$q$,$q$Cinque volte fa godere gli altri e porta a casa la vittoria. Un altruismo fuori moda.$q$),
  ($q$R025_LOSS_01$q$,25,'LOSS',$q$Il Generoso Fregato$q$,$q$Fa godere gli altri cinque volte e torna a casa sconfitto. Una serata senza lieto fine.$q$),
  ($q$R025_DRAW_01$q$,25,'DRAW',$q$L'Ufficio Regali in Pausa$q$,$q$Cinque assist distribuiti. La festa finale viene rinviata a data da destinarsi.$q$),
  ($q$R026_WIN_01$q$,26,'WIN',$q$Il Re degli Assist$q$,$q$Fa segnare pure gente che normalmente non centrerebbe la tazza del cesso. E vince.$q$),
  ($q$R026_LOSS_01$q$,26,'LOSS',$q$Il Re Senza Sudditi$q$,$q$Distribuisce assist a raffica e perde. Il regno non merita nemmeno la pensione del sovrano.$q$),
  ($q$R026_DRAW_01$q$,26,'DRAW',$q$Il Re Senza Corona$q$,$q$Assist da monarchia assoluta, risultato da coalizione di governo. Nessuno conquista il trono.$q$),
  ($q$R027_WIN_01$q$,27,'WIN',$q$Il Direttore d'Orchestra$q$,$q$Dirige un'orchestra di scarponi e riesce persino a farle vincere il concerto.$q$),
  ($q$R027_LOSS_01$q$,27,'LOSS',$q$Il Regista del Flop$q$,$q$Dirige un capolavoro individuale, ma il film della squadra finisce direttamente nel cestino.$q$),
  ($q$R027_DRAW_01$q$,27,'DRAW',$q$Il Concerto Interrotto$q$,$q$Ottimi assist e pagella, ma l'orchestra chiude senza l'accordo finale.$q$),
  ($q$R028_WIN_01$q$,28,'WIN',$q$Il Gol lo Fai Tu$q$,$q$Fa il lavoro sporco e lascia agli altri il piacere di metterla dentro. Almeno vince.$q$),
  ($q$R028_LOSS_01$q$,28,'LOSS',$q$L'Altruista Inculato$q$,$q$Fa godere tutti tranne sé stesso. Il risultato finale non gli concede nemmeno la mancia.$q$),
  ($q$R028_DRAW_01$q$,28,'DRAW',$q$Il Donatore a Fondo Perduto$q$,$q$Regala assist senza segnare. Il pareggio gli restituisce solo una parte della soddisfazione.$q$),
  ($q$R029_WIN_01$q$,29,'WIN',$q$Pirlo del Quartiere$q$,$q$Andrea Pirlo, ma con meno Champions League e più debiti al bar.$q$),
  ($q$R029_LOSS_01$q$,29,'LOSS',$q$Pirlo Senza Milan$q$,$q$Assist da Pirlo, risultato da dopolavoro. Il progetto tattico fallisce all'ultimo bilancio.$q$),
  ($q$R029_DRAW_01$q$,29,'DRAW',$q$Il Geometra Senza Collaudo$q$,$q$Disegna assist e prende un votone, ma l'opera non supera il collaudo della vittoria.$q$),
  ($q$R030_WIN_01$q$,30,'WIN',$q$Il Servo della Gleba$q$,$q$Fa segnare i padroni, prende un'insufficienza e viene trascinato alla festa della vittoria.$q$),
  ($q$R030_LOSS_01$q$,30,'LOSS',$q$Il Santo Donatore Fregato$q$,$q$Dona assist, riceve insufficienza e sconfitta. La prossima volta vada direttamente all'AVIS.$q$),
  ($q$R030_DRAW_01$q$,30,'DRAW',$q$Il Benefattore Bocciato$q$,$q$Tanti assist, pagella insufficiente e pareggio. La beneficenza non dà diritto a detrazioni sportive.$q$),
  ($q$R031_WIN_01$q$,31,'WIN',$q$Il Rugbista Vincente$q$,$q$Sbaglia sport per un istante, ma almeno sceglie la squadra giusta.$q$),
  ($q$R031_LOSS_01$q$,31,'LOSS',$q$Cambio di Sport$q$,$q$Una meta e una sconfitta. La federazione del rugby potrebbe essere la sua ultima speranza.$q$),
  ($q$R031_DRAW_01$q$,31,'DRAW',$q$Il Rugbista Neutrale$q$,$q$Una meta e un pareggio. Nel dubbio, non ha vinto in nessuno dei due sport.$q$),
  ($q$R032_WIN_01$q$,32,'WIN',$q$Il Pilota di Droni$q$,$q$Due voli non autorizzati. Per fortuna il resto della squadra ha ottenuto il permesso di vincere.$q$),
  ($q$R032_LOSS_01$q$,32,'LOSS',$q$Il Lanciatore di Aquiloni$q$,$q$Due palloni in cielo e una sconfitta. La prossima volta portasse direttamente lo spago.$q$),
  ($q$R032_DRAW_01$q$,32,'DRAW',$q$Il Pilota in Attesa$q$,$q$Due voli completati, risultato fermo sulla pista. La torre di controllo non autorizza la vittoria.$q$),
  ($q$R033_WIN_01$q$,33,'WIN',$q$Il Terrore dei Piccioni$q$,$q$Tre mete e una vittoria. Gli unici sconfitti oltre agli avversari sono i piccioni.$q$),
  ($q$R033_LOSS_01$q$,33,'LOSS',$q$Contraerea Sconfitta$q$,$q$Tre palloni intercettati dai radar, zero soddisfazione finale. Almeno il cielo è stato impegnato.$q$),
  ($q$R033_DRAW_01$q$,33,'DRAW',$q$Il Piccione Diplomatico$q$,$q$Tre mete e un pareggio. I piccioni sono gli unici ad aver davvero perso qualcosa.$q$),
  ($q$R034_WIN_01$q$,34,'WIN',$q$SpaceX$q$,$q$Quattro lanci riusciti. I compagni hanno pensato a quella piccola formalità chiamata vincere.$q$),
  ($q$R034_LOSS_01$q$,34,'LOSS',$q$Il Lanciatore Orbitale$q$,$q$Quattro palloni dispersi nello spazio. La vittoria dev'essere in orbita con loro.$q$),
  ($q$R034_DRAW_01$q$,34,'DRAW',$q$SpaceX in Orbita$q$,$q$Quattro lanci e un risultato bloccato in orbita. Nessun atterraggio sul pianeta Vittoria.$q$),
  ($q$R035_WIN_01$q$,35,'WIN',$q$La NASA del Carro$q$,$q$Cinque missioni spaziali e una vittoria gentilmente fornita dal controllo a terra.$q$),
  ($q$R035_LOSS_01$q$,35,'LOSS',$q$Il Programma Apollo Fallito$q$,$q$Cinque lanci verso la Luna e nessuna vittoria. Houston chiede indietro i finanziamenti.$q$),
  ($q$R035_DRAW_01$q$,35,'DRAW',$q$La NASA in Tregua$q$,$q$Cinque lanci spaziali e pareggio. Gli astronauti almeno hanno avuto una serata movimentata.$q$),
  ($q$R036_WIN_01$q$,36,'WIN',$q$L'Agenzia Spaziale$q$,$q$Spara palloni nello spazio mentre i compagni vincono sulla Terra. Ognuno ha le proprie competenze.$q$),
  ($q$R036_LOSS_01$q$,36,'LOSS',$q$Houston, Abbiamo un Problema$q$,$q$Il problema non sono i satelliti. È quel coglione che continua a calciare mentre la squadra perde.$q$),
  ($q$R036_DRAW_01$q$,36,'DRAW',$q$Missione Senza Atterraggio$q$,$q$Sei o più lanci e nessun vincitore. La missione resta sospesa nello spazio.$q$),
  ($q$R037_WIN_01$q$,37,'WIN',$q$Il Cecchino Bendato Graziato$q$,$q$La porta resta un mistero, ma i compagni gli evitano una serata completamente di merda.$q$),
  ($q$R037_LOSS_01$q$,37,'LOSS',$q$Il Mirino Difettoso$q$,$q$Non trova il buco, non segna e perde. Una serata da dimenticare anche fuori dal campo.$q$),
  ($q$R037_DRAW_01$q$,37,'DRAW',$q$Il Cecchino in Bianco$q$,$q$Non segna, accumula mete e pareggia. Almeno non deve pagare anche il conto della sconfitta.$q$),
  ($q$R038_WIN_01$q$,38,'WIN',$q$Il Re del Sei Nazioni$q$,$q$Più mete che gol, ma porta a casa la vittoria calcistica. Un equivoco interdisciplinare.$q$),
  ($q$R038_LOSS_01$q$,38,'LOSS',$q$Il Calciatore di Rugby$q$,$q$Più mete che gol e una sconfitta. Forse il campo sbagliato era proprio questo.$q$),
  ($q$R038_DRAW_01$q$,38,'DRAW',$q$Il Sei Nazioni in Parità$q$,$q$Più mete che gol. Il risultato del rugby non è pervenuto, quello del calcetto è un pareggio.$q$),
  ($q$R039_WIN_01$q$,39,'WIN',$q$Il Geometra Ubriaco Fortunato$q$,$q$Traiettorie da sambuca, pagella insufficiente e vittoria. I compagni meritano almeno una bevuta offerta.$q$),
  ($q$R039_LOSS_01$q$,39,'LOSS',$q$Il Geometra Ubriaco$q$,$q$Tre o più mete, insufficienza e sconfitta. La geometria ha sporto denuncia per diffamazione.$q$),
  ($q$R039_DRAW_01$q$,39,'DRAW',$q$Il Dirottatore in Tregua$q$,$q$Devia palloni verso destinazioni sconosciute e prende un'insufficienza. Il pareggio gli concede una tregua.$q$),
  ($q$R040_WIN_01$q$,40,'WIN',$q$L'Artista dell'Imprecisione$q$,$q$Spara palloni in cielo, prende un votone e vince. Evidentemente il surrealismo paga.$q$),
  ($q$R040_LOSS_01$q$,40,'LOSS',$q$Il Genio Incompreso delle Mete$q$,$q$Spedisce palloni sulla Luna, prende un votone e perde. La critica d'arte non assegna punti.$q$),
  ($q$R040_DRAW_01$q$,40,'DRAW',$q$Il Surrealista del Pareggio$q$,$q$Numerose mete, gran pagella e pareggio. L'arte contemporanea resta difficile da interpretare.$q$),
  ($q$R041_WIN_01$q$,41,'WIN',$q$Il Cavallo di Troia Graziato$q$,$q$Regala un autogol agli avversari, ma i compagni gli evitano il processo per alto tradimento.$q$),
  ($q$R041_LOSS_01$q$,41,'LOSS',$q$L'Agente Infiltrato$q$,$q$Un autogol e una sconfitta. La squadra avversaria gli deve ancora consegnare la busta.$q$),
  ($q$R041_DRAW_01$q$,41,'DRAW',$q$Il Cavallo di Troia in Libertà$q$,$q$Un autogol, un pareggio. Il processo sportivo si chiude con la condizionale.$q$),
  ($q$R042_WIN_01$q$,42,'WIN',$q$Il Doppio Agente Perdonato$q$,$q$Due autogol e vittoria. Nemmeno la CIA avrebbe organizzato un sabotaggio così inefficace.$q$),
  ($q$R042_LOSS_01$q$,42,'LOSS',$q$Il Doppio Agente$q$,$q$Due autogol e una sconfitta. Il nome è Bond, James Coglion.$q$),
  ($q$R042_DRAW_01$q$,42,'DRAW',$q$L'Agente della Tregua$q$,$q$Due missioni per gli avversari, ma nessun vincitore. Lo spionaggio finisce in nulla di fatto.$q$),
  ($q$R043_WIN_01$q$,43,'WIN',$q$Il Traditore Impunito$q$,$q$Tre autogol e riesce comunque a festeggiare. Giuda almeno aveva avuto la decenza di cambiare compagnia.$q$),
  ($q$R043_LOSS_01$q$,43,'LOSS',$q$Il Bomber Avversario$q$,$q$Tre gol nella porta sbagliata. Dopo la sconfitta può chiedere direttamente il tesseramento agli altri.$q$),
  ($q$R043_DRAW_01$q$,43,'DRAW',$q$Il Giuda del Pareggio$q$,$q$Tre autogol e nessun vincitore. Trenta denari buttati per un risultato diplomatico.$q$),
  ($q$R044_WIN_01$q$,44,'WIN',$q$Il Sabotatore Fallito$q$,$q$Quattro o più autogol e non riesce nemmeno a impedire la vittoria. Fallisce pure come sabotatore.$q$),
  ($q$R044_LOSS_01$q$,44,'LOSS',$q$Il Nemico Interno$q$,$q$Con un compagno che segna così tanto contro di te, avere avversari diventa una spesa superflua.$q$),
  ($q$R044_DRAW_01$q$,44,'DRAW',$q$Il Sabotatore in Bilico$q$,$q$Quattro o più autogol, ma nessuna squadra prevale. Nemmeno il sabotaggio riesce a essere risolutivo.$q$),
  ($q$R045_WIN_01$q$,45,'WIN',$q$Il Giano Bifronte Vincente$q$,$q$Un gol di qua e uno di là. Almeno festeggia con la maglietta giusta.$q$),
  ($q$R045_LOSS_01$q$,45,'LOSS',$q$Gol a Doppio Senso$q$,$q$Segna da entrambe le parti e perde. Basta che entri, evidentemente non basta.$q$),
  ($q$R045_DRAW_01$q$,45,'DRAW',$q$Il Giano Bifronte Neutrale$q$,$q$Un gol a testa e un pareggio. Imparzialità calcistica portata al suo massimo splendore.$q$),
  ($q$R046_WIN_01$q$,46,'WIN',$q$Il Bomber Indifferenziato$q$,$q$Segna in entrambe le porte e vince. La raccolta differenziata rimane un optional.$q$),
  ($q$R046_LOSS_01$q$,46,'LOSS',$q$Basta che Entri$q$,$q$La mette dentro ovunque, ma il tabellone gli ricorda che il buco giusto conta parecchio.$q$),
  ($q$R046_DRAW_01$q$,46,'DRAW',$q$Il Bomber a Porte Aperte$q$,$q$Segna da entrambe le parti e pareggia. Nessuna porta può rivendicare l'esclusiva.$q$),
  ($q$R047_WIN_01$q$,47,'WIN',$q$Il Compagno Sbagliato Fortunato$q$,$q$Nessun gol o assist, almeno un autogol e vittoria. Offre da bere fino a nuovo ordine.$q$),
  ($q$R047_LOSS_01$q$,47,'LOSS',$q$Il Dodicesimo Avversario$q$,$q$Nessun gol o assist per i suoi, regali per gli altri e sconfitta. Un affarone.$q$),
  ($q$R047_DRAW_01$q$,47,'DRAW',$q$Il Socio degli Avversari$q$,$q$Contributi positivi assenti, autogol presenti. Il pareggio gli evita il recesso immediato dal contratto.$q$),
  ($q$R048_WIN_01$q$,48,'WIN',$q$Il Fuoco Amico Sterile$q$,$q$Colpisce soprattutto la propria porta, ma la squadra vince comunque. Sabotaggio bocciato.$q$),
  ($q$R048_LOSS_01$q$,48,'LOSS',$q$L'Autolesionista$q$,$q$Più autogol che gol e una sconfitta. Con amici del genere non servono nemici.$q$),
  ($q$R048_DRAW_01$q$,48,'DRAW',$q$Il Fuoco Amico in Tregua$q$,$q$Più autogol che gol, risultato in parità. L'armistizio gli risparmia il tribunale militare.$q$),
  ($q$R049_WIN_01$q$,49,'WIN',$q$Il Disastro Ambulante Perdonato$q$,$q$Autogol, pagella di merda e vittoria. La squadra ha fatto da protezione civile.$q$),
  ($q$R049_LOSS_01$q$,49,'LOSS',$q$La Catastrofe$q$,$q$Autogol, pagella di merda e sconfitta. Richiesto lo stato di calamità calcistica.$q$),
  ($q$R049_DRAW_01$q$,49,'DRAW',$q$La Catastrofe Contenuta$q$,$q$Autogol e grave insufficienza. Il pareggio contiene i danni, non li cancella.$q$),
  ($q$R050_WIN_01$q$,50,'WIN',$q$Il Peccatore Redento$q$,$q$Pecca con un autogol, prende un votone e vince. Accesso diretto al Paradiso.$q$),
  ($q$R050_LOSS_01$q$,50,'LOSS',$q$L'Errore Non Perdonato$q$,$q$Gran pagella nonostante l'autogol, ma la squadra perde. Il confessionale rimane aperto.$q$),
  ($q$R050_DRAW_01$q$,50,'DRAW',$q$Il Peccatore in Purgatorio$q$,$q$Autogol e pagella ottima, ma niente vittoria. Il Paradiso resta in lista d'attesa.$q$),
  ($q$R051_WIN_01$q$,51,'WIN',$q$Il Dischetto Graziato$q$,$q$Pallone fermo, rigore fallito, figura di merda. Per fortuna la squadra vince.$q$),
  ($q$R051_LOSS_01$q$,51,'LOSS',$q$Il Dischetto Maledetto$q$,$q$Un pallone fermo e riesce comunque a fare una figura di merda. La sconfitta completa l'opera.$q$),
  ($q$R051_DRAW_01$q$,51,'DRAW',$q$Il Dischetto in Sospeso$q$,$q$Sbaglia il rigore e pareggia. La prossima volta riprovi a metterla dentro.$q$),
  ($q$R052_WIN_01$q$,52,'WIN',$q$Il Recidivo Fortunato$q$,$q$Due rigori sbagliati e vittoria. Ringrazi i compagni, il portiere avversario ha già avuto abbastanza regali.$q$),
  ($q$R052_LOSS_01$q$,52,'LOSS',$q$Il Recidivo$q$,$q$Il primo poteva essere sfortuna. Il secondo e la sconfitta confermano che il problema sei tu.$q$),
  ($q$R052_DRAW_01$q$,52,'DRAW',$q$Il Recidivo con la Condizionale$q$,$q$Due rigori buttati e un pareggio. Il giudice sportivo sospende la pena, non il giudizio.$q$),
  ($q$R053_WIN_01$q$,53,'WIN',$q$Il Rigore Proibito Graziato$q$,$q$Tre o più rigori sbagliati e vince comunque. Chi glieli fa tirare merita un'indagine parlamentare.$q$),
  ($q$R053_LOSS_01$q$,53,'LOSS',$q$Il Nemico del Dischetto$q$,$q$Dopo tutti quei rigori sbagliati e la sconfitta, il dischetto ha ottenuto un'ordinanza restrittiva.$q$),
  ($q$R053_DRAW_01$q$,53,'DRAW',$q$Il Dischetto in Sciopero$q$,$q$Almeno tre rigori falliti e pareggio. Il dischetto chiede ufficialmente un cambio di mestiere.$q$),
  ($q$R054_WIN_01$q$,54,'WIN',$q$Baggio '94 con il Carro$q$,$q$Sbaglia come Baggio, non segna e festeggia comunque. Gli altri gli hanno evitato Pasadena.$q$),
  ($q$R054_LOSS_01$q$,54,'LOSS',$q$Baggio '94$q$,$q$Baggio almeno giocava una finale mondiale. Tu hai perso dopo questa figura davanti a dieci disperati.$q$),
  ($q$R054_DRAW_01$q$,54,'DRAW',$q$Pasadena in Condominio$q$,$q$Un rigore fallito, zero gol e pareggio. Il dramma mondiale si riduce a una riunione condominiale.$q$),
  ($q$R055_WIN_01$q$,55,'WIN',$q$Il Rigore di Beneficenza$q$,$q$Regala assist ai compagni e una gioia al portiere avversario. Per fortuna festeggia dalla parte giusta.$q$),
  ($q$R055_LOSS_01$q$,55,'LOSS',$q$Il Donatore di Occasioni$q$,$q$Fa godere compagni e portiere avversario. Alla fine a rimanere a bocca asciutta è lui.$q$),
  ($q$R055_DRAW_01$q$,55,'DRAW',$q$Il Benefattore del Dischetto$q$,$q$Assist per i compagni, rigori per gli altri e pareggio. Una beneficenza perfettamente bilanciata.$q$),
  ($q$R056_WIN_01$q$,56,'WIN',$q$Il Braccino Corto Fortunato$q$,$q$Quando deve metterla dentro non gli funziona più niente. Almeno i compagni hanno concluso la serata.$q$),
  ($q$R056_LOSS_01$q$,56,'LOSS',$q$Il Braccino Corto$q$,$q$Quando deve metterla dentro, non funziona più niente. Rigore, pagella e risultato confermano la diagnosi.$q$),
  ($q$R056_DRAW_01$q$,56,'DRAW',$q$Il Dischetto di Cristallo$q$,$q$Rigore fallito e pagella fragile come un'erezione dopo sei birre. Il pareggio evita il peggio.$q$),
  ($q$R057_WIN_01$q$,57,'WIN',$q$Il Bomber Perdonato$q$,$q$Tre o più gol e vittoria. Può permettersi il lusso di essere un coglione dal dischetto.$q$),
  ($q$R057_LOSS_01$q$,57,'LOSS',$q$Il Bomber Senza Assoluzione$q$,$q$Segna parecchio, sbaglia dal dischetto e perde. Quel rigore continua a presentare il conto.$q$),
  ($q$R057_DRAW_01$q$,57,'DRAW',$q$Il Rigore Senza Finale$q$,$q$Tanti gol, almeno un rigore sbagliato e pareggio. Il lieto fine è rimasto sul dischetto.$q$),
  ($q$R058_WIN_01$q$,58,'WIN',$q$Il Crollo del Dischetto Graziato$q$,$q$Rigori falliti e insufficienza. La vittoria è arrivata nonostante la sua personale festa della coglionaggine.$q$),
  ($q$R058_LOSS_01$q$,58,'LOSS',$q$Il Crollo del Dischetto$q$,$q$Rigori falliti, insufficienza e sconfitta. La prostata calcistica ha ceduto definitivamente.$q$),
  ($q$R058_DRAW_01$q$,58,'DRAW',$q$La Pressione Atmosferica$q$,$q$Rigori sbagliati e insufficienza. Il pareggio è l'unico tappo rimasto alla bottiglia di spumante.$q$),
  ($q$R059_WIN_01$q$,59,'WIN',$q$Il Penalista Spaziale Graziato$q$,$q$Tra rigori e mete finanzia la NASA. I compagni finanziano la sua vittoria.$q$),
  ($q$R059_LOSS_01$q$,59,'LOSS',$q$Il Rigore sulla Luna$q$,$q$Rigori falliti, mete e sconfitta. La NASA ringrazia, la squadra decisamente meno.$q$),
  ($q$R059_DRAW_01$q$,59,'DRAW',$q$Il Penalista in Orbita$q$,$q$Rigori falliti e palloni dispersi. Il pareggio resta l'unico oggetto ancora visibile sulla Terra.$q$),
  ($q$R060_WIN_01$q$,60,'WIN',$q$Il Rigore Assolto$q$,$q$Sbaglia dal dischetto, prende un votone e vince. Il tribunale calcistico lo dichiara innocente.$q$),
  ($q$R060_LOSS_01$q$,60,'LOSS',$q$Il Rigore Non Assolto$q$,$q$Ottima pagella, rigore fallito e sconfitta. L'avvocato del tabellone non ha concesso sconti.$q$),
  ($q$R060_DRAW_01$q$,60,'DRAW',$q$Il Colpevole con la Condizionale$q$,$q$Gran pagella nonostante il rigore sbagliato. Il pareggio sospende il processo fino alla prossima partita.$q$),
  ($q$R061_WIN_01$q$,61,'WIN',$q$Il Tuttofare$q$,$q$Segna, fa segnare e vince. Probabilmente sa pure montare un armadio IKEA senza bestemmiare.$q$),
  ($q$R061_LOSS_01$q$,61,'LOSS',$q$Il Coltellino Spuntato$q$,$q$Un gol e un assist, ma perde. Aveva tutti gli attrezzi tranne quello per riparare la squadra.$q$),
  ($q$R061_DRAW_01$q$,61,'DRAW',$q$Il Coltellino Svizzero in Folle$q$,$q$Un gol e un assist. Due attrezzi funzionanti, nessuno capace di sbloccare il pareggio.$q$),
  ($q$R062_WIN_01$q$,62,'WIN',$q$Il Maestro$q$,$q$Segna, fa segnare e vince. Lezione gratuita per un gruppo che pagherebbe volentieri per imparare.$q$),
  ($q$R062_LOSS_01$q$,62,'LOSS',$q$Il Maestro Bocciato$q$,$q$Insegna calcio, segna e fa segnare, ma perde. La commissione esaminatrice era evidentemente composta dai compagni.$q$),
  ($q$R062_DRAW_01$q$,62,'DRAW',$q$Il Maestro Senza Diploma$q$,$q$Gol e assist in quantità, ma niente vittoria. La commissione rimanda il verdetto.$q$),
  ($q$R063_WIN_01$q$,63,'WIN',$q$Il Dominatore$q$,$q$Domina la partita senza frustino, manette o altri accessori. Gol, assist e vittoria fanno tutto da soli.$q$),
  ($q$R063_LOSS_01$q$,63,'LOSS',$q$Il Dominatore Senza Regno$q$,$q$Segna, fa segnare e perde comunque. Un dominatore che ha dimenticato la parola di sicurezza.$q$),
  ($q$R063_DRAW_01$q$,63,'DRAW',$q$Il Padrone di Mezzo Campo$q$,$q$Gol e assist a raffica, ma la proprietà del risultato rimane condivisa.$q$),
  ($q$R064_WIN_01$q$,64,'WIN',$q$L'Imprenditore del Gol$q$,$q$Fatturato offensivo da multinazionale e vittoria. Gli altri possono tranquillamente chiedergli un aumento.$q$),
  ($q$R064_LOSS_01$q$,64,'LOSS',$q$L'Amministratore del Fallimento$q$,$q$Gol e assist da multinazionale, risultato da liquidazione giudiziaria. L'unico dividendo è una sconfitta.$q$),
  ($q$R064_DRAW_01$q$,64,'DRAW',$q$Il Monopolista Senza Maggioranza$q$,$q$Monopolizza gol e assist, ma non il risultato. L'antitrust del calcetto impone la divisione.$q$),
  ($q$R065_WIN_01$q$,65,'WIN',$q$Precisione Tedesca$q$,$q$Segna, evita cazzate e vince. Praticamente l'opposto di un cantiere autostradale italiano.$q$),
  ($q$R065_LOSS_01$q$,65,'LOSS',$q$La Precisione Inutile$q$,$q$Segna senza errori registrati, ma perde. Il progetto era perfetto, l'impresa appaltatrice un disastro.$q$),
  ($q$R065_DRAW_01$q$,65,'DRAW',$q$Il Perfettino senza Premio$q$,$q$Tanti gol, nessun errore registrato e pareggio. La perfezione non includeva il risultato.$q$),
  ($q$R066_WIN_01$q$,66,'WIN',$q$Il Chirurgo$q$,$q$La mette dentro più volte, niente mete o rigori falliti, votone e vittoria. Intervento riuscito.$q$),
  ($q$R066_LOSS_01$q$,66,'LOSS',$q$Il Chirurgo Senza Lieto Fine$q$,$q$Segna con precisione, prende un votone e perde. Il paziente collettivo non ha superato l'intervento.$q$),
  ($q$R066_DRAW_01$q$,66,'DRAW',$q$Il Chirurgo in Osservazione$q$,$q$Gol, precisione e gran pagella. Il paziente rimane stabile, il risultato pure.$q$),
  ($q$R067_WIN_01$q$,67,'WIN',$q$Il Muro di Berlino$q$,$q$Non segna, non fa assist, non combina cazzate, prende un votone e vince. Una rarità antropologica.$q$),
  ($q$R067_LOSS_01$q$,67,'LOSS',$q$Il Muro di Berlino Caduto$q$,$q$Nessun errore registrato e ottima pagella. Peccato che il muro sia caduto proprio dal lato del risultato.$q$),
  ($q$R067_DRAW_01$q$,67,'DRAW',$q$La Fortezza in Tregua$q$,$q$Statistiche ferme, ottima pagella e pareggio. La fortezza resiste, ma non conquista territori.$q$),
  ($q$R068_WIN_01$q$,68,'WIN',$q$L'Eroe Silenzioso$q$,$q$Non segna, non fa assist e prende un votone nella vittoria. Il silenzio ha finalmente reso qualcosa.$q$),
  ($q$R068_LOSS_01$q$,68,'LOSS',$q$L'Eroe Senza Finale$q$,$q$Nessun evento registrato, pagella stellare e sconfitta. Un film d'autore che finisce senza applausi.$q$),
  ($q$R068_DRAW_01$q$,68,'DRAW',$q$Il Lavoratore Invisibile$q$,$q$Nessuna traccia statistica, pagella stellare e pareggio. Una prestazione da dipendente pubblico in giornata di grazia.$q$),
  ($q$R069_WIN_01$q$,69,'WIN',$q$Il Supereroe$q$,$q$Numeri da supereroe, votone e vittoria. Gli altri almeno gli comprino il mantello.$q$),
  ($q$R069_LOSS_01$q$,69,'LOSS',$q$Il Supereroe Senza Poteri Collettivi$q$,$q$Gol, assist o entrambi, pagella stellare e sconfitta. Nemmeno il mantello copre una figura di merda collettiva.$q$),
  ($q$R069_DRAW_01$q$,69,'DRAW',$q$L'Avenger in Tregua$q$,$q$Prestazione da supereroe, risultato da episodio interlocutorio. Il cattivo finale è rimandato.$q$),
  ($q$R070_WIN_01$q$,70,'WIN',$q$Il Cheat Code$q$,$q$Gol, assist, pagella stellare, zero errori registrati e vittoria. Qualcuno gli controlli il joystick.$q$),
  ($q$R070_LOSS_01$q$,70,'LOSS',$q$Il Giocatore Definitivo nel Film Sbagliato$q$,$q$Fa praticamente tutto bene e perde comunque. Un capolavoro individuale proiettato al funerale della squadra.$q$),
  ($q$R070_DRAW_01$q$,70,'DRAW',$q$Il Cheat Code Senza Finale$q$,$q$Gol, assist, pagella stellare, zero errori registrati. Il gioco però si blocca sulla schermata del pareggio.$q$),
  ($q$R071_WIN_01$q$,71,'WIN',$q$Il Fantasma sul Carro$q$,$q$Niente gol, niente assist, pagella di merda e vittoria. Ha infestato il carro dei vincitori.$q$),
  ($q$R071_LOSS_01$q$,71,'LOSS',$q$Il Fantasma$q$,$q$Niente gol, niente assist, sconfitta. L'unica prova della sua esistenza è una pagella di merda.$q$),
  ($q$R071_DRAW_01$q$,71,'DRAW',$q$Il Fantasma in Tregua$q$,$q$Nessun contributo offensivo positivo, grave insufficienza. Il pareggio gli evita l'esorcismo completo.$q$),
  ($q$R072_WIN_01$q$,72,'WIN',$q$L'NPC Vincente$q$,$q$Nessun evento, insufficienza e vittoria. Il personaggio non giocante ha completato la missione grazie agli altri.$q$),
  ($q$R072_LOSS_01$q$,72,'LOSS',$q$L'NPC$q$,$q$Nessun evento, insufficienza e sconfitta. Intelligenza artificiale sviluppata nel 1998 e mai aggiornata.$q$),
  ($q$R072_DRAW_01$q$,72,'DRAW',$q$Il Figurante in Parità$q$,$q$Nessun evento, insufficienza e pareggio. Ha interpretato magistralmente l'albero nella recita scolastica.$q$),
  ($q$R073_WIN_01$q$,73,'WIN',$q$La Modalità Aereo Fortunata$q$,$q$Scollegato dal gioco, connesso all'aeroporto e trascinato alla vittoria. Il volo è pagato dai compagni.$q$),
  ($q$R073_LOSS_01$q$,73,'LOSS',$q$La Modalità Aereo$q$,$q$Zero gol e assist, mete, insufficienza e sconfitta. L'unico collegamento riuscito è quello con l'aeroporto.$q$),
  ($q$R073_DRAW_01$q$,73,'DRAW',$q$Il Wi-Fi Senza Internet$q$,$q$Connesso al campo, non funziona un cazzo. Il pareggio è l'unico pacchetto dati arrivato a destinazione.$q$),
  ($q$R074_WIN_01$q$,74,'WIN',$q$Il Pacchetto Disastro Graziato$q$,$q$Autogol e rigore fallito, ma vittoria. Due figure di merda coperte dalla garanzia dei compagni.$q$),
  ($q$R074_LOSS_01$q$,74,'LOSS',$q$Il Pacchetto Disastro$q$,$q$Autogol, rigore fallito e sconfitta. Due figure di merda con consegna gratuita del risultato.$q$),
  ($q$R074_DRAW_01$q$,74,'DRAW',$q$La Combo in Sospeso$q$,$q$Autogol e rigore sbagliato. Il pareggio gli risparmia il terzo articolo del pacchetto disastro.$q$),
  ($q$R075_WIN_01$q$,75,'WIN',$q$Il Triplete Graziato$q$,$q$Autogol, meta, rigore fallito e vittoria. Mourinho non approverebbe, i compagni pretendono da bere.$q$),
  ($q$R075_LOSS_01$q$,75,'LOSS',$q$Il Triplete al Contrario$q$,$q$Autogol, meta e rigore fallito, poi la sconfitta. Tre sacramenti della coglionaggine con benedizione finale.$q$),
  ($q$R075_DRAW_01$q$,75,'DRAW',$q$Il Tris con la Condizionale$q$,$q$Autogol, meta, rigore fallito e pareggio. Il tribunale sospende la pena per insufficienza di prove collettive.$q$),
  ($q$R076_WIN_01$q$,76,'WIN',$q$L'Artista del Caos$q$,$q$Fa segnare tutti, spedisce palloni nello spazio e vince. Il surrealismo ha conquistato il calcetto.$q$),
  ($q$R076_LOSS_01$q$,76,'LOSS',$q$L'Artista del Disastro$q$,$q$Fa segnare tutti, compresi gli avversari, e perde. Il museo dell'orrore calcistico ha una nuova opera.$q$),
  ($q$R076_DRAW_01$q$,76,'DRAW',$q$L'Imprevedibile in Equilibrio$q$,$q$Gol, assist, mete e autogol. Il pareggio è l'unica cosa ordinata di questa serata.$q$),
  ($q$R077_WIN_01$q$,77,'WIN',$q$Il Bingo Vincente$q$,$q$Riempie tutte le caselle statistiche e vince. Almeno stavolta la schedina di cazzate è risultata vincente.$q$),
  ($q$R077_LOSS_01$q$,77,'LOSS',$q$Il Bingo dei Disgraziati$q$,$q$Completa tutte le statistiche e perde. Ha fatto tombola con un cartellone di figure di merda.$q$),
  ($q$R077_DRAW_01$q$,77,'DRAW',$q$La Tombola Senza Premio$q$,$q$Tutte le caselle riempite e nessun vincitore. Il premio è rimasto nelle mutande del banco.$q$),
  ($q$R078_WIN_01$q$,78,'WIN',$q$Il Re Mida al Contrario Graziato$q$,$q$Trasforma ogni evento registrato in merda, ma i compagni riescono comunque a ricavarne una vittoria.$q$),
  ($q$R078_LOSS_01$q$,78,'LOSS',$q$Il Re Mida al Contrario$q$,$q$Re Mida trasformava tutto in oro. Lui ha sviluppato lo stesso talento con la merda, sconfitta inclusa.$q$),
  ($q$R078_DRAW_01$q$,78,'DRAW',$q$Il Distruttore in Tregua$q$,$q$Colleziona errori, niente gol o assist. Il pareggio impedisce al disastro di diventare una demolizione completa.$q$),
  ($q$R079_WIN_01$q$,79,'WIN',$q$Il Genio e la Sregolatezza$q$,$q$Alterna capolavori e cazzate, ma vince. Il gruppo ringrazia entrambe le personalità, soprattutto quella buona.$q$),
  ($q$R079_LOSS_01$q$,79,'LOSS',$q$Dottor Jekyll e Mister Hyde$q$,$q$Metà fuoriclasse, metà coglione. Stavolta la seconda metà festeggia con gli avversari.$q$),
  ($q$R079_DRAW_01$q$,79,'DRAW',$q$Il Doppio Volto del Tabellino$q$,$q$Gol e assist a braccetto con gli errori. Le due versioni calcistiche finiscono per annullarsi nel pareggio.$q$),
  ($q$R080_WIN_01$q$,80,'WIN',$q$L'Apocalisse Sventata$q$,$q$Errori a raffica e pagella da bonifica. I compagni vincono nonostante il quinto cavaliere dell'Apocalisse.$q$),
  ($q$R080_LOSS_01$q$,80,'LOSS',$q$L'Apocalisse$q$,$q$I quattro cavalieri dell'Apocalisse hanno visto errori, pagella e sconfitta. Gli hanno proposto di diventare il quinto.$q$),
  ($q$R080_DRAW_01$q$,80,'DRAW',$q$Il Danno Collaterale Contenuto$q$,$q$Errori a raffica e pagella disastrosa. Il pareggio è l'ultima barriera prima della dichiarazione di calamità.$q$),
  ($q$R081_WIN_01$q$,81,'WIN',$q$L'Araba Fenice$q$,$q$Risorge dalle ceneri della precedente figura di merda, prende un votone e festeggia la vittoria.$q$),
  ($q$R081_LOSS_01$q$,81,'LOSS',$q$L'Araba Fenice con le Ali Bruciate$q$,$q$Risorge con una gran pagella, ma perde. È uscito dal forno soltanto per rientrare dalla porta principale.$q$),
  ($q$R081_DRAW_01$q$,81,'DRAW',$q$Il Risorto a Metà$q$,$q$Torna tra i vivi con un votone. Il pareggio gli nega la celebrazione della resurrezione.$q$),
  ($q$R082_WIN_01$q$,82,'WIN',$q$Dalle Stalle alle Stelle$q$,$q$Un salto di almeno tre punti e una vittoria. Il concime della scorsa partita ha dato i suoi frutti.$q$),
  ($q$R082_LOSS_01$q$,82,'LOSS',$q$La Rinascita Incompiuta$q$,$q$Migliora di almeno tre punti e perde. La riabilitazione personale non ha salvato il reparto.$q$),
  ($q$R082_DRAW_01$q$,82,'DRAW',$q$Dalle Stalle al Pianerottolo$q$,$q$Sale di almeno tre punti, ma il pareggio gli impedisce di raggiungere le stelle.$q$),
  ($q$R083_WIN_01$q$,83,'WIN',$q$Il Sovrano in Caduta Libera$q$,$q$Perde almeno tre punti in pagella, ma vince. Il trono è stato tenuto in piedi dai sudditi.$q$),
  ($q$R083_LOSS_01$q$,83,'LOSS',$q$Dalle Stelle alle Stalle$q$,$q$Crolla di almeno tre punti e perde. Dalle stelle torna direttamente a concimare il terreno.$q$),
  ($q$R083_DRAW_01$q$,83,'DRAW',$q$La Caduta dell'Impero Contenuta$q$,$q$Crolla di almeno tre punti. Il pareggio evita il saccheggio definitivo del suo impero.$q$),
  ($q$R084_WIN_01$q$,84,'WIN',$q$Il Benjamin Button$q$,$q$Migliora partita dopo partita, fino alla vittoria. L'unico processo inverso alla sua attaccatura dei capelli.$q$),
  ($q$R084_LOSS_01$q$,84,'LOSS',$q$L'Evoluzione Senza Selezione Naturale$q$,$q$Tre voti in crescita, ultima partita persa. Darwin avrebbe chiesto di ripetere l'esperimento con altri compagni.$q$),
  ($q$R084_DRAW_01$q$,84,'DRAW',$q$L'Evoluzione in Standby$q$,$q$Tre voti in crescita, ma il pareggio rallenta la conquista del prossimo stadio evolutivo.$q$),
  ($q$R085_WIN_01$q$,85,'WIN',$q$Il Declino sul Carro$q$,$q$Scende in pagella da tre partite, ma stavolta vince. Il carro ha più motore di lui.$q$),
  ($q$R085_LOSS_01$q$,85,'LOSS',$q$Il Declino$q$,$q$Tre voti in discesa e una sconfitta. Ha intrapreso una carriera in caduta libera senza bisogno del paracadute.$q$),
  ($q$R085_DRAW_01$q$,85,'DRAW',$q$La Parabola Discendente$q$,$q$Continua a scendere, ma il pareggio fa da materasso. Purtroppo non è un trampolino.$q$),
  ($q$R086_WIN_01$q$,86,'WIN',$q$L'Orologio Svizzero$q$,$q$Cinque pagelle regolari e una vittoria. Finalmente qualcosa di puntuale in questo gruppo di ritardatari cronici.$q$),
  ($q$R086_LOSS_01$q$,86,'LOSS',$q$L'Orologio Svizzero Rotto dal Risultato$q$,$q$Cinque pagelle regolari, ultima partita persa. L'orologio funziona, il resto del meccanismo è da buttare.$q$),
  ($q$R086_DRAW_01$q$,86,'DRAW',$q$La Costante Matematica$q$,$q$Cinque voti quasi identici e pareggio. Una costante che nemmeno il risultato vuole disturbare.$q$),
  ($q$R087_WIN_01$q$,87,'WIN',$q$Le Montagne Russe Vincenti$q$,$q$Sale e scende più del materasso di un motel. Stavolta almeno esce dal luna park vincitore.$q$),
  ($q$R087_LOSS_01$q$,87,'LOSS',$q$L'Effetto Yo-Yo Sconfitto$q$,$q$Un giorno fenomeno, quello dopo coglione. Oggi il tabellone aggiunge la sconfitta al movimento pendolare.$q$),
  ($q$R087_DRAW_01$q$,87,'DRAW',$q$Il Luna Park in Tregua$q$,$q$Oscilla violentemente tra una partita e l'altra. Il pareggio è la pausa per vomitare tra due giostre.$q$),
  ($q$R088_WIN_01$q$,88,'WIN',$q$Il Terminator$q$,$q$Tre votoni consecutivi e vittoria. Schwarzenegger almeno aveva la decenza di spegnersi tra un film e l'altro.$q$),
  ($q$R088_LOSS_01$q$,88,'LOSS',$q$Il Terminator Senza Missione Compiuta$q$,$q$Tre votoni consecutivi, ultima partita persa. La macchina funziona, il programma della squadra è scritto col culo.$q$),
  ($q$R088_DRAW_01$q$,88,'DRAW',$q$La Macchina in Standby$q$,$q$Tre votoni consecutivi. Il pareggio manda il Terminator in pausa caffè.$q$),
  ($q$R089_WIN_01$q$,89,'WIN',$q$L'Immortale$q$,$q$Cinque votoni consecutivi e vittoria. I compagni sperano almeno nella sua prossima reincarnazione calcisticamente meno fastidiosa.$q$),
  ($q$R089_LOSS_01$q$,89,'LOSS',$q$L'Immortale Senza Corona$q$,$q$Cinque votoni consecutivi e una sconfitta. L'immortalità non prevede la clausola di vittoria garantita.$q$),
  ($q$R089_DRAW_01$q$,89,'DRAW',$q$Il Tiranno in Armistizio$q$,$q$Cinque votoni consecutivi, ma oggi il risultato impone una tregua al suo dominio personale.$q$),
  ($q$R090_WIN_01$q$,90,'WIN',$q$La Crisi Infinita Graziata$q$,$q$Cinque insufficienze consecutive e vittoria. Il salvataggio dei compagni costa più di quello delle banche.$q$),
  ($q$R090_LOSS_01$q$,90,'LOSS',$q$La Crisi Infinita$q$,$q$Cinque insufficienze consecutive e sconfitta. Nemmeno la Grecia durante la crisi economica aveva prospettive così pessimistiche.$q$),
  ($q$R090_DRAW_01$q$,90,'DRAW',$q$Il Tunnel Senza Uscita$q$,$q$Quinta insufficienza consecutiva e pareggio. La luce in fondo al tunnel è ancora un miraggio.$q$),
  ($q$R091_WIN_01$q$,91,'WIN',$q$Il Miracolato$q$,$q$Media insufficiente, votone e vittoria. Il Vaticano sta raccogliendo le testimonianze per la beatificazione.$q$),
  ($q$R091_LOSS_01$q$,91,'LOSS',$q$Il Miracolato Senza Beatificazione$q$,$q$Media insufficiente, votone e sconfitta. Il Vaticano riconosce il miracolo, ma rifiuta la canonizzazione della squadra.$q$),
  ($q$R091_DRAW_01$q$,91,'DRAW',$q$Il Risveglio della Forza$q$,$q$Dopo tanta mediocrità trova la spada laser. Peccato che il duello finisca in pareggio.$q$),
  ($q$R092_WIN_01$q$,92,'WIN',$q$Il Campione in Ferie sul Carro$q$,$q$Media da campione, pagella da ferie e vittoria. Ha mandato i compagni a lavorare al posto suo.$q$),
  ($q$R092_LOSS_01$q$,92,'LOSS',$q$Il Talento Sprecato$q$,$q$Media da campione, pagella di merda e sconfitta. Stasera il talento aveva chiuso per inventario.$q$),
  ($q$R092_DRAW_01$q$,92,'DRAW',$q$Il Campione in Ferie$q$,$q$La reputazione è scesa in campo, il proprietario era all'open bar. Pareggio, almeno qualcuno ha lavorato.$q$),
  ($q$R093_WIN_01$q$,93,'WIN',$q$L'Overperformer$q$,$q$Supera la media di almeno due punti e vince. Qualcuno controlli che sia davvero lui.$q$),
  ($q$R093_LOSS_01$q$,93,'LOSS',$q$L'Overperformer Senza Ricompensa$q$,$q$Supera la media di almeno due punti, ma perde. Una promozione personale durante il fallimento aziendale.$q$),
  ($q$R093_DRAW_01$q$,93,'DRAW',$q$Oltre Ogni Aspettativa$q$,$q$Supera nettamente la propria media, ma il pareggio impedisce ai pronostici di diventare una festa.$q$),
  ($q$R094_WIN_01$q$,94,'WIN',$q$Il Talento in Versione Demo$q$,$q$Rende molto meno del solito e vince. La versione completa del talento l'hanno fornita i compagni.$q$),
  ($q$R094_LOSS_01$q$,94,'LOSS',$q$L'Underperformer$q$,$q$Due o più punti sotto la media e sconfitta. La versione dimostrativa del talento non ha convinto nessuno.$q$),
  ($q$R094_DRAW_01$q$,94,'DRAW',$q$L'Occasione Mancata$q$,$q$Due o più punti sotto la media. Il pareggio conserva il risultato, non salva la reputazione.$q$),
  ($q$R095_WIN_01$q$,95,'WIN',$q$La Solita Garanzia$q$,$q$Mantiene l'ottima media e vince. Più affidabile di un preservativo, decisamente più divertente da vedere in azione.$q$),
  ($q$R095_LOSS_01$q$,95,'LOSS',$q$La Garanzia Senza Rimborso$q$,$q$Mantiene l'ottima media, ma perde. La garanzia copre il prodotto, non i coglioni che lo circondano.$q$),
  ($q$R095_DRAW_01$q$,95,'DRAW',$q$Usato Sicuro$q$,$q$Conferma l'ottimo rendimento e pareggia. Non sarà nuovo, ma funziona meglio di certi rottami.$q$),
  ($q$R096_WIN_01$q$,96,'WIN',$q$La Solita Minestra con Contorno$q$,$q$Conferma il rendimento insufficiente e vince. Per fortuna il contorno era meglio della portata principale.$q$),
  ($q$R096_LOSS_01$q$,96,'LOSS',$q$Il Mai Una Gioia$q$,$q$Conferma la media insufficiente e perde. Cambia la data, ma il sapore della merda rimane quello.$q$),
  ($q$R096_DRAW_01$q$,96,'DRAW',$q$La Solita Minestra$q$,$q$Stesso rendimento insufficiente, pareggio. Il menù non cambia, almeno il conto non è salatissimo.$q$),
  ($q$R097_WIN_01$q$,97,'WIN',$q$Il Turbo$q$,$q$Accelera rispetto alle ultime tre partite e vince. Verificare che non abbia bevuto benzina al posto dell'acqua.$q$),
  ($q$R097_LOSS_01$q$,97,'LOSS',$q$Il Turbo Senza Traguardo$q$,$q$Accelera in pagella, ma perde. Motorino truccato, squadra col freno a mano tirato.$q$),
  ($q$R097_DRAW_01$q$,97,'DRAW',$q$Il Cambio di Marcia$q$,$q$Trova finalmente le marce alte, ma il pareggio lo lascia bloccato al semaforo.$q$),
  ($q$R098_WIN_01$q$,98,'WIN',$q$Il Motore Fuso Trainato$q$,$q$Crolla rispetto alle ultime tre partite, ma vince. Il carro attrezzi dei compagni ha funzionato benissimo.$q$),
  ($q$R098_LOSS_01$q$,98,'LOSS',$q$Il Motore Fuso$q$,$q$Crollo rispetto al rendimento recente e sconfitta. Il meccanico consiglia direttamente la demolizione e il recupero dei pezzi.$q$),
  ($q$R098_DRAW_01$q$,98,'DRAW',$q$La Retromarcia$q$,$q$Arretra vistosamente in pagella. Il pareggio evita almeno di finire con il culo contro il muro.$q$),
  ($q$R099_WIN_01$q$,99,'WIN',$q$Il Nuovo Re$q$,$q$Dopo cinque partite mediocri, prende un votone e vince. Il trono stavolta non è quello del bagno.$q$),
  ($q$R099_LOSS_01$q$,99,'LOSS',$q$Il Re Senza Regno$q$,$q$Dalle pagelle mediocri a un votone, ma perde. Ha conquistato la corona di un regno già fallito.$q$),
  ($q$R099_DRAW_01$q$,99,'DRAW',$q$L'Ascesa al Trono Interrotta$q$,$q$Ribalta il rendimento recente con un votone. Il pareggio lascia la corona in deposito.$q$),
  ($q$R100_WIN_01$q$,100,'WIN',$q$La Leggenda del Calcetto$q$,$q$Rendimento storico da leggenda, votone e vittoria. I nipoti saranno condannati ad ascoltare questa storia per sempre.$q$),
  ($q$R100_LOSS_01$q$,100,'LOSS',$q$Il Pallone d'Oro Senza Coppa$q$,$q$Media stellare, votone e sconfitta. Il lunedì deve comunque andare a lavorare, stavolta pure incazzato.$q$),
  ($q$R100_DRAW_01$q$,100,'DRAW',$q$La Leggenda in Tregua$q$,$q$Conferma standard da leggenda, ma pareggia. Il documentario sulla sua carriera salta la scena dei festeggiamenti.$q$)
on conflict (id) do update set title=excluded.title, description=excluded.description, active=true;

-- Priorità esplicite del catalogo (a parità vince l'ID regola più basso).
update public.community_title_rules r set priority=p.priority
from (values (1,570),(2,560),(3,540),(4,490),(5,360),(6,100),(7,90),(8,110),(9,350),(10,550),(11,130),(12,260),(13,430),(14,470),(15,520),(16,580),(17,630),(18,700),(19,680),(20,620),(21,120),(22,240),(23,400),(24,450),(25,510),(26,600),(27,650),(28,440),(29,690),(30,610),(31,125),(32,230),(33,390),(34,460),(35,530),(36,670),(37,370),(38,480),(39,640),(40,635),(41,280),(42,505),(43,660),(44,760),(45,405),(46,485),(47,595),(48,710),(49,730),(50,615),(51,270),(52,500),(53,665),(54,410),(55,475),(56,725),(57,655),(58,715),(59,605),(60,625),(61,300),(62,720),(63,850),(64,880),(65,790),(66,745),(67,575),(68,695),(69,900),(70,1000),(71,590),(72,380),(73,600),(74,805),(75,940),(76,820),(77,990),(78,890),(79,930),(80,970),(81,810),(82,750),(83,755),(84,735),(85,740),(86,565),(87,785),(88,800),(89,910),(90,905),(91,815),(92,825),(93,705),(94,706),(95,560),(96,555),(97,770),(98,775),(99,915),(100,950)) as p(id,priority)
where r.id=p.id;

do $$ begin
  if (select count(*) from public.community_title_outcome_variants where active) <> 300
    or exists (select 1 from public.community_title_rules r, (values ('WIN'),('LOSS'),('DRAW')) o(x)
      where not exists (select 1 from public.community_title_outcome_variants v
        where v.rule_id=r.id and v.outcome=o.x and v.active)) then
    raise exception 'Catalogo dei titoli per esito incompleto';
  end if;
end $$;

-- Le descrizioni arrivano dalla stessa riga del titolo: il vecchio sorteggio separato non serve più.
drop trigger if exists sync_community_title_description on public.match_players;
drop function if exists public.sync_community_title_description();

-- Esito dal punto di vista della squadra del giocatore (A = Blu, B = Bianchi). NULL = non determinabile.
create or replace function public.community_title_outcome(p_match uuid,p_player uuid)
returns text language sql stable security definer set search_path=public as $$
  select case
    when m.score_a is null or m.score_b is null then null
    when m.score_a = m.score_b then 'DRAW'
    when (mp.team='A') = (m.score_a > m.score_b) then 'WIN'
    else 'LOSS' end
  from matches m join match_players mp on mp.match_id=m.id
  where m.id=p_match and mp.player_id=p_player;
$$;
revoke all on function public.community_title_outcome(uuid,uuid) from public,anon,authenticated;

create or replace function public.assign_community_title(p_match uuid,p_player uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  current_match record; v numeric; prev numeric[]; vp numeric; vpp numeric; vp3 numeric; vp4 numeric;
  mv numeric; mp3 numeric; mp5 numeric; cnt integer; r record; picked integer; chosen record;
  context jsonb; applies boolean; recent text[]; outcome_now text;
begin
  select coalesce(mp.goals,0) g,coalesce(mp.assist,0) a,coalesce(mp.meta,0) m,
    coalesce(mp.autogol,0) ag,coalesce(mp.rigori_sbagliati,0) rs,
    m.date,m.league_id into current_match
  from match_players mp join matches m on m.id=mp.match_id
  where mp.match_id=p_match and mp.player_id=p_player;
  if not found then return; end if;
  v := public.community_raw_rating(p_match,p_player);
  outcome_now := public.community_title_outcome(p_match,p_player);
  -- Senza voto finale o senza esito non esiste un titolo definitivo.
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
  -- Solo regole con una variante per l'esito della squadra: nessun ripiego su un altro esito.
  for r in select ru.id, ru.predicate from community_title_rules ru where ru.active
    and exists (select 1 from community_title_outcome_variants o
      where o.rule_id=ru.id and o.outcome=outcome_now and o.active)
    order by ru.priority desc, ru.id asc loop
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
  if picked is null then raise exception 'Nessuna regola per il voto % e l''esito %',v,outcome_now; end if;
  select coalesce(array_agg(community_title),'{}'::text[]) into recent from (
    select prior.community_title from match_players prior join matches m on m.id=prior.match_id
    where prior.player_id=p_player and m.league_id=current_match.league_id
      and (m.date,m.id)<(current_match.date,p_match)
    order by m.date desc,m.id desc limit 3
  ) last_three;
  -- Estrazione stabile (nessun random): stessi dati, stessa variante.
  select o.id,o.title,o.description into chosen from community_title_outcome_variants o
    where o.rule_id=picked and o.outcome=outcome_now and o.active
    order by (o.title=any(recent)), md5(p_match::text||p_player::text||o.id||'v2') limit 1;
  if chosen.id is null then raise exception 'Titoli mancanti per la regola % e l''esito %',picked,outcome_now; end if;
  update match_players set community_title=chosen.title,community_description=chosen.description,
    community_title_rule=picked,community_title_outcome=outcome_now,community_title_variant=chosen.id,
    community_title_catalog=2
  where match_id=p_match and player_id=p_player;
end $$;
revoke all on function public.assign_community_title(uuid,uuid) from public,anon,authenticated;

create or replace function public.community_titles_on_vote_state()
returns trigger language plpgsql security definer set search_path=public as $$
declare player record;
begin
  if old.finalized_at is null and new.finalized_at is not null then
    for player in select player_id from match_players where match_id=new.match_id order by player_id loop
      perform public.assign_community_title(new.match_id,player.player_id);
    end loop;
  elsif old.finalized_at is not null and new.finalized_at is null then
    update match_players set community_title=null,community_description=null,community_title_rule=null,
      community_title_outcome=null,community_title_variant=null,community_title_catalog=null
    where match_id=new.match_id;
  end if;
  return new;
end $$;

-- Correzione ufficiale del risultato: titolo e descrizione si aggiornano insieme, senza duplicati.
create or replace function public.community_titles_on_result_change()
returns trigger language plpgsql security definer set search_path=public as $$
declare player record;
begin
  if (new.score_a,new.score_b) is distinct from (old.score_a,old.score_b)
    and exists (select 1 from community_vote_settings c where c.match_id=new.id and c.finalized_at is not null) then
    for player in select player_id from match_players where match_id=new.id order by player_id loop
      perform public.assign_community_title(new.id,player.player_id);
    end loop;
  end if;
  return new;
end $$;
revoke all on function public.community_titles_on_result_change() from public,anon,authenticated;
drop trigger if exists community_titles_after_result on public.matches;
create trigger community_titles_after_result
after update of score_a,score_b on public.matches
for each row execute function public.community_titles_on_result_change();

-- Cambio di squadra di un giocatore dopo la finalizzazione.
create or replace function public.community_titles_on_team_change()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.team is distinct from old.team
    and exists (select 1 from community_vote_settings c where c.match_id=new.match_id and c.finalized_at is not null) then
    perform public.assign_community_title(new.match_id,new.player_id);
  end if;
  return null;
end $$;
revoke all on function public.community_titles_on_team_change() from public,anon,authenticated;
drop trigger if exists community_titles_after_team on public.match_players;
create trigger community_titles_after_team
after update of team on public.match_players
for each row execute function public.community_titles_on_team_change();

notify pgrst, 'reload schema';
