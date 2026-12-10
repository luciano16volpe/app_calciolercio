# Regole di CalcioLercio

Le regole sono implementate nella versione corrente in `src/domain/` e verificate direttamente
dai test. I nomi storici indicati nel documento non richiedono confronti con la vecchia app.
Le decisioni recenti dell'utente prevalgono sulle descrizioni delle fasi iniziali.

---

## 1. Giocatori, statistiche, OVR

- 11 statistiche 0–10, ordine fisso: stamina, forza, dribling, velocità, tiro, passaggio, attacco,
  difesa, tecnica, porta, intelligenza (icone in `ICONS`).
- Ruoli: `ATT`, `MED`, `DIF` (anche più di uno). Ordine di visualizzazione ATT → MED → DIF.
- **OVR** = media pesata delle 11 statistiche con i pesi `weights` (in `rosa_calcetto.json`).
  `calcOvr(stats)`. L'OVR NON include le pagelle.
- **Valutazione della figurina** = `round(OVR × 10)` (`futRating`).
- **Nuova app:** statistiche e OVR sono **unici per giocatore, uguali in tutte le leghe**. Le può
  modificare l'amministratore di qualsiasi lega in cui il giocatore gioca; ogni modifica è registrata
  (`player_stats_history`). In futuro l'OVR potrà essere corretto dalle pagelle di tutte le leghe.

## 2. Peso dei voti e "valore di bilanciamento"
- `formWeight(n)`: con n pagelle valide, il peso della media pagelle è 0 fino a 2 pagelle, poi cresce
  linearmente fino al **25%** con **18 pagelle** o più (`FORM_MIN_RATINGS=2`, `FORM_FULL_RATINGS=18`,
  `FORM_MAX_WEIGHT=0.25`).
- `effectiveScore(p) = OVR × (1−w) + media_pagelle × w` (se l'opzione "usa la forma" è attiva,
  predefinita ON). È il valore usato per il bilanciamento (`wScore`). Mostrato come "⚖️ Peso voti".

## 3. Voti (pagelle)
- Voto valido: 1–10 a passi di 0,5 (`clampRating`, `validVote`).
- Gol, assist, autogol, rigori sbagliati e testi si possono salvare senza voto. Il voto può essere aggiunto in seguito senza cancellare le statistiche già inserite.
- Campi per giocatore e partita: voto, gol, assist, autogol, meta (tiri alle stelle), rigori
  sbagliati, **titolo** (max 60), **descrizione** (max 2000, con formattazione WhatsApp `*grassetto*`
  e `_corsivo_`, mostrata come grassetto/corsivo: `waHTML`).
- **PAG** (badge): media dei voti validi del periodo comune alle schede. Colori: ≥ 6,5 verde, < 5,5 rosso, altrimenti giallo.
- **Periodo comune** di profilo, scheda aperta dalla Rosa e figurina: stagione corrente se il giocatore ha almeno cinque partite giocate, altrimenti le ultime cinque partite giocate della lega. Stato di forma e peso dei voti mantengono le rispettive formule sullo storico accessibile della lega, identiche in tutte le aperture.

## 4. MVP e peggiore di una partita
- `mvpPerf = voto + gol×0,5 + assist×0,3 − autogol×0,3 − rigori sbagliati×0,3` (`mvpPerf`).
- MVP = perf più alta; Peggiore = perf più bassa; Capocannoniere = più gol (>0); Assistman = più
  assist (>0) (`matchHighlights`). Stessa formula per "Re degli MVP" nell'albo.

## 5. Stato di forma (unico in tutta l'app)
- Media delle **ultime 2 pagelle valide** confrontata con la **media di sempre nella lega selezionata**; contano soltanto partite con risultato non future:
  ≥ +0,2 → **↗ In forma**, ≤ −0,2 → **↘ In calo**, altrimenti **→ Costante** (`FORM_DELTA=0.2`).
- Servono almeno **4 pagelle**, le **ultime 2 pagelle** devono essere entrambe di una delle **4 partite giocate più recenti della lega** (chi gioca di rado, meno di 2 delle ultime 4, non ha stato: `FORM_RECENT_MATCHES`) e **non più vecchia di un mese** da oggi
  (aggiunto a novembre 2026: dopo una pausa lunga ON FIRE / IN CRISI non valgono); altrimenti nessuno stato (`formState`).
