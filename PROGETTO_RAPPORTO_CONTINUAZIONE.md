# Trivia Trek - rapporto di progetto e continuità

Data del rapporto: 22 ottobre 2026 (ultimo aggiornamento: 4 dicembre 2026)
Repository analizzato: `S:\Progetti GitHub\TriviaTrek-main`

## 1. Scopo del documento

Questo documento fotografa lo stato del progetto presente nella cartella al momento dell'analisi e serve come passaggio di consegne per riprendere il lavoro in una nuova chat dello stesso progetto.

La fotografia è basata esclusivamente sui file attualmente presenti. Nella cartella non è stato rilevato un metadato Git utilizzabile (`.git`), quindi non è possibile ricostruire una cronologia affidabile delle modifiche o attribuire le decisioni a una sessione precedente.

Le sezioni 1-12 sono la fotografia iniziale del 22 ottobre 2026, corretta il 27 novembre 2026 e riallineata il 4 dicembre 2026 allo stato attuale (le correzioni sono segnate come *risolto* o con la data; le sezioni 8, 9, 11 e 12 sono state riscritte dove erano superate). Le sezioni 13-18 sono il registro degli aggiornamenti, in ordine di data: restano com'erano al momento della scrittura, quindi citano anche percorsi, nomi e problemi poi cambiati (dove serve c'è una nota *Superato* o *Aggiornamento*).

## 2. Stato sintetico

Trivia Trek è una web app statica in HTML, CSS e JavaScript, con tema Star Trek/LCARS. Non ci sono `package.json`, test automatici salvati nel progetto o pipeline di build: il progetto viene eseguito direttamente da un server statico. Le uniche librerie (Font Awesome e i font LCARS) sono copiate in `vendor/` (sezione 17): nessun CDN.

Al 4 dicembre 2026 è un prodotto giocabile con editor integrato, Fase II dei Personal Topic, Jolly, trofeo nella schermata finale, salvataggio automatico della partita e controlli sui dati. Una partita completa con `topic1.json` è stata giocata dall'utente il 3 dicembre 2026 senza problemi. Il gioco risulta pubblicato su Vercel, ma la cartella locale non è ancora sotto Git. Restano il collaudo con 6 giocatori e da telefono, la pubblicazione via Git, le rifiniture di accessibilità e alcune pulizie ai dati (vedi sezione 8).

### Funzionalità già presenti

- splash screen con logo, effetti sonori e avvio della partita;
- configurazione da 2 a 6 giocatori;
- selezione della missione da file JSON;
- tabellone di categorie con tre livelli tipici per materia;
- popup domanda con tre risposte, immagini opzionali e indicazione del turno;
- categorie `normal`, `riskio`, `blind` e `personal`;
- punteggi, penalità, bonus agli avversari, classifica finale ed ex-equo;
- bonus di compensazione di 250 punti per turno mancante a fine partita;
- popup del regolamento accessibile durante gioco e schermata finale;
- editor protetto da una password lato client, con importazione, modifica ed esportazione JSON;
- personalizzazione di icone, percorsi immagini e colore delle categorie (un solo colore base scelto da una griglia di quadretti precaricati o personalizzato, reso come gradiente nelle card; nel JSON `color` + `gradient`);
- tabellone a tutta altezza con card autoadattanti e nomi predefiniti dei giocatori (April, Pike, Kirk, Harriman, Garrett, Picard) se il campo resta vuoto;
- **Fase II** per i Personal Topic: una card per concorrente, fino a 4 domande, classifica provvisoria a fine Fase I (sezione 13);
- **Jolly** in Fase I: una volta a testa elimina una risposta sbagliata (sezione 16);
- **bonus perfetto** in Fase II: +500 punti per 4 risposte corrette su 4 (sezione 14);
- popup della domanda tutto verde o rosso alla risposta nelle categorie Blind e Personal Topic (sezione 16);
- **trofeo** con data stellare nella schermata finale (sezione 16);
- editor con riordino delle materie (frecce e trascinamento) e Personal Topic fino a 4 domande;
- **materia esaurita**: la card si oscura quando tutte le sue domande sono state giocate (sezione 27);
- **salvataggio automatico** della partita nel browser, con ripresa dal setup (sezione 17);
- nel setup, anteprima della Fase II con pulsante «USA I NOMI DEI TOPIC» (sezione 17);
- **controlli sui dati**: avvio protetto dal doppio clic, controllo del JSON all'avvio, validazione estesa nell'editor, domande identificate per posizione (sezione 17);
- font e icone in locale in `vendor/`, immagini non usate in `_archivio/` (sezione 17).

## 3. Struttura rilevata

| File o cartella | Ruolo |
|---|---|
| `index.html` | schermate principali, popup, audio e regolamento |
| `script.js` | stato partita, turni, tabellone, domande, punteggi e game over |
| `style.css` | grafica LCARS, layout desktop/mobile e componenti editor |
| `editor.html` | interfaccia di amministrazione delle domande |
| `editor.js` | caricamento, modifica, validazione ed esportazione dei JSON |
| `missions.js` | elenco delle missioni mostrate nel menu iniziale |
| `data/quiz.json` | missione generica, in parte ancora dimostrativa |
| `data/giuliano.json` | missione più completa, 16 categorie e 48 domande |
| `data/afrodite-2.json` | missione USS Afrodite, 12 categorie e 35 domande |
| `data/giuliano2.json` | missione «Giuliano 2 - la Vendemmia», 18 categorie e 54 domande |
| `data/topic1.json` | missione corrente (sessione di novembre 2026): 14 categorie e 47 domande, nel menu come «Topic1 - Novembre 2026» |
| `img/` | logo, logo Fase II (`fase2-logo.svg`), trofeo della schermata finale (`trofeo.png`), favicon |
| `img_quiz/icone/` | tutte le icone delle materie, condivise tra i quiz |
| `img_quiz/<quiz>/` | solo le immagini delle domande del singolo quiz (per `topic1.json`: `img_quiz/topic1/`, 3 immagini locali; `img_quiz/quiz/` ha le 3 immagini uniche della demo, le altre immagini di `quiz.json` sono condivise con `img_quiz/afrodite2/`) |
| `sfx/` | audio di intro, tema, risposte, vittoria ed engage |
| `vendor/` | Font Awesome Free 6.5.1 (solo *solid*) e font Antonio, Orbitron, Share Tech, con le licenze (sezione 17) |
| `_archivio/` | immagini di `img_quiz/` non più usate, con gli stessi percorsi; solo in locale (in `.gitignore` e `.vercelignore`), si può cancellare |
| `README.md` | guida d'uso: struttura, avvio, editor, formato dei JSON, regole di punteggio, salvataggio |
| `.gitignore`, `.vercelignore` | escludono `_archivio/` (e i file di sistema) da GitHub e da Vercel |
| `PROGETTO_RAPPORTO_CONTINUAZIONE.md` | questo rapporto |

## 4. Dati e missioni

| Missione | Categorie | Domande | Tipi rilevati | Stato |
|---|---:|---:|---|---|
| `data/quiz.json` | 9 | 26 | 7 normali, 1 riskio, 1 blind | demo/generica; 23 domande su 26 sono placeholder |
| `data/giuliano.json` | 16 | 48 | 14 normali, 2 blind | la più completa e strutturata |
| `data/afrodite-2.json` | 12 | 35 | 8 normali, 4 riskio | missione utilizzabile, con 1 categoria da 2 domande |
| `data/giuliano2.json` | 18 | 54 | 16 normali, 2 blind | missione completa, elencata nel menu |
| `data/topic1.json` | 14 | 47 | 9 normali, 5 personal | missione corrente, nel menu come «Topic1 - Novembre 2026» (dettagli nella sezione 16) |

### Incoerenze dati da tenere presenti

1. *Risolto*: `giuliano2.json` ora esiste e la voce `Giuliano 2 - la Vendemmia` di `missions.js` si carica.
2. La voce visualizzata `Afrotite 2` conteneva un refuso; il file corretto è `afrodite-2.json`. *Risolto il 3 dicembre 2026* (sezione 17).
3. `quiz.json` non valorizza `title` e `imagePrefix` e contiene testo dimostrativo come `Domanda 1?`, `Risposta A`, eccetera (e tre volte il refuso «Doamnda»). Anche `afrodite-2.json` non valorizza `title` e `imagePrefix`. Ancora vero al 4 dicembre 2026: per questo `quiz.json` non si esporta dall'editor finché ha i segnaposto.
4. *Risolto il 4 dicembre 2026* (sezione 17): `afrodite-2.json` e `quiz.json` usavano in più punti il formato precedente basato su `isRiskio`; `script.js` lo supporta, mentre i JSON più recenti usano `type`.
5. *Risolto* per gli asset locali: `img_quiz/topic1/` contiene le 3 immagini usate da `topic1.json` e tutti i riferimenti locali di tutti i JSON puntano a file esistenti (controllo del 27 novembre 2026). Restano esterne le foto dei 5 Personal Topic, che puntano al sito `ussafrodite.vercel.app`: se il sito non è raggiungibile non compaiono.
6. *Risolto il 4 dicembre 2026* (sezione 17): i percorsi locali erano misti: alcuni iniziano con `/img_quiz/...`, altri con `img_quiz/...`. Il progetto funziona correttamente se pubblicato alla radice del server, ma può rompersi se viene servito dentro una sottocartella. In `topic1.json` le icone usavano `/img_quiz/icone/...` e le immagini locali delle domande `img_quiz/topic1/...`; ora tutti i percorsi locali sono relativi, senza `/` iniziale.

## 5. Regole di gioco implementate

