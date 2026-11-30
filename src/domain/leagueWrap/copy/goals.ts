import type { CopyCatalog } from '../copyTypes';

/** Testi dei premi Marcatori e Assist del LEGA WRAPPED (più le introduzioni sui numeri della lega). */
export const COPY_GOALS: CopyCatalog = {
  INTRO_GOALS: [
    "Quest'anno avete segnato {gol} gol. Considerando il livello generale, qualcuno dovrebbe aprire un'inchiesta.",
    '{gol} gol in una stagione: i portieri della lega meritano un risarcimento e un buon psicologo.',
    'Sono entrati {gol} palloni in porta. Più o meno quanti ne entrano in un flipper rotto.',
    '{gol} gol segnati: numeri da Serie A, qualità da scapoli contro ammogliati dopo la grigliata.',
    'La rete ha incassato {gol} gol. Ha meno dignità di un materasso da motel.',
    '{gol} gol in totale. Statisticamente qualcuno doveva pur prendere la porta, almeno per sbaglio.',
  ],
  INTRO_MATCHES: [
    'Avete disputato {partite} partite. Il talento continua a essere un optional.',
    '{partite} partite giocate: più dei film di Fantozzi, ma con meno eleganza tattica.',
    'In {partite} partite avete dimostrato che la passione non basta. Serve anche saper giocare.',
    '{partite} sfide in calendario. Le ginocchia ringraziano, gli spettatori molto meno.',
    'Sono andate in scena {partite} partite. Shakespeare le avrebbe archiviate tra le tragedie minori.',
    '{partite} partite disputate, e nessun osservatore della Serie C si è mai fatto vivo.',
  ],
  INTRO_METE: [
    'Con {mete} palloni spediti in cielo, la lega potrebbe richiedere finanziamenti alla NASA.',
    '{mete} mete registrate: il rugby vi aspetta a braccia aperte, il calcio molto meno.',
    'Avete calciato fuori dal campo {mete} volte. I vicini stanno ancora raccogliendo palloni.',
    '{mete} tiri finiti in orbita. Elon Musk vi ha chiesto il segreto dei vostri lanci.',
    'Il conteggio dice {mete} mete. Il pallone ha visto più cielo di un pilota Alitalia.',
    '{mete} palloni spariti oltre la rete: il magazziniere vi odia più del vostro ex suocero.',
  ],
  INTRO_PLAYERS: [
    '{giocatori} giocatori, un campo e una quantità imbarazzante di occasioni sprecate.',
    'Hanno partecipato {giocatori} giocatori. Nessuno di loro verrà ricordato dai posteri, purtroppo.',
    '{giocatori} anime perse hanno calcato questo campo. Dante ci avrebbe aggiunto un girone.',
    'La rosa conta {giocatori} giocatori: più di un esercito di Brancaleone, con lo stesso rigore tattico.',
    '{giocatori} giocatori coinvolti. Mai così tanta gente insieme per fare così poco.',
    'Sono passati in {giocatori} da questa lega. Un casting peggiore di un cinepanettone anni Novanta.',
  ],

  GOLDEN_BOOT: {
    pos: [
      'Ha segnato più degli altri. Non era difficile, considerando la concorrenza.',
      'Capocannoniere e pure vincente: insopportabile come un collega che fa carriera e va in palestra.',
      'Ha gonfiato reti e il proprio ego. Le vittorie gli hanno dato pure ragione, purtroppo.',
      'Il re dei bomber in una lega di principianti. Un gigante tra i nani da giardino.',
      'Gol a pioggia e bilancio positivo: ora pretenderà la statua davanti al campo.',
      "Ha segnato tanto e vinto parecchio. Ce l'ha messa dentro più di chiunque, senza nemmeno chiedere permesso.",
    ],
    even: [
      'Il più prolifico della lega, eppure vince quanto perde. Tutti quei gol per un pareggio esistenziale.',
      'Capocannoniere con bilancio in parità: tanto rumore per un saldo zero da conto corrente.',
      'Ha segnato più di tutti, ma la stagione resta un pareggio. Come baciare la propria sorella.',
      'Scarpa d’oro, bilancio grigio. Ha riempito le reti senza riempire la bacheca.',
      'Mai nessuno ha segnato così tanto per restare esattamente a metà classifica morale.',
      'Più gol di tutti e un bilancio da Svizzera neutrale. Bomber equidistante, come un notaio.',
    ],
    neg: [
      'Segna come un fenomeno, perde come un coglione. Il calcio è meraviglioso.',
      'Capocannoniere con più sconfitte che vittorie: il Titanic aveva un’orchestra, la sua squadra aveva lui.',
      'Ha segnato più di tutti e perso più di quanto abbia vinto. Un Napoleone sempre a Waterloo.',
      'Scarpa d’oro ai piedi, bilancio sotto i tacchi. Che spreco di cuoio.',
      'Tanti gol e tante sconfitte: il miglior attore protagonista di un film che flopperà.',
      'Più gol di chiunque, più sconfitte che vittorie. Ha segnato tanto, ma il conto lo paga sempre.',
    ],
  },

  SNIPER: [
    'La migliore media gol della lega. Ogni volta che si presenta, la porta trema come una vergine.',
    'Media gol da cecchino: pochi sprechi, tanto godimento. Il sogno di ogni rapporto occasionale.',
    'Segna con la regolarità di un treno svizzero. Peccato che la lega sia una stazione di Trenitalia.',
    'Ha la media gol migliore: un Rambo del calcetto, ma con la pancetta.',
    'Ogni presenza un gol in canna. Clint Eastwood al confronto sembra uno che tira a caso.',
    'Miglior rapporto gol a partita: efficiente come un idraulico che finalmente si presenta.',
  ],

  BOX_MONSTER: {
    W: [
      'Il record di gol in una partita, e pure la vittoria. Quel giorno era Godzilla su Tokyo.',
      'Quella sera ha segnato a raffica e ha vinto. Gli avversari cercano ancora un avvocato.',
      'Una partita da record e tre punti in tasca. Per una volta il destino non ha fatto lo stronzo.',
      'Il massacro perfetto: gol a raffica e vittoria. Tarantino avrebbe chiesto i diritti.',
      'Record di gol in una sfida vinta: la porta avversaria quella sera ha chiesto un ordine restrittivo.',
    ],
    L: [
      'Il record di gol in una partita, e ha pure perso. Una strage inutile, come certe guerre.',
      'Ha segnato a raffica e la sua squadra ha perso lo stesso. Un eroe greco da tragedia.',
      'Partita da record personale chiusa con una sconfitta. Ha fatto l’amore da solo, insomma.',
      'Tutti quei gol per tornare a casa sconfitto. Come vincere al lotto e perdere il biglietto.',
      'Il Mostro d’Area quella sera ha divorato la porta, ma la partita ha divorato lui.',
    ],
    D: [
      'Il record di gol in una partita, e finisce in pareggio. Un coito interrotto da tabellino.',
      'Ha segnato più di chiunque in una sfida sola, per un pareggio. Tanta fatica, zero gloria.',
      'Gol a grappoli e risultato in parità: come portare lo champagne a una cena annullata.',
      'Partita da record, esito da pausa caffè. Il pareggio è la vendetta degli dei del calcetto.',
      'Ha fatto il mostro d’area per strappare un pareggio. Godzilla che si accontenta del parcheggio.',
    ],
  },

  GOAL_STREAK: [
    'La serie più lunga di presenze con gol. Un serial killer seriale, ma con le ginocchia scricchiolanti.',
    'Partita dopo partita, sempre un gol. Più costante di una suocera a pranzo la domenica.',
    'Ha colpito una presenza dopo l’altra senza fermarsi. Dexter almeno si prendeva qualche pausa.',
    'Una striscia di gol consecutivi da far invidia a Jack lo Squartatore. Le porte hanno paura.',
    'Gol a ogni presenza per la serie più lunga della lega. Abitudinario come un pensionato al bar.',
    'Non smetteva più di segnare. Nemmeno Zorro lasciava la sua firma con tanta regolarità.',
  ],

  GOAL_FACTORY: [
    'Il maggior numero di partite con almeno tre gol. Una catena di montaggio, versione Fiat anni Settanta.',
    'Triplette in serie come panini al McDonald’s: tante, veloci e di dubbia qualità artistica.',
    'Più partite da tre gol di chiunque. Il pallone ormai lo chiama per nome e lo teme.',
    'Ha trasformato la porta in un nastro trasportatore. Charlie Chaplin in Tempi moderni, ma col fiatone.',
    'Una fabbrica di triplette: se pagasse le tasse sui gol, sarebbe in rosso da anni.',
    'Tre gol a partita più spesso di tutti. Una fertilità realizzativa che spaventa le statistiche.',
  ],

  LOST_CAUSE_SCORER: [
    'Più gol di tutti nelle sconfitte. Segna come un fenomeno, perde come un coglione.',
    'Ha segnato tantissimo quando non serviva a niente. Il Don Chisciotte dei mulini a vento.',
    'Il re dei gol inutili: ha raccolto più reti di tutti nelle partite perse.',
    'Segna nelle sconfitte con una costanza commovente. L’orchestra del Titanic che suona fino all’ultimo.',
    'Più gol di chiunque nelle partite perse. Come lucidare l’argenteria su una nave che affonda.',
    'Quando la squadra perde, lui segna. Una consolazione che nessuno ha mai chiesto.',
  ],

  WINNING_SCORER: [
    'Più gol di tutti nelle vittorie. Facile fare il fenomeno quando la barca va.',
    'Segna soprattutto quando si vince: un opportunista da carro del vincitore, ma con le scarpette.',
    'Il maggior bottino di gol nelle partite vinte. Salire sul carro? Lui il carro lo guida.',
    'I suoi gol abitano le vittorie come i politici le inaugurazioni. Sempre in prima fila.',
    'Più reti di chiunque nei giorni di festa. Il re dei brindisi, raramente dei funerali.',
    'Ha segnato più di tutti nelle vittorie: gonfia le reti e anche il petto, rigorosamente.',
  ],

  BLANKS: [
    'La peggiore media gol tra chi ha giocato abbastanza. Spara a salve come un western di serie B.',
    'Presenze tante, gol pochissimi. La porta per lui è un concetto filosofico, non un bersaglio.',
    'Media gol più bassa della lega: un fucile caricato a coriandoli.',
    'Ha giocato parecchio e segnato quasi niente. Più a secco del deserto del Sahara ad agosto.',
    'Rambo con la pistola ad acqua: tante missioni, bilancio realizzativo da obiettore di coscienza.',
    'La media gol peggiore: tanto entusiasmo nei preliminari, poi nessuna conclusione degna di nota.',
  ],

  GOAL_VIRGIN: [
    'Una stagione intera senza metterla dentro. Speriamo che fuori dal campo vada meglio.',
    'Zero gol con più presenze di tutti. La sua verginità calcistica è un monumento nazionale.',
    'Tante partite e nemmeno un gol: più casto di un monaco tibetano in quaresima.',
    'Il pallone in porta non ce l’ha mai messo. Nemmeno per sbaglio, nemmeno di culo.',
    'Più presenze di chiunque altro a quota zero gol. Fedele alla castità come una suora di clausura.',
    'Zero gol in stagione: la porta avversaria lo considera innocuo come un cucciolo di labrador.',
  ],

  SCORER_AWAKENING: [
    'Nella seconda metà delle sue presenze ha segnato molto di più. Il letargo era finito, finalmente.',
    'Partito come un diesel ingolfato, finito come un bomber vero. Lazzaro si è alzato e ha segnato.',
    'Media gol cresciuta parecchio nella seconda parte. Qualcuno gli ha cambiato le batterie.',
    'Prima metà da comparsa, seconda da protagonista. Un risveglio più clamoroso di quello di Rip Van Winkle.',
    'La seconda metà delle sue presenze è un altro film: dal mattone alla prima visione.',
    'Ci ha messo mezza stagione per scaldarsi. Il preriscaldamento più lungo della storia dei forni.',
  ],

  ASSIST_KING: {
    pos: [
      'Più assist di tutti e bilancio vincente. Fa godere gli altri e se ne prende pure il merito.',
      'Ha passato la stagione a far godere gli altri. Un altruismo francamente sospetto, ma redditizio.',
      'Il re degli assist con più vittorie che sconfitte. Il ruffiano perfetto, premiato pure dal risultato.',
      'Serviva palloni come un cameriere stellato. E almeno le mance, in termini di vittorie, sono arrivate.',
      'Più assist di chiunque e una stagione positiva. Il Cupido della lega ha fatto centro.',
    ],
    even: [
      'Più assist di tutti, bilancio in perfetta parità. Ha regalato tanto senza ricevere granché in cambio.',
      'Assistman dell’anno con vittorie e sconfitte appaiate. Un Babbo Natale col conto in pari.',
      'Ha servito palloni a tutti e la stagione è finita pari. Generosità neutrale, alla svizzera.',
      'Il più generoso della lega, con un bilancio da pareggio. Tanto amore, matrimonio di convenienza.',
      'Con tutti questi assist, i compagni dovrebbero almeno offrirgli una cena. Una sola, visto il bilancio.',
    ],
    neg: [
      'Più assist di tutti e più sconfitte che vittorie. Ha distribuito regali a gente che non meritava nemmeno il carbone.',
      'Assistman dell’anno in una stagione in perdita. Un sommelier che serve vino a chi beve Tavernello.',
      'Ha servito palloni d’oro e il bilancio resta negativo. Perle ai porci, letteralmente.',
      'Il re degli assist con un saldo in rosso. Generoso come un benefattore che finanzia il Titanic.',
      'Ha fatto godere tutti, ma la stagione ha perso più di quanto abbia vinto. Amore non corrisposto.',
    ],
  },

  ASSIST_RATE: [
    'La migliore media assist a partita. Consegna più puntuale di un corriere che non esiste.',
    'Ogni presenza un pacco recapitato ai compagni. Spedizione rapida, reso mai richiesto.',
    'Media assist da primato: il magazzino di Amazon al confronto è un mercatino rionale.',
    'Recapita palloni con una frequenza imbarazzante. I compagni ormai lo chiamano direttamente dal divano.',
    'Il miglior rapporto assist a partita. Consegna a domicilio garantita, anche a chi non apre la porta.',
    'Ogni volta che gioca, qualcuno riceve un regalo. Più affidabile di un postino in pensione anticipata.',
  ],

  ASSIST_SINGLE: {
    W: [
      'Il record di assist in una partita, e ha pure vinto. Babbo Natale con la slitta piena di punti.',
      'Quella sera ha regalato palloni a tutti e la vittoria è arrivata. Natale anticipato, renne sudate.',
      'Più assist di chiunque in una sfida vinta. Ha imbandito la tavola e ha pure mangiato.',
      'Una pioggia di assist e tre punti in tasca. Per una volta la generosità ha pagato.',
      'Record di assist in una vittoria: un cameriere che serve tutti e si prende pure la mancia.',
    ],
    L: [
      'Record di assist in una partita, e ha perso. Ha distribuito regali a gente che non meritava nemmeno il carbone.',
      'Tantissimi assist in una sfida persa. Babbo Natale con i regali consegnati alla casa sbagliata.',
      'Ha servito palloni d’oro e la squadra ha perso lo stesso. Caviale dato ai piccioni.',
      'Record di assist e sconfitta: ha apparecchiato una cena di gala per finire al fast food.',
      'Generosità da primato in una partita persa. Un Robin Hood che ruba ai ricchi e perde il bottino.',
    ],
    D: [
      'Il record di assist in una partita, per un pareggio. Regali sotto l’albero, ma nessuno li apre.',
      'Tanti assist e risultato in parità. Babbo Natale arrivato in orario, festa rimandata a data da destinarsi.',
      'Ha servito palloni come un dio greco per strappare un pareggio. Zeus col contratto part-time.',
      'Record di assist in una partita finita pari. Tutti quei preliminari per finire con una stretta di mano.',
      'Una valanga di assist per un pareggio. Come preparare il cenone e trovarsi a dieta.',
    ],
  },

  GENEROUS: [
    'Più assist che gol, con la differenza più ampia della lega. Un altruismo francamente sospetto.',
    'Preferisce far segnare gli altri che segnare lui. Il compagno di stanza che lascia sempre il letto.',
    'Il divario tra assist e gol più grande di tutti. Madre Teresa con le scarpette da calcetto.',
    'Regala molto più di quanto incassi. Fiscalmente sarebbe una onlus, calcisticamente un mistero.',
    'Ha fatto godere gli altri più di quanto abbia goduto lui. Il sacrificio come stile di vita.',
    'Assist ben oltre i gol: un benefattore che non si capisce se sia generoso o semplicemente impacciato.',
  ],

  ASSIST_STREAK: [
    'La serie più lunga di presenze con almeno un assist. Fellini avrebbe invidiato tanta regia.',
    'Un assist a ogni presenza, una dopo l’altra. Regista di un film che nessuno ha voluto produrre.',
    'Ha diretto il traffico per la striscia più lunga della lega. Un vigile urbano con le scarpette.',
    'Assist consecutivi come episodi di una soap opera: infiniti, ripetitivi e stranamente avvincenti.',
    'Partita dopo partita, sempre un pallone servito. Kubrick almeno ci metteva anni tra un film e l’altro.',
    'La striscia di assist più lunga: costante come le bollette, ma molto più gradita.',
  ],

  ALTRUIST: [
    'Il maggior numero di assist senza mai segnare. Fa godere gli altri e resta a bocca asciutta.',
    'Tanti assist, zero gol. Il testimone di nozze perfetto: tutta la fatica, nessuna sposa.',
    'Mai un gol, ma assist a volontà. Un francescano del calcetto, povertà realizzativa inclusa.',
    'Serve palloni a tutti e la porta non la guarda mai. Il cameriere che non si siede mai a tavola.',
    'Altruismo puro: tanti assist e nemmeno un gol. Un santo, oppure un attaccante molto sfortunato.',
    'Ha regalato palloni a mezza lega senza tenerne uno per sé. Babbo Natale a dieta ferrea.',
  ],

  ASSIST_IN_DEFEAT: [
    'Più assist di tutti nelle sconfitte. Ha lavorato i campi per padroni che non hanno raccolto niente.',
    'Regala palloni soprattutto quando si perde. Un servo della gleba con la zappa spuntata.',
    'Il maggior numero di assist nelle partite perse. Ha seminato tanto in un terreno sterile.',
    'Serve compagni con dedizione feudale, anche nelle disfatte. Il medioevo del calcetto ha il suo eroe.',
    'Più assist di chiunque nelle sconfitte: ha apparecchiato tavole a commensali che hanno rovesciato tutto.',
    'Assist a raffica nelle partite perse. Come regalare fiori a un appuntamento che ti ha dato buca.',
  ],

  STINGY: [
    'Nemmeno a Natale ha regalato un assist.',
    'Zero assist con più presenze di tutti. Il pallone per lui è un bene di famiglia, non si presta.',
    'Più presenze di chiunque senza un solo assist. Zio Paperone al confronto è un filantropo.',
    'Non passa la palla nemmeno sotto tortura. Il braccino corto applicato ai piedi.',
    'Tante partite e zero assist: con lui i compagni hanno imparato il significato della parola solitudine.',
    'Mai un assist in stagione. Ebenezer Scrooge, ma senza nemmeno il fantasma che lo redima.',
  ],

  SWISS_KNIFE: [
    'Il miglior equilibrio tra gol e assist. Fa un po’ di tutto, come un coltellino svizzero arrugginito.',
    'Segna e fa segnare in dosi simili. Un tuttofare da Ikea: funziona, ma nessuno sa come.',
    'Gol e assist in perfetto equilibrio: un uomo per tutte le stagioni, nessuna da ricordare.',
    'Bilanciato tra gol e assist come un monaco zen. Ma con molta meno pace interiore.',
    'Né egoista né altruista: il democristiano del calcetto, perfettamente al centro di tutto.',
    'Il miglior minimo tra gol e assist. Versatile come un attore di soap che fa anche la pubblicità.',
  ],

  GOAL_ENTREPRENEUR: [
    'Più gol e assist sommati di chiunque. Un’azienda che produce tanto, peccato per la qualità del management.',
    'Il totale più alto tra gol e assist. Ha monopolizzato la produzione come la Standard Oil.',
    'Se c’è un gol, lui c’entra quasi sempre. Il prezzemolo della lega, ovunque e insopportabile.',
    'Gol più assist da record: un self-made man del calcetto, con un ego da quotare in Borsa.',
    'Il maggiore contributo tra gol e assist. Steve Jobs della porta avversaria, ma senza dolcevita.',
    'Produce gol e assist più di tutti. Un imprenditore che non paga i dipendenti e si prende il merito.',
  ],
};