- **🔥 ON FIRE** = In forma (`onFire`). **🌧️ IN CRISI** = In calo (`inCrisi`).
- Il risultato usa sempre lo storico della lega, anche nel profilo dove le pagelle mostrate seguono la stagione o le ultime cinque partite.
- Visibile: scheda giocatore (intestazione + "📈 Pagelle"), figurina (etichetta sotto PAG), miniatura
  (freccia nel PAG), 🔥/🌧️ accanto al nome in Rosa.

## 6. Fasce delle figurine (su OVR × 10)
| Valutazione | Carta |
|---|---|
| ≥ 74 | Top player (viola, olografica) |
| 68–73 | Oro |
| 60–67 | Argento |
| 51–59 | Bronzo |
| 41–50 | Cacca (marrone, 💩 al posto delle scintille) |
| ≤ 40 | **MARCIO VOMITO** (verde muffa, mosche 🪰) |
(Novembre 2026: prima era Bronzo 55–59, Cacca 40–54, Marcia < 40.)
(`futTier`, `FUT_TIERS`)

## 7. Sorteggio delle squadre (Gioca)
- Formati 5vs5, 6vs6, 7vs7, anche asimmetrici (es. 5vs6). Moduli per formato in `MODULES`:
  il primo `1` indica sempre il posto del portiere (`POR`) e non conta nella copertura dei ruoli di movimento.
- Nella Rosa si può assegnare `POR` come ruolo stabile del giocatore. In Gioca, prima del sorteggio, si scelgono
  portieri **volanti** (funzionamento precedente: il posto in porta può ruotare) oppure **fissi** per tutta la partita.
  Per i fissi si indicano uno o due convocati, anche se non hanno `POR` come ruolo stabile. Se sono due,
  tutte le formazioni generate e tutte le opzioni del sondaggio li distribuiscono uno per squadra. Con uno solo,
  nell'altra squadra il portiere può ruotare. La scelta è salvata nella partita.
- `comboMetrics(tA,tB,modA,modB)` — punteggio (più basso = meglio):
  `score = diff×1,00 + distrib×0,28 + rolePenalty×1,30 + repartiPenalty×1,10 + extremePenalty`
  - `diff` = |media A − media B| (sui valori di bilanciamento)
  - `distrib` = top1×0,30 + top2×0,25 + bottom1×0,20 + bottom2×0,15 + std×0,10 (differenze tra
    squadre del migliore, dei due migliori, del peggiore, dei due peggiori, della dispersione)
  - `rolePenalty = (1 − roleFit) × 0,15` (`roleFitScore`), `repartiPenalty` (`roleCountPenalty`:
    ATT×0,60 + MED×0,35 + DIF×0,45), `extremePenalty = |(top1−bottom1)A − (top1−bottom1)B| × 0,05`
- `generateTeams`: tutte le combinazioni, punteggio, duplicati tolti, prima quelle vicine alla
  differenza migliore (margine), poi le altre; si tengono le prime **50** proposte (navigatore ◀ ▶).
- **Turnazione** (`blockedPairs`, `src/domain/rotation.ts`): due giocatori che nelle **ultime 3 partite giocate della lega**
  (con risultato, fino a oggi) sono stati insieme nella stessa squadra in tutte e 3 **non vengono più messi insieme**.
  Le divisioni che li uniscono non compaiono tra le proposte. Basta che uno manchi o che siano in squadre diverse
  in una delle 3 partite e la serie si interrompe. Con meno di 3 partite giocate non blocca nulla.
  Se nessuna divisione la rispetta (es. tre giocatori sempre insieme: in due squadre due restano per forza uniti),
  si propongono le divisioni che ne uniscono il minor numero e Gioca avvisa quante coppie restano insieme. Gli scambi a mano restano liberi.
- **Squilibrio in gol**: `pred = media Blu − media Bianchi`; gol = `pred × 9` (`GOALS_PER_POINT=9`,
  misurato sulle vostre partite). Etichetta: < 0,5 → "≈ pari", altrimenti "≈ +X gol per i Blu/Bianchi".
  Colore: < 1 gol verde, < 2,5 giallo, oltre rosso. Alla creazione della partita si salvano `pred` e
  `pred_rank` (quale proposta: 1ª, 2ª… 0 = modificate a mano).
