# Decisioni prese (e alternative scartate)

Registro delle scelte fatte con l'utente durante lo sviluppo dell'app attuale. Le alternative
**scartate** non vanno riproposte senza un motivo nuovo.

## Architettura (nuova app)
- **Supabase** come database (Postgres + Auth + Storage, regione EU). Scartati: Firebase (database a
  documenti, statistiche costose), PocketBase (server da gestire), server su misura (troppo lento).
- **React + TypeScript + Vite**, PWA con service worker. Scartato per ora Svelte.
- **Statistiche/OVR unici per giocatore**, uguali in tutte le leghe; modificabili dagli admin delle
  leghe del giocatore, con storico delle modifiche. (Alternativa "solo la lega di casa" non scelta.)
- Ruoli: admin / redazione / member. Lega pubblica per la Fase 1.
- **Due ambienti**: produzione e sviluppo (anteprima per ogni ramo). I dati della vecchia app sono già stati importati in Supabase.

## Stato di forma
- **Uno solo** in tutta l'app (ultime 3 pagelle vs media di sempre, ±0,2). Scartati: tendenza su
  tutta la storia come stato; soglia ±0,3; carta speciale nera/oro "In forma" (stesso nome, regola
  diversa → confondeva).
- **ON FIRE segue "In forma"** (non le vittorie di fila: scartato). **IN CRISI** segue "In calo".
- Per IN CRISI scelti: nuvole + pioggia + fulmine (scartati ❄️ Surgelato e 💤 In letargo).

## Figurine
- Fasce su OVR (non sulla media pagelle: scartato). Nomi: Top player, Oro, Argento, Bronzo, Cacca, Marcia.
- Foto: **cerchio** con anello del colore della fascia. Scartati: sfumato (brutto), cornice
  quadrata, angoli tagliati, arco.
- ON FIRE: **anello incandescente con scintille** + bordo carta arancione + tinta calda. Scartati:
  fiamme a raggiera ("sembra un sole"), fiamme che salgono dalla foto.
- IN CRISI: **leggera**, foto a colori. Scartati: foto in bianco e nero, carta molto scura.
- Didascalia senza nome del pagellista. (Novembre 2026: la firma delle pagelle non è più «Redazione Avv. Peppe Rella» fissa, ma «Redazione <nome di chi ha scritto le pagelle>»; senza autore noto, nessuna firma.)
- Prima si **apre** a schermo intero, poi Condividi / Salva. Scartato il suggerimento iPhone
  "tieni premuto → Aggiungi a Foto" (inutile).

## Partite e pagelle
- Importazione WhatsApp: **solo titolo e descrizione** (mai voti, gol o risultato).
- Titoli e descrizioni: colonne dedicate; un avviso compare se il backend non li salva.
- Una Gazzetta per partita (su Supabase Storage).
- Partita giocata: niente più Formazioni e Foglio tra i pulsanti; compaiono Gazzetta e Pagelle.
- Formazioni e Riepilogo: anteprima a schermo intero prima di condividere. Foglio e Confronto:
  condivisione diretta (per ora).

## Premi
- **Occasionali** (nome scelto al posto di "Fuorisede"), **automatici** (non segnati a mano):
  da 2 partite a sotto il 40%. Soglia Titolari allineata al 40% ovunque.
- Imprese Il Ritorno / Ritorno col botto / Il Debutto (debutto escluso il primo giorno registrato).

## Interfaccia
- 4 schede in basso: Rosa · Gioca · Partite · Classifiche; Impostazioni toccando il logo.
- Intestazione sottile (logo 44 px). Gioca: tolti il "5 vs 5" grande e il suggerimento (ridondanti),
  riga "Squadre asimmetriche" compatta.
- Scheda giocatore: nome nella riga della ✕; grafico pagelle massimo 10 barre; griglia pagelle a 12
  caselle (la riduzione a 9 è stata **rifiutata**); bacheca compatta e apribile.

## Scheda partita (Fase 3.4)
- Nella scheda partita un voto **mancante** resta vuoto. Il vecchio foglio mostrava "0" (dava 0 a una cella vuota); ora
  base dati un voto assente è `null` e non si inventa uno 0. Con i dati attuali non cambia nulla (tutte le pagelle hanno voto).
