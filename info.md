Questa è la procedura da inoltrare all'amministratore. Lo scopo è che il codice che gira nella mia sessione possa raggiungere i wiki direttamente, senza i PDF.

Cosa deve fare l'amministratore

Serve un Owner (o Primary Owner) dell'organizzazione Team.

Accedere a claude.ai e aprire Organization settings → Capabilities.
Verificare che sia attivo Code execution and file creation (nell'esperienza unificata si chiama Cloud code execution and file creation). Senza questo, le impostazioni di rete non hanno effetto.
Nella sezione Code execution trovare Allow network egress. Le opzioni sono: disattivato, solo package manager (impostazione predefinita), package manager più domini specifici, oppure tutti i domini. 
claude
Scegliere "Package managers and specific domains".
Aggiungere i domini uno per uno nell'elenco. La guida ufficiale non descrive sintassi con jolly o sottodomini, quindi ogni host va inserito per intero. 
claude
Salvare.
Domini da inserire

Questi sono i domini che ricavo dal riepilogo del progetto. L'amministratore deve confrontarli con gli indirizzi reali che usi nel browser, perché alcuni wiki hanno host diversi per lingua.

it.wikipedia.org
en.wikipedia.org
it.wikitrek.org
memory-alpha.fandom.com (Memory Alpha; la versione italiana è un percorso dello stesso host, ma da verificare)
memory-beta.fandom.com
www.startrek.com (solo se vuoi che la legga; nel progetto serve solo come link)

Nell'elenco non servono i domini delle immagini: nel progetto sono solo hotlink e non le scarico.

Cose da sapere
Le modifiche valgono solo per le nuove sessioni. Le impostazioni di rete vengono applicate alla creazione di una nuova sessione: modifiche fatte durante una conversazione attiva non hanno effetto lì. Dopo la modifica devi quindi aprire una nuova chat nel progetto. Il riepilogo del progetto dice già che nella chat in cui l'amministratore aveva risposto sì i domini risultavano ancora bloccati (403). 
claude
Se in una nuova chat i siti risultano ancora bloccati, l'amministratore deve controllare tre cose: che sia selezionata l'opzione con i domini specifici e non quella di default, che gli host siano scritti esattamente come sopra, e che il salvataggio sia andato a buon fine.
L'opzione "All domains" è sconsigliata. Dà accesso a tutto Internet tranne i domini nella blocklist legale di Anthropic ed è indicata come l'opzione più rischiosa. L'elenco di domini specifici è più sicuro e basta per il tuo caso. 
claude
L'allowlist non garantisce da sola che i wiki rispondano. Alcuni siti (Fandom in particolare) possono bloccare comunque le richieste automatiche. Lo scopriremo con una richiesta di prova nella nuova chat. Se Memory Alpha restasse bloccato, per quel sito dovremmo tenere i PDF.
Lo strumento di lettura web è un'altra cosa. I permessi di rete non si applicano agli strumenti di web fetch e web search. Quello strumento, che dà riassunti parziali, continua a funzionare come ora e non sostituisce l'accesso diretto che vuoi ottenere. 
claude
Messaggio pronto da inviare

Ciao, per il progetto "Star Trek timeline" mi serve che Claude possa leggere direttamente alcuni siti dall'ambiente di esecuzione del codice (oggi dà errore 403). Puoi andare in Organization settings → Capabilities, verificare che Code execution and file creation sia attivo e, in Allow network egress, scegliere Package managers and specific domains? Poi aggiungi questi domini uno per uno: it.wikipedia.org, en.wikipedia.org, it.wikitrek.org, memory-alpha.fandom.com, memory-beta.fandom.com, www.startrek.com. Le modifiche valgono solo per le nuove conversazioni, quindi dopo il salvataggio aprirò una chat nuova per provare. Grazie!

Dopo la modifica, nella nuova chat fammi fare una richiesta di prova ai domini: se risponde, possiamo smettere di usare i PDF.