- 🎯 **Precisione bilanciamento**: ultime 10 partite con risultato (scarto medio, % entro 2 gol) e,
  per le partite con previsione salvata, % favorita vincente ed errore medio (`renderGiocaPrecision`
  e dintorni).

## 8. Stagioni e albo d'oro
- Stagioni a mesi interi (`seasonOf`): Primavera mar–mag, Estate giu–ago, Autunno set–nov,
  Inverno dic–feb (a cavallo d'anno). Chiave `AAAA-PRI|EST|AUT|INV`, etichetta «Autunno 26» (anno a due cifre; l'inverno con l'anno di inizio: «Inverno 25» = dic 2025–feb 2026).
  (Novembre 2026: prima era «Autunno 2026» e «Inverno 2026/27».)
- Stato (`seasonStatus`): **in corso** fino alla fine; **in chiusura** per 14 giorni dopo
  (`ALBO_GRACE_DAYS`, pagelle in ritardo); poi **chiusa** → l'albo viene salvato e **congelato**.
- Soglia presenze `minPres = max(2, ceil(partite × 0,4))`. Stagioni con < 3 partite assegnano solo
  le imprese (`ALBO_MIN_MATCHES=3`).
- Premi (`AWARDS`, `computeSeasonAwards`): Goleador, Assistman, Miglior media (≥ minPres),
  Re degli MVP (≥ 2 MVP), Re delle Stelle (mete), Stakanovista (presenze), Coppia d'oro (più vittorie
  insieme, min 3 partite insieme). Premi della vergogna: Peggior media e Cucchiaio di legno
  (≥ minPres), Re dei rigori sbagliati, Re degli autogol.
  Parità: media voto (più alta; più bassa per la vergogna), poi presenze.
- **🧳 Occasionali** (automatici): chi ha giocato **da 2 partite fino a sotto minPres**. Premi a
  partita: 💎 Miglior Occasionale (media, ≥ 2 pagelle), 🎯 Bomber a gettone (gol/partita),
  🍀 Portafortuna (% vittorie), ✈️ Pendolare d'oro (presenze). Parità: presenze, poi media.
- Imprese (`FEATS`): 🎩 Tripletta (3+ gol), 🖐️ Manita (5+), 🧠 Regista (3+ assist), 🌟 Fuoriclasse
  (voto ≥ 8), 🧱 Imbattibile (5 di fila senza sconfitte), 🏠 Il Ritorno (dopo ≥ 4 partite di assenza
  del gruppo), 🎆 Ritorno col botto (al ritorno vince o segna ≥ 2), 🎟️ Il Debutto (prima partita;
  esclusa la primissima giornata registrata) — `matchEvents`.
- Categorie aggiunte dopo la chiusura di una stagione (`ALBO_NEW_KEYS`) si aggiungono **una volta**
  alle stagioni già chiuse, senza toccare il resto.

## 9. Classifiche
- Selettore stagione (default la più recente) + "♾️ Sempre"; schede: Marcatori, Assist, Media voto
  (sotto: classifica a parte degli Occasionali), Statistiche (filtri Tutti / Titolari ≥ 40% /
  Occasionali).
- Nel **menu laterale** (sezione Giocatori), ognuno con la propria scelta della stagione: Confronto testa a
  testa (`headToHead`, `compareRows`), Coppie (≥ 3 partite insieme; migliori e peggiori), Albo d'oro, Record.
- Una sola fonte statistica: `seasonStats(scope)` (scope = chiave stagione o 'all').

## 10. Scheda giocatore
- Riga del titolo: nome + 🔥/🌧️ (nelle Classifiche anche i ruoli).
- Fascia: foto | ruoli | miniatura figurina (stessa altezza). Statistiche (12 caselle: 11 + Peso voti).
- 📈 Pagelle: stato di forma; 12 caselle; grafico delle **ultime 10** partite (`PG_CHART_MAX`),
  barre **toccabili** (riquadro con data, voto, «titolo», inizio descrizione); riga
  "📝 Ultima pagella: «…» · data ›" → finestra "Le pagelle di X" (tutte, più recenti prima; quelle
  scritte in evidenza; firma della Redazione in fondo).
