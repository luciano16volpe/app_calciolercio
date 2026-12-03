-- Nella stessa partita due giocatori non ricevono lo stesso titolo dei votanti.
-- Se il titolo è già di un compagno o avversario, il giocatore prende la regola successiva
-- che gli si adatta; per le 10 fasce di voto (R001–R010) ci sono 4 testi in più per esito.
-- Solo se non resta nulla di libero il titolo può ripetersi (ultima risorsa).

insert into public.community_title_outcome_variants(id,rule_id,outcome,title,description) values
  -- R001: voto 10
  ($q$R001_WIN_02$q$,1,'WIN',$q$L'Essere Supremo$q$,$q$Dieci pieno e vittoria. Al prossimo calcetto gli prepariamo l'altare a bordo campo.$q$),
  ($q$R001_WIN_03$q$,1,'WIN',$q$Il Messia$q$,$q$Cammina sulle acque, moltiplica i palloni e vince. Gli apostoli si limitano a guardare.$q$),
  ($q$R001_WIN_04$q$,1,'WIN',$q$Perfezione Assoluta$q$,$q$Dieci in pagella e vittoria in tasca. Più di così si chiama fantascienza.$q$),
  ($q$R001_WIN_05$q$,1,'WIN',$q$Il Re Sole$q$,$q$Dieci e vittoria. Lo Stato è lui, il campo pure, gli avversari sono sudditi.$q$),
  ($q$R001_LOSS_02$q$,1,'LOSS',$q$Il Messia Crocifisso$q$,$q$Gioca da dieci e perde. Tradito dai suoi stessi apostoli, come da copione.$q$),
  ($q$R001_LOSS_03$q$,1,'LOSS',$q$Il Re Senza Esercito$q$,$q$Dieci in pagella e sconfitta. Ha combattuto da solo mentre il resto della truppa disertava.$q$),
  ($q$R001_LOSS_04$q$,1,'LOSS',$q$La Perfezione Sprecata$q$,$q$Un dieci buttato via in una sconfitta. Come servire caviale a chi voleva patatine.$q$),
  ($q$R001_LOSS_05$q$,1,'LOSS',$q$Il Genio Incatenato$q$,$q$Prestazione perfetta, risultato da galera. I compagni gli hanno legato le caviglie.$q$),
  ($q$R001_DRAW_02$q$,1,'DRAW',$q$Il Messia a Metà$q$,$q$Dieci in pagella, mezzo miracolo. L'acqua è diventata vino, ma solo un bicchiere.$q$),
  ($q$R001_DRAW_03$q$,1,'DRAW',$q$La Perfezione in Pari$q$,$q$Gioca perfetto e pareggia. La matematica del calcetto resta un mistero irrisolto.$q$),
  ($q$R001_DRAW_04$q$,1,'DRAW',$q$Il Re in Coabitazione$q$,$q$Dieci e pareggio: regna da sovrano, ma divide il trono con gli avversari.$q$),
  ($q$R001_DRAW_05$q$,1,'DRAW',$q$Il Dieci Senza Lode$q$,$q$Voto massimo, risultato minimo sindacale. Per la lode mancava solo la vittoria.$q$),
  -- R002: voto da 9,5 a meno di 10
  ($q$R002_WIN_02$q$,2,'WIN',$q$Fuori Categoria$q$,$q$Gioca in un altro campionato e vince pure in questo. Andrebbe iscritto con un handicap.$q$),
  ($q$R002_WIN_03$q$,2,'WIN',$q$L'Extraterrestre$q$,$q$Nove e mezzo e vittoria. Gli scienziati chiedono di poterlo studiare dopo la doccia.$q$),
  ($q$R002_WIN_04$q$,2,'WIN',$q$Il Fuoriserie$q$,$q$Una Ferrari parcheggiata tra le Panda. E ovviamente arriva prima al traguardo.$q$),
  ($q$R002_WIN_05$q$,2,'WIN',$q$Lo Spettacolo$q$,$q$Nove e mezzo e vittoria. Agli avversari andrebbe fatto pagare il biglietto.$q$),
  ($q$R002_LOSS_02$q$,2,'LOSS',$q$Il Fuoriserie in Panne$q$,$q$Una Ferrari tra le Panda, e perde lo stesso. Il problema era il resto della carovana.$q$),
  ($q$R002_LOSS_03$q$,2,'LOSS',$q$L'Extraterrestre Respinto$q$,$q$Atterra da campione, riparte sconfitto. La Terra non ha meritato la sua visita.$q$),
  ($q$R002_LOSS_04$q$,2,'LOSS',$q$Lo Spettacolo Senza Applausi$q$,$q$Nove e mezzo e sconfitta. Il pubblico esce dal teatro con il muso lungo.$q$),
  ($q$R002_LOSS_05$q$,2,'LOSS',$q$Il Talento Solitario$q$,$q$Gioca da nove e mezzo in una squadra da quattro. La somma non torna.$q$),
  ($q$R002_DRAW_02$q$,2,'DRAW',$q$Il Fuoriserie in Coda$q$,$q$Motore da Ferrari, risultato da tangenziale all'ora di punta: tutti fermi in parità.$q$),
  ($q$R002_DRAW_03$q$,2,'DRAW',$q$L'Extraterrestre Indeciso$q$,$q$Prestazione aliena, risultato terrestre. Il contatto con gli umani finisce in pareggio.$q$),
  ($q$R002_DRAW_04$q$,2,'DRAW',$q$Lo Spettacolo a Metà$q$,$q$Nove e mezzo per uno spettacolo senza finale. Il secondo atto lo scriverà qualcun altro.$q$),
  ($q$R002_DRAW_05$q$,2,'DRAW',$q$Fuori Categoria in Pari$q$,$q$Gioca in un'altra categoria, ma il tabellone lo riporta tra i comuni mortali.$q$),
  -- R003: voto da 9 a meno di 9,5
  ($q$R003_WIN_02$q$,3,'WIN',$q$Il Prescelto$q$,$q$La profezia si avvera: nove in pagella e vittoria. Il gruppo WhatsApp lo venera.$q$),
  ($q$R003_WIN_03$q$,3,'WIN',$q$Il Trascinatore$q$,$q$Si carica la squadra sulle spalle e la porta alla vittoria. Fisioterapista già prenotato.$q$),
  ($q$R003_WIN_04$q$,3,'WIN',$q$Lo Stato di Grazia$q$,$q$Gli riesce tutto, perfino vincere. Stasera conviene che giochi anche al Superenalotto.$q$),
  ($q$R003_WIN_05$q$,3,'WIN',$q$Il Campione Vero$q$,$q$Nove in pagella e vittoria. Per una sera niente scuse, solo applausi.$q$),
  ($q$R003_LOSS_02$q$,3,'LOSS',$q$Il Prescelto Tradito$q$,$q$La profezia diceva nove in pagella. Purtroppo non diceva niente sul risultato.$q$),
  ($q$R003_LOSS_03$q$,3,'LOSS',$q$Il Trascinatore Stremato$q$,$q$Si carica la squadra sulle spalle, ma pesava troppo. Sconfitta ed ernia.$q$),
  ($q$R003_LOSS_04$q$,3,'LOSS',$q$Lo Stato di Grazia Inutile$q$,$q$Gli riesce tutto tranne vincere. La grazia, evidentemente, era solo personale.$q$),
  ($q$R003_LOSS_05$q$,3,'LOSS',$q$Il Campione Abbandonato$q$,$q$Nove in pagella e sconfitta. I compagni hanno preferito non disturbarlo.$q$),
  ($q$R003_DRAW_02$q$,3,'DRAW',$q$Il Prescelto in Attesa$q$,$q$Nove in pagella e pareggio. La profezia si completerà alla prossima puntata.$q$),
  ($q$R003_DRAW_03$q$,3,'DRAW',$q$Il Trascinatore a Mezzo Servizio$q$,$q$Trascina la squadra fino a metà strada. Poi il pareggio gli tira il freno.$q$),
  ($q$R003_DRAW_04$q$,3,'DRAW',$q$Lo Stato di Grazia Sospeso$q$,$q$Gioca da nove, ma il tabellone resta in equilibrio. La grazia arriva a rate.$q$),
  ($q$R003_DRAW_05$q$,3,'DRAW',$q$Il Campione Pareggiato$q$,$q$Nove in pagella e un punto a testa. Il talento chiede gli straordinari.$q$),
  -- R004: voto da 8,5 a meno di 9
  ($q$R004_WIN_02$q$,4,'WIN',$q$Il Galáctico$q$,$q$Prestazione da Real Madrid e vittoria. Florentino Pérez ha già chiesto il suo numero.$q$),
  ($q$R004_WIN_03$q$,4,'WIN',$q$Il Doping Naturale$q$,$q$Corre, lotta, vince. L'unico additivo dichiarato è la birra del dopopartita.$q$),
  ($q$R004_WIN_04$q$,4,'WIN',$q$Il Capitano$q$,$q$Otto e mezzo e vittoria. La fascia gliela cuciamo direttamente sul braccio.$q$),
  ($q$R004_WIN_05$q$,4,'WIN',$q$L'Uomo Partita$q$,$q$Otto e mezzo e vittoria. Il premio è una pacca sulla spalla, e basta.$q$),
  ($q$R004_LOSS_02$q$,4,'LOSS',$q$Il Galáctico in Prestito$q$,$q$Gioca da Real Madrid in una squadra da Serie D. Il prestito non verrà rinnovato.$q$),
  ($q$R004_LOSS_03$q$,4,'LOSS',$q$Il Capitano Affondato$q$,$q$Otto e mezzo e sconfitta. Il capitano lascia la nave per ultimo, infatti affonda.$q$),
  ($q$R004_LOSS_04$q$,4,'LOSS',$q$L'Uomo della Partita Sbagliata$q$,$q$Merita il premio, ma nella partita sbagliata. La sconfitta se la intestano i compagni.$q$),
  ($q$R004_LOSS_05$q$,4,'LOSS',$q$Il Doping Sprecato$q$,$q$Prestazione dopata, risultato depresso. Tanta energia buttata nel cesso.$q$),
  ($q$R004_DRAW_02$q$,4,'DRAW',$q$Il Galáctico del Pareggio$q$,$q$Prestazione da Real Madrid, risultato da amichevole estiva. Un punto e tanti rimpianti.$q$),
  ($q$R004_DRAW_03$q$,4,'DRAW',$q$Il Capitano a Metà$q$,$q$Otto e mezzo e pareggio. Guida la nave, ma il porto resta lontano.$q$),
  ($q$R004_DRAW_04$q$,4,'DRAW',$q$L'Uomo Mezza Partita$q$,$q$Gioca da uomo partita, ma finisce pari. Premio dimezzato.$q$),
  ($q$R004_DRAW_05$q$,4,'DRAW',$q$Il Doping in Prova$q$,$q$Prestazione sospetta, risultato innocente. L'antidoping archivia il caso con un pareggio.$q$),
  -- R005: voto da 8 a meno di 8,5
  ($q$R005_WIN_02$q$,5,'WIN',$q$L'Imperatore$q$,$q$Otto in pagella e vittoria. Pollice in su per lui, in giù per gli avversari.$q$),
  ($q$R005_WIN_03$q$,5,'WIN',$q$Il Lusso$q$,$q$Un giocatore da otto in un calcetto da quaranta euro. Un lusso che ci concediamo raramente.$q$),
  ($q$R005_WIN_04$q$,5,'WIN',$q$Il Titolare Fisso$q$,$q$Otto e vittoria. Al prossimo sorteggio le squadre litigheranno per averlo.$q$),
  ($q$R005_WIN_05$q$,5,'WIN',$q$La Certezza$q$,$q$Otto e vittoria. In un mondo di incertezze, almeno lui si presenta.$q$),
  ($q$R005_LOSS_02$q$,5,'LOSS',$q$L'Imperatore Deposto$q$,$q$Otto in pagella, ma l'impero crolla lo stesso. I barbari hanno vinto.$q$),
  ($q$R005_LOSS_03$q$,5,'LOSS',$q$Il Lusso Inutile$q$,$q$Un giocatore da otto in una squadra da sconfitta. Come un Rolex su una tuta sporca.$q$),
  ($q$R005_LOSS_04$q$,5,'LOSS',$q$Il Titolare Senza Squadra$q$,$q$Otto in pagella e sconfitta. Lui c'era, gli altri erano in pausa caffè.$q$),
  ($q$R005_LOSS_05$q$,5,'LOSS',$q$La Certezza Tradita$q$,$q$Lui garantisce l'otto, la squadra garantisce la sconfitta. Patti chiari, delusione lunga.$q$),
  ($q$R005_DRAW_02$q$,5,'DRAW',$q$L'Imperatore in Tregua$q$,$q$Otto in pagella e pareggio. L'impero resta in piedi, ma niente trionfo.$q$),
  ($q$R005_DRAW_03$q$,5,'DRAW',$q$Il Lusso a Rate$q$,$q$Prestazione di lusso, risultato a rate. Il saldo alla prossima partita.$q$),
  ($q$R005_DRAW_04$q$,5,'DRAW',$q$Il Titolare del Pareggio$q$,$q$Otto in pagella e un punto. Lui merita di più, la squadra no.$q$),
  ($q$R005_DRAW_05$q$,5,'DRAW',$q$La Certezza a Metà$q$,$q$Lui l'otto lo porta sempre. La vittoria, stavolta, l'ha dimenticata a casa.$q$),
  -- R006: voto da 7 a meno di 8
  ($q$R006_WIN_02$q$,6,'WIN',$q$Garanzia di Qualità$q$,$q$Sette pieno e vittoria. Prodotto controllato, nessun difetto di fabbrica.$q$),
  ($q$R006_WIN_03$q$,6,'WIN',$q$L'Impiegato del Mese$q$,$q$Fa il suo, timbra il cartellino e vince. La foto in bacheca è meritata.$q$),
  ($q$R006_WIN_04$q$,6,'WIN',$q$Il Soldato$q$,$q$Esegue gli ordini senza fiatare e porta a casa la vittoria. Medaglia al valore.$q$),
  ($q$R006_WIN_05$q$,6,'WIN',$q$Il Mediano$q$,$q$Lavoro sporco, voto pulito e vittoria. Ligabue gli ha dedicato una canzone senza saperlo.$q$),
  ($q$R006_LOSS_02$q$,6,'LOSS',$q$Garanzia Scaduta$q$,$q$Il suo sette lo porta, ma la squadra perde. La garanzia non copre i compagni.$q$),
  ($q$R006_LOSS_03$q$,6,'LOSS',$q$L'Impiegato Sottopagato$q$,$q$Buona prestazione, nessuna promozione. La sconfitta gli taglia pure la tredicesima.$q$),
  ($q$R006_LOSS_04$q$,6,'LOSS',$q$Il Soldato Semplice$q$,$q$Combatte bene, ma la guerra è persa. Rientra in caserma a testa bassa.$q$),
  ($q$R006_LOSS_05$q$,6,'LOSS',$q$Il Mediano Sconfitto$q$,$q$Lavoro sporco fatto per bene, ma la sconfitta lo lascia senza applausi.$q$),
  ($q$R006_DRAW_02$q$,6,'DRAW',$q$Garanzia Limitata$q$,$q$Il sette c'è, la vittoria no. La garanzia copre solo metà del danno.$q$),
  ($q$R006_DRAW_03$q$,6,'DRAW',$q$L'Impiegato Part-Time$q$,$q$Fa bene il suo lavoro, ma porta a casa solo mezza giornata.$q$),
  ($q$R006_DRAW_04$q$,6,'DRAW',$q$Il Soldato in Trincea$q$,$q$Buona prestazione e pareggio. La guerra di posizione continua.$q$),
  ($q$R006_DRAW_05$q$,6,'DRAW',$q$Il Mediano del Pareggio$q$,$q$Corre, recupera, si sacrifica. E alla fine si divide pure la posta.$q$),
  -- R007: voto da 6 a meno di 7
  ($q$R007_WIN_02$q$,7,'WIN',$q$Il Compitino$q$,$q$Fa il compito senza errori gravi e vince. La maestra mette un sei e un sorrisetto.$q$),
  ($q$R007_WIN_03$q$,7,'WIN',$q$Il Gregario$q$,$q$Pedala dietro ai capitani e taglia il traguardo con la squadra vincente.$q$),
  ($q$R007_WIN_04$q$,7,'WIN',$q$Il Sei Politico$q$,$q$Sufficienza garantita e vittoria. Il sindacato è soddisfatto, il resto pure.$q$),
  ($q$R007_WIN_05$q$,7,'WIN',$q$L'Onesto Lavoratore$q$,$q$Niente lampi, niente disastri, una vittoria. L'Italia che si alza presto la mattina.$q$),
  ($q$R007_LOSS_02$q$,7,'LOSS',$q$Il Gregario Staccato$q$,$q$Pedala, fatica, si arrangia. Ma il gruppo arriva al traguardo sconfitto.$q$),
  ($q$R007_LOSS_03$q$,7,'LOSS',$q$Il Sei Politico Inutile$q$,$q$Sufficienza strappata, partita persa. Il sei, da solo, non salva nessuno.$q$),
  ($q$R007_LOSS_04$q$,7,'LOSS',$q$L'Onesto Lavoratore Licenziato$q$,$q$Fa onestamente il suo, ma l'azienda fallisce lo stesso. Cassa integrazione sportiva.$q$),
  ($q$R007_LOSS_05$q$,7,'LOSS',$q$La Comparsa Sconfitta$q$,$q$Sufficienza da comparsa in un film che finisce male. Nei titoli di coda c'è, ma piccolo.$q$),
  ($q$R007_DRAW_02$q$,7,'DRAW',$q$Il Compitino in Pari$q$,$q$Fa il compito, prende sei, pareggia. Nessuno lo sgrida, nessuno lo premia.$q$),
  ($q$R007_DRAW_03$q$,7,'DRAW',$q$Il Gregario in Gruppo$q$,$q$Arriva in mezzo al gruppo, come il risultato. Né maglia rosa né maglia nera.$q$),
  ($q$R007_DRAW_04$q$,7,'DRAW',$q$Il Sei Politico in Pari$q$,$q$Sufficienza e pareggio: la politica del compromesso applicata al calcetto.$q$),
  ($q$R007_DRAW_05$q$,7,'DRAW',$q$L'Onesto Lavoratore in Pari$q$,$q$Fa il suo turno senza infamia e senza lode. Il bilancio chiude in pareggio.$q$),
  -- R008: voto da 5 a meno di 6
  ($q$R008_WIN_02$q$,8,'WIN',$q$Il Vorrei ma Non Posso$q$,$q$Ci prova, non ci riesce, ma vince lo stesso. Merito degli altri, ovviamente.$q$),
  ($q$R008_WIN_03$q$,8,'WIN',$q$L'Autostoppista$q$,$q$Insufficiente, ma sale sulla macchina giusta. Il passaggio verso la vittoria è gratis.$q$),
  ($q$R008_WIN_04$q$,8,'WIN',$q$Il Raccomandato$q$,$q$Pagella sotto il sei e vittoria in tasca. Conosce le persone giuste.$q$),
  ($q$R008_WIN_05$q$,8,'WIN',$q$Il Salvato dai Compagni$q$,$q$Una prestazione da rimandato salvata da una squadra che ha deciso di adottarlo.$q$),
  ($q$R008_LOSS_02$q$,8,'LOSS',$q$Il Tentativo Fallito$q$,$q$Ci prova, non ci riesce e perde. Almeno è stato coerente fino alla fine.$q$),
  ($q$R008_LOSS_03$q$,8,'LOSS',$q$L'Autostoppista Abbandonato$q$,$q$Insufficiente e senza passaggio. Resta a piedi in mezzo alla sconfitta.$q$),
  ($q$R008_LOSS_04$q$,8,'LOSS',$q$Il Bocciato$q$,$q$Insufficiente e sconfitto. Il consiglio di classe non ha avuto pietà.$q$),
  ($q$R008_LOSS_05$q$,8,'LOSS',$q$Il Debito Formativo$q$,$q$Insufficiente e sconfitto. A settembre porta calcio, pazienza e un po' di fiato.$q$),
  ($q$R008_DRAW_02$q$,8,'DRAW',$q$Il Quasi Sufficiente$q$,$q$Manca poco al sei e poco alla vittoria. Una serata tutta al condizionale.$q$),
  ($q$R008_DRAW_03$q$,8,'DRAW',$q$L'Autostoppista a Metà Strada$q$,$q$Insufficiente, ma qualcuno lo porta fino al pareggio. Poi lo scarica.$q$),
  ($q$R008_DRAW_04$q$,8,'DRAW',$q$Il Bocciato con Riserva$q$,$q$Insufficiente, ma il pareggio gli concede l'esame di riparazione.$q$),
  ($q$R008_DRAW_05$q$,8,'DRAW',$q$Il Debito Dimezzato$q$,$q$Prestazione da recuperare, ma il punto in classifica gli sconta metà del debito.$q$),
  -- R009: voto da 4 a meno di 5
  ($q$R009_WIN_02$q$,9,'WIN',$q$Il Passeggero$q$,$q$Pagella da quattro e vittoria. Ha viaggiato comodo sul pullman dei compagni.$q$),
  ($q$R009_WIN_03$q$,9,'WIN',$q$Il Turista$q$,$q$Visita il campo, scatta due foto e torna a casa con la vittoria. Bella vacanza.$q$),
  ($q$R009_WIN_04$q$,9,'WIN',$q$Il Peso Morto Vincente$q$,$q$I compagni lo portano in spalla fino alla vittoria. Il massaggio alla schiena lo offre lui.$q$),
  ($q$R009_WIN_05$q$,9,'WIN',$q$Il Biglietto della Lotteria$q$,$q$Gioca male, vince lo stesso. Stasera gratta e vinci: la fortuna è dalla sua.$q$),
  ($q$R009_LOSS_02$q$,9,'LOSS',$q$Il Turista Smarrito$q$,$q$Gira per il campo senza meta. Alla fine trova solo la sconfitta.$q$),
  ($q$R009_LOSS_03$q$,9,'LOSS',$q$Il Peso Morto$q$,$q$Quattro in pagella e sconfitta. I compagni chiedono il rimborso del bagaglio extra.$q$),
  ($q$R009_LOSS_04$q$,9,'LOSS',$q$La Zavorra$q$,$q$La mongolfiera della squadra non si alza. Indovinate chi era il sacco di sabbia.$q$),
  ($q$R009_LOSS_05$q$,9,'LOSS',$q$Il Biglietto Perdente$q$,$q$Gioca male e perde. Nemmeno la fortuna ha voluto puntare su di lui.$q$),
  ($q$R009_DRAW_02$q$,9,'DRAW',$q$Il Turista del Pareggio$q$,$q$Passeggia per il campo e porta a casa un punto. Souvenir modesto.$q$),
  ($q$R009_DRAW_03$q$,9,'DRAW',$q$Il Peso Morto in Equilibrio$q$,$q$Pagella da zavorra, ma la bilancia resta in pari. Miracolo della fisica.$q$),
  ($q$R009_DRAW_04$q$,9,'DRAW',$q$La Zavorra Leggera$q$,$q$Prestazione pesante, risultato leggero. Il pareggio lo tiene a galla.$q$),
  ($q$R009_DRAW_05$q$,9,'DRAW',$q$Il Biglietto Rimborsato$q$,$q$Gioca male, non vince, non perde. La lotteria gli restituisce la puntata.$q$),
  -- R010: voto sotto 4
  ($q$R010_WIN_02$q$,10,'WIN',$q$Il Disastro Graziato$q$,$q$Pagella da incidente nucleare, ma la squadra vince. I compagni gli hanno fatto da sarcofago.$q$),
  ($q$R010_WIN_03$q$,10,'WIN',$q$Il Fantasma Fortunato$q$,$q$Sotto il quattro e vittoria. Nessuno lo ha visto, tutti hanno festeggiato.$q$),
  ($q$R010_WIN_04$q$,10,'WIN',$q$Il Sabotaggio Fallito$q$,$q$Fa di tutto per far perdere la squadra, ma i compagni vincono lo stesso.$q$),
  ($q$R010_WIN_05$q$,10,'WIN',$q$Il Bonus Malus$q$,$q$Sotto il quattro in pagella. La vittoria gli abbassa comunque la classe di rischio.$q$),
  ($q$R010_LOSS_02$q$,10,'LOSS',$q$Il Disastro Nucleare$q$,$q$Chernobyl aveva più controllo. Pagella radioattiva e sconfitta inevitabile.$q$),
  ($q$R010_LOSS_03$q$,10,'LOSS',$q$Il Fantasma dell'Opera$q$,$q$Sotto il quattro e sconfitta. Si è sentito solo cantare, purtroppo stonato.$q$),
  ($q$R010_LOSS_04$q$,10,'LOSS',$q$Il Sabotatore$q$,$q$Pagella sotto il quattro e sconfitta. Gli avversari gli devono almeno una birra.$q$),
  ($q$R010_LOSS_05$q$,10,'LOSS',$q$Lo Schermo Blu$q$,$q$Il sistema si è bloccato al calcio d'inizio. Riavvio necessario, sconfitta inclusa.$q$),
  ($q$R010_DRAW_02$q$,10,'DRAW',$q$Il Disastro Contenuto$q$,$q$Pagella da catastrofe, ma il pareggio limita i danni. La protezione civile ringrazia.$q$),
  ($q$R010_DRAW_03$q$,10,'DRAW',$q$Il Fantasma del Pareggio$q$,$q$Sotto il quattro, ma la squadra non perde. Lo spirito aleggia senza fare danni.$q$),
  ($q$R010_DRAW_04$q$,10,'DRAW',$q$Il Sabotaggio a Metà$q$,$q$Pagella da sabotatore, risultato in pari. Il piano è riuscito solo a metà.$q$),
  ($q$R010_DRAW_05$q$,10,'DRAW',$q$Lo Schermo Blu in Pausa$q$,$q$Il sistema si blocca, ma la partita finisce pari. Salvataggio automatico riuscito.$q$)
on conflict (id) do update set title=excluded.title, description=excluded.description, active=true;

do $$ begin
  if (select count(*) from public.community_title_outcome_variants where active) <> 420
    or exists (select 1 from public.community_title_rules r, (values ('WIN'),('LOSS'),('DRAW')) o(x)
      where (select count(*) from public.community_title_outcome_variants v
        where v.rule_id=r.id and v.outcome=o.x and v.active) <> case when r.id<=10 then 5 else 1 end) then
    raise exception 'Catalogo dei titoli per esito incompleto';
  end if;
end $$;

-- Prima variante di ogni regola ed esito = testo principale; le altre servono a evitare doppioni.
create or replace function public.assign_community_title(p_match uuid,p_player uuid)
returns void language plpgsql security definer set search_path=public as $$
declare
  current_match record; v numeric; prev numeric[]; vp numeric; vpp numeric; vp3 numeric; vp4 numeric;
  mv numeric; mp3 numeric; mp5 numeric; cnt integer; r record; matching integer[] := '{}'; rid integer;
  chosen record; context jsonb; applies boolean; recent text[]; taken text[]; outcome_now text;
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
  select coalesce(array_agg(community_title),'{}'::text[]) into recent from (
    select prior.community_title from match_players prior join matches m on m.id=prior.match_id
    where prior.player_id=p_player and m.league_id=current_match.league_id
      and (m.date,m.id)<(current_match.date,p_match)
    order by m.date desc,m.id desc limit 3
  ) last_three;
  -- Titoli già dati agli altri giocatori della stessa partita.
  select coalesce(array_agg(community_title),'{}'::text[]) into taken from match_players
    where match_id=p_match and player_id<>p_player and community_title is not null;
  select null::text id, null::text title, null::text description, null::integer rule_id into chosen;
  -- 1) Regola dopo regola: la regola vale se il suo testo principale è libero.
  foreach rid in array matching loop
    if exists (select 1 from community_title_outcome_variants o where o.rule_id=rid and o.outcome=outcome_now
        and o.active and right(o.id,3)='_01' and o.title<>all(taken)) then
      select o.id,o.title,o.description,o.rule_id into chosen from community_title_outcome_variants o
        where o.rule_id=rid and o.outcome=outcome_now and o.active and o.title<>all(taken)
        order by (o.title=any(recent)), (right(o.id,3)<>'_01'), md5(p_match::text||p_player::text||o.id||'v2') limit 1;
      exit;
    end if;
  end loop;
  -- 2) Tutti i testi principali occupati: un testo in più ancora libero (fasce di voto).
  if chosen.id is null then
    foreach rid in array matching loop
      select o.id,o.title,o.description,o.rule_id into chosen from community_title_outcome_variants o
        where o.rule_id=rid and o.outcome=outcome_now and o.active and o.title<>all(taken)
        order by (o.title=any(recent)), md5(p_match::text||p_player::text||o.id||'v2') limit 1;
      exit when chosen.id is not null;
    end loop;
  end if;
  -- 3) Ultima risorsa: nessun testo libero, si ripete il titolo della regola più forte.
  if chosen.id is null then
    select o.id,o.title,o.description,o.rule_id into chosen from community_title_outcome_variants o
      where o.rule_id=matching[1] and o.outcome=outcome_now and o.active
      order by (select count(*) from unnest(taken) t where t=o.title), (o.title=any(recent)),
        (right(o.id,3)<>'_01'), md5(p_match::text||p_player::text||o.id||'v2') limit 1;
  end if;
  update match_players set community_title=chosen.title,community_description=chosen.description,
    community_title_rule=chosen.rule_id,community_title_outcome=outcome_now,community_title_variant=chosen.id,
    community_title_catalog=2
  where match_id=p_match and player_id=p_player;
end $$;
revoke all on function public.assign_community_title(uuid,uuid) from public,anon,authenticated;

-- Ricalcolo di tutta la partita: si azzera e si assegna in ordine (voto più alto prima,
-- a parità l'ID del giocatore), così chi ha il voto migliore tiene il testo principale.
create or replace function public.assign_community_titles_for_match(p_match uuid)
returns void language plpgsql security definer set search_path=public as $$
declare player record;
begin
  update match_players set community_title=null,community_description=null,community_title_rule=null,
    community_title_outcome=null,community_title_variant=null,community_title_catalog=null
  where match_id=p_match;
  for player in select mp.player_id from match_players mp where mp.match_id=p_match
    order by public.community_raw_rating(p_match,mp.player_id) desc nulls last, mp.player_id loop
    perform public.assign_community_title(p_match,player.player_id);
  end loop;
end $$;
revoke all on function public.assign_community_titles_for_match(uuid) from public,anon,authenticated;

create or replace function public.community_titles_on_vote_state()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if old.finalized_at is null and new.finalized_at is not null then
    perform public.assign_community_titles_for_match(new.match_id);
  elsif old.finalized_at is not null and new.finalized_at is null then
    update match_players set community_title=null,community_description=null,community_title_rule=null,
      community_title_outcome=null,community_title_variant=null,community_title_catalog=null
    where match_id=new.match_id;
  end if;
  return new;
end $$;

create or replace function public.community_titles_on_result_change()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if (new.score_a,new.score_b) is distinct from (old.score_a,old.score_b)
    and exists (select 1 from community_vote_settings c where c.match_id=new.id and c.finalized_at is not null) then
    perform public.assign_community_titles_for_match(new.id);
  end if;
  return new;
end $$;
revoke all on function public.community_titles_on_result_change() from public,anon,authenticated;

-- Partite già votate: si sistemano solo i doppioni. Il primo di ogni gruppo (voto più alto,
-- poi ID) tiene il suo titolo; gli altri ricevono un titolo libero, uno alla volta.
do $$ declare item record; begin
  for item in
    with ranked as (
      select mp.match_id, mp.player_id, m.date, mp.community_title,
        row_number() over (partition by mp.match_id, mp.community_title
          order by public.community_raw_rating(mp.match_id,mp.player_id) desc nulls last, mp.player_id) as pos,
        public.community_raw_rating(mp.match_id,mp.player_id) as raw
      from match_players mp join matches m on m.id=mp.match_id
      join community_vote_settings c on c.match_id=mp.match_id and c.finalized_at is not null
      where mp.community_title is not null and mp.community_title_catalog=2
    )
    select match_id, player_id from ranked where pos>1
    order by date, match_id, raw desc nulls last, player_id
  loop
    perform public.assign_community_title(item.match_id,item.player_id);
  end loop;
end $$;

notify pgrst, 'reload schema';
