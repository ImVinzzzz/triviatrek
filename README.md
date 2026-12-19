# 🖖 TRIVIA TREK
### Quiz Game — LCARS Interface

---

## DESCRIZIONE DEL GIOCO
**Trivia Trek** è un gioco a quiz interattivo a tema Star Trek, appositamente personalizzato per la ciurma degli **"Afrodisiaci"** a bordo della mitica *USS Afrodite*.

Il gioco si presenta con una splendida interfaccia in stile **LCARS** (l'iconico sistema operativo dei computer della Flotta Stellare), completa di effetti sonori e una colonna sonora orchestrale in sottofondo. I giocatori si sfidano a turni rispondendo a domande divise in categorie su un tabellone di gioco, accumulando punti o assegnando penalità agli avversari in caso di risposte errate, fino a decretare il vincitore finale. Nella Fase I ogni giocatore può inoltre contare su un **Jolly** che elimina una delle risposte sbagliate.

---

## STRUTTURA DEL PROGETTO

```
triviatrek/
├── index.html          ← Gioco principale
├── editor.html         ← Pannello admin (protetto da password)
├── style.css           ← Stile LCARS condiviso
├── script.js           ← Logica di gioco
├── editor.js           ← Logica editor domande
├── missions.js         ← Elenco missioni del menu iniziale
│
├── data/
│   └── quiz.json, giuliano.json, giuliano2.json, afrodite-2.json, topic1.json, topic2.json  ← Missioni (esportabili dall'editor)
│
├── vendor/                 ← Font e icone in locale (nessun CDN): Font Awesome 6.5.1 (solid) e font LCARS
│   ├── fontawesome/        ← css/ + webfonts/fa-solid-900.woff2
│   └── fonts/              ← Antonio, Orbitron, Share Tech (woff2, sottoinsieme latino)
│
├── img/
│   ├── logo.svg            ← Logo principale (usato nell'header E nella splash)
│   ├── fase2-logo.svg      ← Logo mostrato all'avvio della Fase II
│   ├── trofeo.png          ← Trofeo mostrato nella schermata finale (PNG trasparente 432×578)
│   ├── favicon.png         ← Favicon 32×32
│   ├── favicon.svg         ← Favicon SVG
│   └── apple-touch-icon.png← Favicon Apple 180×180
│
├── img_quiz/
│   ├── icone/              ← TUTTE le icone delle materie (una sola copia, condivisa)
│   │   ├── comando.svg, scienza.svg, tattica.svg, afrodite.svg, …
│   └── <nome-quiz>/        ← Solo le immagini delle domande di quel quiz (es. afrodite2/)
│
├── _archivio/              ← Immagini non più usate, solo in locale (escluso da Git e Vercel)
│
└── sfx/
    ├── intro.mp3           ← Audio schermata iniziale
    ├── theme.mp3           ← Musica di gioco (loop)
    ├── ok.mp3              ← Risposta corretta
    ├── wrong.mp3           ← Risposta errata
    └── winner.mp3          ← Schermata finale
```

---

## AVVIO (IMPORTANTE)

⚠️ **Il progetto richiede un server locale** per caricare i file JSON della cartella `data/` via `fetch()`.

```bash
# Opzione 1 — Node.js
npx serve .

# Opzione 2 — Python
python3 -m http.server 8080

# Poi apri: http://localhost:8080
```

---

## EDITOR DOMANDE

- Apri `editor.html`
- Password di accesso: chiedila a chi gestisce il progetto
- Carica il JSON della missione (da `data/`) con "CARICA JSON"; all'apertura l'editor carica `data/quiz.json`
- Modifica le domande nelle schede per materia
- **Card larga**: nelle impostazioni della materia la casella «Card larga: occupa tutta la riga del tabellone (3 colonne)» scrive `"wide": true` nel JSON (se la togli, il campo sparisce). Non compare per i Personal Topic, che non stanno sul tabellone di Fase I
- **Anteprima tabellone**: il pannello «ANTEPRIMA TABELLONE», sotto le schede delle materie, mostra la disposizione delle card di Fase I con la stessa griglia a 3 colonne del gioco, solo colore (gradiente) e icona, senza nomi (il nome si legge passando il mouse). Si aggiorna mentre modifichi colore, icona, tipo, ordine e «card larga»; indica anche quante materie e quante righe ci sono. La card della materia in modifica ha il bordo dorato e un clic su una card passa a quella materia. I Personal Topic (Fase II) non compaiono. Il pannello si chiude cliccando sull'intestazione
- Clicca **ESPORTA DATI** per scaricare il JSON aggiornato; l'editor lo scrive sempre nel formato ufficiale (vedi «Formato dei JSON»), anche se il file caricato era in un formato precedente
- Sostituisci il file nella cartella `data/` del progetto (le missioni nel menu sono elencate in `missions.js` con percorso `data/<nome>.json`)

---

## PERSONALIZZAZIONE

### Aggiungere immagini alle domande
Salva le immagini nella sottocartella del quiz, `img_quiz/<prefisso>/`, e inserisci il percorso nel campo "IMMAGINE" dell'editor
(es: `img_quiz/afrodite2/picard.jpg`). Il campo è opzionale. Il prefisso si imposta nell'editor ("Prefisso Cartella Immagini Domande"). Se in partita un'immagine non si carica (file mancante o link esterno rotto) viene semplicemente nascosta e la domanda resta giocabile.

### Menu missioni (`missions.js`)
L'elenco `MISSIONS` in `missions.js` alimenta il menu della schermata iniziale; **la prima voce è quella preselezionata**, quindi conviene tenere in cima la missione da giocare. Ogni voce è `{ name, file }` con `file` = `data/<nome>.json`. Oggi: `Topic - Dicembre 2026` (`topic2.json`, preselezionata), `Topic - Novembre 2026` (`topic1.json`), `Giuliano 2 - la Vendemmia`, `Giuliano`, `Afrodite 2` e, in fondo, `Generico (demo)` (`quiz.json`, domande segnaposto).

### Controlli in esportazione
Prima di scaricare il JSON l'editor controlla i dati e, se trova problemi, evidenzia in rosso i campi e spiega in un messaggio dove sono (materia e numero di domanda):

- **Bloccano l'esportazione**: nome della materia, icona, testo o immagine ancora «da personalizzare», **opzioni A/B/C vuote o lasciate come «Opzione A…»**, **punteggio vuoto o a zero**.
- **Avvisano ma si può esportare comunque** (compare una conferma): **due domande con lo stesso punteggio nella stessa materia**, **opzioni uguali tra loro** nella stessa domanda (la risposta giusta sarebbe ambigua; può essere voluto, per una battuta) e **Personal Topic senza sottotitolo** (in Fase II il titolo dell'argomento è il sottotitolo).
- **Corretto da solo**: se un file ha due materie con lo stesso `id` (l'id non si vede né si modifica nell'editor) il secondo diventa `<id>-2`, il terzo `<id>-3`, e così via.

Nel gioco ogni domanda si riconosce dalla materia e dalla sua posizione nella lista, non dal punteggio: due domande con lo stesso punteggio nella stessa materia funzionano, ciascuna col suo pulsante.

### Icone delle materie
Tutte le icone di categoria stanno in **`img_quiz/icone/`**, con un nome parlante e univoco (`comando.svg`, `tattica.svg`, `afrodite.svg`, …). Più quiz possono usare la stessa icona: nel JSON il percorso è sempre

```json
"icon": "img_quiz/icone/comando.svg"
```

Nell'editor il percorso di default di una nuova materia è `img_quiz/icone/<nome-materia>.svg` (es. "Cultura Generale" → `cultura-generale.svg`, "Qo'Nos" → `qo-nos.svg`); accanto al campo c'è l'anteprima, con bordo rosso tratteggiato se il file non esiste. Per usare un'icona esistente con un nome diverso dalla materia basta scrivere il percorso a mano (es. la materia "COMANDO E NAVIGAZIONE" usa `comando.svg`).
Consigliato: SVG monocromatici su sfondo trasparente (vengono resi in bianco sul tabellone).

### Colore delle materie
Nell'editor ogni materia ha **un solo colore base**: il pulsante "Colore Materia" apre una tendina con una griglia di quadretti precaricati (rosso Comando, teal Scienza, senape Tattica, arancio USS Afrodite, viola Trek-ology, blu Vulcano, verde Ferengi, ecc., presi dai JSON dei quiz) più un selettore per un colore personalizzato. Il colore scelto viene reso come **gradiente a 135°** nelle card del tabellone: per i colori della palette il gradiente è la coppia originale, per un colore personalizzato il tono di partenza è calcolato più scuro del colore base.

Nel JSON esportato la materia contiene sia il colore base sia il gradiente già calcolato (il gioco legge solo `gradient`, quindi i vecchi JSON restano compatibili):

```json
"color": "#e61e1e",
"gradient": ["#b42828", "#e61e1e"]
```

Per aggiungere un colore alla griglia basta una nuova riga nella costante `CATEGORY_PALETTE` di `editor.js`.

Icone disponibili: `afrodite`, `armi`, `breen`, `comando`, `cultura-generale`, `ferenginar`, `gossip`, `hot`, `il-dominio`, `ingegneria`, `medicina`, `mirror-mirror`, `navispaziali`, `qcontinuum`, `qo-nos`, `riskio`, `romulus`, `scienza`, `tattica`, `top-secret`, `trappolone-1`, `trappolone-2`, `vulcano`.

### Formato dei JSON
Tutti i file in `data/` seguono lo stesso formato, e l'editor lo scrive in esportazione:

- **Tipo della materia: solo `type`** (`normal`, `riskio`, `blind` o `personal`). Il vecchio flag booleano `isRiskio` non si usa più, né sulle materie né sulle domande (`script.js` lo capisce ancora, per aprire JSON molto vecchi).
- **Percorsi locali relativi alla radice del progetto**, senza `/` iniziale: `img_quiz/icone/comando.svg`, `img_quiz/afrodite2/picard.jpg`. Così il gioco funziona anche se pubblicato in una sottocartella. Gli URL esterni (`https://…`) restano com'erano.
- Nessun flag interno dell'editor: `isNew` non viene esportato.
- **Card larga: `"wide": true`** (facoltativo, solo sulle materie). La card occupa l'intera riga del tabellone: su desktop copre le 3 colonne, con icona e nome a sinistra e i pulsanti dei punti a destra; su tablet e telefono (2 colonne, o 1 sotto i 420 px) occupa tutta la larghezza con il layout normale. Senza il campo la card resta di una colonna. Nel `topic2.json` lo usa `trek-mas`. Nell'editor si attiva con la casella «Card larga» (vedi «Editor domande»); si può anche scrivere a mano nel JSON. Implementazione: classe `.cat-card-wide` in `style.css`, aggiunta da `buildCategoryCard()` in `script.js`.

Se carichi nell'editor un JSON in formato precedente (con `isRiskio`, percorsi con `/` iniziale o `isNew`), lo normalizza subito e lo esporta pulito. Alcune immagini della demo `quiz.json` sono condivise con `afrodite-2.json` (`img_quiz/afrodite2/`); le tre immagini solo sue stanno in `img_quiz/quiz/`.

### Font e icone in locale (`vendor/`)
Il gioco e l'editor non caricano più nulla da CDN o da Google Fonts: icone e caratteri sono nella cartella `vendor/` e vengono pubblicati insieme al resto del sito. Così l'aspetto non cambia se la rete è lenta o se un servizio esterno è irraggiungibile (e il gioco parte anche in una sala senza Internet, purché le immagini delle domande siano locali o già raggiungibili).

- **Icone**: Font Awesome Free 6.5.1, solo lo stile *solid* (l'unico usato): `vendor/fontawesome/css/fontawesome.min.css`, `solid.min.css` e `webfonts/fa-solid-900.woff2`. Tutte le icone *solid* della versione 6.5.1 sono disponibili per le prossime modifiche; per usare stili *regular* o *brands* vanno aggiunti i rispettivi file dal pacchetto npm `@fortawesome/fontawesome-free@6.5.1`.
- **Caratteri**: Antonio (400, 700), Orbitron (400, 700, 900) e Share Tech (400), dichiarati con `@font-face` in cima a `style.css` (`font-display: swap`). Sono i file `latin` dei pacchetti `@fontsource/*` 5.3.0: coprono lettere accentate italiane, apostrofi e virgolette tipografiche, trattini e puntini di sospensione. Simboli come ✓ ★ → non erano inclusi nemmeno nei font di Google e li disegna il font di riserva del dispositivo, come prima.
- **Licenze**: `vendor/fontawesome/LICENSE.txt` (icone CC BY 4.0, font SIL OFL 1.1, codice MIT) e `vendor/fonts/LICENSE-OFL.txt` (SIL OFL 1.1). Vanno lasciate nella cartella.

### Archivio delle immagini non usate
`_archivio/` (nella radice, **solo in locale**: è in `.gitignore` e `.vercelignore`, quindi non finisce su GitHub né su Vercel) contiene le immagini di `img_quiz/` che nessun JSON usa più, con lo stesso percorso di prima: per riusarne una basta rimetterla al suo posto (es. `_archivio/img_quiz/riker.jpg` → `img_quiz/riker.jpg`). Si può cancellare l'intera cartella quando vuoi.

### Cambiare il logo
Sostituisci `img/logo.svg` con il tuo logo. Viene usato sia nell'header fisso
che nella schermata splash ingrandito.

### Trofeo della schermata finale
Nella schermata **MISSIONE COMPLETATA** il trofeo `img/trofeo.png` compare a sinistra del box del vincitore e della classifica (su schermi stretti, sopra di essi). Sulla targhetta dorata, subito sotto il logo del quiz, viene scritta in automatico la **data stellare** della partita (es. `12611.19` per il 19 novembre 2026), calcolata con lo stesso formato della riga «DATA STELLARE» in alto: `1` + anno a 2 cifre + mese + `.` + giorno.

Per sostituire il trofeo basta sovrascrivere `img/trofeo.png`. Se la targhetta cambia posizione, regola `top` (e `font-size`) della classe `.go-trophy-date` in `style.css`: la scritta è posizionata in percentuale sull'altezza dell'immagine e scala con la sua larghezza.

### Aggiungere audio
Inserisci i file MP3 nella cartella `sfx/` con i nomi indicati sopra.
Senza i file audio il gioco funziona ugualmente (gli errori vengono soppressi).

### Caricamento di audio e immagini
Per non scaricare tutto subito (soprattutto da telefono), in `index.html` gli audio hanno `preload` diverso:
- `intro.mp3` (circa 1 MB) suona al primo tocco, quindi resta `preload="auto"`; anche `ok.mp3`, `wrong.mp3` ed `engage.mp3` (pochi KB) restano `auto` perché devono rispondere subito.
- `theme.mp3` e `winner.mp3` (circa 0,6-0,7 MB ciascuno) sono `preload="metadata"`: all'apertura della pagina si scarica solo l'intestazione. `script.js` li scarica per intero quando servono: `warmUpAudio(['theme'])` all'apertura della finestra dei giocatori, `warmUpAudio(['winner'])` all'avvio o alla ripresa della partita.
- L'immagine del trofeo (`img/trofeo.png`, circa 240 KB) ha `loading="lazy"` e viene precaricata all'avvio della partita (`warmUpTrophy()`).
- Risultato misurato: al caricamento della pagina arrivano circa 1,2 MB invece di circa 2,6 MB.
Se aggiungi un audio grosso che non serve subito, usa `preload="metadata"` e aggiungilo a `warmUpAudio()` nel punto in cui serve.

### Meta tag
`index.html` ha `description`, `application-name`, `apple-mobile-web-app-title`, `theme-color` (`#008080`), i tag Open Graph (`og:type`, `og:site_name`, `og:locale`, `og:title`, `og:description`, `og:url`) e `twitter:card` (`summary`). Non c'è `og:image`: se vuoi un'anteprima con immagine nei link condivisi, aggiungi `og:image` con un URL assoluto (per esempio `https://triviatrek.vercel.app/img/apple-touch-icon.png`). Se il dominio di Vercel cambia, aggiorna `og:url`. `editor.html` ha `description`, `theme-color` e `robots` con `noindex, nofollow`, così l'editor non compare nei motori di ricerca.

---

## REGOLE DI PUNTEGGIO

| Evento | Effetto |
|---|---|
| Risposta corretta | Giocatore di turno +N punti (N = valore domanda) |
| Risposta errata — Normale | Tutti gli **altri** giocatori +50 punti |
| Risposta errata — Riskio! | Il giocatore di turno -150 punti; tutti gli **altri** +250 punti |
| Risposta errata — Personal Topic | Nessuna penalità per il giocatore di turno; tutti gli **altri** +250 punti (indipendentemente dal valore della domanda) |
| Fase II — 4 risposte corrette su 4 nel proprio Personal Topic | Il titolare della card guadagna **+500 punti** di bonus (una sola volta) |

### Doppia conferma della risposta (Fase I e Fase II)
Per evitare clic accidentali, ogni risposta si dà in due tempi:

1. Il **primo clic** su una risposta la accende in **arancio** (classe `.selected`, `aria-pressed="true"`); i punti non vengono toccati.
2. Un clic su **un'altra risposta** accende quella nuova e spegne la prima.
3. Il **secondo clic sulla risposta arancione** la conferma: da lì si procede come sempre (verde/rosso, assegnazione dei punti, chiusura del popup, passaggio di turno).

Vale in tutte le tipologie (normale, Riskio, Blind, Personal Topic) e con i tasti `A`, `B`, `C` (due pressioni). Se il Jolly elimina la risposta evidenziata, l'arancio viene tolto. Implementazione: `onAnswerClick()` in `script.js` (la conferma chiama `handleAnswer()`); stile `.q-answer-btn.selected` in `style.css`.

### Jolly (solo Fase I)
Ogni giocatore ha a disposizione **un solo jolly per partita**, utilizzabile nella **Fase I** (se il quiz non prevede la Fase II, in tutta la partita).

- Nel popup della domanda, accanto all'indicazione del turno, c'è il pulsante **JOLLY** (icona `fa-bell-concierge`).
- Premendolo, il giocatore di turno **elimina a caso una delle due risposte sbagliate**: la risposta eliminata appare barrata e non è più selezionabile, quindi restano due sole opzioni (quella giusta e una sbagliata).
- Il pulsante è **attivo solo se il giocatore di turno non ha già usato il proprio jolly**; una volta usato resta disattivato per il resto della partita. Ogni giocatore ha il proprio jolly, indipendente da quello degli altri.
- Nella **barra dei punteggi** ogni giocatore mostra lo stato del proprio jolly: icona + etichetta "Jolly" nella versione desktop, solo icona nella versione mobile. Se il jolly è ancora disponibile l'indicatore è pieno, se è già stato usato diventa sbiadito e barrato.
- Il jolly va usato **prima** di rispondere e **non modifica i punteggi**: valgono le regole della tipologia di domanda (Normale, Riskio!, Blind, ecc.).
- Nella **Fase II** (Personal Topic) il pulsante non è disponibile.

Implementazione: il flag `jollyUsed` è salvato su ogni giocatore in `state.players` (`script.js`, funzioni `setupJoker()`, `updateJokerButton()` e `useJoker()`); il pulsante `#q-joker-btn` è in `index.html`; gli stili `.q-joker-btn`, `.q-answer-btn.eliminated` e `.joker-ind` (indicatore nella barra punteggi, aggiornato in `updatePlayerDisplays()`) sono in `style.css`.

### Categoria Blind (Punti Nascosti)
Le domande di tipo Blind nascondono il proprio valore reale con dei punti interrogativi sul tabellone e sul popup di gioco in base al loro ordine:
- Prima domanda: `?`
- Seconda domanda: `??`
- Terza domanda: `???`

La dinamica dei punteggi per la categoria Blind è la seguente:
- **Se la domanda ha un valore positivo (es. +250 punti)**:
  - **Risposta corretta**: Il giocatore di turno guadagna i punti della domanda (+250).
  - **Risposta errata**: Tutti gli **altri** giocatori guadagnano **+150 punti** fissi.
- **Se la domanda ha un valore negativo (es. -500 punti)**:
  - **Risposta corretta**: Il giocatore di turno perde i punti della domanda (-500).
  - **Risposta errata**: Tutti gli **altri** giocatori perdono **-250 punti** fissi.

### Effetto visivo della risposta (Blind e Personal Topic)
Quando il giocatore sceglie una risposta nelle domande **Blind** e **Personal Topic**, l'intero popup della domanda diventa **verde** (risposta corretta) o **rosso** (risposta errata), con alone pulsante. Nel caso di risposta errata la risposta giusta resta evidenziata in verde. Il popup rimane visibile **4 secondi** (invece di 2,5 delle altre tipologie) per lasciare il tempo di leggere l'esito. Le categorie `normal` e `riskio` mantengono invece la sola evidenziazione dei pulsanti di risposta.

### Categoria Riskio!
Le domande appartenenti a una categoria di tipo *Riskio!* (con valore esplicito visibile sul tabellone, come ad esempio 200, 500 o 1000 punti) seguono queste regole:
- **Risposta corretta**: Il giocatore di turno guadagna l'intero valore associato alla domanda (es. +500 punti).
- **Risposta errata**: Il giocatore di turno perde **150 punti**, mentre tutti gli **altri** giocatori guadagnano **+250 punti** fissi ciascuno (a differenza delle categorie normali dove gli altri giocatori ricevono +50 punti).

### Categoria Personal Topic e FASE II
Le categorie di tipo `personal` sono argomenti dedicati a un singolo concorrente: **il titolo dell'argomento deve coincidere con il nome del concorrente** (come verrà digitato nel setup; maiuscole, accenti, punteggiatura e un eventuale prefisso `TOPIC:` vengono ignorati nel confronto). L'immagine (foto o icona) si imposta nel campo **Icona Materia / Argomento** e viene mostrata in un cerchio bordato; il campo **Sottotitolo card Fase II** compare nell'editor quando si sceglie la tipologia Personal Topic. Un Personal Topic può avere **fino a 4 domande** (le altre tipologie al massimo 3); se nell'editor si cambia la tipologia di un Personal Topic con 4 domande, l'editor chiede conferma prima di eliminare la quarta.

Se un quiz contiene almeno un Personal Topic la partita si svolge in due fasi:

1. **Fase I** — il tabellone mostra tutte le categorie tranne i Personal Topic. In questa fase ogni giocatore può usare il proprio **Jolly** (vedi sopra).
2. Dopo l'ultima domanda (e l'eventuale bonus di compensazione) appare la **classifica provvisoria** con il pulsante **FASE II >**.
3. Il pulsante apre, con effetto flip, uno schermo nero con il logo `img/fase2-logo.svg`; un clic in qualunque punto fa girare il logo e compare la **card** del primo argomento: foto in alto a sinistra, titolo in alto a destra e sottotitolo sotto.
4. Le card si susseguono con uno scorrimento laterale **dall'ultimo al primo della classifica provvisoria**: chi era in testa risponde per ultimo. Ogni concorrente risponde solo alle domande della propria card.
5. Esaurite tutte le card si passa alla classifica definitiva con il podio.

**Bonus perfetto (Fase II)**: il concorrente che risponde correttamente a **tutte e 4 le domande** della propria card guadagna **+500 punti extra**. Il bonus si somma ai punti delle singole risposte, viene assegnato subito dopo l'ultima risposta della card (con un popup **persistente**: resta a schermo finché non lo si clicca, o si preme `Invio` o `Spazio`, e solo allora si passa alla card successiva o alla classifica finale) ed è assegnato una sola volta per concorrente. Vale solo per i Personal Topic con esattamente 4 domande: con 2 o 3 domande non è previsto. Basta una sola risposta errata per perderlo.

Implementazione: `script.js` conta le risposte corrette in Fase II nel campo `p2Correct` di ogni giocatore; al termine della card `onPhase2AnswerDone()` chiama `applyPhase2PerfectBonus()`. I valori sono nelle costanti `PHASE2_PERFECT_QUESTIONS` (4) e `PHASE2_PERFECT_BONUS` (500) in cima al file; lo stile del messaggio (`.phase2-bonus-toast`) è in `style.css`. `showPhase2BonusToast(nome, onDismiss)` non ha più timer: richiama `onDismiss` (card successiva o `showGameOver()`) solo alla chiusura. Se la pagina viene ricaricata dopo l'ultima risposta di una card, anche la ripresa aspetta il clic sul popup.

**Setup su desktop** (finestre larghe almeno 801 px): il popup si allarga e sia i nominativi sia l'elenco dei Personal Topic sono su due colonne, in ordine per riga (il 1°, 3° e 5° a sinistra, il 2°, 4° e 6° a destra). L'elenco dei topic segue l'ordine del JSON. Sotto questa larghezza restano su una colonna.

**Anteprima nel setup**: nella finestra di imbarco, sotto la scelta della missione, compare il riquadro «FASE II • PERSONAL TOPIC» con l'elenco degli argomenti della missione e, per ciascuno, ✓ + nome del concorrente abbinato oppure ✗ «nessun concorrente». Il messaggio in fondo dice se la Fase II parte (con tutti gli argomenti o solo con alcuni) o se non parte perché nessun nome coincide. Il nome del concorrente e il segno ✓/✗ stanno in due colonne a destra, così i segni sono tutti allineati. Il riquadro si aggiorna mentre si scrivono i nomi; i nomi lasciati vuoti contano coi valori predefiniti (April, Pike, …), che non coincidono con nessun argomento.

Il pulsante **USA I NOMI DEI TOPIC**, in alto a destra nel riquadro, compare solo se la missione selezionata ha Personal Topic: al clic imposta il numero di partecipanti (da 2 a 6) e compila i nominativi con i titoli degli argomenti, nell'ordine del JSON (il prefisso `TOPIC:` viene tolto). I nomi già scritti vengono sostituiti; con più di 6 argomenti si usano i primi 6; con un solo argomento il secondo nominativo resta vuoto.

L'abbinamento è solo per nome: l'ordine degli argomenti nel JSON non conta. Gli argomenti che non corrispondono a nessun concorrente non vengono giocati (prima della partita conviene eliminare quelli dei concorrenti assenti). Se **nessun** titolo coincide con i nomi dei concorrenti (es. nomi lasciati vuoti), la Fase II non c'è e la partita si gioca in un'unica fase con tutte le categorie sul tabellone, Personal Topic compresi. Lo stesso vale per un quiz senza Personal Topic.

- **Risposta corretta**: il giocatore di turno guadagna l'intero valore della domanda.
- **Risposta errata**: il giocatore di turno **non perde punti**, mentre tutti gli altri giocatori guadagnano **+250 punti** fissi ciascuno, a prescindere dal valore della domanda (per esempio, su una domanda da 100 o da 1000 punti gli avversari ricevono sempre +250 punti e chi ha sbagliato non perde nulla).

Nel JSON esportato dall'editor il tipo della categoria è indicato così:

```json
{
  "name": "FRRUUU",
  "type": "personal",
  "icon": "img_quiz/afrodite2/frruuu.jpg",
  "subtitle": "Ufficiale scientifico della USS Afrodite"
}
```

L'editor supporta quindi quattro tipologie di categoria: `normal`, `riskio`, `blind` e `personal`.

### Compensazione Turni a Fine Partita
Nel caso in cui il numero totale di domande sul tabellone non sia perfettamente divisibile per il numero di giocatori (ad esempio 24 domande e 5 partecipanti), uno o più concorrenti potrebbero rispondere a una domanda in meno rispetto agli altri.
Per garantire la massima equità:
- A fine partita (oppure, se il quiz prevede la Fase II, al termine della Fase I, prima della classifica provvisoria), a ogni concorrente che ha risposto a una domanda in meno rispetto al massimo viene assegnato un **bonus automatico di +250 punti** per ciascun turno mancante. Il bonus viene calcolato una sola volta e mostrato nella classifica provvisoria.

### Materia esaurita sul tabellone (Fase I)
Quando in una materia sono state giocate **tutte** le domande, oltre a disattivarsi i pulsanti dei punti si **oscura l'intera card**: diventa semitrasparente e virata al grigio. L'effetto parte alla chiusura del popup dell'ultima domanda (con una dissolvenza di 0,6 secondi) e, riprendendo una partita salvata, le materie già esaurite ricompaiono oscurate.

**Come regolare l'effetto a mano**: in `style.css`, nel blocco `:root` all'inizio del file (subito dopo `--radius`), ci sono due parametri:
- `--cat-done-opacity: 0.35;` trasparenza della card esaurita. `1` = nessuna trasparenza, `0` = card invisibile. Più il valore è **basso**, più la card è oscurata.
- `--cat-done-gray: 0.8;` quanto la card perde colore. `0` = colori originali, `1` = bianco e nero completo.

Durata della dissolvenza: `transition: transform 0.15s, opacity 0.6s ease, filter 0.6s ease;` nella regola `.cat-card`.

Implementazione: `isCategoryExhausted()` e `updateCategoryCardState()` in `script.js` (la card riceve la classe `cat-card-done`, e `data-cat-id` con l'id della materia); regola `.cat-card.cat-card-done` in `style.css`. Le card dei Personal Topic della Fase II non sono interessate (non stanno sul tabellone).

### Salvataggio automatico della partita
Dopo ogni risposta, e a ogni cambio di fase (classifica provvisoria, Fase II, card successiva), lo stato della partita viene salvato nel `localStorage` del browser (chiave `triviatrek.save.v1`, formato 2): giocatori e punteggi, turno, domande già giocate, Jolly usati, bonus già assegnati e, in Fase II, la card corrente. Una ricarica accidentale o la chiusura della scheda non azzerano più la partita.

- Alla riapertura il popup di setup mostra in alto il riquadro **PARTITA IN SOSPESO** con missione, fase, domande giocate, data e ora del salvataggio e i punteggi. **RIPRENDI PARTITA** riporta alla schermata in cui eri; **SCARTA** (con conferma) cancella il salvataggio.
- Il JSON della missione non viene salvato: si ricarica dal file e le categorie si ritrovano per `id`. Se il JSON è stato modificato dopo il salvataggio (categorie con id diversi) la partita non si può riprendere e va scartata.
- Se la ricarica avviene tra l'ultima risposta di una fase e il cambio di schermata, la ripresa prosegue da lì: classifica provvisoria, bonus di compensazione e bonus perfetto di Fase II vengono assegnati una sola volta.
- Una domanda lasciata aperta e non risolta non viene salvata: dopo la ripresa si riapre dalla stessa domanda, tocca allo stesso giocatore. Un Jolly usato su quella domanda resta usato solo se nel frattempo è stata data una risposta.
- Il salvataggio vale per un solo browser e un solo dispositivo. Iniziare una nuova partita (ENGAGE) sostituisce il salvataggio; a fine partita viene cancellato. In navigazione privata o con il `localStorage` disattivato il gioco funziona come prima, senza salvataggio.

### Tastiera e accessibilità
Il gioco si può condurre anche da tastiera. Le scorciatoie valgono solo mentre una domanda è aperta e hanno gli stessi limiti del clic:

| Tasto | Effetto |
|---|---|
| `A`, `B`, `C` | evidenzia in arancio la risposta corrispondente; una seconda pressione della stessa lettera la conferma (doppia conferma, vedi sopra); dopo la risposta i tasti non fanno più nulla |
| `J` | usa il Jolly del giocatore di turno (nascosto in Fase II; già usato = nessun effetto) |
| `Invio` o `Spazio` | dalla splash avvia il setup; in Fase II gira il logo e mostra la prima card; sul popup «Bonus perfetto» lo chiude |
| `Esc` | chiude il regolamento e riporta il focus al pulsante REGOLAMENTO |
| `Tab` / `Maiusc+Tab` | scorre solo i pulsanti del popup aperto, senza finire sul tabellone sotto |

Le scorciatoie sono ignorate se si tiene premuto un tasto (ripetizione automatica), se c'è `Ctrl`, `Alt` o `Cmd` e mentre si scrive in un campo (per esempio i nomi dei giocatori). All'apertura di un popup il focus va sul popup e non su una risposta, così `Invio` o `Spazio` non rispondono né usano il Jolly per sbaglio.

Altri accorgimenti: i popup del setup, della domanda e del regolamento sono dialoghi (`role="dialog"`, `aria-modal`, titolo associato); il messaggio di risultato della domanda è annunciato come stato; con la tastiera i controlli mostrano un anello di focus dorato (`:focus-visible`, non compare al clic col mouse).

### Controlli all'avvio della partita
- **Un solo avvio**: dopo un clic su **ENGAGE** (o su **RIPRENDI PARTITA**) il pulsante si disattiva fino a quando la missione è stata caricata, quindi un doppio clic non avvia due partite sovrapposte. Se l'avvio fallisce (file mancante, dati non validi) il pulsante torna attivo e si può riprovare o scegliere un'altra missione.
- **Controllo dei dati**: prima di giocare il gioco controlla il JSON della missione. Se manca qualcosa che farebbe fallire il tabellone o una domanda a partita in corso, la partita non parte e un messaggio elenca i problemi con materia e numero di domanda: nessuna materia nel file, materia senza domande, punteggio non numerico, testo vuoto, meno di tre opzioni compilate, risposta corretta diversa da A, B o C. Lo stesso controllo vale per la ripresa di una partita salvata.
- **Aggiustato da solo** (senza messaggio): `id` o nome della materia mancanti, colori (`gradient`) mancanti, punteggio scritto come testo (`"250"`), risposta corretta in minuscolo, opzioni scritte come numeri.
- I JSON esportati dall'editor passano sempre questi controlli: servono per file scritti o modificati a mano.
- **Nomi dei giocatori diversi**: due giocatori non possono avere lo stesso nome (servirebbero due punteggi indistinguibili e lo stesso Personal Topic verrebbe abbinato a entrambi). Il confronto ignora maiuscole, spazi in più e accenti («Renzì» e «RENZI» sono lo stesso nome); un campo lasciato vuoto vale il suo nome suggerito, quindi scrivere a mano il nome suggerito di un altro campo vuoto conta come doppione. Mentre si scrive, i campi doppi diventano rossi e compare un avviso sotto i nomi; se si preme **ENGAGE** la partita non parte, il focus va sul primo campo doppio e il pulsante resta attivo. Funzione: `checkDuplicateNames()` in `script.js`.

Implementazione: `saveGame()`, `readSave()`, `clearSave()`, `renderResumeBox()`, `resumeSavedGame()` e `restorePhase2()` in `script.js`; il riquadro `#resume-box` è in `index.html` e gli stili `.resume-*` sono in `style.css`.

---

*Stardate 12605.01 — USS Afrodite*