- 🏆 Bacheca **apribile** (chiusa = riga riassuntiva; aperta = vinti raggruppati ×N con stagione
  per intero «Estate 26» (niente più sigle), riga "⏳ In lizza" con emoji, imprese in testo). Resta aperta tra giocatori.
- 🤝 Compagni e avversari (compagno d'oro / maledetto, bestia nera, vittima preferita) + ⚔️ Confronta.

## 11. Partite
- Sondaggio formazioni: resta aperto per 24 ore dalla creazione. Tutti i membri della lega possono votare, anche se non giocano la partita. Il numero di votanti e il tempo residuo sono visibili a tutti durante il voto; le scelte individuali diventano visibili a tutti dopo la chiusura. L'admin può vederle anche durante il voto, chiudere il sondaggio in anticipo e riaprirlo prima della partita se risultato e statistiche non sono stati inseriti. La riapertura conserva i voti e avvia una nuova finestra di 24 ore, limitata dall'orario della partita. In caso di parità, vince la formazione con il rango di precisione migliore.
- Pulsanti di condivisione: **non giocata** → Formazioni · Riepilogo · Foglio; **giocata** →
  Riepilogo + 📰 Gazzetta (se c'è) + 📜 Pagelle (se c'è almeno un titolo/descrizione).
- Elenco: segnalini 📰 (Gazzetta) e ✍️ / ✍️ 4/10 (descrizioni presenti / parziali).
- ⚖️ Equilibrio squadre nella scheda partita: previsione alla creazione, ricalcolo "con i valori di
  oggi", confronto col risultato, confronto delle 11 statistiche.
- 📜 Pagelle: testo unico in formato WhatsApp (`pagelleText`).
- 📰 Gazzetta: **una per partita**, compressa nel telefono (lato max 2000 px, JPEG 0,86); nuova
  Gazzetta = la vecchia va nel cestino. Striscia "Le Gazzette" in Partite + archivio per stagione.

## 12. Importazione pagelle da WhatsApp (`parseWhatsAppPagelle`, `waAnalyze`, `waApply`)
- Assegna **solo titolo e descrizione**. Voti, gol e risultato **non** vengono toccati.
- Stili riconosciuti: `*Nome 6,5* testo…` + ultima riga `_TITOLO_ 🔋` (anche a fine frase o senza
  trattini); `_NOME voto 5,5_` / `NOME 6,5` / `NOME voto 5,5` + righe + ultima riga in MAIUSCOLO;
  righe squadra `*BLU 8*` / `⚪ *BIANCHI 2*` (separano solo le squadre).
- Titolo = ultima riga (o fine dell'ultima riga) quasi tutta maiuscola, ≤ 60 caratteri, ≤ 9 parole,
  con la sua emoji. I corsivi in mezzo al testo restano nella descrizione.
- Una riga "Nome voto" è un giocatore solo se il nome corrisponde a chi ha giocato, **oppure** è in
  grassetto/corsivo, **oppure** tutta maiuscola ("Altri 3 gol per lui" non lo è).
- Abbinamento nomi: alias ricordato (100) > nome intero (90) > primo nome (70) > una parola (60) >
  inizio del nome (40). Un solo blocco e un solo giocatore rimasti → abbinati "per esclusione".
  Gli abbinamenti fatti a mano/per esclusione vengono **ricordati** (alias).
- Test: i 4 messaggi in `tests/fixtures/whatsapp/` → **40 pagelle su 40** abbinate, voti uguali a
  quelli registrati, titoli corretti (vedi `tests/fixtures/README.md`).

## 13. Figurina (canvas) — aspetto attuale, scelto con l'utente
- Foto nel **cerchio** con anello metallico del colore della fascia; senza foto: iniziali nello
  stesso cerchio con lo stesso anello.
- **🔥 ON FIRE**: anello arroventato (giallo→arancio→rosso) con bagliore caldo e scintille che salgono;
  bordo di tutta la carta arancione luminoso, tinta calda, fiamme ai lati e in fondo, fascia
  diagonale "ON FIRE".
- **🌧️ IN CRISI**: foto **a colori** con luce leggermente fredda e pioggia; anello grigio temporale
  con nuvoletta e fulmine; carta spenta ma leggibile (desaturazione 0,55, velo in alto 0,28),
  bordo grigio-blu, nuvole e fulmine attorno, fascia "IN CRISI".
- Didascalia: "CalcioLercio · figurina ufficiale" (+ versione). La firma «Redazione <nome>» compare **solo** sulle pagelle ed è di chi le ha scritte (non più un nome fisso).
- Si apre a schermo intero prima di condividere / salvare (`openFutCard`, `openImageViewer`).

## 14. Ruoli nella nuova app (multi-lega)
- **admin** (gestisce la lega), **redazione** (solo titoli/descrizioni pagelle + Gazzetta),
  **member** (vede). Iscrizione con codice d'invito. Lega "pubblica" = visibile senza account
  (serve nella Fase 1 perché gli amici vedano tutto come oggi).

## Profilo: periodo e lega

- Ogni giocatore può conservare fino a tre foto. La foto principale è usata negli avatar e nelle immagini generate; dalla scheda si possono vedere le altre. Il giocatore collegato e gli admin della sua lega possono aggiungere, sostituire, rimuovere e scegliere la foto principale. Le nuove foto mantengono le proporzioni originali, con lato massimo di 1600 px e qualità JPEG 0,9.

- Il profilo mostra i dati della lega selezionata. Le 11 statistiche, i ruoli e l'OVR del giocatore restano comuni alle leghe; il peso dei voti e calcolato sulla lega selezionata.
- Nella scheda del profilo pagelle, media, forma e vittorie considerano la stagione in corso quando il giocatore ha almeno 5 partite con risultato; altrimenti le sue ultime 5 partite con risultato della lega, anche di una stagione precedente. Il periodo e indicato nella scheda e nella finestra delle pagelle.
- Nel profilo le ultime partite sono al massimo 10 della lega selezionata, ordinate dalla piu recente. Il riepilogo complessivo per tutte le leghe e stato rimosso.
- La bacheca e i calcoli delle altre schermate mantengono le regole precedenti.

## Voti dei partecipanti senza pagellista

- Quando manca il pagellista, l'admin può attivare il voto dei partecipanti per la singola partita, dopo aver salvato il risultato e solo se non sono già presenti voti editoriali.
- Possono votare solo i giocatori presenti nella partita e collegati a un account della lega. Ciascuno vota gli altri, mai se stesso, da 1 a 10 a passi di mezzo punto.
- Anche l'admin può votare, con le stesse regole, se ha partecipato alla partita ed è collegato al proprio giocatore.
- I partecipanti possono inserire soltanto il voto numerico; gol, assist e tutte le altre statistiche restano modificabili solo dall'admin.
- L'admin decide quando aprire il voto dopo il risultato. Le 12 ore partono dall'attivazione e le correzioni del risultato non spostano la scadenza.
- Mentre il voto è aperto (e ha una scadenza) l'admin può toccare «Postponi chiusura 4h», accanto a «Chiudi votazione»: ogni tocco sposta la scadenza di 4 ore più avanti, senza limite di tocchi. La chiusura automatica quando tutti hanno votato resta valida, e l'admin può sempre chiudere subito. Una votazione riaperta non ha scadenza, quindi non si posticipa. Il posticipo finisce nel registro attività.
- All'apertura del voto, i partecipanti con account collegato e notifiche attive ricevono una push entro il successivo controllo del job eventi. Si rispettano la sospensione generale e la preferenza per le notifiche delle pagelle; ogni utente riceve un solo avviso per partita.
- Durante le 12 ore i voti individuali restano riservati e nessuna media compare nella partita o nelle statistiche. Alla chiusura un job pubblica automaticamente il voto, arrotondato a un decimale: con almeno 5 voti ricevuti scarta un voto minimo e uno massimo e calcola la media degli altri; con meno di 5 usa la media di tutti. La regola si applica alle votazioni non ancora finalizzate. Il partecipante può correggere i propri voti fino alla scadenza.
- Solo l'admin della lega vede il pulsante "Vedi voti espressi" nella partita e può consultare chi ha votato chi e quale voto ha dato. I voti espressi sono divisi per squadra (Blu, poi Bianchi), nell'ordine della formazione. Il controllo è applicato anche dal database.
- Tutti i membri della lega vedono il conto alla rovescia e quanti hanno votato e quanti mancano (solo i numeri). L'admin vede anche quanti partecipanti abilitati hanno espresso almeno un voto e quanti non hanno ancora votato. Il conteggio include solo chi ha giocato, ha un account collegato ed è membro della lega; si aggiorna durante la votazione.
- Dopo l'attivazione, l'admin può ancora correggere risultato, gol, assist e testi, ma non sovrascrivere le medie dei partecipanti.

## Bet: pronostici sui giocatori (regole versione 5)

- Fino a 6 pronostici sui giocatori per giocata. Chi gioca la partita li vede tutti sulla squadra avversaria.
- Chi non gioca ma ha un giocatore collegato nella lega ne vede 3 sui Blu e 3 sui Bianchi.
- Con 1-X-2 e risultato esatto una giocata arriva a 8 elementi. Moltiplicatori: 3-4 indovinati ×1,25 · 5 ×1,50 · 6 ×1,75 · 7 ×2 · 8 su 8 ×2,25 (serve almeno il 70% di precisione e saldo positivo).
- Le partite che hanno già le regole congelate (versione 4) restano a 5 pronostici.

## Dollalerci (moneta del Bet)

- Un conto per ogni persona in ogni lega. Si parte con **50 dollalerci**, assegnati una sola volta al primo accesso. Il saldo è la somma dei movimenti registrati nel database: nessuno può modificarlo a mano.
- **Ricarica settimanale:** chi ha meno di 20 dollalerci torna a 20, una sola volta per settimana (settimana italiana, da lunedì). Chi ha 20 o più non riceve nulla.
- Per ora i dollalerci non si accumulano giocando le partite (messo in pausa) e non si comprano con soldi veri.
- **Puntata fissa:** 1 dollalercio per ogni elemento della giocata (1-X-2, risultato esatto, ognuno dei 6 pronostici sui giocatori). La puntata si registra insieme alla scelta; cambiare un pronostico già scelto non costa altro. Se si toglie un elemento prima della chiusura, il dollalercio torna sul conto. Un saldo insufficiente impedisce la nuova scelta. Le scelte precedenti all’attivazione delle puntate restano gratuite.
- **Montepremi:** le puntate pagate di una partita vanno in un unico fondo. Ogni scelta indovinata recupera il proprio dollalercio; le puntate perse si dividono fra le scelte indovinate in proporzione al peso (1-X-2: 3, esatto: 5, giocatori: 1–5). Le scelte annullate ricevono il rimborso. Se nessuno indovina, tutte le puntate tornano indietro. Gli arrotondamenti per difetto restano registrati nel fondo della partita. Esempi numerici in `docs/specifiche/dollalerci-montepremi.md`.
- I premi vengono calcolati insieme al risultato Bet dopo la conferma delle statistiche; l'admin può confermarle o richiedere il ricalcolo dalla sezione Risultati del Bet, dopo la partita. Eventuali correzioni registrano solo la differenza. Il resoconto personale mostra puntata, esito e premio per scelta; quello della partita evidenzia il pronostico giusto più difficile e il miglior guadagno.
- La classifica Dollalerci ordina il guadagno netto dalle partite calcolate. Credito iniziale e ricariche settimanali non contano. Le scelte 1-X-2 degli altri membri diventano visibili solo dopo la chiusura della partita.
- Fasi: 1) conto e ricarica (fatto) · 2) puntate (fatto) · 3) montepremi e classifica per dollalerci (fatto).

