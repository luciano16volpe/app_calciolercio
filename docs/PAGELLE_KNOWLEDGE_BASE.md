# Pagelle — Knowledge base (come funzionano oggi)

> Estratto il 3 dicembre 2026 dal codice e dal database dell'app (catalogo titoli **v2**,
> migrazioni `supabase/migrations/20270122000000_titoli_pagelle_per_esito.sql` e
> `20270125000000_titoli_diversi_stessa_partita.sql`).
> Le tabelle delle sezioni 6 e 7 sono generate automaticamente dal file del database: i testi sono identici a quelli usati dall'app.

## 1. Due tipi di pagella

Ogni giocatore, in ogni partita, può avere due "pagelle" diverse, mostrate separatamente:

| | Pagella della **Redazione** | Pagella dei **Votanti** |
|---|---|---|
| Chi scrive il voto | L'admin (o il pagellista) | I compagni che hanno giocato, a voto segreto |
| Chi scrive titolo e descrizione | La Redazione, **a mano** (o importati da WhatsApp) | **Automatici**, scelti dall'app con le regole qui sotto |
| Dove si vede | Titolo e descrizione nelle pagelle del giocatore e nel testo 📜 Pagelle, firma «Redazione <nome>»; nel quadro riassuntivo della partita **solo il titolo** | «Votanti · «Titolo»» nel quadro riassuntivo della partita (solo titolo), nell'immagine Riepilogo, nelle pagelle del giocatore e nel testo WhatsApp |

**Non esiste una formula che scrive i testi della Redazione**: sono liberi (titolo max 60 caratteri,
descrizione max 2000, con *grassetto* e _corsivo_ stile WhatsApp). Le regole automatiche valgono solo
per la pagella dei Votanti.

## 2. Il voto

- Voto valido: da 1 a 10, a passi di 0,5.
- Gol, assist, autogol, mete (tiri alle stelle) e rigori sbagliati li inserisce **solo l'admin**, anche senza voto.
- **MVP / Peggiore della partita**: punteggio = voto + gol×0,5 + assist×0,3 − autogol×0,3 − rigori sbagliati×0,3.
  MVP = punteggio più alto, Peggiore = più basso.
- **Badge PAG**: media dei voti del periodo (verde ≥ 6,5 · giallo · rosso < 5,5).

### Voto dei partecipanti (quando manca il pagellista)

1. L'admin lo attiva **dopo** aver salvato il risultato e solo se non ci sono già voti della Redazione.
2. Votano solo i giocatori della partita collegati a un account della lega; ognuno vota gli altri, **mai sé stesso**.
3. Il voto resta aperto **12 ore** dall'attivazione; fino alla scadenza si può correggere. I voti restano segreti.
4. Alla chiusura il voto viene calcolato così:
   - con **5 o più voti** ricevuti: si scartano **un voto più basso e uno più alto** e si fa la media degli altri;
   - con **meno di 5** voti: media di tutti.
   - Il voto pubblicato è arrotondato a **un decimale**. Per scegliere il titolo l'app usa invece la media **non arrotondata**.
5. Subito dopo, ogni giocatore riceve automaticamente **titolo e descrizione** (sezioni 3–7).

## 3. Come viene scelto il titolo dei Votanti

Per ogni giocatore l'app raccoglie questi dati:

| Sigla | Significato |
|---|---|
| **voto** | media dei votanti in questa partita (non arrotondata) |
| **gol, assist, mete, autogol, rigori sbagliati** | il tabellino della partita (vuoto = 0) |
| **voto prec.**, voto 2/3/4 partite fa | i voti delle partite precedenti del giocatore **nella stessa lega** (solo partite con voto; si usa il voto dei votanti se c'è, altrimenti quello ufficiale) |
| **partite con voto** | quante partite con voto ha, compresa questa |
| **media storica** | media di tutti i suoi voti nella lega, compresa questa |
| **media ultime 3 / 5 prec.** | media delle 3 / 5 partite precedenti (esclusa questa) |
| **esito** | vittoria, sconfitta o pareggio **della sua squadra** (Blu = A, Bianchi = B) |

Poi:

1. Se manca il voto finale o il risultato della partita → **nessun titolo**.
2. Si scorrono le **100 regole** in ordine di **priorità** (più alta prima; a parità vince il numero di regola più basso).
3. La **prima regola vera** decide. Le regole sul solo voto (R001–R010) coprono ogni voto possibile, quindi un titolo c'è sempre.
4. Della regola scelta si prende la variante dell'**esito** del giocatore (mai quella di un altro esito):
   titolo **e** descrizione vanno sempre in coppia.
5. La scelta è **stabile**: con gli stessi dati esce sempre lo stesso testo (niente sorteggio).
   Se lo stesso titolo era già uscito al giocatore nelle sue ultime 3 partite, si preferisce un altro testo della stessa regola, quando esiste.
6. **Niente doppioni nella stessa partita.** I giocatori ricevono il titolo uno alla volta, dal voto più alto
   (a parità decide l'ID del giocatore). Un titolo già dato a un altro giocatore della partita è escluso:
   - si passa alla **regola vera successiva** (es. secondo bomber da 5,5 con 2 gol in un pareggio: «Gol Senza Gloria» è preso → «Doppia Penetrazione Incompiuta»);
   - se tutte le regole vere hanno il testo principale occupato, si usa un **testo extra** ancora libero: le 10 fasce di voto hanno **5 testi per esito**;
   - solo se non resta nulla di libero il titolo si ripete (es. 6 giocatori che pareggiano tutti con 6,5 e nient'altro).

### Quando si ricalcola

- Alla chiusura della votazione.
- Se l'admin corregge il **risultato** o sposta un giocatore di **squadra** dopo la chiusura: titolo e descrizione si ricalcolano insieme.
- Se la votazione viene riaperta, titoli e descrizioni si cancellano.
- Le partite già votate prima di questa regola sono state sistemate cambiando **solo i doppioni**: chi aveva il voto più alto ha tenuto il suo titolo.
- I titoli assegnati prima del catalogo v2 (vecchio catalogo con due titoli per regola e descrizioni separate) **non vengono riscritti**: nelle partite vecchie si possono ancora vedere quei testi.

## 4. Le famiglie di regole in breve

| Regole | Famiglia | Cosa guarda |
|---|---|---|
| R001–R010 | Solo voto | fasce di voto: 10 · 9,5 · 9 · 8,5 · 8 · 7 · 6 · 5 · 4 · sotto 4 |
| R011–R020 | Gol | 1, 2, … 7, 8+ gol; bomber con votone; bomber insufficiente |
| R021–R030 | Assist | 1, 2, … 5, 6+ assist; regista; altruista senza gol |
| R031–R040 | Mete (tiri alle stelle) | 1, 2, … 5, 6+ mete e combinazioni |
| R041–R050 | Autogol | 1, 2, 3, 4+ autogol e combinazioni |
| R051–R060 | Rigori sbagliati | 1, 2, 3+ e combinazioni |
| R061–R080 | Combinazioni | partita completa, partita "pulita", fantasma, disastri multipli |
| R081–R090 | Andamento recente | rinascita, crollo, crescita/calo, costanza, serie di voti alti o bassi |
| R091–R100 | Confronto con la media storica | sopra/sotto la propria media, nuovo re, leggenda |

## 5. Esempi

- **Voto 8,7, 0 gol, 0 assist, niente errori, vittoria**, storico senza particolarità → vere R004 (voto 8,5–9), R067 e R068 (partita pulita);
  R068 ha priorità 695, la più alta → **«L'Eroe Silenzioso»** (variante vittoria).
- **Voto 5,5, 2 gol, sconfitta** → vere R008, R012, R020; R020 ha priorità 620 → **«Il Bomber Incompreso»**.
- **Voto 7, nessun evento, pareggio**, storico senza particolarità → solo R006 → **«Il Professionista in Standby»**.

## 6. Ordine di controllo delle regole (dalla più forte alla più debole)

La prima regola vera, scorrendo questa tabella dall’alto, decide il titolo.

| # | Priorità | Regola | Famiglia | Condizione |
|---|---|---|---|---|
| 1 | 1000 | R070 | Combinazioni | gol ≥ 3 e assist ≥ 3 e voto ≥ 9 e mete = 0 e autogol = 0 e rigori sbagliati = 0 |
| 2 | 990 | R077 | Combinazioni | gol ≥ 1 e assist ≥ 1 e mete ≥ 1 e autogol ≥ 1 e rigori sbagliati ≥ 1 |
| 3 | 970 | R080 | Combinazioni | mete + autogol + rigori sbagliati ≥ 5 e voto < 5 |
| 4 | 950 | R100 | Confronto con la media storica | partite con voto ≥ 6 e media ultime 5 prec. disponibile e media ultime 5 prec. ≥ 8,5 e media storica ≥ 8,5 e voto ≥ 9 |
| 5 | 940 | R075 | Combinazioni | autogol ≥ 1 e rigori sbagliati ≥ 1 e mete ≥ 1 |
| 6 | 930 | R079 | Combinazioni | gol + assist ≥ 4 e mete + autogol + rigori sbagliati ≥ 3 |
| 7 | 915 | R099 | Confronto con la media storica | partite con voto ≥ 6 e media ultime 5 prec. disponibile e media ultime 5 prec. < 6,5 e voto ≥ 9 |
| 8 | 910 | R089 | Andamento recente | voto 4 partite fa disponibile e MIN(ultimi 5 voti) ≥ 8 |
| 9 | 905 | R090 | Andamento recente | voto 4 partite fa disponibile e MAX(ultimi 5 voti) < 6 |
| 10 | 900 | R069 | Combinazioni | gol + assist ≥ 5 e voto ≥ 9 |
| 11 | 890 | R078 | Combinazioni | mete + autogol + rigori sbagliati ≥ 4 e gol + assist = 0 |
| 12 | 880 | R064 | Combinazioni | gol + assist ≥ 8 |
| 13 | 850 | R063 | Combinazioni | gol ≥ 3 e assist ≥ 3 |
| 14 | 825 | R092 | Confronto con la media storica | partite con voto ≥ 5 e media storica ≥ 7,5 e voto < 5,5 |
| 15 | 820 | R076 | Combinazioni | gol ≥ 1 e assist ≥ 1 e mete ≥ 1 e autogol ≥ 1 |
| 16 | 815 | R091 | Confronto con la media storica | partite con voto ≥ 5 e media storica < 6 e voto ≥ 8 |
| 17 | 810 | R081 | Andamento recente | voto prec. < 5 e voto ≥ 8 |
| 18 | 805 | R074 | Combinazioni | autogol ≥ 1 e rigori sbagliati ≥ 1 |
| 19 | 800 | R088 | Andamento recente | voto 2 partite fa disponibile e MIN(ultimi 3 voti) ≥ 8 |
| 20 | 790 | R065 | Combinazioni | gol ≥ 3 e mete = 0 e autogol = 0 e rigori sbagliati = 0 |
| 21 | 785 | R087 | Andamento recente | voto 2 partite fa disponibile e (voto-voto prec.)*(voto prec.-voto 2 partite fa) < 0 e \|voto-voto prec.\| ≥ 2 e \|voto prec.-voto 2 partite fa\| ≥ 2 |
| 22 | 775 | R098 | Confronto con la media storica | media ultime 3 prec. disponibile e media ultime 3 prec. - voto ≥ 2 e voto < 6 |
| 23 | 770 | R097 | Confronto con la media storica | media ultime 3 prec. disponibile e voto - media ultime 3 prec. ≥ 2 e voto ≥ 7,5 |
| 24 | 760 | R044 | Autogol | autogol ≥ 4 |
| 25 | 755 | R083 | Andamento recente | voto prec. - voto ≥ 3 |
| 26 | 750 | R082 | Andamento recente | voto - voto prec. ≥ 3 |
| 27 | 745 | R066 | Combinazioni | gol ≥ 2 e mete = 0 e rigori sbagliati = 0 e voto ≥ 8 |
| 28 | 740 | R085 | Andamento recente | voto < voto prec. e voto prec. < voto 2 partite fa e voto 2 partite fa - voto ≥ 1,5 |
| 29 | 735 | R084 | Andamento recente | voto > voto prec. e voto prec. > voto 2 partite fa e voto - voto 2 partite fa ≥ 1,5 |
| 30 | 730 | R049 | Autogol | autogol ≥ 1 e voto < 5 |
| 31 | 725 | R056 | Rigori sbagliati | rigori sbagliati ≥ 1 e voto < 5 |
| 32 | 720 | R062 | Combinazioni | gol ≥ 2 e assist ≥ 2 |
| 33 | 715 | R058 | Rigori sbagliati | rigori sbagliati ≥ 2 e voto < 6 |
| 34 | 710 | R048 | Autogol | autogol > gol e autogol ≥ 2 |
| 35 | 706 | R094 | Confronto con la media storica | partite con voto ≥ 5 e media storica - voto ≥ 2 |
| 36 | 705 | R093 | Confronto con la media storica | partite con voto ≥ 5 e voto - media storica ≥ 2 |
| 37 | 700 | R018 | Gol | gol ≥ 8 |
| 38 | 695 | R068 | Combinazioni | voto ≥ 8,5 e gol = 0 e assist = 0 e autogol = 0 e mete = 0 e rigori sbagliati = 0 |
| 39 | 690 | R029 | Assist | assist ≥ 4 e voto ≥ 8,5 |
| 40 | 680 | R019 | Gol | gol ≥ 3 e voto ≥ 8,5 |
| 41 | 670 | R036 | Mete (tiri alle stelle) | mete ≥ 6 |
| 42 | 665 | R053 | Rigori sbagliati | rigori sbagliati ≥ 3 |
| 43 | 660 | R043 | Autogol | autogol = 3 |
| 44 | 655 | R057 | Rigori sbagliati | rigori sbagliati ≥ 1 e gol ≥ 3 |
| 45 | 650 | R027 | Assist | assist ≥ 3 e voto ≥ 8 |
| 46 | 640 | R039 | Mete (tiri alle stelle) | mete ≥ 3 e voto < 6 |
| 47 | 635 | R040 | Mete (tiri alle stelle) | mete ≥ 3 e voto ≥ 8 |
| 48 | 630 | R017 | Gol | gol = 7 |
| 49 | 625 | R060 | Rigori sbagliati | rigori sbagliati ≥ 1 e voto ≥ 8 |
| 50 | 620 | R020 | Gol | gol ≥ 2 e voto < 6 |
| 51 | 615 | R050 | Autogol | autogol ≥ 1 e voto ≥ 8 |
| 52 | 610 | R030 | Assist | assist ≥ 3 e voto < 6 |
| 53 | 605 | R059 | Rigori sbagliati | rigori sbagliati ≥ 1 e mete ≥ 3 |
| 54 | 600 | R026 | Assist | assist ≥ 6 |
| 55 | 600 | R073 | Combinazioni | gol = 0 e assist = 0 e mete ≥ 2 e voto < 6 |
| 56 | 595 | R047 | Autogol | autogol ≥ 1 e gol = 0 e assist = 0 |
| 57 | 590 | R071 | Combinazioni | gol = 0 e assist = 0 e voto < 5 |
| 58 | 580 | R016 | Gol | gol = 6 |
| 59 | 575 | R067 | Combinazioni | voto ≥ 7,5 e gol = 0 e assist = 0 e autogol = 0 e mete = 0 e rigori sbagliati = 0 |
| 60 | 570 | R001 | Solo voto | voto = 10 |
| 61 | 565 | R086 | Andamento recente | voto 4 partite fa disponibile e MIN(ultimi 5 voti) ≥ 6 e MAX(ultimi 5 voti) - MIN(ultimi 5 voti) ≤ 0,5 |
| 62 | 560 | R002 | Solo voto | voto ≥ 9,5 e voto < 10 |
| 63 | 560 | R095 | Confronto con la media storica | partite con voto ≥ 5 e media storica ≥ 7,5 e \|voto-media storica\| ≤ 0,25 |
| 64 | 555 | R096 | Confronto con la media storica | partite con voto ≥ 5 e media storica < 6 e \|voto-media storica\| ≤ 0,25 |
| 65 | 550 | R010 | Solo voto | voto < 4 |
| 66 | 540 | R003 | Solo voto | voto ≥ 9 e voto < 9,5 |
| 67 | 530 | R035 | Mete (tiri alle stelle) | mete = 5 |
| 68 | 520 | R015 | Gol | gol = 5 |
| 69 | 510 | R025 | Assist | assist = 5 |
| 70 | 505 | R042 | Autogol | autogol = 2 |
| 71 | 500 | R052 | Rigori sbagliati | rigori sbagliati = 2 |
| 72 | 490 | R004 | Solo voto | voto ≥ 8,5 e voto < 9 |
| 73 | 485 | R046 | Autogol | autogol ≥ 1 e gol ≥ 2 |
| 74 | 480 | R038 | Mete (tiri alle stelle) | mete ≥ 3 e mete > gol |
| 75 | 475 | R055 | Rigori sbagliati | rigori sbagliati ≥ 1 e assist ≥ 2 |
| 76 | 470 | R014 | Gol | gol = 4 |
| 77 | 460 | R034 | Mete (tiri alle stelle) | mete = 4 |
| 78 | 450 | R024 | Assist | assist = 4 |
| 79 | 440 | R028 | Assist | assist ≥ 2 e gol = 0 |
| 80 | 430 | R013 | Gol | gol = 3 |
| 81 | 410 | R054 | Rigori sbagliati | rigori sbagliati = 1 e gol = 0 |
| 82 | 405 | R045 | Autogol | autogol = 1 e gol = 1 |
| 83 | 400 | R023 | Assist | assist = 3 |
| 84 | 390 | R033 | Mete (tiri alle stelle) | mete = 3 |
| 85 | 380 | R072 | Combinazioni | gol = 0 e assist = 0 e mete = 0 e autogol = 0 e rigori sbagliati = 0 e voto < 6 |
| 86 | 370 | R037 | Mete (tiri alle stelle) | mete ≥ 2 e gol = 0 |
| 87 | 360 | R005 | Solo voto | voto ≥ 8 e voto < 8,5 |
| 88 | 350 | R009 | Solo voto | voto ≥ 4 e voto < 5 |
| 89 | 300 | R061 | Combinazioni | gol = 1 e assist = 1 |
| 90 | 280 | R041 | Autogol | autogol = 1 |
| 91 | 270 | R051 | Rigori sbagliati | rigori sbagliati = 1 |
| 92 | 260 | R012 | Gol | gol = 2 |
| 93 | 240 | R022 | Assist | assist = 2 |
| 94 | 230 | R032 | Mete (tiri alle stelle) | mete = 2 |
| 95 | 130 | R011 | Gol | gol = 1 |
| 96 | 125 | R031 | Mete (tiri alle stelle) | mete = 1 |
| 97 | 120 | R021 | Assist | assist = 1 |
| 98 | 110 | R008 | Solo voto | voto ≥ 5 e voto < 6 |
| 99 | 100 | R006 | Solo voto | voto ≥ 7 e voto < 8 |
| 100 | 90 | R007 | Solo voto | voto ≥ 6 e voto < 7 |

## 7. Catalogo completo: 100 regole, 420 titoli e descrizioni

Ordinato per numero di regola. Tra parentesi la priorità. Nelle fasce di voto (R001–R010) il primo testo di ogni esito è quello principale; i 4 «extra» si usano per evitare doppioni nella stessa partita (o un titolo già avuto nelle ultime 3 partite).

### Solo voto

#### R001 — voto = 10 (priorità 570)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Dio del Calcetto** | Dio riposò il settimo giorno. Lui invece si è presentato al campo a dispensare lezioni. |
| 🏆 Vittoria (extra) | **L'Essere Supremo** | Dieci pieno e vittoria. Al prossimo calcetto gli prepariamo l'altare a bordo campo. |
| 🏆 Vittoria (extra) | **Il Messia** | Cammina sulle acque, moltiplica i palloni e vince. Gli apostoli si limitano a guardare. |
| 🏆 Vittoria (extra) | **Perfezione Assoluta** | Dieci in pagella e vittoria in tasca. Più di così si chiama fantascienza. |
| 🏆 Vittoria (extra) | **Il Re Sole** | Dieci e vittoria. Lo Stato è lui, il campo pure, gli avversari sono sudditi. |
| 💀 Sconfitta | **Il Dio Senza Regno** | Dieci in pagella, zero gloria collettiva. Nemmeno l'Onnipotente riesce a vincere con questi apostoli. |
| 💀 Sconfitta (extra) | **Il Messia Crocifisso** | Gioca da dieci e perde. Tradito dai suoi stessi apostoli, come da copione. |
| 💀 Sconfitta (extra) | **Il Re Senza Esercito** | Dieci in pagella e sconfitta. Ha combattuto da solo mentre il resto della truppa disertava. |
| 💀 Sconfitta (extra) | **La Perfezione Sprecata** | Un dieci buttato via in una sconfitta. Come servire caviale a chi voleva patatine. |
| 💀 Sconfitta (extra) | **Il Genio Incatenato** | Prestazione perfetta, risultato da galera. I compagni gli hanno legato le caviglie. |
| 🤝 Pareggio | **Il Dio del Pareggio** | Dieci in pagella e niente vittoria. Anche i miracoli hanno un limite contrattuale. |
| 🤝 Pareggio (extra) | **Il Messia a Metà** | Dieci in pagella, mezzo miracolo. L'acqua è diventata vino, ma solo un bicchiere. |
| 🤝 Pareggio (extra) | **La Perfezione in Pari** | Gioca perfetto e pareggia. La matematica del calcetto resta un mistero irrisolto. |
| 🤝 Pareggio (extra) | **Il Re in Coabitazione** | Dieci e pareggio: regna da sovrano, ma divide il trono con gli avversari. |
| 🤝 Pareggio (extra) | **Il Dieci Senza Lode** | Voto massimo, risultato minimo sindacale. Per la lode mancava solo la vittoria. |

#### R002 — voto ≥ 9,5 e voto < 10 (priorità 560)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Marziano** | Un extraterrestre atterrato sul campo giusto per umiliare gli esseri umani. |
| 🏆 Vittoria (extra) | **Fuori Categoria** | Gioca in un altro campionato e vince pure in questo. Andrebbe iscritto con un handicap. |
| 🏆 Vittoria (extra) | **L'Extraterrestre** | Nove e mezzo e vittoria. Gli scienziati chiedono di poterlo studiare dopo la doccia. |
| 🏆 Vittoria (extra) | **Il Fuoriserie** | Una Ferrari parcheggiata tra le Panda. E ovviamente arriva prima al traguardo. |
| 🏆 Vittoria (extra) | **Lo Spettacolo** | Nove e mezzo e vittoria. Agli avversari andrebbe fatto pagare il biglietto. |
| 💀 Sconfitta | **Il Marziano Abbandonato** | Arriva da Marte, gioca da fenomeno e torna a casa sconfitto. Houston, abbiamo una squadra. |
| 💀 Sconfitta (extra) | **Il Fuoriserie in Panne** | Una Ferrari tra le Panda, e perde lo stesso. Il problema era il resto della carovana. |
| 💀 Sconfitta (extra) | **L'Extraterrestre Respinto** | Atterra da campione, riparte sconfitto. La Terra non ha meritato la sua visita. |
| 💀 Sconfitta (extra) | **Lo Spettacolo Senza Applausi** | Nove e mezzo e sconfitta. Il pubblico esce dal teatro con il muso lungo. |
| 💀 Sconfitta (extra) | **Il Talento Solitario** | Gioca da nove e mezzo in una squadra da quattro. La somma non torna. |
| 🤝 Pareggio | **L'Alieno in Stallo** | Prestazione extraterrestre, risultato terribilmente terrestre. Ripartisce la gloria a metà. |
| 🤝 Pareggio (extra) | **Il Fuoriserie in Coda** | Motore da Ferrari, risultato da tangenziale all'ora di punta: tutti fermi in parità. |
| 🤝 Pareggio (extra) | **L'Extraterrestre Indeciso** | Prestazione aliena, risultato terrestre. Il contatto con gli umani finisce in pareggio. |
| 🤝 Pareggio (extra) | **Lo Spettacolo a Metà** | Nove e mezzo per uno spettacolo senza finale. Il secondo atto lo scriverà qualcun altro. |
| 🤝 Pareggio (extra) | **Fuori Categoria in Pari** | Gioca in un'altra categoria, ma il tabellone lo riporta tra i comuni mortali. |

#### R003 — voto ≥ 9 e voto < 9,5 (priorità 540)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Fenomeno** | Per una sera il gruppo WhatsApp ha avuto un giocatore di calcio vero. |
| 🏆 Vittoria (extra) | **Il Prescelto** | La profezia si avvera: nove in pagella e vittoria. Il gruppo WhatsApp lo venera. |
| 🏆 Vittoria (extra) | **Il Trascinatore** | Si carica la squadra sulle spalle e la porta alla vittoria. Fisioterapista già prenotato. |
| 🏆 Vittoria (extra) | **Lo Stato di Grazia** | Gli riesce tutto, perfino vincere. Stasera conviene che giochi anche al Superenalotto. |
| 🏆 Vittoria (extra) | **Il Campione Vero** | Nove in pagella e vittoria. Per una sera niente scuse, solo applausi. |
| 💀 Sconfitta | **Il Fenomeno Senza Trofeo** | Pagella da fenomeno, risultato da funerale. Il talento individuale non paga il conto della sconfitta. |
| 💀 Sconfitta (extra) | **Il Prescelto Tradito** | La profezia diceva nove in pagella. Purtroppo non diceva niente sul risultato. |
| 💀 Sconfitta (extra) | **Il Trascinatore Stremato** | Si carica la squadra sulle spalle, ma pesava troppo. Sconfitta ed ernia. |
| 💀 Sconfitta (extra) | **Lo Stato di Grazia Inutile** | Gli riesce tutto tranne vincere. La grazia, evidentemente, era solo personale. |
| 💀 Sconfitta (extra) | **Il Campione Abbandonato** | Nove in pagella e sconfitta. I compagni hanno preferito non disturbarlo. |
| 🤝 Pareggio | **Il Fenomeno a Metà** | Gioca da fenomeno, ma il tabellone si rifiuta di partecipare alla festa. |
| 🤝 Pareggio (extra) | **Il Prescelto in Attesa** | Nove in pagella e pareggio. La profezia si completerà alla prossima puntata. |
| 🤝 Pareggio (extra) | **Il Trascinatore a Mezzo Servizio** | Trascina la squadra fino a metà strada. Poi il pareggio gli tira il freno. |
| 🤝 Pareggio (extra) | **Lo Stato di Grazia Sospeso** | Gioca da nove, ma il tabellone resta in equilibrio. La grazia arriva a rate. |
| 🤝 Pareggio (extra) | **Il Campione Pareggiato** | Nove in pagella e un punto a testa. Il talento chiede gli straordinari. |

#### R004 — voto ≥ 8,5 e voto < 9 (priorità 490)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Illegale** | Prestazione sospetta. Al prossimo calcetto si presenti direttamente con la provetta dell'antidoping. |
| 🏆 Vittoria (extra) | **Il Galáctico** | Prestazione da Real Madrid e vittoria. Florentino Pérez ha già chiesto il suo numero. |
| 🏆 Vittoria (extra) | **Il Doping Naturale** | Corre, lotta, vince. L'unico additivo dichiarato è la birra del dopopartita. |
| 🏆 Vittoria (extra) | **Il Capitano** | Otto e mezzo e vittoria. La fascia gliela cuciamo direttamente sul braccio. |
| 🏆 Vittoria (extra) | **L'Uomo Partita** | Otto e mezzo e vittoria. Il premio è una pacca sulla spalla, e basta. |
| 💀 Sconfitta | **Illegale ma Inutile** | Una pagella quasi illegale per una vittoria completamente inesistente. Il crimine non paga. |
| 💀 Sconfitta (extra) | **Il Galáctico in Prestito** | Gioca da Real Madrid in una squadra da Serie D. Il prestito non verrà rinnovato. |
| 💀 Sconfitta (extra) | **Il Capitano Affondato** | Otto e mezzo e sconfitta. Il capitano lascia la nave per ultimo, infatti affonda. |
| 💀 Sconfitta (extra) | **L'Uomo della Partita Sbagliata** | Merita il premio, ma nella partita sbagliata. La sconfitta se la intestano i compagni. |
| 💀 Sconfitta (extra) | **Il Doping Sprecato** | Prestazione dopata, risultato depresso. Tanta energia buttata nel cesso. |
| 🤝 Pareggio | **Illegale con la Condizionale** | Gran partita, ma nessuna vittoria. La gloria resta agli arresti domiciliari. |
| 🤝 Pareggio (extra) | **Il Galáctico del Pareggio** | Prestazione da Real Madrid, risultato da amichevole estiva. Un punto e tanti rimpianti. |
| 🤝 Pareggio (extra) | **Il Capitano a Metà** | Otto e mezzo e pareggio. Guida la nave, ma il porto resta lontano. |
| 🤝 Pareggio (extra) | **L'Uomo Mezza Partita** | Gioca da uomo partita, ma finisce pari. Premio dimezzato. |
| 🤝 Pareggio (extra) | **Il Doping in Prova** | Prestazione sospetta, risultato innocente. L'antidoping archivia il caso con un pareggio. |

#### R005 — voto ≥ 8 e voto < 8,5 (priorità 360)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Fuoriclasse** | Finalmente un fuoriclasse in mezzo a gente che normalmente litiga per la quota del campo. |
| 🏆 Vittoria (extra) | **L'Imperatore** | Otto in pagella e vittoria. Pollice in su per lui, in giù per gli avversari. |
| 🏆 Vittoria (extra) | **Il Lusso** | Un giocatore da otto in un calcetto da quaranta euro. Un lusso che ci concediamo raramente. |
| 🏆 Vittoria (extra) | **Il Titolare Fisso** | Otto e vittoria. Al prossimo sorteggio le squadre litigheranno per averlo. |
| 🏆 Vittoria (extra) | **La Certezza** | Otto e vittoria. In un mondo di incertezze, almeno lui si presenta. |
| 💀 Sconfitta | **Il Fuoriclasse dei Perdenti** | Ottima pagella, pessimo finale. Fa il fenomeno nel film sbagliato. |
| 💀 Sconfitta (extra) | **L'Imperatore Deposto** | Otto in pagella, ma l'impero crolla lo stesso. I barbari hanno vinto. |
| 💀 Sconfitta (extra) | **Il Lusso Inutile** | Un giocatore da otto in una squadra da sconfitta. Come un Rolex su una tuta sporca. |
| 💀 Sconfitta (extra) | **Il Titolare Senza Squadra** | Otto in pagella e sconfitta. Lui c'era, gli altri erano in pausa caffè. |
| 💀 Sconfitta (extra) | **La Certezza Tradita** | Lui garantisce l'otto, la squadra garantisce la sconfitta. Patti chiari, delusione lunga. |
| 🤝 Pareggio | **Il Fuoriclasse Sospeso** | Prestazione da fuoriclasse, festeggiamenti da rimandare alla prossima occasione. |
| 🤝 Pareggio (extra) | **L'Imperatore in Tregua** | Otto in pagella e pareggio. L'impero resta in piedi, ma niente trionfo. |
| 🤝 Pareggio (extra) | **Il Lusso a Rate** | Prestazione di lusso, risultato a rate. Il saldo alla prossima partita. |
| 🤝 Pareggio (extra) | **Il Titolare del Pareggio** | Otto in pagella e un punto. Lui merita di più, la squadra no. |
| 🤝 Pareggio (extra) | **La Certezza a Metà** | Lui l'otto lo porta sempre. La vittoria, stavolta, l'ha dimenticata a casa. |

#### R006 — voto ≥ 7 e voto < 8 (priorità 100)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Professionista** | Fa il suo lavoro e vince. L'unico professionista che paga per andare a lavorare. |
| 🏆 Vittoria (extra) | **Garanzia di Qualità** | Sette pieno e vittoria. Prodotto controllato, nessun difetto di fabbrica. |
| 🏆 Vittoria (extra) | **L'Impiegato del Mese** | Fa il suo, timbra il cartellino e vince. La foto in bacheca è meritata. |
| 🏆 Vittoria (extra) | **Il Soldato** | Esegue gli ordini senza fiatare e porta a casa la vittoria. Medaglia al valore. |
| 🏆 Vittoria (extra) | **Il Mediano** | Lavoro sporco, voto pulito e vittoria. Ligabue gli ha dedicato una canzone senza saperlo. |
| 💀 Sconfitta | **Il Professionista Senza Premio** | Buona pagella, nessun premio di produzione. La società ha chiuso in perdita. |
| 💀 Sconfitta (extra) | **Garanzia Scaduta** | Il suo sette lo porta, ma la squadra perde. La garanzia non copre i compagni. |
| 💀 Sconfitta (extra) | **L'Impiegato Sottopagato** | Buona prestazione, nessuna promozione. La sconfitta gli taglia pure la tredicesima. |
| 💀 Sconfitta (extra) | **Il Soldato Semplice** | Combatte bene, ma la guerra è persa. Rientra in caserma a testa bassa. |
| 💀 Sconfitta (extra) | **Il Mediano Sconfitto** | Lavoro sporco fatto per bene, ma la sconfitta lo lascia senza applausi. |
| 🤝 Pareggio | **Il Professionista in Standby** | Buon lavoro, ma niente premio vittoria. Il sindacato prende nota. |
| 🤝 Pareggio (extra) | **Garanzia Limitata** | Il sette c'è, la vittoria no. La garanzia copre solo metà del danno. |
| 🤝 Pareggio (extra) | **L'Impiegato Part-Time** | Fa bene il suo lavoro, ma porta a casa solo mezza giornata. |
| 🤝 Pareggio (extra) | **Il Soldato in Trincea** | Buona prestazione e pareggio. La guerra di posizione continua. |
| 🤝 Pareggio (extra) | **Il Mediano del Pareggio** | Corre, recupera, si sacrifica. E alla fine si divide pure la posta. |

#### R007 — voto ≥ 6 e voto < 7 (priorità 90)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Minimo Sindacale** | Timbra, prende la sufficienza e vince. La produttività minima ha finalmente dato i suoi frutti. |
| 🏆 Vittoria (extra) | **Il Compitino** | Fa il compito senza errori gravi e vince. La maestra mette un sei e un sorrisetto. |
| 🏆 Vittoria (extra) | **Il Gregario** | Pedala dietro ai capitani e taglia il traguardo con la squadra vincente. |
| 🏆 Vittoria (extra) | **Il Sei Politico** | Sufficienza garantita e vittoria. Il sindacato è soddisfatto, il resto pure. |
| 🏆 Vittoria (extra) | **L'Onesto Lavoratore** | Niente lampi, niente disastri, una vittoria. L'Italia che si alza presto la mattina. |
| 💀 Sconfitta | **Il Compitino Bocciato** | Fa il minimo indispensabile. Peccato che il minimo non bastasse a evitare la sconfitta. |
| 💀 Sconfitta (extra) | **Il Gregario Staccato** | Pedala, fatica, si arrangia. Ma il gruppo arriva al traguardo sconfitto. |
| 💀 Sconfitta (extra) | **Il Sei Politico Inutile** | Sufficienza strappata, partita persa. Il sei, da solo, non salva nessuno. |
| 💀 Sconfitta (extra) | **L'Onesto Lavoratore Licenziato** | Fa onestamente il suo, ma l'azienda fallisce lo stesso. Cassa integrazione sportiva. |
| 💀 Sconfitta (extra) | **La Comparsa Sconfitta** | Sufficienza da comparsa in un film che finisce male. Nei titoli di coda c'è, ma piccolo. |
| 🤝 Pareggio | **Il Sei da Condominio** | Sufficienza e pareggio: nessuno si lamenta, nessuno organizza una festa. |
| 🤝 Pareggio (extra) | **Il Compitino in Pari** | Fa il compito, prende sei, pareggia. Nessuno lo sgrida, nessuno lo premia. |
| 🤝 Pareggio (extra) | **Il Gregario in Gruppo** | Arriva in mezzo al gruppo, come il risultato. Né maglia rosa né maglia nera. |
| 🤝 Pareggio (extra) | **Il Sei Politico in Pari** | Sufficienza e pareggio: la politica del compromesso applicata al calcetto. |
| 🤝 Pareggio (extra) | **L'Onesto Lavoratore in Pari** | Fa il suo turno senza infamia e senza lode. Il bilancio chiude in pareggio. |

#### R008 — voto ≥ 5 e voto < 6 (priorità 110)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Passeggero di Prima Classe** | Prestazione insufficiente, viaggio vincente. La squadra gli ha pagato pure il biglietto. |
| 🏆 Vittoria (extra) | **Il Vorrei ma Non Posso** | Ci prova, non ci riesce, ma vince lo stesso. Merito degli altri, ovviamente. |
| 🏆 Vittoria (extra) | **L'Autostoppista** | Insufficiente, ma sale sulla macchina giusta. Il passaggio verso la vittoria è gratis. |
| 🏆 Vittoria (extra) | **Il Raccomandato** | Pagella sotto il sei e vittoria in tasca. Conosce le persone giuste. |
| 🏆 Vittoria (extra) | **Il Salvato dai Compagni** | Una prestazione da rimandato salvata da una squadra che ha deciso di adottarlo. |
| 💀 Sconfitta | **Rimandato a Settembre** | Nemmeno una raccomandazione del presidente gli avrebbe salvato pagella e risultato. |
| 💀 Sconfitta (extra) | **Il Tentativo Fallito** | Ci prova, non ci riesce e perde. Almeno è stato coerente fino alla fine. |
| 💀 Sconfitta (extra) | **L'Autostoppista Abbandonato** | Insufficiente e senza passaggio. Resta a piedi in mezzo alla sconfitta. |
| 💀 Sconfitta (extra) | **Il Bocciato** | Insufficiente e sconfitto. Il consiglio di classe non ha avuto pietà. |
| 💀 Sconfitta (extra) | **Il Debito Formativo** | Insufficiente e sconfitto. A settembre porta calcio, pazienza e un po' di fiato. |
| 🤝 Pareggio | **Il Rimandato con un Punto** | Insufficiente, ma il pareggio gli evita almeno il funerale sportivo. |
| 🤝 Pareggio (extra) | **Il Quasi Sufficiente** | Manca poco al sei e poco alla vittoria. Una serata tutta al condizionale. |
| 🤝 Pareggio (extra) | **L'Autostoppista a Metà Strada** | Insufficiente, ma qualcuno lo porta fino al pareggio. Poi lo scarica. |
| 🤝 Pareggio (extra) | **Il Bocciato con Riserva** | Insufficiente, ma il pareggio gli concede l'esame di riparazione. |
| 🤝 Pareggio (extra) | **Il Debito Dimezzato** | Prestazione da recuperare, ma il punto in classifica gli sconta metà del debito. |

#### R009 — voto ≥ 4 e voto < 5 (priorità 350)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Cono Fortunato** | Vince nonostante una prestazione da cono arancione. Persino l'attrezzatura è salita sul carro. |
| 🏆 Vittoria (extra) | **Il Passeggero** | Pagella da quattro e vittoria. Ha viaggiato comodo sul pullman dei compagni. |
| 🏆 Vittoria (extra) | **Il Turista** | Visita il campo, scatta due foto e torna a casa con la vittoria. Bella vacanza. |
| 🏆 Vittoria (extra) | **Il Peso Morto Vincente** | I compagni lo portano in spalla fino alla vittoria. Il massaggio alla schiena lo offre lui. |
| 🏆 Vittoria (extra) | **Il Biglietto della Lotteria** | Gioca male, vince lo stesso. Stasera gratta e vinci: la fortuna è dalla sua. |
| 💀 Sconfitta | **Il Cono Arancione** | A Decathlon costa meno. E probabilmente avrebbe fatto una figura di merda più economica. |
| 💀 Sconfitta (extra) | **Il Turista Smarrito** | Gira per il campo senza meta. Alla fine trova solo la sconfitta. |
| 💀 Sconfitta (extra) | **Il Peso Morto** | Quattro in pagella e sconfitta. I compagni chiedono il rimborso del bagaglio extra. |
| 💀 Sconfitta (extra) | **La Zavorra** | La mongolfiera della squadra non si alza. Indovinate chi era il sacco di sabbia. |
| 💀 Sconfitta (extra) | **Il Biglietto Perdente** | Gioca male e perde. Nemmeno la fortuna ha voluto puntare su di lui. |
| 🤝 Pareggio | **Il Birillo del Pareggio** | Il risultato resta in equilibrio, il suo rendimento invece cade miseramente. |
| 🤝 Pareggio (extra) | **Il Turista del Pareggio** | Passeggia per il campo e porta a casa un punto. Souvenir modesto. |
| 🤝 Pareggio (extra) | **Il Peso Morto in Equilibrio** | Pagella da zavorra, ma la bilancia resta in pari. Miracolo della fisica. |
| 🤝 Pareggio (extra) | **La Zavorra Leggera** | Prestazione pesante, risultato leggero. Il pareggio lo tiene a galla. |
| 🤝 Pareggio (extra) | **Il Biglietto Rimborsato** | Gioca male, non vince, non perde. La lotteria gli restituisce la puntata. |

#### R010 — voto < 4 (priorità 550)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Miracolo dei Compagni** | La squadra vince nonostante una pagella che andrebbe smaltita come rifiuto speciale. |
| 🏆 Vittoria (extra) | **Il Disastro Graziato** | Pagella da incidente nucleare, ma la squadra vince. I compagni gli hanno fatto da sarcofago. |
| 🏆 Vittoria (extra) | **Il Fantasma Fortunato** | Sotto il quattro e vittoria. Nessuno lo ha visto, tutti hanno festeggiato. |
| 🏆 Vittoria (extra) | **Il Sabotaggio Fallito** | Fa di tutto per far perdere la squadra, ma i compagni vincono lo stesso. |
| 🏆 Vittoria (extra) | **Il Bonus Malus** | Sotto il quattro in pagella. La vittoria gli abbassa comunque la classe di rischio. |
| 💀 Sconfitta | **Errore 404** | Giocatore non trovato. Prestazione non trovata. Vittoria non trovata. Riavviare tutto. |
| 💀 Sconfitta (extra) | **Il Disastro Nucleare** | Chernobyl aveva più controllo. Pagella radioattiva e sconfitta inevitabile. |
| 💀 Sconfitta (extra) | **Il Fantasma dell'Opera** | Sotto il quattro e sconfitta. Si è sentito solo cantare, purtroppo stonato. |
| 💀 Sconfitta (extra) | **Il Sabotatore** | Pagella sotto il quattro e sconfitta. Gli avversari gli devono almeno una birra. |
| 💀 Sconfitta (extra) | **Lo Schermo Blu** | Il sistema si è bloccato al calcio d'inizio. Riavvio necessario, sconfitta inclusa. |
| 🤝 Pareggio | **Il Disastro in Equilibrio** | Il pareggio è l'unica cosa che impedisce a questa pagella di diventare materiale da obitorio. |
| 🤝 Pareggio (extra) | **Il Disastro Contenuto** | Pagella da catastrofe, ma il pareggio limita i danni. La protezione civile ringrazia. |
| 🤝 Pareggio (extra) | **Il Fantasma del Pareggio** | Sotto il quattro, ma la squadra non perde. Lo spirito aleggia senza fare danni. |
| 🤝 Pareggio (extra) | **Il Sabotaggio a Metà** | Pagella da sabotatore, risultato in pari. Il piano è riuscito solo a metà. |
| 🤝 Pareggio (extra) | **Lo Schermo Blu in Pausa** | Il sistema si blocca, ma la partita finisce pari. Salvataggio automatico riuscito. |

### Gol

#### R011 — gol = 1 (priorità 130)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Unico Colpo** | Una botta e via. Almeno stavolta è riuscito a concludere dalla parte vincente. |
| 💀 Sconfitta | **Il Gol di Consolazione** | La mette dentro una volta. Il risultato finale gli sbatte comunque la porta in faccia. |
| 🤝 Pareggio | **One Shot a Metà** | Una botta e nessuna conquista definitiva. La serata finisce in parità. |

#### R012 — gol = 2 (priorità 260)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Doppietta Espresso** | Due botte e vittoria. Rocco avrebbe apprezzato la produttività. |
| 💀 Sconfitta | **Doppietta a Vuoto** | Due volte dentro, zero soddisfazione finale. Una serata che prometteva decisamente meglio. |
| 🤝 Pareggio | **Doppia Penetrazione Incompiuta** | Due gol, nessun vincitore. Tanto lavoro e l'orgasmo sportivo rimane in sospeso. |

#### R013 — gol = 3 (priorità 430)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Tripletta Imperiale** | Tre reti e vittoria. Finalmente una tripletta che non riguarda le birre ordinate al bar. |
| 💀 Sconfitta | **Il Tridente Spuntato** | Tre gol e sconfitta. Anche il tridente di Poseidone con questa squadra sarebbe diventato una forchetta. |
| 🤝 Pareggio | **Il Tris Senza Padrone** | Tre gol e un pareggio. Il trono resta vacante. |

#### R014 — gol = 4 (priorità 470)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Poker d'Assi** | Quattro gol e vittoria. Gli avversari hanno pagato per sedersi al tavolo sbagliato. |
| 💀 Sconfitta | **Poker Senza Incasso** | Quattro gol e sconfitta. Vince le carte, perde pure le mutande. |
| 🤝 Pareggio | **Poker con Divisione** | Quattro gol, ma il piatto rimane diviso. Il banco non paga nessuno. |

#### R015 — gol = 5 (priorità 520)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La Manita** | Cinque gol e vittoria. Una mano finalmente utilizzata per qualcosa di produttivo. |
| 💀 Sconfitta | **Cinque Sberle al Vento** | Cinque gol e comunque perde. La sesta sberla gliela rifila il tabellone. |
| 🤝 Pareggio | **La Manita a Metà** | Cinque gol per spartirsi il risultato. Una mano intera, mezzo sorriso. |

#### R016 — gol = 6 (priorità 580)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Cannoniere** | Sei gol e vittoria. Finalmente qualcuno sa utilizzare il proprio cannone. |
| 💀 Sconfitta | **Il Cannoniere Senza Vittoria** | Sei colpi a segno e perde comunque. Il reparto offensivo chiede spiegazioni al resto dell'esercito. |
| 🤝 Pareggio | **L'Artiglieria in Tregua** | Sei gol e nessun vincitore. Dopo tutto quel casino, hanno firmato un armistizio. |

#### R017 — gol = 7 (priorità 630)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Bombardiere** | Sette gol e vittoria. La difesa avversaria è diventata un sito archeologico. |
| 💀 Sconfitta | **Il Bombardiere Abbattuto** | Sette gol non bastano. Il suo bombardamento calcistico termina con un atterraggio di merda. |
| 🤝 Pareggio | **Sette Colpi di Tregua** | Sette gol e pareggio. Un fuoco d'artificio che non incorona nessuno. |

#### R018 — gol ≥ 8 (priorità 700)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La Fabbrica dei Gol** | Produzione industriale di reti e vittoria. L'unico stabilimento che non ha bisogno della cassa integrazione. |
| 💀 Sconfitta | **La Fabbrica in Fallimento** | Produce gol a ciclo continuo e chiude comunque in perdita. L'economia del calcetto fa schifo. |
| 🤝 Pareggio | **La Fabbrica in Bilancio** | Gol prodotti in quantità industriale, risultato in perfetto equilibrio. Nessun dividendo da distribuire. |

#### R019 — gol ≥ 3 e voto ≥ 8,5 (priorità 680)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Haaland di Periferia** | Haaland nel tabellino, quaranta euro di campo nella dichiarazione dei redditi. |
| 💀 Sconfitta | **Haaland dei Poveri** | Segna da Haaland e perde da squadra del dopolavoro. Nemmeno Manchester può salvarlo. |
| 🤝 Pareggio | **Haaland con il Freno** | Segna da fuoriclasse, ma il pareggio gli nega la parte migliore della sceneggiatura. |

#### R020 — gol ≥ 2 e voto < 6 (priorità 620)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Bomber Tollerato** | Segna più volte, prende un'insufficienza e vince. La squadra ha deciso di sopportarlo. |
| 💀 Sconfitta | **Il Bomber Incompreso** | Segna più volte, prende un’insufficienza e perde. Una tripla figura di merda difficilmente replicabile. |
| 🤝 Pareggio | **Gol Senza Gloria** | Le reti arrivano, la sufficienza no. Il pareggio completa il pacchetto della mediocrità. |

### Assist

#### R021 — assist = 1 (priorità 120)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Cameriere** | Serve un assist e vince. Ovviamente nessuno gli lascia la mancia. |
| 💀 Sconfitta | **Il Cameriere Licenziato** | Serve un gol sul piatto, ma il conto della sconfitta resta sul tavolo. |
| 🤝 Pareggio | **Il Cameriere del Conto Separato** | Un assist e un pareggio. Si divide il conto senza lasciare la mancia. |

#### R022 — assist = 2 (priorità 240)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Postino** | Due consegne vincenti. Poste Italiane dovrebbe mandarlo a fare formazione ai dipendenti. |
| 💀 Sconfitta | **Il Postino del Fallimento** | Due assist recapitati correttamente. La vittoria invece risulta dispersa nel centro smistamento. |
| 🤝 Pareggio | **Il Corriere a Destinazione Incerta** | Due consegne completate, ma il risultato resta in giacenza. |

#### R023 — assist = 3 (priorità 400)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Babbo Natale** | Tre regali e vittoria. A gente che probabilmente non meritava nemmeno il carbone. |
| 💀 Sconfitta | **Babbo Natale Derubato** | Regala tre assist e riceve una sconfitta. Persino le renne gli avrebbero dato più soddisfazioni. |
| 🤝 Pareggio | **Il Natale Senza Cenone** | Tre regali, nessuna festa. Almeno il pareggio non rovina completamente le vacanze. |

#### R024 — assist = 4 (priorità 450)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Amazon Prime** | Quattro consegne vincenti. Bezos gli ha già offerto un contratto senza pause bagno. |
| 💀 Sconfitta | **Amazon Resi** | Quattro assist consegnati, vittoria restituita al mittente. Il servizio clienti non risponde. |
| 🤝 Pareggio | **Amazon Standard** | Quattro assist consegnati. La vittoria risulta ancora in consegna. |

#### R025 — assist = 5 (priorità 510)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Generoso** | Cinque volte fa godere gli altri e porta a casa la vittoria. Un altruismo fuori moda. |
| 💀 Sconfitta | **Il Generoso Fregato** | Fa godere gli altri cinque volte e torna a casa sconfitto. Una serata senza lieto fine. |
| 🤝 Pareggio | **L'Ufficio Regali in Pausa** | Cinque assist distribuiti. La festa finale viene rinviata a data da destinarsi. |

#### R026 — assist ≥ 6 (priorità 600)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Re degli Assist** | Fa segnare pure gente che normalmente non centrerebbe la tazza del cesso. E vince. |
| 💀 Sconfitta | **Il Re Senza Sudditi** | Distribuisce assist a raffica e perde. Il regno non merita nemmeno la pensione del sovrano. |
| 🤝 Pareggio | **Il Re Senza Corona** | Assist da monarchia assoluta, risultato da coalizione di governo. Nessuno conquista il trono. |

#### R027 — assist ≥ 3 e voto ≥ 8 (priorità 650)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Direttore d'Orchestra** | Dirige un'orchestra di scarponi e riesce persino a farle vincere il concerto. |
| 💀 Sconfitta | **Il Regista del Flop** | Dirige un capolavoro individuale, ma il film della squadra finisce direttamente nel cestino. |
| 🤝 Pareggio | **Il Concerto Interrotto** | Ottimi assist e pagella, ma l'orchestra chiude senza l'accordo finale. |

#### R028 — assist ≥ 2 e gol = 0 (priorità 440)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Gol lo Fai Tu** | Fa il lavoro sporco e lascia agli altri il piacere di metterla dentro. Almeno vince. |
| 💀 Sconfitta | **L'Altruista Inculato** | Fa godere tutti tranne sé stesso. Il risultato finale non gli concede nemmeno la mancia. |
| 🤝 Pareggio | **Il Donatore a Fondo Perduto** | Regala assist senza segnare. Il pareggio gli restituisce solo una parte della soddisfazione. |

#### R029 — assist ≥ 4 e voto ≥ 8,5 (priorità 690)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Pirlo del Quartiere** | Andrea Pirlo, ma con meno Champions League e più debiti al bar. |
| 💀 Sconfitta | **Pirlo Senza Milan** | Assist da Pirlo, risultato da dopolavoro. Il progetto tattico fallisce all'ultimo bilancio. |
| 🤝 Pareggio | **Il Geometra Senza Collaudo** | Disegna assist e prende un votone, ma l'opera non supera il collaudo della vittoria. |

#### R030 — assist ≥ 3 e voto < 6 (priorità 610)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Servo della Gleba** | Fa segnare i padroni, prende un'insufficienza e viene trascinato alla festa della vittoria. |
| 💀 Sconfitta | **Il Santo Donatore Fregato** | Dona assist, riceve insufficienza e sconfitta. La prossima volta vada direttamente all'AVIS. |
| 🤝 Pareggio | **Il Benefattore Bocciato** | Tanti assist, pagella insufficiente e pareggio. La beneficenza non dà diritto a detrazioni sportive. |

### Mete (tiri alle stelle)

#### R031 — mete = 1 (priorità 125)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Rugbista Vincente** | Sbaglia sport per un istante, ma almeno sceglie la squadra giusta. |
| 💀 Sconfitta | **Cambio di Sport** | Una meta e una sconfitta. La federazione del rugby potrebbe essere la sua ultima speranza. |
| 🤝 Pareggio | **Il Rugbista Neutrale** | Una meta e un pareggio. Nel dubbio, non ha vinto in nessuno dei due sport. |

#### R032 — mete = 2 (priorità 230)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Pilota di Droni** | Due voli non autorizzati. Per fortuna il resto della squadra ha ottenuto il permesso di vincere. |
| 💀 Sconfitta | **Il Lanciatore di Aquiloni** | Due palloni in cielo e una sconfitta. La prossima volta portasse direttamente lo spago. |
| 🤝 Pareggio | **Il Pilota in Attesa** | Due voli completati, risultato fermo sulla pista. La torre di controllo non autorizza la vittoria. |

#### R033 — mete = 3 (priorità 390)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Terrore dei Piccioni** | Tre mete e una vittoria. Gli unici sconfitti oltre agli avversari sono i piccioni. |
| 💀 Sconfitta | **Contraerea Sconfitta** | Tre palloni intercettati dai radar, zero soddisfazione finale. Almeno il cielo è stato impegnato. |
| 🤝 Pareggio | **Il Piccione Diplomatico** | Tre mete e un pareggio. I piccioni sono gli unici ad aver davvero perso qualcosa. |

#### R034 — mete = 4 (priorità 460)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **SpaceX** | Quattro lanci riusciti. I compagni hanno pensato a quella piccola formalità chiamata vincere. |
| 💀 Sconfitta | **Il Lanciatore Orbitale** | Quattro palloni dispersi nello spazio. La vittoria dev'essere in orbita con loro. |
| 🤝 Pareggio | **SpaceX in Orbita** | Quattro lanci e un risultato bloccato in orbita. Nessun atterraggio sul pianeta Vittoria. |

#### R035 — mete = 5 (priorità 530)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La NASA del Carro** | Cinque missioni spaziali e una vittoria gentilmente fornita dal controllo a terra. |
| 💀 Sconfitta | **Il Programma Apollo Fallito** | Cinque lanci verso la Luna e nessuna vittoria. Houston chiede indietro i finanziamenti. |
| 🤝 Pareggio | **La NASA in Tregua** | Cinque lanci spaziali e pareggio. Gli astronauti almeno hanno avuto una serata movimentata. |

#### R036 — mete ≥ 6 (priorità 670)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Agenzia Spaziale** | Spara palloni nello spazio mentre i compagni vincono sulla Terra. Ognuno ha le proprie competenze. |
| 💀 Sconfitta | **Houston, Abbiamo un Problema** | Il problema non sono i satelliti. È quel coglione che continua a calciare mentre la squadra perde. |
| 🤝 Pareggio | **Missione Senza Atterraggio** | Sei o più lanci e nessun vincitore. La missione resta sospesa nello spazio. |

#### R037 — mete ≥ 2 e gol = 0 (priorità 370)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Cecchino Bendato Graziato** | La porta resta un mistero, ma i compagni gli evitano una serata completamente di merda. |
| 💀 Sconfitta | **Il Mirino Difettoso** | Non trova il buco, non segna e perde. Una serata da dimenticare anche fuori dal campo. |
| 🤝 Pareggio | **Il Cecchino in Bianco** | Non segna, accumula mete e pareggia. Almeno non deve pagare anche il conto della sconfitta. |

#### R038 — mete ≥ 3 e mete > gol (priorità 480)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Re del Sei Nazioni** | Più mete che gol, ma porta a casa la vittoria calcistica. Un equivoco interdisciplinare. |
| 💀 Sconfitta | **Il Calciatore di Rugby** | Più mete che gol e una sconfitta. Forse il campo sbagliato era proprio questo. |
| 🤝 Pareggio | **Il Sei Nazioni in Parità** | Più mete che gol. Il risultato del rugby non è pervenuto, quello del calcetto è un pareggio. |

#### R039 — mete ≥ 3 e voto < 6 (priorità 640)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Geometra Ubriaco Fortunato** | Traiettorie da sambuca, pagella insufficiente e vittoria. I compagni meritano almeno una bevuta offerta. |
| 💀 Sconfitta | **Il Geometra Ubriaco** | Tre o più mete, insufficienza e sconfitta. La geometria ha sporto denuncia per diffamazione. |
| 🤝 Pareggio | **Il Dirottatore in Tregua** | Devia palloni verso destinazioni sconosciute e prende un'insufficienza. Il pareggio gli concede una tregua. |

#### R040 — mete ≥ 3 e voto ≥ 8 (priorità 635)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Artista dell'Imprecisione** | Spara palloni in cielo, prende un votone e vince. Evidentemente il surrealismo paga. |
| 💀 Sconfitta | **Il Genio Incompreso delle Mete** | Spedisce palloni sulla Luna, prende un votone e perde. La critica d'arte non assegna punti. |
| 🤝 Pareggio | **Il Surrealista del Pareggio** | Numerose mete, gran pagella e pareggio. L'arte contemporanea resta difficile da interpretare. |

### Autogol

#### R041 — autogol = 1 (priorità 280)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Cavallo di Troia Graziato** | Regala un autogol agli avversari, ma i compagni gli evitano il processo per alto tradimento. |
| 💀 Sconfitta | **L'Agente Infiltrato** | Un autogol e una sconfitta. La squadra avversaria gli deve ancora consegnare la busta. |
| 🤝 Pareggio | **Il Cavallo di Troia in Libertà** | Un autogol, un pareggio. Il processo sportivo si chiude con la condizionale. |

#### R042 — autogol = 2 (priorità 505)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Doppio Agente Perdonato** | Due autogol e vittoria. Nemmeno la CIA avrebbe organizzato un sabotaggio così inefficace. |
| 💀 Sconfitta | **Il Doppio Agente** | Due autogol e una sconfitta. Il nome è Bond, James Coglion. |
| 🤝 Pareggio | **L'Agente della Tregua** | Due missioni per gli avversari, ma nessun vincitore. Lo spionaggio finisce in nulla di fatto. |

#### R043 — autogol = 3 (priorità 660)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Traditore Impunito** | Tre autogol e riesce comunque a festeggiare. Giuda almeno aveva avuto la decenza di cambiare compagnia. |
| 💀 Sconfitta | **Il Bomber Avversario** | Tre gol nella porta sbagliata. Dopo la sconfitta può chiedere direttamente il tesseramento agli altri. |
| 🤝 Pareggio | **Il Giuda del Pareggio** | Tre autogol e nessun vincitore. Trenta denari buttati per un risultato diplomatico. |

#### R044 — autogol ≥ 4 (priorità 760)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Sabotatore Fallito** | Quattro o più autogol e non riesce nemmeno a impedire la vittoria. Fallisce pure come sabotatore. |
| 💀 Sconfitta | **Il Nemico Interno** | Con un compagno che segna così tanto contro di te, avere avversari diventa una spesa superflua. |
| 🤝 Pareggio | **Il Sabotatore in Bilico** | Quattro o più autogol, ma nessuna squadra prevale. Nemmeno il sabotaggio riesce a essere risolutivo. |

#### R045 — autogol = 1 e gol = 1 (priorità 405)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Giano Bifronte Vincente** | Un gol di qua e uno di là. Almeno festeggia con la maglietta giusta. |
| 💀 Sconfitta | **Gol a Doppio Senso** | Segna da entrambe le parti e perde. Basta che entri, evidentemente non basta. |
| 🤝 Pareggio | **Il Giano Bifronte Neutrale** | Un gol a testa e un pareggio. Imparzialità calcistica portata al suo massimo splendore. |

#### R046 — autogol ≥ 1 e gol ≥ 2 (priorità 485)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Bomber Indifferenziato** | Segna in entrambe le porte e vince. La raccolta differenziata rimane un optional. |
| 💀 Sconfitta | **Basta che Entri** | La mette dentro ovunque, ma il tabellone gli ricorda che il buco giusto conta parecchio. |
| 🤝 Pareggio | **Il Bomber a Porte Aperte** | Segna da entrambe le parti e pareggia. Nessuna porta può rivendicare l'esclusiva. |

#### R047 — autogol ≥ 1 e gol = 0 e assist = 0 (priorità 595)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Compagno Sbagliato Fortunato** | Nessun gol o assist, almeno un autogol e vittoria. Offre da bere fino a nuovo ordine. |
| 💀 Sconfitta | **Il Dodicesimo Avversario** | Nessun gol o assist per i suoi, regali per gli altri e sconfitta. Un affarone. |
| 🤝 Pareggio | **Il Socio degli Avversari** | Contributi positivi assenti, autogol presenti. Il pareggio gli evita il recesso immediato dal contratto. |

#### R048 — autogol > gol e autogol ≥ 2 (priorità 710)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Fuoco Amico Sterile** | Colpisce soprattutto la propria porta, ma la squadra vince comunque. Sabotaggio bocciato. |
| 💀 Sconfitta | **L'Autolesionista** | Più autogol che gol e una sconfitta. Con amici del genere non servono nemici. |
| 🤝 Pareggio | **Il Fuoco Amico in Tregua** | Più autogol che gol, risultato in parità. L'armistizio gli risparmia il tribunale militare. |

#### R049 — autogol ≥ 1 e voto < 5 (priorità 730)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Disastro Ambulante Perdonato** | Autogol, pagella di merda e vittoria. La squadra ha fatto da protezione civile. |
| 💀 Sconfitta | **La Catastrofe** | Autogol, pagella di merda e sconfitta. Richiesto lo stato di calamità calcistica. |
| 🤝 Pareggio | **La Catastrofe Contenuta** | Autogol e grave insufficienza. Il pareggio contiene i danni, non li cancella. |

#### R050 — autogol ≥ 1 e voto ≥ 8 (priorità 615)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Peccatore Redento** | Pecca con un autogol, prende un votone e vince. Accesso diretto al Paradiso. |
| 💀 Sconfitta | **L'Errore Non Perdonato** | Gran pagella nonostante l'autogol, ma la squadra perde. Il confessionale rimane aperto. |
| 🤝 Pareggio | **Il Peccatore in Purgatorio** | Autogol e pagella ottima, ma niente vittoria. Il Paradiso resta in lista d'attesa. |

### Rigori sbagliati

#### R051 — rigori sbagliati = 1 (priorità 270)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Dischetto Graziato** | Pallone fermo, rigore fallito, figura di merda. Per fortuna la squadra vince. |
| 💀 Sconfitta | **Il Dischetto Maledetto** | Un pallone fermo e riesce comunque a fare una figura di merda. La sconfitta completa l'opera. |
| 🤝 Pareggio | **Il Dischetto in Sospeso** | Sbaglia il rigore e pareggia. La prossima volta riprovi a metterla dentro. |

#### R052 — rigori sbagliati = 2 (priorità 500)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Recidivo Fortunato** | Due rigori sbagliati e vittoria. Ringrazi i compagni, il portiere avversario ha già avuto abbastanza regali. |
| 💀 Sconfitta | **Il Recidivo** | Il primo poteva essere sfortuna. Il secondo e la sconfitta confermano che il problema sei tu. |
| 🤝 Pareggio | **Il Recidivo con la Condizionale** | Due rigori buttati e un pareggio. Il giudice sportivo sospende la pena, non il giudizio. |

#### R053 — rigori sbagliati ≥ 3 (priorità 665)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Rigore Proibito Graziato** | Tre o più rigori sbagliati e vince comunque. Chi glieli fa tirare merita un'indagine parlamentare. |
| 💀 Sconfitta | **Il Nemico del Dischetto** | Dopo tutti quei rigori sbagliati e la sconfitta, il dischetto ha ottenuto un'ordinanza restrittiva. |
| 🤝 Pareggio | **Il Dischetto in Sciopero** | Almeno tre rigori falliti e pareggio. Il dischetto chiede ufficialmente un cambio di mestiere. |

#### R054 — rigori sbagliati = 1 e gol = 0 (priorità 410)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Baggio '94 con il Carro** | Sbaglia come Baggio, non segna e festeggia comunque. Gli altri gli hanno evitato Pasadena. |
| 💀 Sconfitta | **Baggio '94** | Baggio almeno giocava una finale mondiale. Tu hai perso dopo questa figura davanti a dieci disperati. |
| 🤝 Pareggio | **Pasadena in Condominio** | Un rigore fallito, zero gol e pareggio. Il dramma mondiale si riduce a una riunione condominiale. |

#### R055 — rigori sbagliati ≥ 1 e assist ≥ 2 (priorità 475)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Rigore di Beneficenza** | Regala assist ai compagni e una gioia al portiere avversario. Per fortuna festeggia dalla parte giusta. |
| 💀 Sconfitta | **Il Donatore di Occasioni** | Fa godere compagni e portiere avversario. Alla fine a rimanere a bocca asciutta è lui. |
| 🤝 Pareggio | **Il Benefattore del Dischetto** | Assist per i compagni, rigori per gli altri e pareggio. Una beneficenza perfettamente bilanciata. |

#### R056 — rigori sbagliati ≥ 1 e voto < 5 (priorità 725)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Braccino Corto Fortunato** | Quando deve metterla dentro non gli funziona più niente. Almeno i compagni hanno concluso la serata. |
| 💀 Sconfitta | **Il Braccino Corto** | Quando deve metterla dentro, non funziona più niente. Rigore, pagella e risultato confermano la diagnosi. |
| 🤝 Pareggio | **Il Dischetto di Cristallo** | Rigore fallito e pagella fragile come un'erezione dopo sei birre. Il pareggio evita il peggio. |

#### R057 — rigori sbagliati ≥ 1 e gol ≥ 3 (priorità 655)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Bomber Perdonato** | Tre o più gol e vittoria. Può permettersi il lusso di essere un coglione dal dischetto. |
| 💀 Sconfitta | **Il Bomber Senza Assoluzione** | Segna parecchio, sbaglia dal dischetto e perde. Quel rigore continua a presentare il conto. |
| 🤝 Pareggio | **Il Rigore Senza Finale** | Tanti gol, almeno un rigore sbagliato e pareggio. Il lieto fine è rimasto sul dischetto. |

#### R058 — rigori sbagliati ≥ 2 e voto < 6 (priorità 715)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Crollo del Dischetto Graziato** | Rigori falliti e insufficienza. La vittoria è arrivata nonostante la sua personale festa della coglionaggine. |
| 💀 Sconfitta | **Il Crollo del Dischetto** | Rigori falliti, insufficienza e sconfitta. La prostata calcistica ha ceduto definitivamente. |
| 🤝 Pareggio | **La Pressione Atmosferica** | Rigori sbagliati e insufficienza. Il pareggio è l'unico tappo rimasto alla bottiglia di spumante. |

#### R059 — rigori sbagliati ≥ 1 e mete ≥ 3 (priorità 605)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Penalista Spaziale Graziato** | Tra rigori e mete finanzia la NASA. I compagni finanziano la sua vittoria. |
| 💀 Sconfitta | **Il Rigore sulla Luna** | Rigori falliti, mete e sconfitta. La NASA ringrazia, la squadra decisamente meno. |
| 🤝 Pareggio | **Il Penalista in Orbita** | Rigori falliti e palloni dispersi. Il pareggio resta l'unico oggetto ancora visibile sulla Terra. |

#### R060 — rigori sbagliati ≥ 1 e voto ≥ 8 (priorità 625)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Rigore Assolto** | Sbaglia dal dischetto, prende un votone e vince. Il tribunale calcistico lo dichiara innocente. |
| 💀 Sconfitta | **Il Rigore Non Assolto** | Ottima pagella, rigore fallito e sconfitta. L'avvocato del tabellone non ha concesso sconti. |
| 🤝 Pareggio | **Il Colpevole con la Condizionale** | Gran pagella nonostante il rigore sbagliato. Il pareggio sospende il processo fino alla prossima partita. |

### Combinazioni

#### R061 — gol = 1 e assist = 1 (priorità 300)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Tuttofare** | Segna, fa segnare e vince. Probabilmente sa pure montare un armadio IKEA senza bestemmiare. |
| 💀 Sconfitta | **Il Coltellino Spuntato** | Un gol e un assist, ma perde. Aveva tutti gli attrezzi tranne quello per riparare la squadra. |
| 🤝 Pareggio | **Il Coltellino Svizzero in Folle** | Un gol e un assist. Due attrezzi funzionanti, nessuno capace di sbloccare il pareggio. |

#### R062 — gol ≥ 2 e assist ≥ 2 (priorità 720)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Maestro** | Segna, fa segnare e vince. Lezione gratuita per un gruppo che pagherebbe volentieri per imparare. |
| 💀 Sconfitta | **Il Maestro Bocciato** | Insegna calcio, segna e fa segnare, ma perde. La commissione esaminatrice era evidentemente composta dai compagni. |
| 🤝 Pareggio | **Il Maestro Senza Diploma** | Gol e assist in quantità, ma niente vittoria. La commissione rimanda il verdetto. |

#### R063 — gol ≥ 3 e assist ≥ 3 (priorità 850)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Dominatore** | Domina la partita senza frustino, manette o altri accessori. Gol, assist e vittoria fanno tutto da soli. |
| 💀 Sconfitta | **Il Dominatore Senza Regno** | Segna, fa segnare e perde comunque. Un dominatore che ha dimenticato la parola di sicurezza. |
| 🤝 Pareggio | **Il Padrone di Mezzo Campo** | Gol e assist a raffica, ma la proprietà del risultato rimane condivisa. |

#### R064 — gol + assist ≥ 8 (priorità 880)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Imprenditore del Gol** | Fatturato offensivo da multinazionale e vittoria. Gli altri possono tranquillamente chiedergli un aumento. |
| 💀 Sconfitta | **L'Amministratore del Fallimento** | Gol e assist da multinazionale, risultato da liquidazione giudiziaria. L'unico dividendo è una sconfitta. |
| 🤝 Pareggio | **Il Monopolista Senza Maggioranza** | Monopolizza gol e assist, ma non il risultato. L'antitrust del calcetto impone la divisione. |

#### R065 — gol ≥ 3 e mete = 0 e autogol = 0 e rigori sbagliati = 0 (priorità 790)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Precisione Tedesca** | Segna, evita cazzate e vince. Praticamente l'opposto di un cantiere autostradale italiano. |
| 💀 Sconfitta | **La Precisione Inutile** | Segna senza errori registrati, ma perde. Il progetto era perfetto, l'impresa appaltatrice un disastro. |
| 🤝 Pareggio | **Il Perfettino senza Premio** | Tanti gol, nessun errore registrato e pareggio. La perfezione non includeva il risultato. |

#### R066 — gol ≥ 2 e mete = 0 e rigori sbagliati = 0 e voto ≥ 8 (priorità 745)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Chirurgo** | La mette dentro più volte, niente mete o rigori falliti, votone e vittoria. Intervento riuscito. |
| 💀 Sconfitta | **Il Chirurgo Senza Lieto Fine** | Segna con precisione, prende un votone e perde. Il paziente collettivo non ha superato l'intervento. |
| 🤝 Pareggio | **Il Chirurgo in Osservazione** | Gol, precisione e gran pagella. Il paziente rimane stabile, il risultato pure. |

#### R067 — voto ≥ 7,5 e gol = 0 e assist = 0 e autogol = 0 e mete = 0 e rigori sbagliati = 0 (priorità 575)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Muro di Berlino** | Non segna, non fa assist, non combina cazzate, prende un votone e vince. Una rarità antropologica. |
| 💀 Sconfitta | **Il Muro di Berlino Caduto** | Nessun errore registrato e ottima pagella. Peccato che il muro sia caduto proprio dal lato del risultato. |
| 🤝 Pareggio | **La Fortezza in Tregua** | Statistiche ferme, ottima pagella e pareggio. La fortezza resiste, ma non conquista territori. |

#### R068 — voto ≥ 8,5 e gol = 0 e assist = 0 e autogol = 0 e mete = 0 e rigori sbagliati = 0 (priorità 695)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Eroe Silenzioso** | Non segna, non fa assist e prende un votone nella vittoria. Il silenzio ha finalmente reso qualcosa. |
| 💀 Sconfitta | **L'Eroe Senza Finale** | Nessun evento registrato, pagella stellare e sconfitta. Un film d'autore che finisce senza applausi. |
| 🤝 Pareggio | **Il Lavoratore Invisibile** | Nessuna traccia statistica, pagella stellare e pareggio. Una prestazione da dipendente pubblico in giornata di grazia. |

#### R069 — gol + assist ≥ 5 e voto ≥ 9 (priorità 900)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Supereroe** | Numeri da supereroe, votone e vittoria. Gli altri almeno gli comprino il mantello. |
| 💀 Sconfitta | **Il Supereroe Senza Poteri Collettivi** | Gol, assist o entrambi, pagella stellare e sconfitta. Nemmeno il mantello copre una figura di merda collettiva. |
| 🤝 Pareggio | **L'Avenger in Tregua** | Prestazione da supereroe, risultato da episodio interlocutorio. Il cattivo finale è rimandato. |

#### R070 — gol ≥ 3 e assist ≥ 3 e voto ≥ 9 e mete = 0 e autogol = 0 e rigori sbagliati = 0 (priorità 1000)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Cheat Code** | Gol, assist, pagella stellare, zero errori registrati e vittoria. Qualcuno gli controlli il joystick. |
| 💀 Sconfitta | **Il Giocatore Definitivo nel Film Sbagliato** | Fa praticamente tutto bene e perde comunque. Un capolavoro individuale proiettato al funerale della squadra. |
| 🤝 Pareggio | **Il Cheat Code Senza Finale** | Gol, assist, pagella stellare, zero errori registrati. Il gioco però si blocca sulla schermata del pareggio. |

#### R071 — gol = 0 e assist = 0 e voto < 5 (priorità 590)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Fantasma sul Carro** | Niente gol, niente assist, pagella di merda e vittoria. Ha infestato il carro dei vincitori. |
| 💀 Sconfitta | **Il Fantasma** | Niente gol, niente assist, sconfitta. L'unica prova della sua esistenza è una pagella di merda. |
| 🤝 Pareggio | **Il Fantasma in Tregua** | Nessun contributo offensivo positivo, grave insufficienza. Il pareggio gli evita l'esorcismo completo. |

#### R072 — gol = 0 e assist = 0 e mete = 0 e autogol = 0 e rigori sbagliati = 0 e voto < 6 (priorità 380)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'NPC Vincente** | Nessun evento, insufficienza e vittoria. Il personaggio non giocante ha completato la missione grazie agli altri. |
| 💀 Sconfitta | **L'NPC** | Nessun evento, insufficienza e sconfitta. Intelligenza artificiale sviluppata nel 1998 e mai aggiornata. |
| 🤝 Pareggio | **Il Figurante in Parità** | Nessun evento, insufficienza e pareggio. Ha interpretato magistralmente l'albero nella recita scolastica. |

#### R073 — gol = 0 e assist = 0 e mete ≥ 2 e voto < 6 (priorità 600)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La Modalità Aereo Fortunata** | Scollegato dal gioco, connesso all'aeroporto e trascinato alla vittoria. Il volo è pagato dai compagni. |
| 💀 Sconfitta | **La Modalità Aereo** | Zero gol e assist, mete, insufficienza e sconfitta. L'unico collegamento riuscito è quello con l'aeroporto. |
| 🤝 Pareggio | **Il Wi-Fi Senza Internet** | Connesso al campo, non funziona un cazzo. Il pareggio è l'unico pacchetto dati arrivato a destinazione. |

#### R074 — autogol ≥ 1 e rigori sbagliati ≥ 1 (priorità 805)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Pacchetto Disastro Graziato** | Autogol e rigore fallito, ma vittoria. Due figure di merda coperte dalla garanzia dei compagni. |
| 💀 Sconfitta | **Il Pacchetto Disastro** | Autogol, rigore fallito e sconfitta. Due figure di merda con consegna gratuita del risultato. |
| 🤝 Pareggio | **La Combo in Sospeso** | Autogol e rigore sbagliato. Il pareggio gli risparmia il terzo articolo del pacchetto disastro. |

#### R075 — autogol ≥ 1 e rigori sbagliati ≥ 1 e mete ≥ 1 (priorità 940)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Triplete Graziato** | Autogol, meta, rigore fallito e vittoria. Mourinho non approverebbe, i compagni pretendono da bere. |
| 💀 Sconfitta | **Il Triplete al Contrario** | Autogol, meta e rigore fallito, poi la sconfitta. Tre sacramenti della coglionaggine con benedizione finale. |
| 🤝 Pareggio | **Il Tris con la Condizionale** | Autogol, meta, rigore fallito e pareggio. Il tribunale sospende la pena per insufficienza di prove collettive. |

#### R076 — gol ≥ 1 e assist ≥ 1 e mete ≥ 1 e autogol ≥ 1 (priorità 820)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Artista del Caos** | Fa segnare tutti, spedisce palloni nello spazio e vince. Il surrealismo ha conquistato il calcetto. |
| 💀 Sconfitta | **L'Artista del Disastro** | Fa segnare tutti, compresi gli avversari, e perde. Il museo dell'orrore calcistico ha una nuova opera. |
| 🤝 Pareggio | **L'Imprevedibile in Equilibrio** | Gol, assist, mete e autogol. Il pareggio è l'unica cosa ordinata di questa serata. |

#### R077 — gol ≥ 1 e assist ≥ 1 e mete ≥ 1 e autogol ≥ 1 e rigori sbagliati ≥ 1 (priorità 990)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Bingo Vincente** | Riempie tutte le caselle statistiche e vince. Almeno stavolta la schedina di cazzate è risultata vincente. |
| 💀 Sconfitta | **Il Bingo dei Disgraziati** | Completa tutte le statistiche e perde. Ha fatto tombola con un cartellone di figure di merda. |
| 🤝 Pareggio | **La Tombola Senza Premio** | Tutte le caselle riempite e nessun vincitore. Il premio è rimasto nelle mutande del banco. |

#### R078 — mete + autogol + rigori sbagliati ≥ 4 e gol + assist = 0 (priorità 890)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Re Mida al Contrario Graziato** | Trasforma ogni evento registrato in merda, ma i compagni riescono comunque a ricavarne una vittoria. |
| 💀 Sconfitta | **Il Re Mida al Contrario** | Re Mida trasformava tutto in oro. Lui ha sviluppato lo stesso talento con la merda, sconfitta inclusa. |
| 🤝 Pareggio | **Il Distruttore in Tregua** | Colleziona errori, niente gol o assist. Il pareggio impedisce al disastro di diventare una demolizione completa. |

#### R079 — gol + assist ≥ 4 e mete + autogol + rigori sbagliati ≥ 3 (priorità 930)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Genio e la Sregolatezza** | Alterna capolavori e cazzate, ma vince. Il gruppo ringrazia entrambe le personalità, soprattutto quella buona. |
| 💀 Sconfitta | **Dottor Jekyll e Mister Hyde** | Metà fuoriclasse, metà coglione. Stavolta la seconda metà festeggia con gli avversari. |
| 🤝 Pareggio | **Il Doppio Volto del Tabellino** | Gol e assist a braccetto con gli errori. Le due versioni calcistiche finiscono per annullarsi nel pareggio. |

#### R080 — mete + autogol + rigori sbagliati ≥ 5 e voto < 5 (priorità 970)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Apocalisse Sventata** | Errori a raffica e pagella da bonifica. I compagni vincono nonostante il quinto cavaliere dell'Apocalisse. |
| 💀 Sconfitta | **L'Apocalisse** | I quattro cavalieri dell'Apocalisse hanno visto errori, pagella e sconfitta. Gli hanno proposto di diventare il quinto. |
| 🤝 Pareggio | **Il Danno Collaterale Contenuto** | Errori a raffica e pagella disastrosa. Il pareggio è l'ultima barriera prima della dichiarazione di calamità. |

### Andamento recente

#### R081 — voto prec. < 5 e voto ≥ 8 (priorità 810)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Araba Fenice** | Risorge dalle ceneri della precedente figura di merda, prende un votone e festeggia la vittoria. |
| 💀 Sconfitta | **L'Araba Fenice con le Ali Bruciate** | Risorge con una gran pagella, ma perde. È uscito dal forno soltanto per rientrare dalla porta principale. |
| 🤝 Pareggio | **Il Risorto a Metà** | Torna tra i vivi con un votone. Il pareggio gli nega la celebrazione della resurrezione. |

#### R082 — voto - voto prec. ≥ 3 (priorità 750)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Dalle Stalle alle Stelle** | Un salto di almeno tre punti e una vittoria. Il concime della scorsa partita ha dato i suoi frutti. |
| 💀 Sconfitta | **La Rinascita Incompiuta** | Migliora di almeno tre punti e perde. La riabilitazione personale non ha salvato il reparto. |
| 🤝 Pareggio | **Dalle Stalle al Pianerottolo** | Sale di almeno tre punti, ma il pareggio gli impedisce di raggiungere le stelle. |

#### R083 — voto prec. - voto ≥ 3 (priorità 755)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Sovrano in Caduta Libera** | Perde almeno tre punti in pagella, ma vince. Il trono è stato tenuto in piedi dai sudditi. |
| 💀 Sconfitta | **Dalle Stelle alle Stalle** | Crolla di almeno tre punti e perde. Dalle stelle torna direttamente a concimare il terreno. |
| 🤝 Pareggio | **La Caduta dell'Impero Contenuta** | Crolla di almeno tre punti. Il pareggio evita il saccheggio definitivo del suo impero. |

#### R084 — voto > voto prec. e voto prec. > voto 2 partite fa e voto - voto 2 partite fa ≥ 1,5 (priorità 735)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Benjamin Button** | Migliora partita dopo partita, fino alla vittoria. L'unico processo inverso alla sua attaccatura dei capelli. |
| 💀 Sconfitta | **L'Evoluzione Senza Selezione Naturale** | Tre voti in crescita, ultima partita persa. Darwin avrebbe chiesto di ripetere l'esperimento con altri compagni. |
| 🤝 Pareggio | **L'Evoluzione in Standby** | Tre voti in crescita, ma il pareggio rallenta la conquista del prossimo stadio evolutivo. |

#### R085 — voto < voto prec. e voto prec. < voto 2 partite fa e voto 2 partite fa - voto ≥ 1,5 (priorità 740)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Declino sul Carro** | Scende in pagella da tre partite, ma stavolta vince. Il carro ha più motore di lui. |
| 💀 Sconfitta | **Il Declino** | Tre voti in discesa e una sconfitta. Ha intrapreso una carriera in caduta libera senza bisogno del paracadute. |
| 🤝 Pareggio | **La Parabola Discendente** | Continua a scendere, ma il pareggio fa da materasso. Purtroppo non è un trampolino. |

#### R086 — voto 4 partite fa disponibile e MIN(ultimi 5 voti) ≥ 6 e MAX(ultimi 5 voti) - MIN(ultimi 5 voti) ≤ 0,5 (priorità 565)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Orologio Svizzero** | Cinque pagelle regolari e una vittoria. Finalmente qualcosa di puntuale in questo gruppo di ritardatari cronici. |
| 💀 Sconfitta | **L'Orologio Svizzero Rotto dal Risultato** | Cinque pagelle regolari, ultima partita persa. L'orologio funziona, il resto del meccanismo è da buttare. |
| 🤝 Pareggio | **La Costante Matematica** | Cinque voti quasi identici e pareggio. Una costante che nemmeno il risultato vuole disturbare. |

#### R087 — voto 2 partite fa disponibile e zig-zag: tra 2 partite fa e la precedente il voto sale (o scende) di almeno 2 punti, poi fa il contrario di almeno 2 punti (priorità 785)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Le Montagne Russe Vincenti** | Sale e scende più del materasso di un motel. Stavolta almeno esce dal luna park vincitore. |
| 💀 Sconfitta | **L'Effetto Yo-Yo Sconfitto** | Un giorno fenomeno, quello dopo coglione. Oggi il tabellone aggiunge la sconfitta al movimento pendolare. |
| 🤝 Pareggio | **Il Luna Park in Tregua** | Oscilla violentemente tra una partita e l'altra. Il pareggio è la pausa per vomitare tra due giostre. |

#### R088 — voto 2 partite fa disponibile e MIN(ultimi 3 voti) ≥ 8 (priorità 800)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Terminator** | Tre votoni consecutivi e vittoria. Schwarzenegger almeno aveva la decenza di spegnersi tra un film e l'altro. |
| 💀 Sconfitta | **Il Terminator Senza Missione Compiuta** | Tre votoni consecutivi, ultima partita persa. La macchina funziona, il programma della squadra è scritto col culo. |
| 🤝 Pareggio | **La Macchina in Standby** | Tre votoni consecutivi. Il pareggio manda il Terminator in pausa caffè. |

#### R089 — voto 4 partite fa disponibile e MIN(ultimi 5 voti) ≥ 8 (priorità 910)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Immortale** | Cinque votoni consecutivi e vittoria. I compagni sperano almeno nella sua prossima reincarnazione calcisticamente meno fastidiosa. |
| 💀 Sconfitta | **L'Immortale Senza Corona** | Cinque votoni consecutivi e una sconfitta. L'immortalità non prevede la clausola di vittoria garantita. |
| 🤝 Pareggio | **Il Tiranno in Armistizio** | Cinque votoni consecutivi, ma oggi il risultato impone una tregua al suo dominio personale. |

#### R090 — voto 4 partite fa disponibile e MAX(ultimi 5 voti) < 6 (priorità 905)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La Crisi Infinita Graziata** | Cinque insufficienze consecutive e vittoria. Il salvataggio dei compagni costa più di quello delle banche. |
| 💀 Sconfitta | **La Crisi Infinita** | Cinque insufficienze consecutive e sconfitta. Nemmeno la Grecia durante la crisi economica aveva prospettive così pessimistiche. |
| 🤝 Pareggio | **Il Tunnel Senza Uscita** | Quinta insufficienza consecutiva e pareggio. La luce in fondo al tunnel è ancora un miraggio. |

### Confronto con la media storica

#### R091 — partite con voto ≥ 5 e media storica < 6 e voto ≥ 8 (priorità 815)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Miracolato** | Media insufficiente, votone e vittoria. Il Vaticano sta raccogliendo le testimonianze per la beatificazione. |
| 💀 Sconfitta | **Il Miracolato Senza Beatificazione** | Media insufficiente, votone e sconfitta. Il Vaticano riconosce il miracolo, ma rifiuta la canonizzazione della squadra. |
| 🤝 Pareggio | **Il Risveglio della Forza** | Dopo tanta mediocrità trova la spada laser. Peccato che il duello finisca in pareggio. |

#### R092 — partite con voto ≥ 5 e media storica ≥ 7,5 e voto < 5,5 (priorità 825)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Campione in Ferie sul Carro** | Media da campione, pagella da ferie e vittoria. Ha mandato i compagni a lavorare al posto suo. |
| 💀 Sconfitta | **Il Talento Sprecato** | Media da campione, pagella di merda e sconfitta. Stasera il talento aveva chiuso per inventario. |
| 🤝 Pareggio | **Il Campione in Ferie** | La reputazione è scesa in campo, il proprietario era all'open bar. Pareggio, almeno qualcuno ha lavorato. |

#### R093 — partite con voto ≥ 5 e voto - media storica ≥ 2 (priorità 705)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **L'Overperformer** | Supera la media di almeno due punti e vince. Qualcuno controlli che sia davvero lui. |
| 💀 Sconfitta | **L'Overperformer Senza Ricompensa** | Supera la media di almeno due punti, ma perde. Una promozione personale durante il fallimento aziendale. |
| 🤝 Pareggio | **Oltre Ogni Aspettativa** | Supera nettamente la propria media, ma il pareggio impedisce ai pronostici di diventare una festa. |

#### R094 — partite con voto ≥ 5 e media storica - voto ≥ 2 (priorità 706)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Talento in Versione Demo** | Rende molto meno del solito e vince. La versione completa del talento l'hanno fornita i compagni. |
| 💀 Sconfitta | **L'Underperformer** | Due o più punti sotto la media e sconfitta. La versione dimostrativa del talento non ha convinto nessuno. |
| 🤝 Pareggio | **L'Occasione Mancata** | Due o più punti sotto la media. Il pareggio conserva il risultato, non salva la reputazione. |

#### R095 — partite con voto ≥ 5 e media storica ≥ 7,5 e |voto-media storica| ≤ 0,25 (priorità 560)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La Solita Garanzia** | Mantiene l'ottima media e vince. Più affidabile di un preservativo, decisamente più divertente da vedere in azione. |
| 💀 Sconfitta | **La Garanzia Senza Rimborso** | Mantiene l'ottima media, ma perde. La garanzia copre il prodotto, non i coglioni che lo circondano. |
| 🤝 Pareggio | **Usato Sicuro** | Conferma l'ottimo rendimento e pareggia. Non sarà nuovo, ma funziona meglio di certi rottami. |

#### R096 — partite con voto ≥ 5 e media storica < 6 e |voto-media storica| ≤ 0,25 (priorità 555)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La Solita Minestra con Contorno** | Conferma il rendimento insufficiente e vince. Per fortuna il contorno era meglio della portata principale. |
| 💀 Sconfitta | **Il Mai Una Gioia** | Conferma la media insufficiente e perde. Cambia la data, ma il sapore della merda rimane quello. |
| 🤝 Pareggio | **La Solita Minestra** | Stesso rendimento insufficiente, pareggio. Il menù non cambia, almeno il conto non è salatissimo. |

#### R097 — media ultime 3 prec. disponibile e voto - media ultime 3 prec. ≥ 2 e voto ≥ 7,5 (priorità 770)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Turbo** | Accelera rispetto alle ultime tre partite e vince. Verificare che non abbia bevuto benzina al posto dell'acqua. |
| 💀 Sconfitta | **Il Turbo Senza Traguardo** | Accelera in pagella, ma perde. Motorino truccato, squadra col freno a mano tirato. |
| 🤝 Pareggio | **Il Cambio di Marcia** | Trova finalmente le marce alte, ma il pareggio lo lascia bloccato al semaforo. |

#### R098 — media ultime 3 prec. disponibile e media ultime 3 prec. - voto ≥ 2 e voto < 6 (priorità 775)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Motore Fuso Trainato** | Crolla rispetto alle ultime tre partite, ma vince. Il carro attrezzi dei compagni ha funzionato benissimo. |
| 💀 Sconfitta | **Il Motore Fuso** | Crollo rispetto al rendimento recente e sconfitta. Il meccanico consiglia direttamente la demolizione e il recupero dei pezzi. |
| 🤝 Pareggio | **La Retromarcia** | Arretra vistosamente in pagella. Il pareggio evita almeno di finire con il culo contro il muro. |

#### R099 — partite con voto ≥ 6 e media ultime 5 prec. disponibile e media ultime 5 prec. < 6,5 e voto ≥ 9 (priorità 915)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **Il Nuovo Re** | Dopo cinque partite mediocri, prende un votone e vince. Il trono stavolta non è quello del bagno. |
| 💀 Sconfitta | **Il Re Senza Regno** | Dalle pagelle mediocri a un votone, ma perde. Ha conquistato la corona di un regno già fallito. |
| 🤝 Pareggio | **L'Ascesa al Trono Interrotta** | Ribalta il rendimento recente con un votone. Il pareggio lascia la corona in deposito. |

#### R100 — partite con voto ≥ 6 e media ultime 5 prec. disponibile e media ultime 5 prec. ≥ 8,5 e media storica ≥ 8,5 e voto ≥ 9 (priorità 950)

| Esito | Titolo | Descrizione |
|---|---|---|
| 🏆 Vittoria | **La Leggenda del Calcetto** | Rendimento storico da leggenda, votone e vittoria. I nipoti saranno condannati ad ascoltare questa storia per sempre. |
| 💀 Sconfitta | **Il Pallone d'Oro Senza Coppa** | Media stellare, votone e sconfitta. Il lunedì deve comunque andare a lavorare, stavolta pure incazzato. |
| 🤝 Pareggio | **La Leggenda in Tregua** | Conferma standard da leggenda, ma pareggia. Il documentario sulla sua carriera salta la scena dei festeggiamenti. |