- Le immagini delle Gazzette si aprono dal file completo (circa 0,5 MB l'una). Le miniature più leggere si possono generare
  al momento del caricamento (passo 3.7).

## Gioca (Fase 3.5)
- **"Seleziona i primi N"** sceglie i primi N **come appaiono nell'elenco** (i più forti). Prima si prendevano i primi N nell'ordine
  del file della rosa, che non si vede e non ha un significato (nella nuova base dati la rosa non ha quell'ordine).
- Il formato (5 vs 5, 6 vs 6, 7 vs 7, asimmetrico) resta ricordato sul telefono. I convocati no, come prima.
- Il sorteggio gira nel telefono. I test verificano le regole attuali e l'integrità delle squadre senza eseguire la vecchia app.


## Immagini da condividere (Fase 3.6)
- Le immagini (figurina, riepilogo, formazioni, foglio A4, confronto) vengono provate nella versione corrente. Il confronto delle istruzioni di disegno con la vecchia app è stato rimosso.
- Medaglie della figurina: non si riordinano (premi prima, gogna dopo). Da chiedere all'utente se vuole il riordino.
- Il piè di pagina del riepilogo usa ✒️ (con U+FE0F) in un testo centrato; da verificare su iPhone.
- Sbordo a 360 px: i 3 pulsanti sotto le squadre in Gioca (Condividi, Foglio, Crea partita) uscivano dallo schermo; ora il testo va a capo. Il controllo e2e usa la larghezza vera dello schermo.

## Modifica partite (Fase 3.7b)
- Solo l'amministratore vede il ✏️ e "Crea partita". La redazione (che per il database può cambiare solo titolo e descrizione) per ora non ha una schermata sua: da decidere in Fase 4.
- Il salvataggio aggiorna una riga per giocatore (non è un'unica operazione): se la rete cade a metà, si riprova con "Salva".
- Il pulsante + dei contatori si ferma a 20 anche per Meta (il campo ammette 50 scrivendo a mano).

## Importazione WhatsApp (Fase 3.7c)
- Lettura e abbinamento dei nomi: prove sui messaggi e sui risultati attesi attuali, senza confronto con la vecchia app.
- I soprannomi imparati restano sul telefono  e vengono salvati anche nella lega (colonna `aliases` di `league_players`).

## Rosa e statistiche (Fase 3.7d)
- La scheda modificabile (foto, ruoli, statistiche) si apre dalla Rosa solo per l'amministratore; dalle Classifiche resta di sola lettura.
- Le statistiche si salvano da sole poco dopo l'ultima modifica. Nel database sono numeri interi: un valore scritto con la virgola (es. 7,5) viene arrotondato al salvataggio.
- Le foto si salvano come file nell'archivio (200 px), con un nome nuovo a ogni cambio, così nessuno vede la foto vecchia rimasta in memoria. Il vecchio file viene tolto.
- Un giocatore nuovo parte da centrocampista con tutte le statistiche a 5. Il nome non si modifica dopo; non esiste l'eliminazione di un giocatore.

## Gazzetta (Fase 3.7e)
- Carica, sostituisci e rimuovi la Gazzetta si fanno dalla scheda partita in modifica, quindi per ora solo l'amministratore. Il ruolo "redazione" è già previsto dal database ma non ha ancora una schermata sua.
- Al caricamento si salvano il file completo (lato max 2000 px) e una miniatura (500 px) per striscia e archivio. Le Gazzette vecchie senza miniatura mostrano il file completo. La Gazzetta sostituita o rimossa viene cancellata dall'archivio.

## Impostazioni (Fase 3.8)
- Restano: versione e «Verifica e installa aggiornamenti», formazioni (aggiungi/togli, salvate sul telefono e usate dal sorteggio), forma recente (interruttore), account.
- **Tolti** perché non servono più: backup su file (i dati stanno nel database) e indirizzo del foglio Google con la guida.
- **Pesi delle statistiche: in sola lettura.** Nel database sono unici per tutte le leghe e si cambiano solo dal pannello di Supabase. Se vuoi poterli cambiare dall'app serve deciderlo insieme (chi può, e per tutte le leghe).
- La "versione" è la data e ora di compilazione.

## Leghe (Fase 4.1)
- La lega mostrata si sceglie in Impostazioni → Le mie leghe e si ricorda sul telefono. Se la lega scelta non si vede più (uscito, tolta) si torna alla lega pubblica.
- Chi crea una lega ne diventa amministratore (lo fa il database) e la lega nasce **privata**. Si entra con il codice d'invito, come **membro** (guarda soltanto); il ruolo si cambia poi (passo 4.2).
- Non si esce da una lega se si è l'unico amministratore. La lega pubblica non si può lasciare (si vede comunque).
- La lista dei membri con nomi/email richiede una nuova migrazione (i profili sono privati): è il passo 4.2.
- Nota: il codice d'invito è leggibile da chi vede la lega, quindi anche quello della lega pubblica; chi lo usa diventa solo membro, che nella lega pubblica non cambia nulla.

## Membri e ruoli (Fase 4.2)
- Solo l'amministratore vede la lista dei membri (nome ed email) e può cambiare ruolo o togliere qualcuno. Sono funzioni del database (`league_member_list`, `set_member_role`, `remove_member`) nel file `supabase/migrations/20261101000000_membri.sql`, da incollare nel SQL Editor di Supabase.
- Il database impedisce di lasciare la lega senza amministratori (declassare o togliere l'ultimo).
- Ci si toglie da soli con "Esci" in Le mie leghe, non dalla lista dei membri.
- Finché la migrazione non è applicata, la scheda Membri mostra come farlo, senza rompere nulla.
- I tipi in `src/data/types.ts` per le tre funzioni sono scritti a mano: dopo la migrazione si possono rigenerare.

## Questo sono io (Fase 4.3)
- Il giocatore sceglie il proprio nome nella rosa della lega che sta guardando e manda la richiesta; **la conferma è sempre dell'amministratore** di quella lega (Impostazioni → Membri → Richieste).
- Un account può essere collegato a **un solo** giocatore e un giocatore a **un solo** account. Alla conferma, le altre richieste per lo stesso giocatore o dello stesso account vengono rifiutate.
- Ci si può scollegare in qualsiasi momento (poi serve una nuova richiesta).
- Funzioni del database nel file `supabase/migrations/20261102000000_questo_sono_io.sql`; se manca, le schede mostrano come applicarla.
- Il profilo personale (partite di tutte le leghe, storico statistiche) è il passo 4.4.

## Profilo personale (Fase 4.4)
- Compare in Impostazioni, sotto "Il mio giocatore", quando si è collegati a un giocatore. Per ogni lega che si può vedere: partite, vittorie-pareggi-sconfitte, gol, assist, media voto; poi le ultime 8 partite e lo storico delle modifiche alle statistiche e ai ruoli (ultime 30).
- La **media voto** qui è la media semplice dei voti presenti, non quella delle Classifiche (che segue le regole delle Classifiche). Da chiedere se la vuoi identica.
- Nessuna nuova migrazione: usa dati già leggibili con i permessi esistenti.

## Fase 4 — menu, leghe, collegamento, registro, collaudo
- **Registro attività**: solo amministratore supremo; 4 gruppi (accessi/account, leghe/membri/ruoli, partite/pagelle/Gazzette, giocatori/statistiche), niente letture; IP e dispositivo; conservazione **60 giorni** per righe e per IP/dispositivo (impostazioni separate, pulizia notturna con pg_cron); utenti informati nell'informativa e alla registrazione. Un errore del registro non blocca mai l'app.
- Gli accessi li segnala l'app con `log_event` (il registro interno di Supabase Auth non è agganciabile); l'importazione manda `x-audit-source: import`.
- Account cancellato: nel registro «utente cancellato», senza IP e dispositivo; giocatore e storico restano senza account.
- **Redazione**: scheda partita in «solo testo» (titoli, descrizioni, Gazzetta); l'amministratore, salvando, non riscrive i testi che non ha toccato.
- «Questo sono io» mostra solo i giocatori non ancora collegati. Storico statistiche con nome di chi ha modificato.
- Le prove con utenti finti girano nel database vero dentro transazioni che si annullano; nessun progetto di prova.
- Giocatori: modifica solo per gli admin delle sue leghe; eliminazione solo per chi è admin di **tutte** le sue leghe (decisione del 1/11). Ex amministratori non hanno più diritti sui giocatori che avevano creato.
- **Regole di gioco** (formazioni, forma recente, pesi dell'OVR): uniche per tutte le leghe, salvate nel database (`app_settings`); le vede chi è amministratore di lega (sola lettura), le cambia **solo il superadmin** (funzione `admin_set_setting`, registrata nel registro attività); nascoste ai membri nell'interfaccia (i valori restano leggibili dall'app perché l'OVR e le squadre si calcolano sul telefono). Le formazioni salvate sui singoli telefoni non valgono più (decisione del 1/11).
- **Nessuna lega pubblica**: ogni lega si vede solo su invito (link personale o codice); il database rifiuta leghe pubbliche (vincolo `leagues_solo_invito`) e chi non è in nessuna lega vede una schermata di benvenuto (decisione del 1/11). Chi non è loggato vede solo la pagina d'ingresso.
- Eliminare una lega: **ogni amministratore** può farlo (serve scriverne il nome), non solo il creatore (decisione del 1/11).


## Panchina, ora e luogo, leghe, notifiche (novembre 2026)
- **Aggiornamento:** la Panchina è separata per lega; gli amministratori recuperano solo i giocatori rimossi dalla propria lega. I vecchi rimossi sono ricostruiti dalle partite storiche: se non esiste alcuna traccia, non si può stabilire la lega. I trasferimenti e gli inviti tra leghe saranno affrontati separatamente.
- **Niente archiviazione dei giocatori.** Un giocatore si toglie da una **lega**: esce dalla Rosa, ma partite, pagelle e statistiche restano nella storia di quella lega (nelle classifiche e nelle partite vecchie compare ancora). Senza altre leghe finisce in **Panchina**.
- **Panchina:** la vede ogni amministratore di lega e può portare un giocatore nella sua lega; non si «ruba» chi gioca già in un'altra lega. Se il giocatore ha un account collegato, uscendo dalla lega la persona non vede più quella lega (il collegamento giocatore-account resta); rientrando in una lega riottiene l'accesso. Un giocatore collegato a un amministratore della lega non si toglie finché non si toglie il ruolo.
- **Cancellare un giocatore per sempre:** solo l'amministratore supremo, solo dalla Panchina e solo se non ha mai giocato. Chi ha storia resta in Panchina.
- **Giocatore collegato:** cambia la **sua foto** e il **suo nome** (se libero nelle sue leghe: stesso giocatore, cronologia intatta; il vecchio nome resta come «altro nome» per le vecchie pagelle da WhatsApp). Non può scollegarsi: collegare e scollegare lo decide l'amministratore.
- **Leghe:** non esistono leghe pubbliche; per ora le leghe le crea **solo l'amministratore supremo** (regola del database, allargabile più avanti).
- **Gioca:** la scheda c'è solo per gli amministratori della lega. **Pagina iniziale:** Classifiche (Rosa se la lega è vuota).
- **Ora e luogo della partita:** obbligatori per le partite nuove, modificabili dall'amministratore; si propongono quelli dell'ultima partita che li ha.
- **Notifiche:** solo push (web push). Promemoria alle 7 (ora italiana) del giorno della partita, solo ai giocatori in squadra, con ora, luogo e colore della squadra. Poi: risultato inserito, pagelle pronte (quando tutte le pagelle con voto hanno testo), Gazzetta caricata: solo a chi gioca quella partita, una volta sola per persona e partita, mai per le importazioni. NON per «nuova partita creata». Ognuno ha un interruttore per tipo. Su iPhone funzionano solo con l'app installata nella schermata Home.
- **Ricaricare i dati:** tirando la pagina verso il basso (telefono) o con F5 (computer); niente pulsante in alto.

- **Intestazione (novembre 2026):** a sinistra la faccia del proprio giocatore con OVR e stato di forma (toccandola si apre il menu, con un piccolo ☰ sul bordo); al centro CALCIO LERCIO in Bebas Neue (incluso nell'app); a destra il logo con la lega sotto. Senza giocatore collegato resta il pulsante ☰. Anteprime in `docs/specifiche/img/header_alternative_*.png` (scelto il disegno 2).

- **Pagelle da scrivere (novembre 2026):** una partita con risultato è «senza pagelle» se **meno della metà** dei giocatori ha titolo o descrizione (non basta che ne manchino un paio). Si può «saltare» (una per una o a gruppi: più vecchie di 7/30 giorni, tutte) e rimettere. Lo fanno amministratore e redazione. Le notifiche «pagelle pronte» restano a «tutte le pagelle con voto hanno testo».
- **Firma delle pagelle:** «Redazione <nome>» è di chi ha scritto per primo titolo o descrizione della partita (nome del profilo, o parte prima della @). Le partite vecchie senza autore noto non hanno firma; niente impostazione a mano.
- **Colori e limiti (novembre 2026):** fasce della figurina Top ≥74 · Oro 68–73 · Argento 60–67 · Bronzo 51–59 · Cacca 41–50 · MARCIO VOMITO ≤40. Il rosso dei riquadri del voto nella scheda partita è sotto 5,5 (uguale al badge PAG: verde ≥6,5, giallo 5,5–6,4, rosso <5,5). Lo stato di forma (🔥/🌧️) confronta le **ultime 2 pagelle** (non più 3) con la media di sempre, margine ±0,2, almeno 4 pagelle e una nelle ultime 5 partite.
- **Stagioni e footer (novembre 2026):** la stagione si scrive sempre «Estate 26», «Autunno 25», «Primavera 25», «Inverno 25» (anno a due cifre; l'inverno con l'anno di inizio), ovunque e senza sigle (non più «Est 26»). (Il footer con le scritte in Bebas Neue è stato sostituito, lo stesso mese, da quello a sole icone: vedi sotto.)
- **Il mio profilo = pagina iniziale (novembre 2026):** una schermata vera (non più un pannello), aperta all'avvio, quando si sceglie una lega, toccando il titolo o il logo e dopo un invito. Una lega ancora vuota si apre sulla Rosa. Dall'alto: le mie leghe (quella in uso evidenziata, tocco per cambiare) · scheda del mio giocatore · prossima partita in cui gioco (se c'è) · la mia ultima partita (stesso riquadro di Partite) · il mio profilo (riepilogo) · il mio giocatore (collegamento, foto e nome) · uscire da una lega.
- **Ultima partita con effetti:** se nell'ultima partita (della lega, in Partite; mia, nel profilo) ho giocato io: vinta = coriandoli che esplodono sopra; persa = pioggia sullo sfondo; pareggio o non c'ero = niente. Gli effetti partono quando si apre la pagina, non bloccano i tocchi e si fermano con «meno animazioni».
- **Footer a sole icone:** da sinistra Il mio profilo (la mia foto o l'iniziale in un cerchio; senza giocatore collegato, una sagoma) · Classifiche · Partite · Gioca (solo amministratori) · Rosa. Il nome di ogni scheda resta come etichetta per i lettori di schermo e per il tocco lungo.
- **Intestazione (novembre 2026):** a sinistra il pulsante ☰ e il logo con il nome della lega sotto; poi CALCIO LERCIO. Niente più faccia/OVR/forma in alto (la faccia sta nel footer). Toccando logo o titolo si torna al profilo. «Il mio profilo» non c'è più nel menu ☰ (era un doppione del footer).
- **Intestazione, versione finale (novembre 2026):** a sinistra il logo e, accanto, il pulsante ☰; al centro CALCIO LERCIO; a destra il nome della lega (tocco = menu per cambiare lega). Sostituisce la versione con la lega sotto il logo.
- **Coriandoli sullo sfondo:** nell'ultima partita vinta i coriandoli cadono in continuazione sullo sfondo del riquadro (dietro al contenuto, dentro il riquadro), come la pioggia della sconfitta. Prima esplodevano una volta sola a tutto schermo.
- **Intestazione su una riga (novembre 2026):** ☰, CALCIO LERCIO (esattamente al centro) e nome della lega stanno sulla stessa riga.
- **Classifiche senza il riquadro dei totali** (Partite, Gol totali, Gol/partita, Miglior media): tolto dalla schermata; il calcolo resta testato.
- **ON FIRE / IN CRISI scadono dopo un mese:** se l'ultima pagella del giocatore ha più di un mese, nessuno stato di forma (si somma alla regola delle 5 partite recenti).
- **Figurina senza logo** sotto il ruolo del giocatore.

## Salvataggi atomici
- Partita e squadre, nuovo giocatore e appartenenza alla lega, pagelle e intestazione, testi della redazione: ogni comando usa una sola transazione PostgreSQL tramite RPC SECURITY INVOKER, mantenendo RLS e trigger.
- Sostituisce la precedente scelta di aggiornare separatamente ogni giocatore e salvare il risultato in un secondo momento: un errore annulla il comando intero.
- I testi non toccati dall'amministratore e l'intestazione non modificata vengono conservati. Gli upload Storage restano separati.
- Test locali con tutte le migrazioni in PostgreSQL in memoria (PGlite), compresi errori intermedi, audit e permessi. Dettagli e ordine di pubblicazione in `docs/SALVATAGGI_ATOMICI.md`.

## Profilo per lega e periodo
- Nel profilo personale, pagelle, media, forma e vittorie si riferiscono alla stagione attuale della lega selezionata, oppure alle ultime 5 partite con risultato del giocatore se nella stagione ne ha meno di 5. Anche il dettaglio pagelle aperto dal profilo usa lo stesso periodo.
- Le ultime partite nel profilo sono al massimo 10 della lega corrente. Rimosso il riquadro complessivo per tutte le leghe. Le statistiche base e l'OVR del giocatore restano comuni; il peso dei voti resta calcolato sulla lega selezionata.

## Funzioni extra nel menu laterale (novembre 2026)
- Confronto, Coppie, Albo d'oro e Record non sono classifiche: stanno nel menu laterale (sezione Giocatori), non più nelle Classifiche. Il contenuto e i calcoli sono identici; ogni pannello ha la sua scelta della stagione (parte dalla più recente).
- Toccando un giocatore o una partita dentro un pannello, il pannello si chiude e si apre la scheda.

## Invito libero alla lega (novembre 2026)
- In «Inviti giocatori», in alto, **➕ Invita una persona**: l'amministratore scrive un'email e ottiene un **link personale** (`/unisciti/<codice>`) da girare su WhatsApp o sui social. L'elenco dei giocatori resta com'era sotto.
- Il link vale per **una persona sola** e **7 giorni**; un nuovo link per la stessa email annulla il vecchio. L'email è solo un'etichetta: **non viene inviata nessuna email** (TODO: invio automatico in futuro).
- Chi lo apre (con o senza app) si registra o accede, **entra nella lega come membro** e, se non ha ancora un giocatore, sceglie: **🙋 Sono già in Rosa** (parte la richiesta «Questo sono io», conferma l'amministratore) oppure **🆕 Sono nuovo** (si crea il giocatore: nome, ruoli e statistiche scelte da lui; va **subito in Rosa**, l'amministratore le aggiusta dopo). Chi ha già un giocatore entra con quello, senza crearne un altro.
- Nome già usato nella lega (o come «altro nome») = rifiutato. Le funzioni sono nel database (`supabase/migrations/20261124000000_invito_per_email.sql`), provate in `tests/db/invito-per-email.test.ts`.

## Rosa, scheda e figurina: periodo breve (novembre 2026)
- Su richiesta di Luciano, **Rosa, scheda giocatore e figurina usano lo stesso periodo del profilo**: stagione in corso se il giocatore ha almeno 5 presenze con risultato, altrimenti le sue ultime 5 partite giocate. Vale per la media pagelle (e il suo colore) e per i numeri della figurina; prima si usava tutto lo storico.
- Da non cambiare senza chiedere. Il calcolo è in `profileSeasonData` (`src/domain/profile.ts`) e viene messo in cache per dati/giocatore/giorno, così Rosa, scheda e figurina non lo rifanno a ogni schermata.

## Admin senza Premium (novembre 2026)
- Un amministratore con Premium scaduto **resta amministratore** e gestisce la lega al minimo. Concordato con Luciano:
  - **Può (senza Premium):** partite e pagelle, sorteggio squadre (Gioca), gestione della Rosa (aggiungere/modificare giocatori), inviti, richieste «sono io» e membri/ruoli.
  - **Solo con Premium:** impostazioni della lega (nome, visibilità, regole) e sua eliminazione, eliminazione dei giocatori, pubblicazione delle Gazzette (la redazione le pubblica sempre), creare nuove leghe, storico e funzioni Premium. Il super amministratore non ha limiti.
- Nel database: `has_league_role`/`is_any_admin` non guardano più il Premium; `is_premium_league_admin` e `can_write_gazzetta` proteggono le parti riservate (migrazione `20261202000000_admin_senza_premium.sql`, test in `tests/db/account-premium.test.ts`). In app: `useRole` → `isAdmin` (base) e `isPremiumAdmin` (avanzate).
- Le immagini delle Gazzette in Storage richiedono Premium anche in lettura (`20261201000000_gazzette_storage_premium.sql`).

## Notifiche Standard e Premium (5 novembre 2026)
- Notifiche di base per tutti; Premium personalizza tipi e anticipo del promemoria. Sospendere e riattivare tutte le notifiche resta gratuito. Le disattivazioni già scelte vengono conservate.
- Standard: promemoria alle 7, variazioni di programma/convocazione, risultato e pagelle. Gazzette solo ai Premium che possono leggerle.
- Premium: promemoria alle 7 oppure 1/2/3/24 ore prima. Preferenze per lega e fascia silenziosa in una fase successiva.
- Dettagli e ordine di rilascio in `docs/specifiche/notifiche-standard-premium.md`. Sostituisce la precedente regola degli interruttori per tipo disponibili a tutti.

## Luogo della partita su mappa
- Il luogo resta un testo (massimo 80 caratteri); volendo si cerca su **OpenStreetMap** (gratis, senza chiave) con «🔎 Cerca su mappa» e si salvano anche le coordinate (`place_lat`, `place_lng`, sempre insieme).
- Un luogo scritto a mano resta valido, senza coordinate e senza pulsante di condivisione. Cambiando il testo le coordinate si tolgono.
- «📍 Condividi posizione» manda nome + link `google.com/maps/search/?api=1&query=lat,lng` (nessuna chiave Google). Scartato: Google Places (richiede conto e carta).
- La ricerca parte solo su comando (una richiesta alla volta), come chiede il servizio OpenStreetMap.
- **Link di Google Maps incollato** (consigliato): la ricerca libera non conosce molti campetti né i numeri civici. Si cerca il campo su Google Maps, Condividi → Copia link, e si incolla nell'app (`place_url`, solo https e solo domini Google Maps). «Condividi posizione» manda quel link; se il link lo contiene, si leggono anche coordinate e nome.

## Lettura del foglio partita con la fotocamera
- In modifica partita (solo amministratore) c'è l'accordion «📷 Leggi il foglio con le X»: si fotografa il foglio compilato, l'app conta le X di gol, assist e autogol, mostra i numeri letti (caselle dubbie in giallo, correggibili) e solo su conferma compila la scheda. Non salva niente da sola; i voti restano manuali.
- Il risultato si calcola dalle X (gol di una squadra + autogol dell'altra): non si legge la scrittura a mano.
- Lettura **nell'app, senza intelligenza artificiale**: 4 quadrati neri agli angoli del foglio (quello in alto a sinistra più grande, per capire come è girata la foto), raddrizzamento e conteggio delle caselle barrate. Gratis, la foto non esce dal telefono. Scartato (per ora): Claude/AI, che costa, richiede una chiave sul server e invia la foto fuori.
- I fogli stampati prima di questa modifica (senza quadrati) non si leggono. Serve il foglio stampato dopo l'ultima modifica alle squadre: l'impaginazione dipende dal numero di giocatori (`src/domain/sheetLayout.ts`, usata sia per disegnare sia per leggere).
- Il foglio **non ha più righe vuote** per chi arriva dopo: più spazio e caselle più grandi (5 contro 5: circa 43 unità invece di 30; 7 contro 7: circa 28). Chi non è in lista si aggiunge alla partita prima di stampare. Resta sempre posto per almeno 10 X in gol e in assist e 3 per l'autogol. Anche questo cambia l'impaginazione: i fogli stampati prima non si leggono.

## Oro Premium (22 novembre 2026)
- Scelto l'**oro classico** (proposta A) tra tre dorati mostrati in anteprima nei due temi. Scartati: oro ambra (più arancione) e oro satinato (più spento).
- Un solo dorato, definito dalle variabili `--gold1/--gold2/--gold-text/--gold-edge/--gold-label/--gold-tint/--gold-tint-edge` in `src/styles/app.css` (tema chiaro, scuro di sistema, scuro scelto). Niente dorati scritti a mano nei componenti Premium: lo controlla `tests/premium-gold.test.ts`.
- Sull'oro il testo è sempre **scuro** (contrasto almeno 7:1) e il pulsante ha un **bordo più scuro** del fondo (almeno 3:1 sullo sfondo): sul tema chiaro l'oro da solo si distingue poco.
- Pezzi comuni in `src/app/premium.tsx`: etichetta `Premium`, avviso del requisito, finestra «come si attiva» al tocco. Come si attiva: lo concede l'amministratore dell'app («chiedi all'amministratore di attivarlo»).
- Le funzioni restano **visibili a tutti**; chi non ha Premium le vede con l'etichetta dorata e al tocco riceve la spiegazione, senza eseguire l'azione.

Funzioni Premium e dove si applicano i permessi (sempre nel database, il colore da solo non basta):
| Funzione | Aspetto per chi non ha Premium | Permesso nel database (test) |
|---|---|---|
| ⭐ VOTA (voto ai giocatori) | pulsante oro + avviso | `submit_community_votes` (`community-vote-premium`) |
| Scelta delle formazioni | avviso oro, formazioni visibili | `submit_formation_vote` (`formation-polls`) |
| Confronto, Coppie, Record, Albo d'oro, Statistiche dettagliate, Stagioni precedenti (quando la modalità è Premium) | etichetta sulla casella + avviso | `my_feature_modes` (`feature-modes`, `history-access`) |
| Scelta dei tipi di avviso (notifiche) e avviso Gazzette | avviso oro | `my_push_prefs` (`push-premium`) |
| Gazzetta (admin) | pulsante oro «Carica la Gazzetta» | `gazzette-premium` |
| Impostazioni della lega (admin) | riga con etichetta oro | `account-premium`, collaudo SQL Premium |
| Richiedere una nuova lega | riga con etichetta oro | `league-requests` |

## Contorno viola per le cose da admin (23 novembre 2026)
- Tutto ciò che vede **solo l'admin** ha un contorno **viola vivo** (`--admin`: `#7c3aed` nel tema chiaro, `#a78bfa` nello scuro; leggibile su sfondo e carte, almeno 3:1). Vale per l'**admin di lega e per l'amministratore supremo**; la redazione non ha contorno.
- Classe `.admin-only` per righe di menu, caselle dei pannelli, pulsanti e riquadri riservati dentro le schermate normali (Edit e «Modifica programma e squadre» della partita, «Non scrivere le pagelle», voto dei partecipanti, «Chiudi votazione», sezione di modifica del giocatore, invito/collegamento e «Togli dalla lega», «+ Aggiungi giocatore», tab Gioca, codice d'invito nel menu).
- Le schermate intere che apre solo l'admin (`<Sheet admin …>`: ADMIN LEGA, Inviti, Richieste, Unisci, Membri, Panchina, Impostazioni e Regole di gioco della lega, Modifica partita in programma, SUPERADMIN, Registro attività, Tutte le leghe, Utenti, Premium, Funzionalità, Proposte di admin) hanno una **fascia viola** sotto l'intestazione blu.
- Non marcato: ciò che apre anche la redazione (Partite senza pagelle nella sua sezione, Gazzetta, scrittura pagelle). Quando si aggiunge una funzione solo da admin va aggiunto `admin-only` o `admin` a `Sheet`: lo controlla `tests/admin-outline.test.ts`.

## Contorno verde per ciò che vedono redazione e admin (23 novembre 2026)
- Ciò che vedono **solo redazione e admin** (non i membri comuni) ha il contorno **verde dell'editore** (`--editor`: `#15803d` nel tema chiaro, `#2ecc70` nello scuro, il verde già usato per il ruolo Redazione). Vale anche per l'admin: se la funzione è condivisa con la redazione è verde, non viola.
- Il **viola** resta solo per ciò che vede solo l'admin (vedi sopra). Classe `.staff-only`; schermate intere con `<Sheet staff …>` (fascia verde sotto l'intestazione).
- Verde: «Da completare» (sezione Redazione) e «Partite senza pagelle» nel menu, la schermata Partite senza pagelle, «✏️ Edit» dell'ultima partita, «📝 Scrivi le pagelle», «Non scrivere le pagelle», Gazzetta (carica, sostituisci, versione bloccata per admin senza Premium) e «Importa da WhatsApp».
- Resta viola il pulsante ✏️ che apre la modifica completa della partita (solo admin). Controllo in `tests/staff-outline.test.ts`.


## LEGA WRAPPED (dicembre 2026)
- **Calcolo sul telefono, niente tabelle nuove.** Il riepilogo è calcolato dai dati della lega già caricati (e già filtrati dalle RLS): nessuna migrazione, nessun salvataggio. Stessi dati → stesso riepilogo e stessi testi. A stagione in corso o in chiusura è «Wrapped provvisorio» con la data di calcolo; non esiste uno snapshot congelato separato dall'Albo.
- **Appartenenza alla lega = dalla prima presenza in lega.** Le date di iscrizione salvate risalgono all'importazione dei dati e non sono affidabili: le partite prima della prima presenza non sono assenze. Il Fantasma della Lega è chi è in Rosa, ha già giocato nella lega prima della fine della stagione e non ha presenze nella stagione.
- **Nomi:** «Il Bipolare Calcistico» si chiama «Il Doppio Volto». Il Figliol Prodigo è il racconto del Desaparecido, non un secondo premio.
- **Non calcolati:** premio per i badge (i badge non hanno data), percentuali di realizzazione (non esistono i tiri totali), condivisione del riepilogo come immagine (per ora non c'è). Le coppie appaiono solo con formazioni salvate.
- **Fedelissimo:** serve almeno 5 partite giocabili, altrimenti un 1 su 1 batterebbe un 8 su 8.
- **Grafica:** stesso stile olografico per stagione del Wrap personale (scelta B, 30 novembre 2026).
- **Statistiche principali sempre presenti:** Scarpa d'Oro (capocannoniere), Assistman dell'Anno e Pallone d'Oro (miglior media) hanno una pagina fissa, «I numeri uno», dopo la copertina; non si ripetono nelle sezioni a rotazione.
- **Wrap Premium e solo per chi ha un account (1 dicembre 2026):** il Wrap (personale e LEGA WRAPPED) è una funzione Premium configurabile dal SUPERADMIN. Chi non è collegato a un account non ha il Wrap personale e nel LEGA WRAPPED non riceve premi, schede, menzioni né compare in coppie e classifiche; i totali della lega (partite, gol, assist) restano quelli veri. Nel mio profilo non c'è il pulsante «Vedi Wrap passata stagione»: si usa il riquadro di fine stagione.
- **Un terzo per stagione, a rotazione (richiesta di Luciano):** il catalogo resta completo, ma ogni stagione mostra solo 3 delle 9 sezioni tematiche (in tre stagioni consecutive escono tutte), una sola frase d'apertura e una cerimonia di 7 premi: Pallone d'Oro, Bidone d'Oro, Scarpa d'Oro e Assistman sempre, più 3 a rotazione. Pagine: copertina con i numeri, le 3 sezioni, cerimonia con l'elenco di tutti i giocatori (5 pagine invece di 13). Chi non vince premi tra quelli mostrati riceve la menzione.
- **Titoli dei votanti diversi nella stessa partita (3 dicembre 2026):** due giocatori della stessa partita non ricevono mai lo stesso titolo (e quindi la stessa descrizione). Chi ha il voto più alto sceglie per primo; se il titolo è già preso si passa alla regola successiva che si adatta al giocatore; se resta solo la fascia di voto, si usa uno dei 4 testi in più per fascia ed esito (R001–R010, proposti da Claude). Solo se non resta nessun testo libero il titolo si ripete. Le partite già votate sono state sistemate cambiando soltanto i doppioni. Scartato: usare solo testi extra per tutte le regole, oppure solo la regola successiva senza testi nuovi.
- **Riepilogo della partita senza pagella (3 dicembre 2026):** nel quadro riassuntivo della partita non compaiono né il titolo né la descrizione della pagella (Votanti e Redazione); prima si era tolta solo la descrizione, poi anche il titolo. Lo stesso vale per l'immagine 🖼️ Riepilogo da condividere. Restano nelle pagelle del giocatore e nel testo 📜 Pagelle.
- **Niente swipe per tornare indietro (7 dicembre 2026, richiesta di Luciano):** gli swipe non funzionavano bene, quindi sono stati tolti. Il menu laterale si chiude con ✕, toccando la parte scura o con Esc; le schermate del menu si chiudono con ‹ (o con il tasto Indietro del telefono). Restano gli swipe del Wrap (personale e LEGA WRAPPED), il trascinamento dei giocatori in Gioca, la luce della figurina e «tira giù per aggiornare». Lo swipe dal bordo di Safari resta bloccato, così non esce dall'app per sbaglio. Da non riproporre.