## Titoli dei votanti per esito (catalogo v4)
- Il catalogo in `community_title_outcome_variants` contiene 120 condizioni e 560 coppie titolo-descrizione. Il punteggio è riportato dal punto di vista della squadra del giocatore. Ogni descrizione mostra il risultato e i numeri pertinenti. L’assegnazione richiede risultato ufficiale e voto finale.
- Cinque regole usano la designazione a portiere fisso della partita. Tre usano il ruolo primario dichiarato in rosa per difesa, centrocampo e attacco. Il ruolo in rosa descrive il profilo del giocatore. Le regole sui portieri fissi richiedono la designazione nella formazione della partita.
- I confronti personali usano le partite già giocate nella stessa lega e i voti ufficiali precedenti, comprese le vecchie pagelle che facevano media. Le regole confrontano la prestazione con le ultime tre pagelle valide, con le ultime tre da portiere fisso o con il massimo stagionale dopo almeno quattro voti precedenti nella stagione.
- Le pagelle si assegnano in ordine di voto dei votanti, dal più alto al più basso. Si evitano le varianti già assegnate nella stessa partita e nelle due precedenti della lega, dando precedenza ai testi liberi nella partita in corso. Tra le alternative compatibili ruotano anche le famiglie di battute e le regole comuni. Le prestazioni particolari privilegiano la regola più specifica tra le varianti ancora disponibili. La scelta è deterministica.
- L’admin può confermare il tabellino dalla scheda partita in modifica. Con la conferma, i campi vuoti valgono zero. In sua assenza, i valori positivi registrati sono utilizzabili e gli zeri predefiniti restano dati mancanti. Lo storico parte senza conferma.
- Dopo la finalizzazione, una correzione del risultato, della squadra, dei contatori o della conferma del tabellino aggiorna insieme titolo e descrizione per le nuove pagelle. Quelle dei cataloghi precedenti conservano titolo e descrizione già assegnati, anche dopo un ricalcolo o una riapertura del voto.
- Nel quadro riassuntivo della partita e nell'immagine 🖼️ Riepilogo la pagella non compare (né titolo né descrizione): solo nomi, voti e statistiche.