- Risposta corretta: il giocatore di turno riceve il valore della domanda, positivo o negativo.
- Risposta errata normale: gli altri giocatori ricevono 50 punti.
- Risposta errata `riskio`: il giocatore di turno perde 150 punti e gli altri ricevono 250 punti.
- Risposta errata `personal`: il giocatore di turno non perde punti e gli altri ricevono 250 punti ciascuno, a prescindere dal valore della domanda (regola aggiornata il 27 novembre 2026; dal 23 ottobre 2026 chi sbagliava perdeva 250 punti e gli altri ne ricevevano 500; in origine gli altri ricevevano metà del valore e chi sbagliava non perdeva punti).
- Categoria `blind`: il tabellone mostra `?`, `??` e `???`; il valore reale viene mostrato dopo la risposta. Se il valore è positivo, l'errore assegna 150 punti agli altri; se è negativo, l'errore sottrae 250 punti agli altri.
- A fine partita viene calcolato il massimo numero di domande affrontate da un giocatore. Chi ne ha affrontate meno riceve 250 punti per ciascun turno mancante.
- In caso di parità al primo posto, vengono mostrati tutti i vincitori.
- Fase II (quiz con Personal Topic abbinati ai concorrenti): una card per concorrente, domande da 500, 1000, 1500 e 2000 punti in `topic1.json`; il turno non ruota (sezione 13).
- Bonus perfetto in Fase II: +500 punti a chi risponde correttamente a tutte e 4 le domande della propria card (sezione 14); dal 4 dicembre 2026 (sera) il popup è persistente e si chiude con un clic (sezione 22).
- Doppia conferma della risposta (Fase I e II): primo clic = risposta arancione, secondo clic sulla stessa = conferma e punti (sezione 22).
- Jolly: un solo uso per giocatore, solo in Fase I, elimina a caso una risposta sbagliata e non modifica i punteggi (sezione 16).
- Alla risposta, nelle categorie Blind e Personal Topic il popup diventa tutto verde o rosso e resta visibile 4 secondi (2,5 per le altre).

## 6. Editor domande

L'editor è in `editor.html` e chiede una password, definita direttamente in `editor.js` (volutamente non riportata in questo rapporto né nel README, che possono finire su GitHub).

Flusso previsto:

1. avviare il server locale;
2. aprire `editor.html`;
3. inserire la password;
4. caricare un JSON dal pulsante `CARICA JSON` oppure usare il caricamento iniziale di `quiz.json`;
5. modificare titolo, prefisso, categorie, domande, risposte, risposta corretta, icone, immagini e colore (un colore base, dalla griglia o personalizzato: il gradiente viene calcolato);
6. esportare il nuovo JSON (l'editor controlla i dati: errori che bloccano e avvisi con conferma, vedi README «Controlli in esportazione») e copiarlo nella cartella `data/` del progetto.

La password è solo una barriera grafica lato client: chiunque possa scaricare la pagina può leggere `editor.js` e recuperarla. È sufficiente per un uso locale o informale, non per proteggere dati in un ambiente pubblico.

## 7. Verifiche eseguite

- tutti i file JSON presenti sono stati parsati senza errori;
- `node --check script.js` ha avuto esito positivo;
- `node --check editor.js` ha avuto esito positivo;
- la struttura delle missioni e i conteggi categorie/domande sono stati ricavati dai JSON;
- sono stati confrontati i riferimenti a icone e immagini con gli asset presenti;
- non sono stati trovati test automatici, `package.json`, configurazioni di build o workflow CI;
- non è stato possibile usare la cronologia Git perché `.git` non è presente nella cartella analizzata.

Verifiche del 27 novembre 2026:

- tutti e cinque i JSON (`quiz`, `giuliano`, `giuliano2`, `afrodite-2`, `topic1`) si parsano senza errori;
- `node --check` positivo su `script.js` e `editor.js`;
- tutti i riferimenti locali a icone e immagini dei cinque JSON puntano a file esistenti;
- `topic1.json` confrontato con la nota «Domande 11.2026» del vault: quattro differenze di testo corrette nel vault, il JSON resta il riferimento;
- **non** era stata eseguita una partita completa nel browser: Jolly e trofeo erano stati verificati in sviluppo con prove automatiche di layout e dati inseriti a mano, mentre popup verde/rosso dei Personal Topic, bonus perfetto e nuova regola dei punteggi di Fase II erano controllati solo come sintassi e logica. *Superato*: l'utente ha giocato una partita completa con `topic1.json` il 3 dicembre 2026 senza segnalare problemi.

Verifiche del 4 dicembre 2026 (browser di prova Playwright, descritte nella sezione 17):

- `node --check` positivo su `script.js`, `editor.js` e `missions.js`; tutti i JSON si parsano;
- partite complete su missioni di prova, ripresa dal salvataggio (anche da un salvataggio del formato precedente), avvio con doppio clic, dati non validi o riparabili, caricamento delle 5 missioni vere;
- editor: ricarica ed esportazione dei JSON, normalizzazione, validazione (errori, avvisi, id doppi);
- font e icone con tutte le richieste esterne bloccate;
- gli script di prova non sono salvati nel progetto: sono stati scritti e usati nella sessione, quindi il punto 10 della sezione 8 resta aperto.

## 8. Problemi prioritari da risolvere

### Priorità alta

1. *Risolto*: **riferimento a missione inesistente**. `giuliano2.json` esiste ora.
2. **Doppio aggancio della splash screen**: in `setupSplash()` il click viene registrato sia su `#splash-clickable` sia su `#screen-splash`. Il click sul logo propaga al contenitore e può eseguire due volte `openPlayerSetup()`, registrando più volte il listener di `ENGAGE`. Rendere l'avvio idempotente o usare un solo listener. *Risolto*: il flag `state.setupOpened` evita il doppio avvio (sezione 13).
3. *Risolto*: **asset di `topic1` mancanti**. `img_quiz/topic1/` contiene le immagini locali usate.

### Priorità media

4. *Risolto il 4 dicembre 2026*: uniformare i percorsi a una sola convenzione, preferibilmente relativa alla radice applicativa o costruita in modo coerente.
5. *Risolto il 4 dicembre 2026*: decidere quale formato JSON è quello ufficiale: `type` dovrebbe diventare la fonte unica; `isRiskio` può restare solo per compatibilità temporanea.
6. Completare o sostituire `quiz.json` se deve essere una missione reale, non un esempio. *Ancora aperto*: resta la demo «Generico (demo)», ultima del menu.
7. *Risolto il 4 dicembre 2026* (sezione 17): controllo che impedisce categorie prive di `gradient`, `questions`, `options` o `id`, dato che il rendering del tabellone li usa direttamente. Il gioco lo esegue all'avvio e alla ripresa (`checkMissionData()`).

### Priorità bassa / rifinitura

8. Correggere refusi visibili (`Afrotite`, `doamnda`, `piu` senza accento nei testi HTML) e uniformare i nomi delle missioni. *Parzialmente risolto*: `Afrotite` corretto il 3 dicembre 2026 in `missions.js`; restano i tre «Doamnda» in `quiz.json`.
9. Valutare un'autenticazione reale se l'editor sarà pubblicato online.
10. Aggiungere un test di smoke test manuale o automatizzato per ogni tipo di categoria e per la compensazione di fine partita. *Ancora aperto*: il 4 dicembre 2026 sono state fatte molte prove con Playwright (sezione 17), ma gli script non sono salvati nel progetto.

### Aperti al 27 novembre 2026

11. *Provato dall'utente il 3 dicembre 2026*: partita completa con `topic1.json`, nessun problema segnalato. Restano da provare, se serve, la partita con 6 giocatori e da telefono. Elenco originale: **prove a schermo** con una partita vera (idealmente con `topic1.json`, Fase I e Fase II, anche da telefono): Jolly, popup verde/rosso dei Personal Topic, bonus perfetto, nuova regola dei punteggi di Fase II, trofeo e data stellare nella schermata finale.
12. **Git e pubblicazione**: la cartella locale non è sotto Git. Collegarla al repository GitHub `triviatrek` (con GitHub Desktop) e fare il push per aggiornare Vercel.
13. *Risolto il 3 dicembre 2026*: **refuso in `missions.js`** corretto in `Afrodite 2`; la missione corrente ora si chiama «Topic1 - Novembre 2026» ed è la prima del menu (sezione 17).
14. **Foto dei Personal Topic su URL esterni** (`ussafrodite.vercel.app`): valutare di copiarle in locale per non dipendere dall'altro sito.
15. *Risolto il 4 dicembre 2026* (sezione 17): **editor** senza controlli sui punteggi duplicati nella stessa materia. Ora l'editor avvisa con conferma e il gioco riconosce le domande per posizione (`catId_indice`), non per punteggio.

**Nota del 4 dicembre 2026 sui dati dei quiz. *Risolta*: l'utente ha dato per risolta la criticità 14 nella sera del 4 dicembre.** Era la nota sul ripristino a mano dei quiz modificati per errore durante dei test. Al momento della chiusura i file in `data/` risultano non modificati dopo le 16:34 del 4 dicembre (le ultime modifiche sono di formato, fatte da Claude, sezione 17): se i quiz corretti sono in un'altra copia, vanno sostituiti ai file di `data/` e confrontati con questi conteggi: `quiz.json` 9 categorie e 26 domande, `giuliano.json` 16 e 48, `afrodite-2.json` 12 e 35, `giuliano2.json` 18 e 54, `topic1.json` 14 e 47 (corrispondono alla tabella della sezione 4). Il riferimento per i contenuti resta la nota «Domande MM.AAAA» del vault. Per prudenza il contenuto dei JSON non si modifica senza chiedere (domande, risposte, punteggi, immagini).

## 9. Piano consigliato per la prossima sessione

1. Leggere questo rapporto (sezioni 8, 12 e 17) e controllare lo stato dei file prima di fare modifiche.
2. I quiz in `data/` sono stati dati per ripristinati dall'utente (criticità 14 risolta, nota della sezione 8): non toccarne comunque i contenuti senza chiedere.
3. Collaudo a schermo con 6 giocatori e da telefono: setup con anteprima Fase II, una partita con Jolly, salvataggio e ripresa, schermata finale con trofeo.
4. Pubblicazione: collegare la cartella al repository GitHub `triviatrek` (con GitHub Desktop), controllare che `_archivio/` e i file di sistema restino fuori e fare il push per aggiornare Vercel (punto 12 della sezione 8, messo da parte dall'utente).
5. Se serve, salvare nel progetto uno smoke test automatico (punto 10) con le prove già usate: avvio, domanda per ogni tipo di categoria, Jolly, compensazione, salvataggio e ripresa.
6. Rifiniture ancora aperte (sezione 17, «Ancora aperto» e sezione 20): il resto dell'accessibilità (contrasto, ordine di lettura dei punteggi, editor da tastiera), il collaudo con 6 giocatori e da telefono, e un eventuale `og:image`.
7. Aggiornare README e questo rapporto con gli esiti effettivi.

## 10. Avvio locale

Dalla cartella del progetto:

```text
py -m http.server 8080
```

Aprire poi `http://localhost:8080/`. Il server è necessario perché il gioco e l'editor caricano i JSON tramite `fetch()`.

Per l'editor: aprire `http://localhost:8080/editor.html` (la password è in `editor.js`, non riportata nei documenti).

## 11. Prompt per una nuova chat

```text
Sto continuando il progetto Trivia Trek nella cartella del progetto corrente. Leggi prima PROGETTO_RAPPORTO_CONTINUAZIONE.md e poi verifica i file effettivamente presenti, senza assumere che la cronologia Git sia disponibile. Riprendi dal piano della sezione 9, partendo dai punti aperti della sezione 8 e dal registro delle sezioni 17 e 18: collaudo con 6 giocatori e da telefono, collegamento a Git e pubblicazione su Vercel, smoke test automatico, rifiniture. Non modificare il contenuto dei quiz in `data/` (la criticità 14, ripristino dei quiz, è stata data per risolta dall'utente il 4 dicembre) e sistema le incoerenze dei JSON solo dopo aver verificato l'intento dei dati. Mantieni la grafica e le regole esistenti, non sovrascrivere modifiche non correlate, esegui controlli di sintassi e una verifica funzionale proporzionata alle modifiche. Alla fine aggiorna il rapporto con cosa è stato fatto, cosa resta aperto e come riprendere il lavoro.
```

## 12. Nota di continuità

Il punto di partenza più sicuro per la prossima chat, al 4 dicembre 2026: `topic1.json` è la missione corrente («Topic1 - Novembre 2026», la prima del menu, domande uguali a quelle della nota «Domande 11.2026» del vault, con il JSON come riferimento), `giuliano.json` e `giuliano2.json` sono le missioni complete più strutturate, `afrodite-2.json` la missione USS Afrodite e `quiz.json` una demo da completare. I tre problemi ad alta priorità del 22 ottobre sono risolti, così come buona parte delle criticità dell'analisi del 3 dicembre (sezione 17). Il ripristino dei quiz modificati per errore durante dei test (criticità 14) è stato dato per risolto dall'utente; il contenuto di `data/*.json` non si modifica comunque senza chiedere (nota della sezione 8). Il codice di gioco ed editor e la documentazione sono invece allineati allo stato attuale.

## 13. Aggiornamento del 24 ottobre 2026

### Fase II — Personal Topic
- Se un quiz contiene categorie `personal`, la partita si divide in due fasi. Il tabellone della Fase I esclude i Personal Topic.
- A fine Fase I viene assegnato il bonus di compensazione (una sola volta, flag `state.bonusApplied`) e compare la schermata `#screen-phase1` con la classifica provvisoria e il pulsante `FASE II >`.
- `#screen-phase2`: flip d'ingresso, logo `img/fase2-logo.svg`, clic ovunque → il logo ruota e compare la card del primo argomento (foto nel cerchio, titolo, nuovo campo `subtitle`). Le card successive entrano con scorrimento laterale.
- Ordine: dall'ultimo al primo della classifica provvisoria (a parità di punti gioca prima chi è stato inserito dopo nel setup). Abbinamento concorrente ↔ card calcolato all'avvio (`state.topicOwners`) solo per nome identico normalizzato (maiuscole, accenti, punteggiatura e prefisso `TOPIC:` ignorati); argomenti senza concorrente non giocati. Se nessun nome coincide, niente Fase II: tutte le categorie, Personal Topic compresi, vanno sul tabellone unico.
- In Fase II il turno non ruota: risponde sempre il titolare della card. Esaurite le card → `showGameOver()` con il podio esistente.
- Senza Personal Topic il gioco resta identico a prima.
- Corretto anche il doppio avvio del setup dalla splash (flag `state.setupOpened`).

### Riorganizzazione icone
- Tutte le icone di categoria sono ora in `img_quiz/icone/` con nomi univoci; eliminate le copie `m1…m12.svg` e i duplicati in `img_quiz/quiz/`, rimossa la cartella vuota `img_quiz/giuliano/`.
- Rinomine: `afrodite2/m10.svg` → `gossip.svg`, `m11.svg` → `top-secret.svg`, `m12.svg` → `hot.svg`, `quiz/riskio.svg` → `riskio.svg`. Dove esistevano due versioni della stessa icona è stata tenuta quella più recente (ex `giuliano/`).
- `quiz.json`: la materia MEDICINA puntava al simbolo di divieto (stesso file della TOP SECRET di Afrodite); ora usa `medicina.svg` (caduceo).
- JSON aggiornati: `quiz.json`, `giuliano.json`, `afrodite-2.json`, `topic1.json` → `"icon": "/img_quiz/icone/<nome>.svg"`.

### Editor
- Percorso icona di default: `/img_quiz/icone/<materia>.svg` (slug senza accenti/apostrofi), indipendente dal prefisso; anteprima icona con evidenza se il file manca.
- Nuovo campo "Sottotitolo card Fase II" visibile per i Personal Topic (salvato come `subtitle`).
- "Resetta tutti i percorsi" mantiene le icone già in `img_quiz/icone/` e le foto dei Personal Topic.

### Ancora aperti
- `missions.js` punta ancora a `giuliano2.json` (inesistente) e mostra il refuso `Afrotite 2`. *Aggiornamento del 27 novembre 2026*: `giuliano2.json` ora esiste; resta il refuso.
- `topic1.json`: solo `TOPIC: FRRUUU` è di tipo `personal` (`TOPIC: RENZI` è `normal`); immagini in `img_quiz/topic1/` mancanti. *Superato*: vedi sezione 16.
- Il progetto non è ancora sotto Git (vedi istruzioni di pubblicazione nel report della sessione). *Ancora vero al 27 novembre 2026*.
- *Aggiornamento del 4 dicembre 2026*: il refuso in `missions.js`, `giuliano2.json` e i problemi di `topic1.json` sono risolti; il progetto non è ancora sotto Git (punto 12 della sezione 8). I percorsi delle icone in questa sezione (`/img_quiz/icone/...`) sono poi diventati relativi (sezione 17).

## 14. Aggiornamento del 25 novembre 2026

### Bonus perfetto in Fase II
- Nuova regola: il concorrente che risponde correttamente a tutte e 4 le domande del proprio Personal Topic guadagna 500 punti extra.
- Si applica solo ai Personal Topic con esattamente 4 domande; una sola risposta errata annulla il bonus. Assegnato una sola volta per concorrente (`state.phase2Perfect`).
- `script.js`: contatore `p2Correct` su ogni giocatore (incrementato in `handleAnswer()` quando `state.phase === 2`), funzioni `applyPhase2PerfectBonus()` e `showPhase2BonusToast()`, costanti `PHASE2_PERFECT_QUESTIONS` e `PHASE2_PERFECT_BONUS`. Il passaggio alla card successiva (o alla classifica finale) è ritardato di circa 3 secondi quando il bonus scatta.
- `style.css`: stile del messaggio `.phase2-bonus-toast`.
- `index.html` (popup regolamento) e `README.md` aggiornati.

## 15. Aggiornamento del 27 novembre 2026

### Punteggi risposta errata nei Personal Topic (Fase II)
- Nuova regola: chi risponde in modo errato **non subisce decurtazioni**; ogni avversario guadagna **+250 punti** fissi (prima: -250 a chi sbagliava e +500 agli avversari).
- `script.js`: in `handleAnswer()` rimossa la sottrazione dei 250 punti al giocatore di turno, `pts` per `personal` portato a 250 e messaggio a schermo ora uguale a quello delle categorie normali ("+250 PUNTI > avversari").
- `index.html` (popup regolamento), `editor.js` (testo di aiuto della tipologia Personal Topic) e `README.md` aggiornati.
- Il bonus perfetto di 500 punti per 4 risposte corrette su 4 resta invariato.

## 16. Aggiornamenti dal 25 ottobre al 19 novembre 2026 (documentati il 27 novembre)

### Editor e tabellone (25-26 ottobre)
- Editor: riordino delle materie con frecce (anche touch) e trascinamento; l'ordine nel JSON è l'ordine del tabellone (`moveCategory()` in `editor.js`).
- Editor: i Personal Topic possono avere fino a 4 domande (`MAX_QUESTIONS_TOPIC`), le altre tipologie 3 (`MAX_QUESTIONS`); cambiando tipologia a un Personal Topic con 4 domande l'editor chiede conferma prima di eliminare la quarta.
- Tabellone a tutta altezza: `#screen-game` alto quanto la finestra, `.categories-grid` con `grid-auto-rows: 1fr` e card di almeno 150 px; su mobile il tabellone torna a scorrere con la pagina.
- Nomi predefiniti dei giocatori (`DEFAULT_PLAYER_NAMES` in `script.js`): April, Pike, Kirk, Harriman, Garrett, Picard; usati come segnaposto e come nome se il campo resta vuoto, oltre il sesto si torna a «Giocatore N».

### Popup verde e rosso (6 novembre)
- Nelle categorie Blind e Personal Topic, alla risposta l'intero popup diventa verde (giusta) o rosso (errata) con alone pulsante; con risposta errata la risposta giusta resta evidenziata.
- `script.js`: in `handleAnswer()` il flag `highlightPopup = isBlind || isPersonalTopic` applica le classi `blind-correct-popup` e `blind-wrong-popup` (già presenti in `style.css`); il popup resta aperto 4 secondi invece di 2,5.

### Jolly (10 novembre)
- Ogni giocatore ha un solo jolly (`jollyUsed` su ogni elemento di `state.players`), utilizzabile solo in Fase I; senza Fase II vale per tutta la partita.
- Nel popup della domanda il pulsante `#q-joker-btn` (icona `fa-bell-concierge`, in alto accanto al turno) elimina a caso una delle due risposte sbagliate: la risposta eliminata (classe `eliminated`) è barrata e disabilitata.
- Il pulsante è nascosto in Fase II e disabilitato se il giocatore di turno ha già usato il jolly, oppure dopo aver risposto. Il jolly non cambia i punteggi.
- `script.js`: `setupJoker()`, `updateJokerButton()`, `useJoker()`; `updatePlayerDisplays()` aggiorna l'indicatore nella barra punteggi (`#joker-N` su desktop con icona ed etichetta, `#mjoker-N` su mobile con sola icona; classe `used` = sbiadito e barrato).
- `style.css`: `.q-joker-btn`, `.joker-ind`, `.q-answer-btn.eliminated`, animazione `jokerEliminate`. `index.html`: regolamento (card Jolly) e `README.md` aggiornati.

### `topic1.json` (stato al 27 novembre 2026)
- Titolo `Topic1`, prefisso immagini `topic1`; 14 categorie e 47 domande, voce «Demo Topic» in `missions.js` (poi rinominata «Topic1 - Novembre 2026», sezione 17).
- Fase I: 9 materie da 3 domande: Comando, Scienza, Medicina, Vulcano, Bajor, Ferengi, Trek-ology I, Trek-ology II, USS Afrodite. Punteggi 100, 250, 500 (Ferengi 100, 200, 500; USS Afrodite 250, 500, 1000). Le risposte giuste sono bilanciate: 9 volte A, 9 B, 9 C.
- Fase II: 5 Personal Topic da 4 domande (500, 1000, 1500, 2000 punti): `FRRUUU` (Reginald Barclay), `RENZI` (William T. Riker), `T'MIK` (Spock), `VAN BAJARK` (USS Prometheus), `RAEL` (Romulus). Per attivare una card il nome del concorrente digitato nel setup deve coincidere con il titolo (il prefisso `TOPIC:` è ignorato). Le risposte giuste della Fase II non sono bilanciate (8 B, 8 C, 4 A): sbilanciamento voluto.
- Immagini locali in `img_quiz/topic1/` (`vulcano250.jpg`, `trek-ology100.jpg`, `afrodite1000.jpg`), le altre sono URL esterni; le foto dei Personal Topic sono su `ussafrodite.vercel.app`.
- Le stesse domande sono nella nota «Domande 11.2026» del vault Obsidian; in caso di differenze il JSON è il riferimento.

### Trofeo nella schermata finale (19 novembre)
- `img/trofeo.png` (PNG trasparente) compare a sinistra del box vincitore e della classifica, sopra di essi su schermi stretti (`index.html`, classi `.go-trophy` e `.go-trophy-img` in `style.css`).
- Sulla targhetta dorata `#go-trophy-date` viene scritta la data stellare calcolata da `getStardate()` (`1` + anno a 2 cifre + mese + `.` + giorno, per esempio `12611.19`), la stessa mostrata nella riga «DATA STELLARE». `.go-trophy-date` è posizionata in percentuale sull'immagine e scala con la sua larghezza.

### Cosa resta da provare
- Nessuna di queste funzioni era stata provata in una partita completa nel browser (sezione 7). *Superato*: partita completa giocata dall'utente il 3 dicembre 2026; vedi sezione 8.

### Cartella `data/` per i JSON (3 dicembre 2026)
- Tutti i file JSON delle missioni (`quiz.json`, `giuliano.json`, `giuliano2.json`, `afrodite-2.json`, `topic1.json`) sono stati spostati dalla radice in `data/`. Nella radice non restano JSON.
- `missions.js`: i percorsi ora sono `data/<nome>.json` (relativi, come prima; il refuso `Afrotite 2` è stato corretto poco dopo).
- `script.js`: il valore di ripiego in `startGame()` è `data/quiz.json`.
- `editor.js`: `loadDefaultQuizData()` carica `data/quiz.json`. L'esportazione scarica il file con il solo nome (`<prefisso>.json`): va copiato a mano in `data/`.
- I percorsi delle immagini dentro i JSON (`/img_quiz/...` o `img_quiz/...`) non cambiano: vengono risolti rispetto alla pagina, non al JSON. *Aggiornamento*: il punto 6 della sezione 4 (percorsi misti) è stato risolto il 4 dicembre 2026.
- Controllato: tutti e cinque i JSON si parsano; nessun altro riferimento ai JSON nel codice. Non provato in una partita nel browser.
- Per aggiungere una missione: salvare il JSON in `data/` e aggiungere la voce `data/<nome>.json` in `missions.js`.

## 17. Aggiornamenti del 3 e 4 dicembre 2026

### Analisi del progetto
Analisi completa di codice, dati e asset: la logica di punteggio di `script.js` risulta coerente con le regole; i punti da migliorare riguardano soprattutto dati, asset e robustezza. Le 18 criticità emerse (con soluzione suggerita) sono nella chat; qui sono registrate quelle eseguite e quelle ancora aperte.

### Eseguito
- **Immagine mancante** (`script.js`, `openQuestion()`): se l'immagine della domanda (`#q-image`) o l'icona nel popup (`#q-category-icon`) non si carica, l'elemento viene nascosto (`onerror`). I JSON già giocati restano come archivio: i link esterni rotti non sono più un problema visivo.
- **Menu missioni** (`missions.js`): la missione corrente `topic1.json` è la prima e quindi preselezionata, rinominata «Topic1 - Novembre 2026»; corretto il refuso in «Afrodite 2»; la demo `quiz.json` è in fondo come «Generico (demo)» (il file resta, perché è anche il default dell'editor e il ripiego di `startGame()`).
- **Anteprima Fase II nel setup** (`index.html`, `script.js`, `style.css`): sotto la scelta della missione compare il riquadro `#phase2-setup-hint` con i Personal Topic della missione scelta e, per ciascuno, ✓ + nome del concorrente oppure ✗ «nessun concorrente». Messaggio finale: Fase II attiva con tutti gli argomenti abbinati, attiva con alcuni argomenti non giocati, oppure non attiva (i Personal Topic finiscono sul tabellone unico). Si aggiorna a ogni cambio di missione, numero di giocatori o nome digitato (`updatePhase2Hint()`, `loadMissionData()` con cache). L'abbinamento usa la stessa funzione del gioco (`matchTopics()`, estratta da `matchTopicOwners()`), quindi anteprima e partita non possono divergere.
- **Pulsante «USA I NOMI DEI TOPIC»** (4 dicembre 2026; `script.js`, `style.css`): nel riquadro dell'anteprima, visibile solo se la missione selezionata ha Personal Topic. Imposta il numero di partecipanti (minimo 2, massimo 6, in base agli argomenti) e compila i nominativi con i titoli dei Personal Topic, nell'ordine del JSON, senza il prefisso `TOPIC:` (`fillNamesFromTopics()`, `topicPlayerName()`). Il clic è delegato al contenitore, perché il riquadro viene ridisegnato a ogni modifica.
- **Segni ✓/✗ allineati** (4 dicembre 2026): ogni riga dell'anteprima ha tre colonne (argomento, concorrente, segno); il segno sta nella colonna fissa a destra (`.p2h-mark`), quindi i segni sono tutti incolonnati.
- **Salvataggio automatico** (4 dicembre 2026, criticità 6): `saveGame()` scrive lo stato in `localStorage` (`triviatrek.save.v1`) dopo ogni risposta e a ogni cambio di fase; `readSave()`/`clearSave()`; nel popup di setup il riquadro `#resume-box` «PARTITA IN SOSPESO» (missione, fase, domande giocate, data/ora, punteggi) con `RIPRENDI PARTITA` (`resumeSavedGame()`, `restorePhase2()`) e `SCARTA`. Si salvano giocatori, turno, domande giocate, Jolly, flag dei bonus e, in Fase II, coda e card corrente; il JSON si ricarica dal file e le categorie si ritrovano per `id` (se non corrispondono la partita non si riprende). Il salvataggio si cancella a fine partita e quando si avvia una nuova partita. Se la ricarica cade tra l'ultima risposta e il cambio schermata, la ripresa prosegue: classifica provvisoria, compensazione e bonus perfetto sono assegnati una sola volta (idempotenti).
- **Popup di setup scorrevole** (`style.css`, `#popup-players .lcars-popup`): `max-height` e `overflow-y: auto`, così con 6 giocatori e l'anteprima il pulsante ENGAGE resta raggiungibile anche su schermi bassi o da telefono.
- Salvataggio verificato con browser di prova (Playwright) su una partita intera di `topic1.json` con 5 giocatori: ripresa a metà Fase I (punteggi, turno, Jolly, pulsanti disabilitati), alla classifica provvisoria (compensazione non raddoppiata), in Fase II a metà card, ricarica subito dopo l'ultima risposta di una card (card saltata e bonus perfetto +500 assegnato), cancellazione a fine partita, scarto. Il popup di setup tiene conto dell'header fisso (`padding-top`), così l'intestazione non viene coperta quando il contenuto è alto.
- Verificato con browser di prova (Playwright): anteprima con nomi di default, abbinamento parziale e totale, allineamento dei segni (stesso bordo destro), pulsante visibile solo con Personal Topic e compilazione dei nomi (5 argomenti → 5 nominativi; 8 → primi 6; 1 con prefisso `TOPIC:` → 1 nome), missione senza Personal Topic (riquadro nascosto), immagine non raggiungibile nascosta, ENGAGE raggiungibile a 1366x650 e 390x780, nessun errore JavaScript.

### Pulizia di `img_quiz` e normalizzazione dei JSON (4 dicembre 2026, criticità 8 e 9)
- **Duplicati consolidati**: le 13 immagini di `img_quiz/quiz/` identiche a quelle di `img_quiz/afrodite2/` non esistono più in doppio: `quiz.json` ora punta alle copie di `afrodite2/`. In `img_quiz/quiz/` restano le sole 3 immagini uniche della demo (`vulcano1.jpg`, `medicina1.jpg`, `medicina3.jpg`).
- **Orfane archiviate**: 25 immagini non usate da nessun JSON (le sciolte in `img_quiz/`, come `riker.jpg`, `troi.jpg`, `ncc.jpg`, e `img_quiz/trivia1/`) e le 13 copie duplicate di `img_quiz/quiz/` sono state spostate in `_archivio/` (38 file, 9,6 MB; `img_quiz` passa da 15,4 a 5,8 MB), con lo stesso percorso di prima. Verifica fatta sul vault: nessuna nota di «Domande MM.AAAA» usa immagini locali oltre alle 3 di `img_quiz/topic1/` (le domande di dicembre usano solo link esterni). `icone/breen.svg` resta (2 KB, utile per un futuro argomento). `_archivio/` è in `.gitignore` e nel nuovo `.vercelignore`: resta solo in locale e si può cancellare.
- **JSON normalizzati** (tutti e 5 i file in `data/`): `type` unica fonte (rimosso `isRiskio` da 14+16+18+9+12 materie e da 24+27+20 domande, aggiunto `type` dove mancava: 12 materie in `afrodite-2.json`, 8 in `quiz.json`), percorsi locali tutti relativi (77 percorsi corretti, 13 dei quali riassegnati ai duplicati di `afrodite2/`), rimosso il flag interno `isNew` (19 materie in `giuliano`, `giuliano2`, `topic1`, scappato dall'esportazione dell'editor). Formattazione invariata (indentazione, a capo finale). Controllo: tutti i riferimenti locali puntano a file esistenti e il gioco carica le 5 missioni con tipi di materia identici.
- **Editor** (`editor.js`): nuova `normalizeQuizData()` applicata a ogni JSON caricato e a ogni esportazione; non scrive più `isRiskio` (né su materie né su domande) né `isNew`; il percorso di default delle icone è relativo (`img_quiz/icone/`, costante `ICONS_DIR`); le nuove materie hanno solo `type`. Provato con Playwright: ricarica ed esporta i 4 JSON completi senza differenze (salvo il campo `color` che l'editor aggiunge da sé), JSON in formato vecchio (con `isRiskio` e percorsi con `/`) esportato pulito, nuova materia senza flag interni.

### Chiave delle domande e validazione dell'editor (4 dicembre 2026, criticità 10)
- **`state.answered` per indice** (`script.js`): la chiave era `catId_punti`, quindi due domande con lo stesso punteggio nella stessa materia si sovrapponevano (rispondendo a una si disattivavano entrambe e `checkGameOver()` le contava come una). Ora la chiave è `catId_indice` (indice in `cat.questions`) e anche gli id dei pulsanti sono `btn-<catId>-<indice>`. Funzioni nuove: `answerKey()`, `questionBtnId()`, `isAnswered()`, `ensureUniqueCategoryIds()`, `migrateAnsweredV1()`; nuovo `state.currentQIndex`.
- **Salvataggio formato 2**: `saveGame()` scrive `v: 2`; `readSave()` accetta ancora `v: 1` e `resumeSavedGame()` converte le vecchie chiavi (`catId_punti`) in chiavi per indice, così le partite salvate prima della modifica si riprendono senza perdere i pulsanti già giocati.
- **Id di materia duplicati**: `ensureUniqueCategoryIds()` (gioco) e `normalizeQuizData()` (editor) rinominano i doppioni in `<id>-2`, `<id>-3`…; nessuno dei 5 JSON in `data/` ne ha, il controllo è una protezione per i file futuri.
- **Validazione dell'editor** (`validateQuizData()` in `editor.js`, ora con `errors` e `warnings`): blocca l'esportazione con opzioni A/B/C vuote o ancora «Opzione A/B/C» e con punteggio mancante o a zero; avvisa con conferma per punteggi ripetuti nella stessa materia, per opzioni uguali e per Personal Topic senza `subtitle` (resta esportabile: in `giuliano.json`, VULCANO domanda 2 ha tre opzioni identiche, forse una battuta, e non è stata toccata). Il messaggio di errore elenca materia e numero di domanda; i campi sbagliati vanno in rosso.
- **Prove (Playwright)**: missione di prova con id materia duplicato e punteggio 100 ripetuto: 5 pulsanti con id unici, risposta alla 2ª domanda da 100 disattiva solo quella, salvataggio con `v: 2` e chiave `comando_1`, ripresa corretta, conversione di un salvataggio v1, partita completa fino alla fine con tutte e 5 le domande, caricamento delle 5 missioni vere senza errori JS. Editor: `topic1.json` esporta senza dialoghi, opzione vuota e punteggio 0 bloccano con campo rosso e messaggio, punteggio doppio e opzioni uguali chiedono conferma (annullando non si esporta), Personal Topic senza sottotitolo chiede conferma, id duplicato reso univoco. Nota: `quiz.json` (demo) resta non esportabile finché ha i testi «Domanda 1?» segnaposto, com'era già.

### Font e icone in locale (4 dicembre 2026, criticità 11)
- **Soluzione scelta**: copiare le librerie nel progetto (`vendor/`) invece di tenere CDN o `@import` di Google Fonts. Il sito non ha build né `package.json`, quindi niente bundler: i file si prendono una volta dai pacchetti npm ufficiali e restano versionati con il resto. Alternative scartate: tenere il CDN (dipendenza esterna a ogni avvio, anche in una serata di quiz con rete incerta) e ridurre Font Awesome a un sottoinsieme con le poche decine di icone usate (pochi KB in meno ma ogni icona nuova si romperebbe senza avviso).
- **Cosa c'è**: `vendor/fontawesome/` (Font Awesome Free 6.5.1, la stessa versione del CDN precedente: solo `fontawesome.min.css`, `solid.min.css` senza il ripiego `.ttf`, e `webfonts/fa-solid-900.woff2`, 156 KB; nel codice si usa solo `fa-solid`) e `vendor/fonts/` (Antonio 400/700, Orbitron 400/700/900, Share Tech 400, file `latin` di `@fontsource/*` 5.3.0, circa 57 KB in tutto). Le licenze sono accanto ai file.
- **Collegamenti**: `index.html` ed `editor.html` hanno due `<link>` locali al posto del CDN con hash `integrity`; `style.css` ha sei blocchi `@font-face` al posto dell'`@import` di Google Fonts. Nessun altro riferimento a CDN nel codice; le uniche richieste esterne restano le immagini delle domande nei JSON (punto 14).
- **Prove (Playwright, tutte le richieste fuori da localhost bloccate)**: nessuna richiesta esterna di CSS o font in gioco e nell'editor, font Antonio, Orbitron, Share Tech e Font Awesome tutti `loaded`, icone rese col font locale (`\f66a` letto da `::before`), file di `vendor/` serviti con 200, nessun errore JS; schermate del setup e del tabellone controllate a vista.
- **Correzione collaterale**: in `missions.js` il nome della prima missione era «Topic - Novembre 2026» (mancava il «1» dopo «Topic»); ripristinato il nome indicato nel rapporto, `Topic` + `1` + ` - Novembre 2026`.

### Avvio protetto e controllo dei dati (4 dicembre 2026, criticità 12 e 13)
- **Doppio clic su ENGAGE** (`script.js`): `startGame()` caricava il JSON in modo asincrono senza alcun blocco, quindi due clic ravvicinati lanciavano due avvii (due caricamenti, due suoni, tabellone costruito due volte). Ora `guardedStart()` usa il flag `gameStarting`, disattiva il pulsante e lo riattiva solo se l'avvio fallisce; vale anche per RIPRENDI PARTITA, così ENGAGE e RIPRENDI non si sovrappongono. La logica di avvio è in `beginGame()`, quella di ripresa in `beginResume()`; entrambe restituiscono `true` se la partita parte. Aggiunto il controllo `res.ok` al caricamento della missione.
- **Controllo dei dati** (`checkMissionData()`, `prepareMissionData()`, `showMissionProblems()`): il tabellone usava `cat.gradient[0]`, `q.options[0..2]` ecc. senza verificarli, e un JSON scritto a mano poteva rompere il gioco a metà partita. Bloccano l'avvio e finiscono in un messaggio (materia, numero di domanda): nessuna materia, materia senza domande, punteggio non numerico, testo mancante, meno di tre opzioni compilate, risposta corretta non A/B/C. Si correggono da soli, con un avviso in console: `id` e nome mancanti (`materia_<n>`, `MATERIA <n>`), `gradient` mancante (teal predefinito), punteggio testuale, risposta in minuscolo, opzioni numeriche. Gli id doppi li gestisce `ensureUniqueCategoryIds()` (criticità 10), richiamata dopo il controllo. Stesso controllo nella ripresa di una partita salvata: se la missione non è più valida si avvisa e RIPRENDI torna attivo.
- **Prove (Playwright)**: doppio clic e tre clic ravvicinati con file lento (una sola partenza, una sola richiesta, un solo suono), pulsante disattivato durante il caricamento, file mancante (messaggio e nuovo tentativo riuscito), tre missioni di prova non valide (nessuna materia, materia vuota, mix di errori con tutti i messaggi attesi, nessuna partenza, ENGAGE di nuovo attivo), missione con dati riparabili (valori di ripiego e domanda giocabile), ripresa con missione diventata non valida; le 5 missioni vere si avviano come prima e la partita di prova arriva fino alla fine.

### Ancora aperto (dall'analisi del 3 dicembre 2026)
- Immagini delle domande in hotlink (44 su 47 in `topic1.json`, tutte in `giuliano.json` e `giuliano2.json`): scelta consapevole, i JSON giocati sono solo archivio.
- Mescolamento opzionale delle risposte (`giuliano.json`: A giusta in 47 domande su 48) (messo da parte dall'utente il 4 dicembre); collaudo con 6 giocatori e da telefono; Git/GitHub per pubblicare su Vercel; rifiniture; per l'accessibilità restano da valutare i colori (contrasto), l'ordine di lettura dei punteggi per gli screen reader e i controlli dell'editor da tastiera.

## 18. Aggiornamento del 4 dicembre 2026 (pomeriggio): rapporto e accessibilità

### Rapporto corretto (criticità 13)
- Riletto per intero e riallineato allo stato attuale: sezioni 2 (stato e funzionalità), 3 (tabella dei file con `vendor/`, `_archivio/`, `README.md`, `.gitignore`, `.vercelignore`), 4, 6, 7 (verifiche del 4 dicembre), 8 (punti risolti segnati con la data, nuova nota sui quiz), 9 (piano della prossima sessione riscritto), 11 (prompt per una nuova chat) e 12 (nota di continuità). Le sezioni 13-16 restano come registro storico, con note *Superato* o *Aggiornamento* dove un punto è cambiato. Corretta una virgola mancante nella sezione 17.
- **Quiz da ripristinare a mano**: l'utente ha segnalato di aver fatto per errore modifiche di prova ai quiz senza ripristinare quelli corretti, e di volerli ripristinare lui. La criticità 14 dell'analisi è stata quindi saltata e il contenuto di `data/*.json` non va toccato senza chiedergli conferma (nota in sezione 8). I conteggi rilevati il 4 dicembre coincidono con la tabella della sezione 4. *Aggiornamento, 4 dicembre 2026, sera: criticità 14 data per risolta dall'utente (vedi sezione 21).*

### Accessibilità (criticità 15)
- **Dialoghi**: `role="dialog"`, `aria-modal="true"` e `aria-labelledby` aggiunti ai popup `#popup-players` (titolo `#players-title`) e `#popup-question` (titolo `#q-category-label`, descrizione `#q-text`); `#popup-rules` li aveva già. `#q-result-msg` ha `role="status"`; i pulsanti di risposta hanno `type="button"` e `aria-keyshortcuts`; `#splash-clickable` è un pulsante raggiungibile con Tab (`role="button"`, `tabindex="0"`).
- **Focus visibile** (`style.css`): regola unica `body :is(button, a[href], select, input, textarea, summary, [tabindex]):focus-visible` con anello oro da 3 px e distanza 3 px, valida solo da tastiera; il contenitore dei dialoghi (`tabindex="-1"`) non mostra l'anello. Gli stili `:focus-visible` già presenti su pulsanti specifici restano.
- **Gestione del focus** (`script.js`): `focusDialog()` sposta il focus sul dialogo appena aperto (non su una risposta, per evitare risposte o Jolly per sbaglio con Invio o Spazio); il regolamento ricorda l'elemento di partenza e lo ripristina alla chiusura; `activeDialog()` e un trattenimento del `Tab` tengono il focus dentro il dialogo aperto, così non si raggiunge il tabellone sotto l'overlay.
- **Scorciatoie valutate e inserite** (`setupKeyboard()`): A, B, C rispondono, J usa il Jolly. Valutazione: sono utili a chi conduce la partita e non introducono rischi nuovi, perché passano dai pulsanti stessi (`btn.click()`), quindi valgono solo se il pulsante è attivo e visibile (risposta già data, Jolly già usato o nascosto in Fase II = nessun effetto); sono ignorate con tasti ripetuti, con Ctrl/Alt/Cmd e durante la scrittura nei campi. Il rischio di un tasto premuto per errore è lo stesso di un clic sbagliato, che oggi non ha conferma: non è stata aggiunta una conferma. In più Invio o Spazio avviano dalla splash e girano il logo della Fase II (Esc per il regolamento c'era già).
- **Prove (Playwright, 23)**: attributi dei tre dialoghi e titoli esistenti; splash raggiungibile con Tab e anello di 3 px; Invio apre il setup; il focus resta nel dialogo con 40 Tab e 40 Maiusc+Tab (setup) e 20 Tab (domanda); digitare «abcj» nel nome non attiva nulla; Ctrl+A non risponde; J elimina una sola risposta sbagliata e un secondo J non fa nulla; la lettera corretta assegna i punti e registra una sola risposta, anche con tasto premuto due volte; dopo la risposta altri tasti non fanno nulla; Esc chiude il regolamento e il focus torna al pulsante; in Fase II Invio gira il logo, J è ignorato (Jolly nascosto) e A risponde; nessun errore JS. Rieseguite senza differenze le prove di salvataggio, avvio protetto e controllo dei dati; schermata di controllo nel vault (`Media/2026-12-04 Focus da tastiera sulla domanda.png`).
- **Non fatto, da valutare**: contrasto dei colori LCARS, ordine di lettura dei punteggi per gli screen reader, uso dell'editor solo da tastiera (riordino delle materie con le frecce c'è già).

## 19. Aggiornamento del 4 dicembre 2026 (sera): peso asset e meta tag (criticità 16)

### Caricamento differito (`index.html`, `script.js`)
- **Audio**: `intro.mp3` (1,0 MB, suona al primo tocco), `ok.mp3`, `wrong.mp3` ed `engage.mp3` (meno di 30 KB, danno risposta immediata) restano `preload="auto"`. `theme.mp3` (637 KB) e `winner.mp3` (709 KB) passano a `preload="metadata"`, con un commento in `index.html` che spiega la scelta.
- **Scaricamento al momento giusto**: nuova funzione `warmUpAudio(names)` in `script.js` imposta `preload='auto'` e chiama `load()` (solo se l'audio non è già in riproduzione). Chiamata con `['theme']` in `openPlayerSetup()` (la musica serve all'avvio) e con `['winner']` in `beginGame()` e `beginResume()`, subito dopo `playAudio('theme')`.
- **Trofeo**: `img/trofeo.png` (246 KB) ha `loading="lazy" decoding="async"`; `warmUpTrophy()` lo precarica una volta sola all'avvio o alla ripresa della partita, così la schermata finale lo trova già pronto.
- **Misura** (Playwright, server con supporto Range e rete limitata a 400 KB/s): prima, al caricamento, 2365 KB di audio più 241 KB di trofeo; dopo, circa 1,2 MB di audio (intro e piccoli effetti per intero, solo l'intestazione di theme e winner) e nessun trofeo. Dopo l'apertura del setup theme arriva per intero (719 KB); dopo ENGAGE arrivano winner (789 KB in totale) e trofeo (241 KB). A fine partita `winner` e trofeo sono già in cache.

### Meta tag
- `index.html`: `description`, `application-name`, `apple-mobile-web-app-title`, `theme-color` `#008080`, Open Graph (`og:type`, `og:site_name`, `og:locale` `it_IT`, `og:title`, `og:description`, `og:url` `https://triviatrek.vercel.app/`) e `twitter:card` `summary`. **`og:image` volutamente omesso**: serve un URL assoluto e un'immagine adatta; da decidere con l'utente. Verificare che `og:url` corrisponda al dominio reale di Vercel.
- `editor.html`: `description`, `application-name`, `theme-color` e `robots` `noindex, nofollow`.

### Prove
- Test del caricamento (attributi `preload`, byte scaricati a ogni passo, trofeo non richiesto alla splash, presenza dei meta nei due file) e rieseguite senza differenze le suite di regressione: salvataggio e ID dei pulsanti (12/12), avvio protetto e controllo dei dati (11/11), accessibilità e tastiera (23/23), partita completa fino alla fine.

## 20. Aggiornamento del 4 dicembre 2026 (sera): password e nomi doppi (criticità 17 e 18)

### Password dell'editor (criticità 17)
- Tolta da `README.md` (sezione «Editor domande», ora rimanda a chi gestisce il progetto e a `editor.js`) e da questo rapporto (sezione 6 e nota della sezione 9 sul prompt della prossima chat). Nei documenti non compare più. Resta in `editor.js` (`EDITOR_PASSWORD`) perché è un controllo lato client: chiunque scarichi la pagina può leggerla, quindi non va considerata una protezione.
- Se la password è già stata pubblicata su GitHub, resta nella cronologia dei commit anche dopo questa modifica: per un uso informale non è un problema, per toglierla davvero servirebbe riscrivere la cronologia.

### Nomi dei giocatori doppi (criticità 18): avviso e blocco
- **Scelta**: sia avviso sia blocco. Un doppione non ha un uso sensato (stesso nome nel punteggio, stesso Personal Topic abbinato a due concorrenti), quindi la partita non parte finché non è corretto, ma senza finestre bloccanti: il messaggio sta nella finestra dei giocatori.
- **Confronto** (`nameKey()`): senza maiuscole, spazi ai bordi e doppi, accenti. Un campo vuoto vale il suo nome suggerito (`defaultPlayerName(i)`), quindi si individuano anche i doppioni tra un campo vuoto e un nome scritto a mano.
- **Avviso immediato** (`checkDuplicateNames()`, chiamata da `updatePhase2Hint()`): ricalcolato a ogni modifica di nomi, numero di giocatori, missione o dopo «USA I NOMI DEI TOPIC». I campi doppi hanno la classe `.dup` (bordo e sfondo rossi) e `aria-invalid="true"`; sotto i nomi compare `#players-dup-msg` (`role="alert"`) con l'elenco dei nomi ripetuti.
- **Blocco**: `beginGame()` controlla all'inizio, prima di scaricare la missione; se ci sono doppioni mette il focus sul primo campo doppio e restituisce `false`, quindi `guardedStart()` riattiva ENGAGE. La ripresa di una partita salvata non è toccata.
- **File**: `index.html` (`#players-dup-msg`), `style.css` (`.player-name-input.dup`, `.players-dup-msg`), `script.js`.
- **Prove (Playwright, 15)**: nessun avviso all'apertura; stesso nome con maiuscole diverse, con spazi ai bordi e con accenti diversi; nomi diversi senza avviso; ENGAGE con doppioni non scarica nessun file `data/`, la finestra resta aperta, nessun alert, ENGAGE riattivato e focus sul primo campo doppio; correzione che toglie l'avviso; campo vuoto contro il nome suggerito; due coppie di doppioni con elenco dei due nomi; cambio del numero di giocatori; partita regolare con nomi diversi; nessun errore JS. Rieseguite senza differenze le suite precedenti: 12/12, 11/11, 23/23 e partita completa. Schermata di controllo nel vault (`Media/2026-12-04 Avviso nomi doppi nel setup.png`).

## 21. Stato delle criticità dell'analisi del 3 dicembre 2026 (riepilogo del 4 dicembre, sera)

La numerazione è quella della tabella dell'analisi (nella chat del 3 dicembre); il testo originale della tabella non era più disponibile al momento del riepilogo, quindi i temi sono ricostruiti dalle richieste dell'utente, dal vault e da questo rapporto. Non è la numerazione dei punti della sezione 8, che è più vecchia.

| N. | Tema | Stato |
|---:|---|---|
| 1 | Immagine mancante nascosta | risolta |
| 2 | Menu missioni riordinato | risolta |
| 3 | Anteprima Fase II nel setup | risolta |
| 4 | Prove a schermo (partita vera) | **parziale**: `topic1.json` provata dall'utente; restano 6 giocatori e telefono |
| 5 | Git/GitHub per pubblicare su Vercel | **messa da parte** dall'utente |
| 6 | Salvataggio automatico e ripresa | risolta |
| 7 | Mescolamento delle risposte | **messa da parte** dall'utente |
| 8 | Duplicati e orfane in `img_quiz` | risolta |
| 9 | JSON normalizzati (`type`, percorsi relativi) | risolta |
| 10 | Validazione dell'editor e chiave per indice | risolta |
| 11 | Font Awesome e Google Fonts in locale | risolta |
| 12 | Doppio clic su ENGAGE e controllo dei dati | risolta |
| 13 | Rapporto corretto | risolta |
| 14 | Quiz modificati per errore da ripristinare | **risolta** (data per risolta dall'utente il 4 dicembre, sera) |
| 15 | Accessibilità: dialoghi, focus, tastiera | risolta; **residui** (contrasto, screen reader, editor da tastiera) |
| 16 | Peso degli asset e meta tag | risolta; **residuo** `og:image` |
| 17 | Password fuori da README e rapporto | risolta |
| 18 | Nomi dei giocatori doppi | risolta |

### Note sui punti aperti

**4 – Prove a schermo con 6 giocatori e da telefono.** *Perché è critico*: le prove automatiche girano su desktop con un browser di prova; non coprono il tocco, l'audio sui telefoni (parte solo dopo un gesto e i browser mobili spesso ignorano `preload`), la barra dei punteggi con 6 nomi da 14 caratteri, il setup alto (reso scorrevole ma verificato solo con finestre simulate) e la resa su proiettore o TV. Un difetto del genere si scopre davanti ai concorrenti. *Soluzione*: prova di circa 15 minuti: Safari su iPhone e Chrome su Android, verticale e orizzontale; 6 giocatori con nomi lunghi; una Fase I breve con Jolly e una domanda per ogni tipo (normale, Riskio, Blind); salvataggio e ripresa dopo ricarica; Fase II con `topic1.json`; schermata finale con trofeo. Prima con la modalità dispositivo del browser, poi su un telefono vero (serve per audio e tocco); annotare l'esito nel rapporto.

**5 – Git e pubblicazione.** *Perché è critico*: la cartella non ha cronologia né copia di sicurezza; lo ha mostrato proprio la criticità 14, perché i quiz modificati per errore non si ripristinano con un comando. Inoltre le modifiche del 3 e 4 dicembre (diverse decine) non sono annullabili, e il sito su Vercel può non coincidere con la cartella locale. *Soluzione*: GitHub Desktop, «Add existing repository» e collegamento al repository `triviatrek`; controllare `.gitignore` e `.vercelignore` (`_archivio/` resta fuori); primo commit «stato del 4 dicembre 2026» e push; collegare il progetto Vercel al repository per la pubblicazione automatica a ogni push; un tag per ogni mese di quiz (per esempio `quiz-2026-12`) per tornare indietro. Attenzione: la password dell'editor è in `editor.js` e finirebbe nella cronologia, quindi repository privato oppure vedere il punto sull'editor più sotto.

**7 – Mescolamento delle risposte.** *Perché è critico*: in `giuliano.json` la A è corretta in 47 domande su 48; chi se ne accorge gioca «sempre A», la classifica perde senso e il Jolly vale meno. Va però pesato che l'utente scrive spesso risposte sbagliate spiritose, quindi un ordine può essere voluto. *Soluzione*: preferibile un pulsante nell'editor «Mescola le risposte» (per materia o per file, con anteprima e annulla): i dati restano la fonte unica e salvataggio, ripresa, tasti A/B/C e Jolly continuano a funzionare. Alternativa nel gioco: mescolamento deterministico all'apertura della domanda (seme da id materia e indice), con rimappatura della lettera corretta; richiede un'opzione per escludere le domande con frasi come «tutte le precedenti». In entrambi i casi si toccano i contenuti dei quiz: da concordare con l'utente.

**15 (residui) – Contrasto, screen reader, editor da tastiera.** *Perché è critico*: contrasti misurati sul fondo `#0a0a0f`: teal `#008080` 4,1:1 (etichette piccole come «NUMERO PARTECIPANTI»), rosso `--wrong` 4,3:1 (avviso dei nomi doppi, «NESSUN CONCORRENTE»), segnaposto dei campi 2,1:1; per il testo piccolo la soglia WCAG AA è 4,5:1. Lilla 9,6, ciano 12, oro 14, verde 8,9 e azzurro 6,9 vanno bene. In sala, con un proiettore, i colori scuri sbiadiscono più che a casa. Con uno screen reader punteggi e turno non vengono annunciati (nessuna `aria-live`) e l'ordine di lettura della barra dei punteggi non è verificato; nell'editor il riordino con le frecce c'è, ma griglia dei colori, schede delle materie e campi non sono provati da tastiera. *Soluzione*: schiarire solo il testo piccolo (teal verso `#20a0a0` ≈ 6,2:1, rosso verso `#ff5a5a` ≈ 6,5:1, segnaposto al 50% ≈ 5,1:1) lasciando invariati gli sfondi LCARS; `aria-live="polite"` sul banner del turno e sull'aggiornamento dei punteggi, barra dei punteggi come elenco; prova con NVDA o VoiceOver; nell'editor ordine di tabulazione, `label` su ogni campo e `aria-selected` sulle schede. Il contrasto dà un beneficio visibile subito, il resto serve solo se qualcuno lo userà.

**16 (residuo) – `og:image`.** *Perché è critico*: senza immagine l'anteprima del link nelle chat (WhatsApp, Telegram) è povera o assente, proprio il canale con cui si condivide il sito ai concorrenti. *Soluzione*: creare un'immagine 1200x630 px con il logo LCARS, salvarla come `img/og.png`, aggiungere `og:image` con URL assoluto (`https://triviatrek.vercel.app/img/og.png`), `og:image:width`, `og:image:height`, `og:image:alt` e passare `twitter:card` a `summary_large_image`; poi controllare l'anteprima incollando il link in una chat. Verificare anche che `og:url` sia il dominio reale.

### Altri punti aperti emersi dall'analisi (senza numero nella tabella; numerazione del rapporto, sezione 8)
- **Smoke test non salvato** (punto 10): gli script Playwright usati oggi (salvataggio, avvio protetto, tastiera, nomi doppi, partita completa) sono nella sessione e andranno persi; ogni modifica futura a `script.js` (punteggi, compensazione, bonus +500, Fase II) si può rompere senza accorgersene. Soluzione: cartella `tests/` nel progetto (esclusa da `.vercelignore`) con gli script e un comando unico per rieseguirli con il server locale.
- **Demo `quiz.json` e refusi** (punti 6 e 8): 23 domande su 26 sono segnaposto e ci sono tre «Doamnda»; la demo è nel menu come «Generico (demo)» e potrebbe essere scelta per sbaglio dal vivo. Soluzione: toglierla dal menu di pubblicazione (o tenerla solo per l'editor) e correggere i refusi, previo consenso perché sono contenuti di un quiz.
- **Password dell'editor lato client** (punto 9): è leggibile in `editor.js` da chiunque apra il sito. L'impatto è basso, perché l'editor non scrive sul server (esporta un file da scaricare). Soluzione: non pubblicare `editor.html`, `editor.js` ed eventuali file collegati (`.vercelignore`) e usarlo in locale, oppure attivare la protezione con password di Vercel. Se la password è già stata pubblicata, resta nella cronologia di Git.
- **Foto dei Personal Topic su URL esterni** (punto 14 del rapporto): dipendono da `ussafrodite.vercel.app`; se il sito non risponde l'immagine viene nascosta (criticità 1), quindi non è bloccante. Soluzione: copiarle in locale solo per i quiz ancora da giocare; i JSON già giocati restano archivio.
- **Dato da verificare con l'utente**: in `giuliano.json`, VULCANO domanda 2, ha tre opzioni identiche (forse una battuta); l'editor ora la segnala come avviso.

## 22. Aggiornamento del 4 dicembre 2026 (sera): doppia conferma e bonus perfetto persistente

### Doppia conferma delle risposte (Fase I e Fase II)
- **Richiesta**: evitare risposte date per errore. Primo clic: la riga si accende in arancio; cliccando un'altra riga si accende la nuova e si spegne la prima; secondo clic sulla riga arancione: si assegnano i punti come di consueto e si va avanti.
- `script.js`: nuova `onAnswerClick(btn)`, collegata ai tre pulsanti in `openQuestion()` al posto della chiamata diretta a `handleAnswer()`. Gestisce la classe `.selected` (con `aria-pressed`); se il pulsante è già `.selected` chiama `handleAnswer()`. `openQuestion()` azzera la selezione a ogni domanda; `handleAnswer()` la toglie prima di mostrare verde/rosso; `useJoker()` la toglie se elimina proprio la riga evidenziata.
- Vale per tutte le tipologie e per i tasti `A`, `B`, `C` (due pressioni della stessa lettera); gli altri tasti e il Jolly non cambiano.
- `style.css`: `.q-answer-btn.selected` (sfondo e bordo `--orange`, lettera arancione, alone), con precedenza sull'hover verde acqua.

### Bonus perfetto persistente (Fase II)
- **Richiesta**: il popup «BONUS PERFETTO» deve restare finché non lo si clicca; il clic fa passare alla card successiva.
- `script.js`: `showPhase2BonusToast(nome, onDismiss)` non ha più timer di chiusura; richiama `onDismiss` una sola volta al clic (o a `Invio`/`Spazio`). `applyPhase2PerfectBonus(entry, onDismiss)` lo inoltra. In `onPhase2AnswerDone()` la card successiva (o `showGameOver()` se era l'ultima) parte solo alla chiusura del popup; senza bonus restano i ritardi di prima (900 ms, 1200 ms per l'ultima card). Tolto il ritardo extra di 3200 ms.
- Ripresa dopo ricarica (`resumeSavedGame`): se resta da assegnare un bonus, il popup compare e la ripresa prosegue al clic (`continueResume()`). Un bonus già assegnato e salvato (`phase2Perfect`) non ricompare.
- `style.css`: il popup ora è cliccabile (`cursor: pointer`, niente `pointer-events: none`), con scritta «Clicca per continuare» lampeggiante (`.p2b-hint`) e anello di focus; è un `role="button"` con `tabindex="0"`.
- `index.html` (regolamento: turni, bonus perfetto) e `README.md` (nuova sezione «Doppia conferma», bonus, tastiera) aggiornati.

### Prove (Playwright, cartella di prova fuori dal progetto, missione di 3 materie)
Primo clic = riga arancione senza punti; secondo clic su un'altra riga = arancione spostato; conferma = verde e punti assegnati una sola volta; tasti `A`/`B` due volte; Jolly che elimina la riga evidenziata; Fase II con due card da 4 su 4: popup ancora presente dopo 6 s, un clic porta alla card successiva, sull'ultima card il popup resta e `Invio` porta alla schermata finale con i punteggi giusti (500+1000+1500+2000+500 di bonus); nessun errore JS. Non provate: telefono (tocco) e ricarica con bonus in sospeso.

## 23. Aggiornamento del 6 dicembre 2026: setup su due colonne (desktop)
- **Richiesta**: nella visualizzazione desktop, lista dei concorrenti e lista dei Personal Topic su due colonne, in orizzontale (dispari a sinistra, pari a destra).
- `style.css`: blocco `@media (min-width: 801px)` dopo le regole di `.players-dup-msg` (deve stare dopo le regole base di `.name-inputs-container`, altrimenti viene sovrascritto). Popup di setup largo al massimo 860px (prima 640px); griglia a due colonne per `.name-inputs-container` e `.phase2-setup-hint:not(.hidden)`; intestazione e messaggio del riquadro Fase II a tutta larghezza.
- Nessuna modifica a `script.js` e `index.html`; regolamento in-game invariato (cambia solo l'impaginazione). `README.md` aggiornato.
- L'elenco dei topic segue l'ordine del JSON, non quello dei concorrenti.
- Prove (Playwright, missione fittizia con i nomi dei topic): 1898x1041 con 5, 1366x768 e 820x900 con 6, 390x844 con 5 (una colonna); nessun errore JS.
- **Da controllare**: `missions.js` punta a `data/topic2.json` (Dicembre 2026), che non è presente nella cartella locale.

## 24. Aggiornamento del 14 dicembre 2026: `data/topic2.json` (Dicembre 2026)
- **Richiesta**: generare il file del quiz a partire dalla nota «Domande 12.2026» del vault Obsidian. Risolto il punto «Da controllare» della sezione 23: `missions.js` puntava già a `data/topic2.json`, ora presente.
- **Contenuto**: titolo `Topic2`, prefisso immagini `topic2`; 17 materie e 56 domande. Fase I: 12 materie normali da 3 domande (100, 250, 500): Andoria, Bajor, Betazed, Borg, Breen, Cardassia, Dominio, Ferengi, Tellariti (razze in ordine alfabetico), poi Trek-ology I, II e III. Fase II: 5 Personal Topic da 4 domande (500, 1000, 1500, 2000): Frruuu, Renzi, T'Mik, Van Bajark, Rael.
- **Formato**: identico a `topic1.json`. I Personal Topic riusano id, icona, colori e sottotitolo di `topic1.json`. Icone delle materie in `img_quiz/icone/` (Ferengi = `ferenginar.svg`, Trek-ology = `trek-ology.svg`). Colori scelti dalla palette dell'editor: Andoria blu, Bajor ambra, Betazed magenta, Borg grigio-verde, Breen teal, Cardassia rosso, Dominio arancio, Ferengi verde, Tellariti senape, Trek-ology viola.
- **Conversione**: link alle fonti e grassetto tolti dal testo di domande e risposte; la risposta giusta è quella segnata con `*` nel vault; `image` dal campo `link img:` (omesso se vuoto: alla creazione 3 domande di Fase I senza immagine, Andoria 500, Betazed 250 e Trek-ology I 100; vedi sotto). Alla creazione nessun file di immagine locale: tutti URL esterni.
- **Controlli**: la funzione `checkMissionData()` di `script.js`, eseguita sul file, non segnala problemi; punteggi, tre opzioni distinte, risposta A/B/C, id unici, icone esistenti.
- **Da sapere**: il tabellone ha ora 12 materie in Fase I (topic1 ne aveva 9), da provare a schermo; le risposte giuste di Fase I sono 11 A, 13 B e 12 C (Betazed 500 è B nel vault); il JSON non si aggiorna da solo quando cambiano le domande nel vault, va rigenerato.
- Nessuna modifica a `script.js`, `editor.js`, `index.html` e regolamento in-game; `README.md` aggiornato (elenco dei file in `data/` e menu missioni).
- **Aggiornamento del 19 dicembre**: `topic2.json` è stato risalvato dall'editor il 14 dicembre (sera). Differenze nelle domande: tre immagini locali, `img_quiz/topic2/andoria3.jpg`, `betazed2.jpg` e `trek-ology-i1.jpg` (le tre domande che erano senza immagine); in più la chiave `color` per ogni materia e alcuni colori cambiati (Betazed blu, Ferengi verde scuro, Renzi, T'Mik e Van Bajark verde acqua). **I tre file immagine non sono ancora nella cartella: `img_quiz/topic2/` non esiste** (in partita l'immagine mancante viene nascosta). Le immagini sono state riportate nella nota «Domande 12.2026».
- La nota «Domande 12.2026» ha ora una 13ª materia di Fase I, **Trek-mas** (4 domande natalizie: 100, 250, 500, 1000). Il 19 dicembre la categoria è stata aggiunta anche a `topic2.json` (id `trek-mas`, tra Trek-ology III e i Personal Topic; icona di Trek-ology e colore rosso provvisori), senza toccare il resto del file: 13 materie di Fase I, 5 Personal Topic, 60 domande.

## 25. Aggiornamento del 19 dicembre 2026: card larga tre colonne (Trek-mas)
- **Richiesta**: la card di Trek-mas (domande natalizie, `data/topic2.json`) deve apparire larga tre colonne sul tabellone.
- **Soluzione generica**: nuovo campo facoltativo `"wide": true` sulla materia. `script.js`, `buildCategoryCard()`: se `cat.wide === true` la card riceve la classe `cat-card-wide`. `style.css`: `.cat-card-wide` ha `grid-column: 1 / -1` (tutta la riga, qualunque sia il numero di colonne), disposizione in riga (icona e nome a sinistra, pulsanti dei punti a destra) e pulsanti un po' più alti; nel blocco `@media (max-width: 680px)` torna alla disposizione in colonna. Il valore `1 / -1` evita colonne implicite sui layout da 2 e 1 colonna.
- **Dati**: `"wide": true` aggiunto solo a `trek-mas` in `data/topic2.json`; il resto del file è invariato.
- **Tabellone**: 13 materie normali in Fase I = 1 riga larga + 4 righe da 3, quindi nessuna cella vuota. Le righe restano di altezza uguale (`grid-auto-rows: 1fr`).
- **Editor**: vedi sezione 26 (casella «Card larga» e anteprima del tabellone).
- Regolamento in-game invariato (cambia solo l'impaginazione); `README.md` aggiornato (sezione «Formato dei JSON»).
- **Da provare a schermo**: desktop largo, 1366x768, tablet e telefono; la verifica visiva non è stata eseguita in questa sessione (nessun browser disponibile). Resta anche aperto il punto della sezione 24: icona e colore di Trek-mas sono provvisori e mancano ancora le immagini locali di `img_quiz/topic2/`.

## 26. Aggiornamento del 19 dicembre 2026 (pomeriggio): editor con «Card larga» e anteprima del tabellone
- **Richiesta**: attivare `wide` dall'editor; aggiungere nell'editor una finestra di anteprima che mostri la disposizione delle card sul tabellone, solo con icona e colore (senza nome).
- **Casella «Card larga»** (`editor.js`): nel box impostazioni della materia, sopra la tipologia. `saveCategoryFromForm()` scrive `cat.wide = true` se spuntata, altrimenti elimina il campo, quindi i JSON esistenti non cambiano finché non si usa. La riga (`.wide-row`) è nascosta per i Personal Topic, che non stanno sul tabellone di Fase I (si aggiorna al cambio di tipologia).
- **Anteprima tabellone**: pannello `<details id="board-preview">` in `editor.html` (aperto di default, si chiude dall'intestazione), tra le schede delle materie e il box impostazioni. `renderBoardPreview()` in `editor.js`: griglia a 3 colonne come il gioco, una card per ogni materia non Personal Topic, con gradiente (`cat.gradient`, altrimenti derivato dal colore) e icona bianca (stesso filtro del gioco; stella se l'icona non si carica). Le materie `wide` occupano l'intera riga. Intestazione con conteggio «N materie · R righe». Il nome non è scritto sulla card (solo nel suggerimento al passaggio del mouse). Bordo dorato sulla materia in modifica; clic su una card = passa a quella materia.
- **Aggiornamento**: chiamata a fine `buildTabs()` (apertura file, cambio scheda, aggiunta, eliminazione, riordino) e nei gestori `input` e `change` di `editorApp` (colore, icona, tipo, casella wide); anche dopo «Resetta tutti i percorsi». Si ridisegna solo se cambia qualcosa di visibile (firma dei dati).
- **`style.css`**: `.wide-row`, `.board-preview`, `.board-preview-grid`, `.bp-card`, `.bp-icon`, subito dopo `.form-row-checkbox`. `README.md` aggiornato («Editor domande» e «Formato dei JSON»); regolamento in-game invariato.
- **Prove** (jsdom, script fuori dal progetto, `data/topic2.json`): all'apertura anteprima con 13 card e 5 righe, Trek-mas larga; casella spuntata/tolta aggiorna la card; clic su una card cambia la materia attiva; cambio colore aggiorna il gradiente; passando a Personal Topic la card esce dall'anteprima (13 → 12) e la casella si nasconde; l'esportazione contiene `wide` solo su `trek-mas`. **Non provato a schermo** (aspetto, proporzioni, mobile): nessun browser disponibile in sessione.

## 27. Aggiornamento del 19 dicembre 2026 (sera): card oscurata a materia esaurita
- **Richiesta**: quando in una materia si esauriscono le domande, oltre ai bottoni deve oscurarsi anche la card della materia sul tabellone.
- **`script.js`**: `buildCategoryCard()` assegna alla card `data-cat-id` (id della materia) e, se la materia è già esaurita, la classe `cat-card-done`. Nuove funzioni `isCategoryExhausted(cat)` (tutte le domande in `state.answered`) e `updateCategoryCardState(cat)` (aggiunge o toglie la classe sulla card giusta). In `handleAnswer()` l'id della materia viene salvato in `answeredCatId` e `updateCategoryCardState()` viene chiamata alla chiusura del popup, così la dissolvenza si vede sul tabellone. Con la ripresa di una partita salvata nessun codice in più: il tabellone viene ricostruito da `buildGameBoard()` e le card esaurite nascono già oscurate.
- **`style.css`**: due parametri nel blocco `:root`, `--cat-done-opacity: 0.35` (trasparenza: più basso = più oscurata) e `--cat-done-gray: 0.8` (grigio: 0 = colori originali, 1 = bianco e nero). Regola `.cat-card.cat-card-done` con `opacity` e `filter: grayscale()`; la regola `.cat-card` ha ora `transition: transform 0.15s, opacity 0.6s ease, filter 0.6s ease` (durata della dissolvenza). Sulla card oscurata niente zoom al passaggio del mouse e i pulsanti disattivati hanno `opacity: 0.7`, per non sbiadire due volte.
- **Prove** (jsdom, script fuori dal progetto, `data/quiz.json`, materia `comando` da 3 domande): card non oscurata all'inizio, dopo la 1ª e la 2ª domanda; oscurata alla 3ª; nessun'altra card toccata; dopo la ricostruzione del tabellone (ripresa) resta oscurata; `node --check script.js` senza errori. **Da provare a schermo**: l'intensità dell'effetto (i valori 0.35 e 0.8 sono una scelta iniziale) e la dissolvenza.
- Regolamento in-game invariato (è solo un segnale visivo); `README.md` aggiornato (nuova sezione «Materia esaurita sul tabellone»).