## LEGA WRAPPED (riepilogo di stagione della lega)
- Codice: `src/domain/leagueWrap/` (aggregazione `model.ts`, regole `awards.ts`, soglie `thresholds.ts`, motore `index.ts`, testi `copy/`). Schermata: `src/features/leagueWrap/LeagueWrapDialog.tsx`, aperta dal banner «LEGA WRAPPED» del Profilo negli stessi giorni del Wrap personale.
- Partite valide: della stagione e con risultato ufficiale. Ordine cronologico per data e id. Un voto mancante resta mancante (mai zero); medie e percentuali senza arrotondamenti intermedi.
- Simboli: P presenze, NV voti validi, MV media dei voti validi, G/A/M/AG/RS totali, W/L/D, WR = W/P, E = partite della stagione da quando il giocatore è nella lega, PR = P/E. NEG = M+AG+RS (solo descrittivo).
- Deviazione standard di popolazione; metà stagione: primi e ultimi floor(NV/2) voti (il centrale escluso se dispari); regressione sull'indice della presenza con voto. Una presenza senza voto interrompe le serie di voti.
- Soglie in `thresholds.ts`: 5 presenze e 5 voti per medie/percentuali; podi della media anche con voti in almeno il 30% delle partite giocabili; 5 voti variabilità, 6 trend, 2 differenze consecutive; serie ≥ 2; coppie ≥ 5 partite; vittorie/sconfitte ≥ 3 voti per gruppo (Martire) o ≥ 5 (Profeta, Gladiatore); variazioni minime 0,5 tra metà, 1 punto tra partite, pendenza 0,1.
- Parità: ranking competitivo (1, 1, 3), tutti gli ex aequo vincono. Premi di conteggio solo se l'evento è avvenuto almeno una volta (tranne quelli basati sullo zero: Vergine del Gol, Tirchio, Infallibile, Fantasma).
- Podi della media: una sola classifica reale. Con pochi candidati, chi è sul podio dei migliori non riceve un Bidone. Se il «Bidone» ha comunque la sufficienza, testo non denigratorio.
- Ogni giocatore del perimetro ha una scheda; chi non vince premi riceve una menzione (la più specifica, in ordine fisso). Testi: almeno 5 varianti, massimo 20 parole, scelta stabile per lega + stagione + premio + vincitori + versione del catalogo. Premi di partita usano l'esito di quella partita; Scarpa d'Oro, Assistman e podi usano il bilancio stagionale del vincitore.
