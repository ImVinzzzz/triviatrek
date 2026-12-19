/* ============================================================
   TRIVIA TREK v.2.6 — script.js
   Logica di Gioco
   ============================================================ */

'use strict';

/* ── STATE ─────────────────────────────────────────────────── */
const state = {
  players:         [],    // [{name, score}, ...]
  currentIndex:    0,     // whose turn
  quizData:        null,  // parsed data/quiz.json
  missionFile:     '',    // percorso del JSON della missione in corso (serve al salvataggio)
  answered:        {},    // { "catId_indiceDomanda": true } (l'indice, non i punti, identifica la domanda)
  currentQ:        null,  // active question object
  currentCatId:    null,
  currentQIndex:   -1,    // posizione della domanda attiva dentro cat.questions
  currentPoints:   0,
  currentGradient: [],
  catName:         '',
  introPlayed:     false,
  setupOpened:     false, // evita il doppio avvio del setup dalla splash
  phase:           1,     // 1 = tabellone principale, 2 = Personal Topic
  bonusApplied:    false, // compensazione turni già assegnata
  topicOwners:     {},    // { indiceGiocatore: categoria Personal Topic con il suo nome }
  phase2Queue:     [],    // [{ cat, playerIndex }] in ordine di classifica provvisoria
  phase2Pos:       -1,    // card Fase II attiva
  phase2Revealed:  false, // logo Fase II già girato
  phase2Perfect:   {}     // { indiceGiocatore: true } bonus "en plein" Fase II già assegnato
};

/* Bonus Fase II: chi risponde correttamente a tutte e 4 le domande del proprio
   Personal Topic guadagna 500 punti extra. */
const PHASE2_PERFECT_QUESTIONS = 4;
const PHASE2_PERFECT_BONUS     = 500;

/* ── DOM REFS ──────────────────────────────────────────────── */
const $ = id => document.getElementById(id);
const screens = {
  splash:   $('screen-splash'),
  game:     $('screen-game'),
  phase1:   $('screen-phase1'),
  phase2:   $('screen-phase2'),
  gameover: $('screen-gameover')
};
const popups = {
  players:  $('popup-players'),
  question: $('popup-question'),
  rules:    $('popup-rules')
};

/* ── AUDIO ─────────────────────────────────────────────────── */
const sfx = {
  intro:  $('sfx-intro'),
  theme:  $('sfx-theme'),
  ok:     $('sfx-ok'),
  wrong:  $('sfx-wrong'),
  winner: $('sfx-winner'),
  engage: $('sfx-engage')
};

function playAudio(name) {
  const a = sfx[name];
  if (!a) return;
  a.currentTime = 0;
  a.play().catch(() => {});
}

/* Gli audio grandi (tema e fanfara finale) e l'immagine del trofeo non si scaricano all'apertura della pagina
   (preload="metadata" e loading="lazy" in index.html): si caricano qui, poco prima del loro uso, così al momento
   giusto sono già pronti. Il play() resta valido anche se il caricamento non è finito: parte appena possibile. */
function warmUpAudio(names) {
  names.forEach(name => {
    const a = sfx[name];
    if (!a || !a.paused || a.preload === 'auto') return;
    a.preload = 'auto';
    a.load();
  });
}

let trophyWarmed = false;
function warmUpTrophy() {
  if (trophyWarmed) return;
  trophyWarmed = true;
  const img = $('screen-gameover') && $('screen-gameover').querySelector('.go-trophy-img');
  if (img && img.getAttribute('src')) new Image().src = img.getAttribute('src');
}

function stopAudio(name) {
  const a = sfx[name];
  if (!a) return;
  a.pause();
  a.currentTime = 0;
}

/* ── INIT ──────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  if (sfx.theme) {
    sfx.theme.volume = 0.15;
  }
  setupSplash();
  setupRulesPopup();
  setupPhase2Controls();
  setupJoker();
  setupKeyboard();
});

/* ── REGOLAMENTO POPUP ─────────────────────────────────────── */
function setupRulesPopup() {
  const btnHeaderRules = $('header-rules-btn');
  const btnCloseTop = $('btn-close-rules-top');
  const btnCloseBottom = $('btn-close-rules-bottom');
  const rulesOverlay = popups.rules;

  if (btnHeaderRules) {
    btnHeaderRules.addEventListener('click', openRulesPopup);
  }

  if (btnCloseTop) {
    btnCloseTop.addEventListener('click', closeRulesPopup);
  }

  if (btnCloseBottom) {
    btnCloseBottom.addEventListener('click', closeRulesPopup);
  }

  if (rulesOverlay) {
    rulesOverlay.addEventListener('click', (e) => {
      if (e.target === rulesOverlay) {
        closeRulesPopup();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && rulesOverlay && !rulesOverlay.classList.contains('hidden')) {
      closeRulesPopup();
    }
  });
}

let rulesReturnFocus = null;

function openRulesPopup() {
  if (popups.rules) {
    rulesReturnFocus = document.activeElement;
    popups.rules.classList.remove('hidden');
    focusDialog(popups.rules);
  }
}

function closeRulesPopup() {
  if (popups.rules) {
    popups.rules.classList.add('hidden');
    // Il focus torna dove era prima dell'apertura (di solito il pulsante REGOLAMENTO)
    const back = rulesReturnFocus;
    rulesReturnFocus = null;
    if (back && back.isConnected && typeof back.focus === 'function' && !back.disabled) back.focus({ preventScroll: true });
  }
}

/* ── TASTIERA E DIALOGHI ───────────────────────────────────── */
/* Sposta il focus sul contenitore del dialogo appena aperto (non su un pulsante: Invio o Spazio non devono
   rispondere o usare il Jolly per sbaglio). Il contenitore è focalizzabile solo da codice (tabindex -1). */
function focusDialog(popup) {
  const box = popup && popup.querySelector('.lcars-popup');
  if (!box) return;
  box.setAttribute('tabindex', '-1');
  box.focus({ preventScroll: true });
}

/* Dialogo aperto in primo piano (il regolamento può stare sopra gli altri) */
function activeDialog() {
  return [popups.rules, popups.question, popups.players]
    .find(p => p && !p.classList.contains('hidden')) || null;
}

function isVisibleElement(el) {
  return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

/* Scorciatoie da tastiera, pensate per chi conduce la partita:
   - splash: Invio o Spazio avviano il setup; Fase II: Invio o Spazio girano il logo;
   - domanda aperta: A, B, C scelgono la risposta, J usa il Jolly (stessi controlli del clic: niente da fare
     se il pulsante è disattivato, nascosto o la risposta è già data);
   - Esc chiude il regolamento (gestito in setupRulesPopup);
   - Tab resta dentro il dialogo aperto, senza raggiungere i pulsanti sotto l'overlay.
   Ignorati i tasti ripetuti, con Ctrl/Alt/Cmd e mentre si scrive in un campo. */
function setupKeyboard() {
  document.addEventListener('keydown', e => {
    if (e.defaultPrevented) return;
    const dialog = activeDialog();

    // Tab: resta nel dialogo aperto
    if (e.key === 'Tab' && dialog) {
      const focusables = Array.from(dialog.querySelectorAll(
        'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
      )).filter(isVisibleElement);
      if (focusables.length === 0) { e.preventDefault(); return; }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const inside = dialog.contains(document.activeElement);
      if (!inside || (e.shiftKey && (document.activeElement === first || document.activeElement.getAttribute('tabindex') === '-1'))) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target;
    const typing = target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable);
    if (typing) return;
    const isActivate = e.key === 'Enter' || e.key === ' ';

    // Splash: Invio o Spazio avviano (se il focus è su un altro pulsante vale il suo comportamento normale)
    if (isActivate && !screens.splash.classList.contains('hidden') && !state.setupOpened &&
        !(target && target.tagName === 'BUTTON')) {
      e.preventDefault();
      onSplashClick();
      return;
    }

    // Fase II: il logo si gira con Invio o Spazio
    if (isActivate && !dialog && state.phase === 2 && !state.phase2Revealed &&
        !screens.phase2.classList.contains('hidden') && !(target && /^(BUTTON|A)$/.test(target.tagName))) {
      e.preventDefault();
      revealPhase2();
      return;
    }

    // Domanda aperta: A, B, C e J
    if (dialog === popups.question) {
      const key = String(e.key).toUpperCase();
      if (key === 'A' || key === 'B' || key === 'C') {
        const btn = document.querySelector(`.q-answer-btn[data-ans="${key}"]`);
        if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
      } else if (key === 'J') {
        const joker = $('q-joker-btn');
        if (joker && !joker.disabled && !joker.classList.contains('hidden')) { e.preventDefault(); joker.click(); }
      }
    }
  });
}

/* ── SPLASH ────────────────────────────────────────────────── */
function setupSplash() {
  // Play intro audio on first user interaction (autoplay policy)
  const splash = $('splash-clickable');
  splash.addEventListener('click', onSplashClick, { once: true });

  // Also catch clicks anywhere on the splash screen
  screens.splash.addEventListener('click', onSplashClick, { once: true });
}

function onSplashClick() {
  // Il click sul logo risale anche al contenitore: apriamo il setup una sola volta
  if (state.setupOpened) return;
  state.setupOpened = true;
  if (!state.introPlayed) {
    playAudio('intro');
    state.introPlayed = true;
  }
  // Stop intro when it ends, then play theme (handled in startGame)
  openPlayerSetup();
}

/* ── PLAYER SETUP POPUP ────────────────────────────────────── */
let selectedCount = 2;

/* Nomi predefiniti (capitani dell'Enterprise) usati se il giocatore
   non personalizza il proprio nome nella fase di imbarco */
const DEFAULT_PLAYER_NAMES = [
  'April',
  'Pike',
  'Kirk',
  'Harriman',
  'Garrett',
  'Picard'
];

function defaultPlayerName(i) {
  return (DEFAULT_PLAYER_NAMES[i] || ('Giocatore ' + (i + 1))).toUpperCase();
}

/* ── NOMI GIOCATORI DOPPI ───────────────────────────────────
   Due giocatori con lo stesso nome non si distinguono nel punteggio e farebbero abbinare lo stesso Personal
   Topic a entrambi. Il confronto ignora maiuscole, spazi in più e accenti; un campo vuoto vale il suo nome
   suggerito, quindi «KIRK» scritto a mano nel secondo campo collide con il primo campo lasciato vuoto. */
function nameKey(name) {
  return name.trim().replace(/\s+/g, ' ').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function checkDuplicateNames() {
  const inputs = Array.from(document.querySelectorAll('.player-name-input'));
  const keys = inputs.map((input, i) => nameKey(input.value) || nameKey(defaultPlayerName(i)));
  const dupKeys = new Set(keys.filter((k, i) => keys.indexOf(k) !== i));
  const shown = [];
  inputs.forEach((input, i) => {
    const isDup = dupKeys.has(keys[i]);
    input.classList.toggle('dup', isDup);
    if (isDup) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    if (isDup && !shown.includes(keys[i])) shown.push(keys[i]);
  });
  const box = $('players-dup-msg');
  if (box) {
    if (shown.length) {
      box.textContent = (shown.length === 1 ? 'Nome ripetuto: ' : 'Nomi ripetuti: ') + shown.join(', ') +
        '. Ogni giocatore deve avere un nome diverso (un campo vuoto usa il nome suggerito).';
      box.classList.remove('hidden');
    } else {
      box.textContent = '';
      box.classList.add('hidden');
    }
  }
  return shown.length > 0;
}

function populateMissionSelect() {
  const select = $('mission-select');
  if (!select || typeof MISSIONS === 'undefined') return;
  select.innerHTML = '';
  MISSIONS.forEach(mission => {
    const opt = document.createElement('option');
    opt.value = mission.file;
    opt.textContent = mission.name;
    select.appendChild(opt);
  });
}

/* Anteprima Fase II nel setup: mostra i Personal Topic della missione scelta e
   se il nome digitato da un concorrente coincide col titolo (altrimenti la Fase II
   non parte, o l'argomento non viene giocato). */
const missionCache = {};
let hintToken = 0;
let hintTopics = []; // Personal Topic della missione selezionata (per il pulsante di compilazione)

/* Nome del concorrente corrispondente a un Personal Topic: il titolo senza l'eventuale prefisso "TOPIC:" */
function topicPlayerName(title) {
  return String(title || '').replace(/^\s*(PERSONAL\s+)?TOPIC\s*[:\-–—]?\s*/i, '').trim().toUpperCase();
}

/* Pulsante "USA I NOMI DEI TOPIC": imposta numero di partecipanti e nominativi
   in base ai Personal Topic della missione scelta (massimo 6 concorrenti). */
function fillNamesFromTopics() {
  if (hintTopics.length === 0) return;
  const names = hintTopics.map(c => topicPlayerName(c.name));
  const count = Math.min(6, Math.max(2, names.length));
  selectedCount = count;
  document.querySelectorAll('.count-btn').forEach(b => {
    b.classList.toggle('active', parseInt(b.dataset.count) === count);
  });
  buildNameInputs(count);
  document.querySelectorAll('.player-name-input').forEach((input, i) => {
    if (names[i]) input.value = names[i];
  });
  updatePhase2Hint();
}

function loadMissionData(file) {
  if (!missionCache[file]) {
    missionCache[file] = fetch(file)
      .then(res => { if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
      .catch(err => { delete missionCache[file]; throw err; });
  }
  return missionCache[file];
}

async function updatePhase2Hint() {
  checkDuplicateNames(); // chiamata a ogni modifica di nomi, numero giocatori o missione
  const box = $('phase2-setup-hint');
  const select = $('mission-select');
  if (!box) return;
  const token = ++hintToken;
  const hide = () => { hintTopics = []; box.classList.add('hidden'); box.innerHTML = ''; };
  if (!select || !select.value) return hide();

  let data;
  try {
    data = await loadMissionData(select.value);
  } catch (e) {
    return hide();
  }
  if (token !== hintToken) return; // nel frattempo è cambiata missione o nome

  const cats = ((data && data.categories) || []).filter(c => getCategoryType(c) === 'personal');
  if (cats.length === 0) return hide();
  hintTopics = cats;

  const names = Array.from(document.querySelectorAll('.player-name-input'))
    .map((input, i) => input.value.trim().toUpperCase() || defaultPlayerName(i));
  const owners = matchTopics(cats, names);
  const ownerOf = cat => {
    const idx = Object.keys(owners).find(k => owners[k] === cat);
    return idx === undefined ? null : names[idx];
  };
  const matched = cats.filter(c => ownerOf(c) !== null).length;

  const rows = cats.map(cat => {
    const owner = ownerOf(cat);
    const sub = cat.subtitle ? ` <small>(${escHtml(cat.subtitle)})</small>` : '';
    return `<div class="p2h-row ${owner ? 'ok' : 'ko'}">
      <span class="p2h-topic">${escHtml(cat.name)}${sub}</span>
      <span class="p2h-owner">${owner ? escHtml(owner) : 'nessun concorrente'}</span>
      <span class="p2h-mark">${owner ? '&#10003;' : '&#10007;'}</span>
    </div>`;
  }).join('');

  let msg, cls;
  if (matched === 0) {
    msg = 'Nessun nome coincide: la Fase II non parte e i Personal Topic finiscono sul tabellone unico.';
    cls = 'warn';
  } else if (matched < cats.length) {
    msg = 'Fase II attiva. Gli argomenti con &#10007; non verranno giocati.';
    cls = 'info';
  } else {
    msg = 'Fase II attiva: tutti gli argomenti hanno un concorrente.';
    cls = 'good';
  }

  box.innerHTML = `
    <div class="p2h-head">
      <div class="p2h-title"><i class="fa-solid fa-user-astronaut"></i> FASE II &bull; PERSONAL TOPIC</div>
      <button type="button" id="p2h-fill-btn" class="p2h-fill-btn"
        title="Imposta i nominativi con i nomi dei Personal Topic (massimo 6 concorrenti)">
        <i class="fa-solid fa-wand-magic-sparkles"></i> USA I NOMI DEI TOPIC
      </button>
    </div>
    ${rows}
    <div class="p2h-msg ${cls}">${msg}</div>`;
  box.classList.remove('hidden');
}

function openPlayerSetup() {
  popups.players.classList.remove('hidden');
  focusDialog(popups.players);
  warmUpAudio(['theme']); // la musica di gioco parte all'ENGAGE: si carica mentre si scrivono i nomi
  buildNameInputs(selectedCount);
  populateMissionSelect();
  updatePhase2Hint();

  const missionSelect = $('mission-select');
  if (missionSelect) missionSelect.addEventListener('change', updatePhase2Hint);

  // Il riquadro viene ridisegnato a ogni modifica: il clic sul pulsante è delegato al contenitore
  const hintBox = $('phase2-setup-hint');
  if (hintBox) hintBox.addEventListener('click', e => {
    if (e.target.closest('#p2h-fill-btn')) fillNamesFromTopics();
  });

  // Count buttons
  document.querySelectorAll('.count-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedCount = parseInt(btn.dataset.count);
      buildNameInputs(selectedCount);
    });
  });

  $('btn-engage').addEventListener('click', startGame);

  // Partita salvata: riquadro "Riprendi partita"
  renderResumeBox();
  const resumeBtn = $('btn-resume');
  if (resumeBtn) resumeBtn.addEventListener('click', resumeSavedGame);
  const discardBtn = $('btn-discard-save');
  if (discardBtn) discardBtn.addEventListener('click', () => {
    if (confirm('Scartare la partita salvata?')) {
      clearSave();
      renderResumeBox();
    }
  });
}

function buildNameInputs(count) {
  const container = $('name-inputs-container');
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const row = document.createElement('div');
    row.className = 'player-name-row';
    const badge = document.createElement('div');
    badge.className = `player-num-badge p${i}`;
    badge.textContent = i + 1;
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'player-name-input';
    input.placeholder = defaultPlayerName(i);
    input.maxLength = 14;
    input.style.textTransform = 'uppercase';
    input.dataset.index = i;
    input.addEventListener('input', updatePhase2Hint);
    row.appendChild(badge);
    row.appendChild(input);
    container.appendChild(row);
  }
  // Focus first input
  setTimeout(() => container.querySelector('input')?.focus(), 50);
  updatePhase2Hint();
}

/* ── AVVIO PARTITA (ENGAGE / RIPRENDI) ──────────────────────── */
/* Una sola partenza alla volta: il caricamento del JSON è asincrono, quindi un doppio clic (o un clic su
   ENGAGE seguito da RIPRENDI) avvierebbe due partite sovrapposte. Il blocco si toglie solo se l'avvio fallisce. */
let gameStarting = false;

async function guardedStart(button, startFn) {
  if (gameStarting) return;
  gameStarting = true;
  if (button) button.disabled = true;
  let started = false;
  try {
    started = await startFn();
  } catch (e) {
    console.error('Errore durante l\'avvio della partita:', e);
    alert('Errore imprevisto durante l\'avvio della partita. Riprova.');
  }
  if (!started) {
    gameStarting = false;
    if (button) button.disabled = false;
  }
}

function startGame() {
  return guardedStart($('btn-engage'), beginGame);
}

/* ── CONTROLLO DEI DATI DELLA MISSIONE ─────────────────────── */
const DEFAULT_GRADIENT = ['#008080', '#005f5f'];

/* Controlla il JSON di una missione prima di usarlo. Ciò che si può sistemare senza cambiare il senso
   (id, nome o colori mancanti, punti scritti come testo, risposta corretta in minuscolo, opzioni numeriche)
   viene corretto da solo; il resto, che farebbe fallire il tabellone o una domanda a partita in corso,
   finisce nell'elenco dei problemi restituito. */
function checkMissionData(data) {
  const problems = [];
  if (!data || typeof data !== 'object' || !Array.isArray(data.categories) || data.categories.length === 0) {
    return ['il file non contiene nessuna materia'];
  }
  data.categories.forEach((cat, ci) => {
    if (!cat || typeof cat !== 'object') { problems.push(`materia ${ci + 1}: dati non validi`); return; }
    if (cat.id === undefined || cat.id === null || String(cat.id).trim() === '') {
      cat.id = `materia_${ci + 1}`;
      console.warn(`Materia ${ci + 1} senza id: assegnato "${cat.id}"`);
    } else {
      cat.id = String(cat.id);
    }
    if (typeof cat.name !== 'string' || !cat.name.trim()) {
      cat.name = `MATERIA ${ci + 1}`;
      console.warn(`Materia ${ci + 1} senza nome: assegnato "${cat.name}"`);
    }
    if (!Array.isArray(cat.gradient) || cat.gradient.length < 2 ||
        cat.gradient.slice(0, 2).some(c => typeof c !== 'string' || !c.trim())) {
      cat.gradient = DEFAULT_GRADIENT.slice();
      console.warn(`${cat.name}: colori mancanti, uso quelli predefiniti`);
    }
    if (!Array.isArray(cat.questions) || cat.questions.length === 0) {
      problems.push(`${cat.name}: nessuna domanda`);
      return;
    }
    cat.questions.forEach((q, qi) => {
      const where = `${cat.name}, domanda ${qi + 1}`;
      if (!q || typeof q !== 'object') { problems.push(`${where}: dati non validi`); return; }
      if (typeof q.points === 'string' && q.points.trim() !== '' && Number.isFinite(Number(q.points))) {
        q.points = Number(q.points);
      }
      if (typeof q.points !== 'number' || !Number.isFinite(q.points)) problems.push(`${where}: punteggio non valido`);
      if (typeof q.text !== 'string' || !q.text.trim()) problems.push(`${where}: testo mancante`);
      if (Array.isArray(q.options)) {
        q.options = q.options.map(o => (typeof o === 'number' ? String(o) : o));
      }
      if (!Array.isArray(q.options) || q.options.length < 3 ||
          q.options.slice(0, 3).some(o => typeof o !== 'string' || !o.trim())) {
        problems.push(`${where}: servono tre opzioni compilate`);
      }
      if (typeof q.correct === 'string') q.correct = q.correct.trim().toUpperCase();
      if (!['A', 'B', 'C'].includes(q.correct)) problems.push(`${where}: risposta corretta non valida`);
      if (q.image !== undefined && q.image !== null && typeof q.image !== 'string') q.image = null;
    });
  });
  return problems;
}

/* Controlla e rende utilizzabile il JSON appena caricato: { data, problems } */
function prepareMissionData(data) {
  const problems = checkMissionData(data);
  return { data: problems.length ? data : ensureUniqueCategoryIds(data), problems };
}

function showMissionProblems(problems, intro) {
  const shown = problems.slice(0, 8).map(p => '- ' + p).join('\n');
  const more = problems.length > 8 ? `\n- … e altri ${problems.length - 8}` : '';
  alert(`${intro}\n\n${shown}${more}\n\nCorreggi il file con l'editor, oppure scegli un'altra missione.`);
}

async function beginGame() {
  if (checkDuplicateNames()) {
    const firstDup = document.querySelector('.player-name-input.dup');
    if (firstDup) firstDup.focus();
    return false; // l'avviso resta visibile sotto i nomi; ENGAGE torna attivo
  }
  const missionSelect = $('mission-select');
  const selectedJson = missionSelect ? missionSelect.value : 'data/quiz.json';

  try {
    const res = await fetch(selectedJson);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const prepared = prepareMissionData(await res.json());
    if (prepared.problems.length) {
      console.error('Missione non valida:', prepared.problems);
      showMissionProblems(prepared.problems, 'La missione non può essere avviata: i dati non sono validi.');
      return false;
    }
    state.quizData = prepared.data;
  } catch (e) {
    console.error('Impossibile caricare il file JSON della missione:', e);
    alert('Errore: impossibile caricare il file JSON della missione.');
    return false;
  }

  state.missionFile = selectedJson;
  clearSave(); // una nuova partita sostituisce l'eventuale salvataggio precedente

  const inputs = document.querySelectorAll('.player-name-input');
  const players = [];
  inputs.forEach((input, i) => {
    const name = input.value.trim().toUpperCase() || defaultPlayerName(i);
    players.push({ name: name, score: 0, questionsCount: 0, jollyUsed: false, p2Correct: 0, p2Bonus: 0 });
  });

  state.players = players;
  // Fase II solo se almeno un argomento Personal Topic ha il nome di un concorrente
  state.topicOwners = matchTopicOwners();
  // Random first player
  state.currentIndex = Math.floor(Math.random() * players.length);

  popups.players.classList.add('hidden');

  // Riproduce il suono di ENGAGE alla conferma giocatori
  playAudio('engage');

  // Audio handoff: stop intro, play theme
  stopAudio('intro');
  playAudio('theme');
  warmUpAudio(['winner']); // serve solo a fine partita: si carica ora, a partita iniziata
  warmUpTrophy();

  showScreen('game');
  buildGameBoard();
  updatePlayerDisplays();
  updateTurnBanner();
  return true;
}

/* ── SCREENS ───────────────────────────────────────────────── */
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.add('hidden'));
  screens[name].classList.remove('hidden');

  const btnHeaderRules = $('header-rules-btn');
  if (btnHeaderRules) {
    if (name === 'game' || name === 'gameover' || name === 'phase1' || name === 'phase2') {
      btnHeaderRules.classList.remove('hidden');
    } else {
      btnHeaderRules.classList.add('hidden');
    }
  }
}

/* ── GAME BOARD ────────────────────────────────────────────── */
function buildGameBoard() {
  buildPlayersColumn();
  buildCategoriesGrid();
}

function buildPlayersColumn() {
  const sidebar = $('players-sidebar');
  const mobileBar = $('players-mobile-bar');
  sidebar.innerHTML = '';
  mobileBar.innerHTML = '';

  state.players.forEach((p, i) => {
    // Desktop card
    const card = document.createElement('div');
    card.className = 'player-card';
    card.id = `player-card-${i}`;
    card.innerHTML = `
      <div class="p-name">${escHtml(p.name)}</div>
      <div class="p-score" id="score-${i}">0</div>
      <div class="joker-ind p-joker" id="joker-${i}"><i class="fa-solid fa-bell-concierge"></i><span>Jolly</span></div>
    `;
    sidebar.appendChild(card);

    // Mobile card
    const mCard = document.createElement('div');
    mCard.className = 'p-card-mobile';
    mCard.id = `player-mobile-${i}`;
    mCard.innerHTML = `
      <span class="pm-left">
        <span class="pm-name">${escHtml(p.name)}</span>
        <span class="joker-ind pm-joker" id="mjoker-${i}"><i class="fa-solid fa-bell-concierge"></i></span>
      </span>
      <span class="pm-score" id="mscore-${i}">0</span>
    `;
    mobileBar.appendChild(mCard);
  });
}

function buildCategoriesGrid() {
  const grid = $('categories-grid');
  grid.innerHTML = '';

  getBoardCategories().forEach(cat => {
    const card = buildCategoryCard(cat);
    grid.appendChild(card);
  });
}

/* Categorie Personal Topic: se presenti, vengono giocate nella Fase II */
function getPersonalCategories() {
  if (!state.quizData || !state.quizData.categories) return [];
  return state.quizData.categories.filter(cat => getCategoryType(cat) === 'personal');
}

/* La Fase II esiste solo se almeno un concorrente ha un Personal Topic col proprio nome.
   Altrimenti si gioca in un'unica fase con tutte le categorie sul tabellone. */
function hasPhase2() {
  return Object.keys(state.topicOwners || {}).length > 0;
}

/* Categorie mostrate sul tabellone principale (Fase I) */
function getBoardCategories() {
  if (!state.quizData || !state.quizData.categories) return [];
  if (!hasPhase2()) return state.quizData.categories;
  return state.quizData.categories.filter(cat => getCategoryType(cat) !== 'personal');
}

/* Normalizza il tipo per mantenere compatibilità con i vecchi JSON che
   usavano ancora il flag booleano isRiskio. */
function getCategoryType(cat) {
  if (!cat) return 'normal';
  if (cat.type === 'blind') return 'blind';
  if (cat.type === 'personal' || cat.type === 'personal-topic' || cat.type === 'personalTopic') {
    return 'personal';
  }
  if (cat.type === 'riskio' || cat.isRiskio) return 'riskio';
  return 'normal';
}

function buildCategoryCard(cat) {
  const card = document.createElement('div');
  card.className = 'cat-card';
  card.dataset.catId = cat.id;
  const categoryType = getCategoryType(cat);
  const isPersonalTopic = categoryType === 'personal';
  if (isPersonalTopic) card.classList.add('personal-topic-card');
  // Card larga: la materia con "wide": true occupa tutta la riga del tabellone (3 colonne su desktop)
  if (cat.wide === true) card.classList.add('cat-card-wide');
  card.style.background = `linear-gradient(135deg, ${cat.gradient[0]}, ${cat.gradient[1]})`;

  // Header with icon + name
  const header = document.createElement('div');
  header.className = 'cat-card-header';

  // Icon (try img, fallback to FA delta)
  const img = document.createElement('img');
  img.className = 'cat-icon';
  img.src = cat.icon;
  img.alt = '';
  img.onerror = function() {
    this.style.display = 'none';
    const fb = document.createElement('div');
    fb.className = 'cat-icon-fallback';
    fb.innerHTML = '<i class="fa-solid fa-star"></i>';
    header.insertBefore(fb, header.firstChild);
  };

  const nameEl = document.createElement('div');
  nameEl.className = 'cat-name';
  nameEl.textContent = cat.name;

  header.appendChild(img);
  header.appendChild(nameEl);

  // Points row
  const pointsRow = document.createElement('div');
  pointsRow.className = 'cat-points-row';

  const isBlind = categoryType === 'blind';

  cat.questions.forEach((q, idx) => {
    const btn = document.createElement("button");
    btn.className = "point-btn";
    btn.textContent = isBlind ? "?".repeat(idx + 1) : q.points;
    btn.dataset.catId   = cat.id;
    btn.dataset.points  = q.points;
    btn.id = questionBtnId(cat.id, idx);
    btn.addEventListener("click", () => openQuestion(cat, q));
    pointsRow.appendChild(btn);
  });

  card.appendChild(header);
  card.appendChild(pointsRow);
  // Se la materia è già esaurita (ripresa di una partita salvata) la card nasce oscurata
  card.classList.toggle('cat-card-done', isCategoryExhausted(cat));
  return card;
}

/* ── MATERIA ESAURITA ───────────────────────────────────────── */
/* Una materia è esaurita quando tutte le sue domande sono state giocate: i pulsanti dei punti
   si disattivano uno a uno e, all'ultima domanda, l'intera card si oscura (classe .cat-card-done,
   vedi style.css: l'intensità si regola con --cat-done-opacity e --cat-done-gray). */
function isCategoryExhausted(cat) {
  return !!cat && cat.questions.length > 0 && cat.questions.every((q, qi) => isAnswered(cat, qi));
}

function updateCategoryCardState(cat) {
  if (!cat) return;
  document.querySelectorAll('#categories-grid .cat-card').forEach(card => {
    if (card.dataset.catId === cat.id) card.classList.toggle('cat-card-done', isCategoryExhausted(cat));
  });
}

/* ── CHIAVI DELLE DOMANDE ───────────────────────────────────── */
/* Una domanda si identifica con id della materia + indice nella sua lista: due domande con gli stessi
   punti nella stessa materia (o punti modificati a mano) non si confondono più tra loro. */
function answerKey(catId, qIndex) { return `${catId}_${qIndex}`; }
function questionBtnId(catId, qIndex) { return `btn-${catId}-${qIndex}`; }
function isAnswered(cat, qIndex) { return !!state.answered[answerKey(cat.id, qIndex)]; }

/* Rende univoci gli id delle materie (un JSON con id doppi farebbe collidere pulsanti e risposte).
   Il primo resta com'è, i successivi diventano "<id>-2", "<id>-3", … */
function ensureUniqueCategoryIds(data) {
  const seen = new Set();
  ((data && data.categories) || []).forEach(cat => {
    let id = cat.id, n = 2;
    while (seen.has(id)) { id = `${cat.id}-${n++}`; }
    if (id !== cat.id) {
      console.warn(`ID materia duplicato "${cat.id}": rinominato in "${id}"`);
      cat.id = id;
    }
    seen.add(id);
  });
  return data;
}

/* Salvataggi v1 (chiave "catId_punti") → chiave "catId_indice" */
function migrateAnsweredV1(answered, cats) {
  const out = {};
  cats.forEach(cat => cat.questions.forEach((q, qi) => {
    if (answered[`${cat.id}_${q.points}`]) out[answerKey(cat.id, qi)] = true;
  }));
  return out;
}

/* ── QUESTION POPUP ────────────────────────────────────────── */
function openQuestion(cat, q) {
  state.currentQ        = q;
  state.currentCatId    = cat.id;
  state.currentQIndex   = cat.questions.indexOf(q);
  state.currentPoints   = q.points;
  state.currentGradient = cat.gradient;
  state.catName         = cat.name;

  // Header color
  const header = $('q-popup-header');
  header.style.background = `linear-gradient(90deg, ${cat.gradient[0]}, ${cat.gradient[1]})`;
  header.style.color = '#f8f8ff';

  // Ripristina stili del popup che potrebbero essere stati alterati da Blind / Personal Topic
  const popupEl = header.parentElement;
  popupEl.classList.remove('blind-correct-popup', 'blind-wrong-popup');

  const categoryType = getCategoryType(cat);
  // Per i Personal Topic l'etichetta mostra l'argomento (subtitle), non il nome del concorrente
  $('q-category-label').textContent = (categoryType === 'personal' && cat.subtitle) ? cat.subtitle : cat.name;
  const isBlind = categoryType === "blind";
  const isPersonalTopic = categoryType === "personal";
  const idx = cat.questions.indexOf(q);
  $("q-points-label").textContent = isBlind ? "?".repeat(idx + 1) : q.points + " PT";

  const iconImg = $('q-category-icon');
  if (iconImg) {
    iconImg.classList.toggle('personal-topic-icon', isPersonalTopic);
    if (cat.icon) {
      // Se l'icona non si carica (es. URL esterno rotto) viene nascosta
      iconImg.onerror = () => { iconImg.style.display = 'none'; };
      iconImg.src = cat.icon;
      iconImg.style.display = 'block';
    } else {
      iconImg.onerror = null;
      iconImg.style.display = 'none';
      iconImg.src = '';
    }
  }

  // Turn
  const currentPlayer = state.players[state.currentIndex];
  $('q-turn-indicator').innerHTML =
    `<i class="fa-solid fa-circle-chevron-right"></i> &nbsp;TOCCA A <strong>${escHtml(currentPlayer.name)}</strong>`;

  // Image
  const img = $('q-image');
  if (q.image) {
    // Se l'immagine non si carica (file mancante o link rotto) viene nascosta
    img.onerror = () => { img.style.display = 'none'; };
    img.src = q.image;
    img.style.display = 'block';
  } else {
    img.onerror = null;
    img.style.display = 'none';
    img.src = '';
  }

  // Question text
  $('q-text').textContent = q.text;

  // Options
  $('q-ans-a').textContent = q.options[0];
  $('q-ans-b').textContent = q.options[1];
  $('q-ans-c').textContent = q.options[2];

  // Reset buttons
  const answerBtns = document.querySelectorAll('.q-answer-btn');
  answerBtns.forEach(btn => {
    btn.classList.remove('correct', 'wrong', 'eliminated', 'selected');
    btn.removeAttribute('aria-pressed');
    btn.disabled = false;
  });

  // Hide result message
  const resultMsg = $('q-result-msg');
  resultMsg.style.display = 'none';
  $('q-points-awarded').style.display = 'none';

  // Attach answer handlers (fresh clone to remove old listeners)
  answerBtns.forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener('click', () => onAnswerClick(newBtn));
  });

  // Restore option texts after clone
  $('q-ans-a').textContent = q.options[0];
  $('q-ans-b').textContent = q.options[1];
  $('q-ans-c').textContent = q.options[2];

  updateJokerButton();

  popups.question.classList.remove('hidden');
  focusDialog(popups.question);
}

/* ── JOLLY (Fase I) ────────────────────────────────────────── */
/* Ogni giocatore ha un solo jolly, utilizzabile in Fase I: elimina una
   delle risposte sbagliate della domanda in corso. */
function setupJoker() {
  const btn = $('q-joker-btn');
  if (btn) btn.addEventListener('click', useJoker);
}

/* Mostra/abilita il pulsante: attivo solo in Fase I e solo se il giocatore
   di turno non ha già usato il suo jolly. */
function updateJokerButton() {
  const btn = $('q-joker-btn');
  if (!btn) return;
  const player = state.players[state.currentIndex];
  const inPhase1 = state.phase === 1;
  btn.classList.toggle('hidden', !inPhase1);
  const used = !!(player && player.jollyUsed);
  btn.disabled = used;
  btn.title = used
    ? 'Jolly già utilizzato'
    : 'Elimina una risposta sbagliata (una sola volta per partita) · tasto J';
  btn.setAttribute('aria-label', btn.title);
}

function useJoker() {
  const player = state.players[state.currentIndex];
  const q = state.currentQ;
  if (!player || !q || player.jollyUsed || state.phase !== 1) return;

  // Candidate: risposte sbagliate ancora attive (non già eliminate né bloccate)
  const candidates = Array.from(document.querySelectorAll('.q-answer-btn'))
    .filter(btn => btn.dataset.ans !== q.correct && !btn.disabled);
  if (candidates.length === 0) return;

  const target = candidates[Math.floor(Math.random() * candidates.length)];
  target.classList.add('eliminated');
  target.classList.remove('selected');
  target.removeAttribute('aria-pressed');
  target.disabled = true;

  player.jollyUsed = true;
  updateJokerButton();
  updatePlayerDisplays();
}

/* Doppia conferma (Fase I e Fase II): il primo clic evidenzia la risposta in arancio,
   un clic su un'altra risposta sposta l'evidenziazione, il secondo clic sulla risposta
   già evidenziata la conferma e assegna i punti. Vale anche per i tasti A, B e C
   (due pressioni consecutive sulla stessa lettera). */
function onAnswerClick(btn) {
  if (!btn || btn.disabled || !state.currentQ) return;
  if (btn.classList.contains('selected')) {
    handleAnswer(btn.dataset.ans);
    return;
  }
  document.querySelectorAll('.q-answer-btn').forEach(b => {
    b.classList.remove('selected');
    b.removeAttribute('aria-pressed');
  });
  btn.classList.add('selected');
  btn.setAttribute('aria-pressed', 'true');
}

function handleAnswer(chosen) {
  const q = state.currentQ;
  const correct = q.correct;
  const isCorrect = (chosen === correct);

  const cat = state.quizData.categories.find(c => c.id === state.currentCatId);
  const categoryType = getCategoryType(cat);
  const isBlind = categoryType === 'blind';
  const isPersonalTopic = categoryType === 'personal';

  // Mostra il punteggio reale anche se era Blind
  $('q-points-label').textContent = q.points + ' PT';

  // Cambia il colore dell'intero popup (verde/rosso) per Blind e Personal Topic
  const popupEl = $('q-popup-header').parentElement;
  const highlightPopup = isBlind || isPersonalTopic;
  if (highlightPopup) {
    if (isCorrect) {
      popupEl.classList.add('blind-correct-popup');
    } else {
      popupEl.classList.add('blind-wrong-popup');
    }
  }

  // La domanda è chiusa: il jolly non è più utilizzabile
  const jokerBtn = $('q-joker-btn');
  if (jokerBtn) jokerBtn.disabled = true;

  // Disable all buttons
  document.querySelectorAll('.q-answer-btn').forEach(btn => {
    btn.disabled = true;
    btn.classList.remove('selected');
    btn.removeAttribute('aria-pressed');
    if (btn.dataset.ans === correct) btn.classList.add('correct');
    else if (btn.dataset.ans === chosen && !isCorrect) btn.classList.add('wrong');
  });

  // Update scores
  let resultText, awardsText;
  if (isCorrect) {
    state.players[state.currentIndex].score += state.currentPoints;
    // Fase II: conta le risposte corrette del titolare della card (bonus se 4 su 4)
    if (state.phase === 2) {
      state.players[state.currentIndex].p2Correct = (state.players[state.currentIndex].p2Correct || 0) + 1;
    }
    playAudio("ok");
    resultText = "<i class=\"fa-solid fa-circle-check\"></i> RIGHT!";
    if (state.currentPoints >= 0) {
      awardsText = "+" + state.currentPoints + " PUNTI <i class=\"fa-solid fa-angle-right\"></i> " + escHtml(state.players[state.currentIndex].name);
    } else {
      awardsText = "Il giocatore " + escHtml(state.players[state.currentIndex].name) + " perde " + Math.abs(state.currentPoints) + " punti";
    }
  } else {
    const isRiskio = categoryType === "riskio";
    if (isRiskio && !isBlind) {
      state.players[state.currentIndex].score -= 150;
    }
    // Personal Topic: chi sbaglia non perde punti; gli avversari guadagnano 250 punti fissi, indipendentemente dal valore della domanda
    const pts = isBlind
      ? (state.currentPoints >= 0 ? 150 : -250)
      : (isPersonalTopic ? 250 : (isRiskio ? 250 : 50));
    const winners = [];
    state.players.forEach((p, i) => {
      if (i !== state.currentIndex) {
        p.score += pts;
        winners.push(p.name);
      }
    });
    playAudio("wrong");
    resultText = "<i class=\"fa-solid fa-circle-xmark\"></i> WRONG!";
    if (pts >= 0) {
      if (isRiskio && !isBlind) {
        awardsText = "Il giocatore " + escHtml(state.players[state.currentIndex].name) + " perde 150 punti | +" + pts + " PUNTI <i class=\"fa-solid fa-angle-right\"></i> " + winners.map(escHtml).join(", ");
      } else {
        awardsText = "+" + pts + " PUNTI <i class=\"fa-solid fa-angle-right\"></i> " + winners.map(escHtml).join(", ");
      }
    } else {
      const labelGiocatori = winners.length === 1 ? "Il giocatore " : "I giocatori ";
      const labelPerde = winners.length === 1 ? " perde " : " perdono ";
      awardsText = labelGiocatori + winners.map(escHtml).join(", ") + labelPerde + Math.abs(pts) + " punti";
    }
  }

  // Show result
  const rm = $('q-result-msg');
  rm.innerHTML = resultText;
  rm.className = `q-result-msg ${isCorrect ? 'correct-msg' : 'wrong-msg'}`;
  rm.style.display = 'block';
  $('q-points-awarded').innerHTML = awardsText;
  $('q-points-awarded').style.display = 'block';

  // Incrementa il conteggio delle domande affrontate dal giocatore di turno
  state.players[state.currentIndex].questionsCount = (state.players[state.currentIndex].questionsCount || 0) + 1;

  // Mark question as answered
  const answeredCatId = state.currentCatId;
  state.answered[answerKey(state.currentCatId, state.currentQIndex)] = true;

  // Update UI
  updatePlayerDisplays();

  // Disable the played button on the board
  const boardBtn = $(questionBtnId(state.currentCatId, state.currentQIndex));
  if (boardBtn) boardBtn.disabled = true;

  // Advance turn (nella Fase II il turno resta al titolare della card)
  if (state.phase === 1) {
    state.currentIndex = (state.currentIndex + 1) % state.players.length;
  }

  // Salvataggio automatico: risposta, punteggi e turno sono già aggiornati
  saveGame();

  // Close popup after delay
  setTimeout(() => {
    popups.question.classList.add('hidden');
    // Ripristina stili del popup
    popupEl.classList.remove('blind-correct-popup', 'blind-wrong-popup');
    updateTurnBanner();
    updatePlayerDisplays();

    // Se era l'ultima domanda della materia, oscura anche la card sul tabellone
    updateCategoryCardState(getBoardCategories().find(c => c.id === answeredCatId));

    if (state.phase === 2) {
      onPhase2AnswerDone();
    } else if (checkGameOver()) {
      setTimeout(hasPhase2() ? showPhase1Summary : showGameOver, 1200);
    }
  }, highlightPopup ? 4000 : 2500); // Più tempo per Blind e Personal Topic per far leggere ed apprezzare l'evidenziazione
}

/* ── PLAYER DISPLAY ────────────────────────────────────────── */
function updatePlayerDisplays() {
  state.players.forEach((p, i) => {
    // Desktop
    const card = $(`player-card-${i}`);
    const scoreEl = $(`score-${i}`);
    if (card) {
      card.classList.toggle('active-turn', i === state.currentIndex);
    }
    if (scoreEl) scoreEl.textContent = p.score.toLocaleString('it-IT');

    // Mobile
    const mCard = $(`player-mobile-${i}`);
    const mScore = $(`mscore-${i}`);
    if (mCard) mCard.classList.toggle('active-turn', i === state.currentIndex);
    if (mScore) mScore.textContent = p.score.toLocaleString('it-IT');

    // Jolly: disponibile / già usato
    const jollyTip = p.jollyUsed ? 'Jolly già utilizzato' : 'Jolly disponibile';
    [$(`joker-${i}`), $(`mjoker-${i}`)].forEach(el => {
      if (!el) return;
      el.classList.toggle('used', !!p.jollyUsed);
      el.title = jollyTip;
      el.setAttribute('aria-label', jollyTip);
    });

    // Fase II
    const p2Card = $(`p2-player-${i}`);
    const p2Score = $(`p2-score-${i}`);
    if (p2Card) p2Card.classList.toggle('active-turn', state.phase === 2 && i === state.currentIndex);
    if (p2Score) p2Score.textContent = p.score.toLocaleString('it-IT');
  });
}

function updateTurnBanner() {
  const banner = $('turn-banner');
  if (!banner || state.players.length === 0) return;
  const name = state.players[state.currentIndex].name;
  banner.textContent = `★ È IL TURNO DI: ${name} ★`;
}

/* ── GAME OVER ─────────────────────────────────────────────── */
/* Fine della Fase I: tutte le domande del tabellone principale affrontate */
function checkGameOver() {
  const boardCats = getBoardCategories();
  const total = boardCats.reduce((sum, cat) => sum + cat.questions.length, 0);
  const answeredOnBoard = boardCats.reduce((sum, cat) =>
    sum + cat.questions.filter((q, qi) => isAnswered(cat, qi)).length, 0);
  return answeredOnBoard >= total;
}

/* Bonus di compensazione: +250 punti per ogni turno mancante rispetto al massimo.
   Viene calcolato una sola volta, al termine della Fase I (o della partita se non c'è Fase II). */
function applyCompensationBonus() {
  if (state.bonusApplied) return;
  state.bonusApplied = true;
  const maxQuestions = Math.max(...state.players.map(p => p.questionsCount || 0));
  state.players.forEach(p => {
    const missed = maxQuestions - (p.questionsCount || 0);
    if (missed > 0) {
      p.score += missed * 250;
      p.bonusMissed = missed * 250;
    }
  });
}

/* Classifica con gestione dei pari merito */
function getRankedPlayers() {
  const sorted = state.players
    .map((p, index) => ({ ...p, index }))
    .sort((a, b) => b.score - a.score || a.index - b.index);
  let currentRank = 1;
  return sorted.map((p, idx) => {
    if (idx > 0 && p.score < sorted[idx - 1].score) currentRank = idx + 1;
    return { ...p, rank: currentRank };
  });
}

/* ── FASE I: CLASSIFICA PROVVISORIA ────────────────────────── */
function showPhase1Summary() {
  applyCompensationBonus();
  updatePlayerDisplays();

  const list = $('p1-ranking-list');
  list.innerHTML = '';
  getRankedPlayers().forEach(p => {
    const item = document.createElement('div');
    item.className = 'go-rank-item' + (p.rank === 1 ? ' p1-leader' : '');
    const bonus = p.bonusMissed
      ? `<span class="p1-bonus" title="Compensazione turni mancanti">+${p.bonusMissed.toLocaleString('it-IT')} BONUS</span>`
      : '';
    item.innerHTML = `
      <span class="go-rank-pos">#${p.rank}</span>
      <span class="go-rank-name">${escHtml(p.name)}</span>
      ${bonus}
      <span class="go-rank-score">${p.score.toLocaleString('it-IT')} PT</span>
    `;
    list.appendChild(item);
  });

  const container = screens.phase1.querySelector('.phase1-container');
  if (container) container.classList.remove('flip-out');
  showScreen('phase1');
  saveGame();
}

/* ── FASE II: PERSONAL TOPIC ───────────────────────────────── */
function setupPhase2Controls() {
  const btn = $('btn-phase2');
  if (btn) btn.addEventListener('click', startPhase2);

  const stage = $('screen-phase2');
  if (stage) {
    stage.addEventListener('click', e => {
      if (state.phase !== 2 || state.phase2Revealed) return;
      if (e.target.closest('#header-rules-btn')) return;
      revealPhase2();
    });
  }
}

/* Normalizza un nome per confrontare concorrente e titolo dell'argomento */
function normalizeTopicName(str) {
  return String(str || '')
    .toUpperCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/^\s*(PERSONAL\s+)?TOPIC\s*[:\-–—]?\s*/, '')
    .replace(/[^A-Z0-9]/g, '');
}

/* Abbinamento concorrente -> Personal Topic: il titolo dell'argomento deve coincidere
   con il nome del concorrente (ignorando maiuscole, accenti, punteggiatura e un
   eventuale prefisso "TOPIC:"). L'ordine delle categorie nel JSON non conta.
   Gli argomenti senza concorrente corrispondente non vengono giocati. */
function matchTopics(cats, names) {
  const owners = {};
  names.forEach((name, i) => {
    const pName = normalizeTopicName(name);
    if (!pName) return;
    const cat = cats.find(c => normalizeTopicName(c.name) === pName &&
      !Object.values(owners).includes(c));
    if (cat) owners[i] = cat;
  });
  return owners;
}

function matchTopicOwners() {
  const cats = getPersonalCategories();
  const owners = matchTopics(cats, state.players.map(p => p.name));
  const unused = cats.filter(c => !Object.values(owners).includes(c));
  if (Object.keys(owners).length && unused.length) {
    console.warn('Fase II: argomenti senza concorrente corrispondente, non giocati:', unused.map(c => c.name));
  }
  return owners;
}

/* Coda della Fase II: dall'ultimo al primo della classifica provvisoria,
   solo per i concorrenti che hanno un Personal Topic */
function buildPhase2Queue() {
  return state.players
    .map((p, index) => ({ index, score: p.score }))
    .sort((a, b) => a.score - b.score || b.index - a.index)
    .filter(p => state.topicOwners[p.index])
    .map(p => ({ cat: state.topicOwners[p.index], playerIndex: p.index }));
}

function buildPhase2PlayersBar() {
  const bar = $('phase2-players');
  if (!bar) return;
  bar.innerHTML = '';
  state.players.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'p2-player';
    el.id = `p2-player-${i}`;
    el.innerHTML = `
      <span class="p2-player-name">${escHtml(p.name)}</span>
      <span class="p2-player-score" id="p2-score-${i}">${p.score.toLocaleString('it-IT')}</span>
    `;
    bar.appendChild(el);
  });
}

function startPhase2() {
  state.phase = 2;
  state.phase2Queue = buildPhase2Queue();
  state.phase2Pos = -1;
  state.phase2Revealed = false;

  if (state.phase2Queue.length === 0) {
    showGameOver();
    return;
  }

  // Reset del flipper (logo fronte, card retro)
  const flipper = $('phase2-flipper');
  flipper.classList.remove('flipped');
  $('phase2-card-viewport').innerHTML = '';
  $('phase2-hint').classList.remove('hidden');
  buildPhase2PlayersBar();
  $('phase2-players').classList.add('hidden');

  // Effetto flip: la classifica provvisoria ruota via, il nuovo tabellone entra ruotando
  const container = screens.phase1.querySelector('.phase1-container');
  if (container) container.classList.add('flip-out');
  setTimeout(() => {
    showScreen('phase2');
    const stage = $('phase2-stage');
    stage.classList.remove('flip-in');
    void stage.offsetWidth; // riavvia l'animazione
    stage.classList.add('flip-in');
    saveGame();
  }, 550);
}

function revealPhase2() {
  state.phase2Revealed = true;
  $('phase2-hint').classList.add('hidden');
  state.phase2Pos = 0;
  renderPhase2Card(false);
  $('phase2-flipper').classList.add('flipped');
  setTimeout(() => $('phase2-players').classList.remove('hidden'), 500);
}

function renderPhase2Card(animate) {
  const entry = state.phase2Queue[state.phase2Pos];
  if (!entry) return;
  const { cat, playerIndex } = entry;
  const player = state.players[playerIndex];

  state.currentIndex = playerIndex;
  updatePlayerDisplays();
  updateTurnBanner();

  const card = document.createElement('div');
  card.className = 'topic-card';
  const g = cat.gradient || ['#8a6d00', '#3d3000'];
  card.style.background = `linear-gradient(135deg, ${g[0]}, ${g[1]})`;

  // Sulla card si mostra l'argomento (subtitle), non il nome del concorrente (name).
  // Se il subtitle manca si ripiega sul nome.
  const subtitle = cat.subtitle ? `<div class="topic-card-subtitle">${escHtml(cat.subtitle)}</div>` : '';
  const title = cat.subtitle ? '' : `<div class="topic-card-title">${escHtml(cat.name)}</div>`;
  card.innerHTML = `
    <div class="topic-card-top">
      <div class="topic-card-photo"></div>
      <div class="topic-card-heading">
        <div class="topic-card-kicker">PERSONAL TOPIC &bull; ${state.phase2Pos + 1}/${state.phase2Queue.length}</div>
        ${title}
        ${subtitle}
      </div>
    </div>
    <div class="topic-card-turn"><i class="fa-solid fa-circle-chevron-right"></i> &nbsp;RISPONDE <strong>${escHtml(player.name)}</strong></div>
    <div class="topic-card-points"></div>
  `;

  // Foto / icona nel cerchio, con fallback
  const photo = card.querySelector('.topic-card-photo');
  if (cat.icon) {
    const img = document.createElement('img');
    img.src = cat.icon;
    img.alt = '';
    img.onerror = () => { photo.innerHTML = '<i class="fa-solid fa-user-astronaut"></i>'; };
    photo.appendChild(img);
  } else {
    photo.innerHTML = '<i class="fa-solid fa-user-astronaut"></i>';
  }

  const row = card.querySelector('.topic-card-points');
  cat.questions.forEach((q, qi) => {
    const btn = document.createElement('button');
    btn.className = 'point-btn topic-point-btn';
    btn.textContent = q.points;
    btn.id = questionBtnId(cat.id, qi);
    btn.disabled = isAnswered(cat, qi);
    btn.addEventListener('click', () => {
      state.currentIndex = playerIndex;
      openQuestion(cat, q);
    });
    row.appendChild(btn);
  });

  const viewport = $('phase2-card-viewport');
  const old = viewport.querySelector('.topic-card:not(.slide-out)');
  if (animate && old) {
    old.classList.add('slide-out');
    card.classList.add('slide-in');
    setTimeout(() => old.remove(), 700);
  } else {
    viewport.innerHTML = '';
  }
  viewport.appendChild(card);
  saveGame();
}

function onPhase2AnswerDone() {
  const entry = state.phase2Queue[state.phase2Pos];
  if (!entry) return;
  state.currentIndex = entry.playerIndex;
  updatePlayerDisplays();
  updateTurnBanner();

  const done = entry.cat.questions.every((q, qi) => isAnswered(entry.cat, qi));
  if (!done) return;

  const isLast = state.phase2Pos >= state.phase2Queue.length - 1;
  const goNext = () => {
    if (!isLast) {
      state.phase2Pos++;
      renderPhase2Card(true);
    } else {
      showGameOver();
    }
  };

  // Bonus "en plein": 4 domande su 4 corrette nel proprio Personal Topic.
  // Il popup resta a schermo finché non lo si clicca: solo allora si passa avanti.
  const perfect = applyPhase2PerfectBonus(entry, goNext);
  saveGame();
  if (!perfect) setTimeout(goNext, isLast ? 1200 : 900);
}

/* Assegna +500 punti al titolare della card se ha risposto correttamente a tutte
   e 4 le domande del proprio Personal Topic. Restituisce true se il bonus è stato assegnato. */
function applyPhase2PerfectBonus(entry, onDismiss) {
  const { cat, playerIndex } = entry;
  const player = state.players[playerIndex];
  if (!player || state.phase2Perfect[playerIndex]) return false;
  if (cat.questions.length !== PHASE2_PERFECT_QUESTIONS) return false;
  if ((player.p2Correct || 0) !== PHASE2_PERFECT_QUESTIONS) return false;

  state.phase2Perfect[playerIndex] = true;
  player.score += PHASE2_PERFECT_BONUS;
  player.p2Bonus = PHASE2_PERFECT_BONUS;
  updatePlayerDisplays();
  playAudio('ok');
  showPhase2BonusToast(player.name, onDismiss);
  return true;
}

/* Popup "BONUS PERFETTO": persistente. Si chiude con un clic (o Invio / Spazio) e solo
   allora viene chiamato onDismiss, che porta alla card successiva o alla classifica finale. */
function showPhase2BonusToast(playerName, onDismiss) {
  const stage = $('screen-phase2');
  if (!stage) { if (onDismiss) onDismiss(); return; }
  const toast = document.createElement('div');
  toast.className = 'phase2-bonus-toast';
  toast.setAttribute('role', 'button');
  toast.setAttribute('tabindex', '0');
  toast.setAttribute('aria-label', 'Bonus perfetto: clicca per continuare');
  toast.innerHTML = `
    <div class="p2b-title"><i class="fa-solid fa-star"></i> BONUS PERFETTO <i class="fa-solid fa-star"></i></div>
    <div class="p2b-text">${escHtml(playerName)} ha risposto correttamente a tutte e ${PHASE2_PERFECT_QUESTIONS} le domande!</div>
    <div class="p2b-points">+${PHASE2_PERFECT_BONUS.toLocaleString('it-IT')} PUNTI</div>
    <div class="p2b-hint">Clicca per continuare</div>
  `;
  stage.appendChild(toast);
  toast.focus({ preventScroll: true });

  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    toast.classList.add('p2b-out');
    setTimeout(() => toast.remove(), 500);
    if (onDismiss) onDismiss();
  };
  const onKey = e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    e.stopPropagation();
    close();
  };
  toast.addEventListener('click', close);
  document.addEventListener('keydown', onKey, true);
}

function showGameOver() {
  clearSave(); // partita conclusa: niente da riprendere
  stopAudio('theme');
  playAudio('winner');

  // Bonus di compensazione (se non già assegnato a fine Fase I)
  applyCompensationBonus();
  state.phase = 3;

  updatePlayerDisplays();

  showScreen('gameover');

  // Data stellare: "1" + anno (2 cifre) + mese (2 cifre) + "." + giorno (2 cifre)
  // es. 24 ottobre 2026 -> 12610.24
  const stardateEl = $('go-stardate-val');
  if (stardateEl) {
    stardateEl.textContent = getStardate(new Date());
  }
  // Stessa data stellare incisa sulla base del trofeo
  const trophyDateEl = $('go-trophy-date');
  if (trophyDateEl) {
    trophyDateEl.textContent = getStardate(new Date());
  }

  // Classifica con parimerito
  const rankedPlayers = getRankedPlayers();

  // Vincitori (tutti quelli con rank 1)
  const winners = rankedPlayers.filter(p => p.rank === 1);
  const winnerLabel = $('go-winner-box').querySelector('.go-winner-label');
  if (winnerLabel) {
    winnerLabel.textContent = winners.length > 1 ? '★ WINNERS ★' : '★ WINNER ★';
  }
  $('go-winner-name').innerHTML = winners.map(w => escHtml(w.name)).join(' &amp; ');
  $('go-winner-score').textContent = winners[0].score.toLocaleString('it-IT') + ' PT';

  // Altri in classifica (tutti tranne i vincitori principali)
  const list = $('go-ranking-list');
  list.innerHTML = '';
  rankedPlayers.forEach(p => {
    if (p.rank === 1) return; // Saltiamo i primi classificati perché sono già nel box dei vincitori
    const item = document.createElement('div');
    item.className = 'go-rank-item';
    item.innerHTML = `
      <span class="go-rank-pos">#${p.rank}</span>
      <span class="go-rank-name">${escHtml(p.name)}</span>
      <span class="go-rank-score">${p.score.toLocaleString('it-IT')} PT</span>
    `;
    list.appendChild(item);
  });
}

/* ── SALVATAGGIO AUTOMATICO ───────────────────────────────── */
/* Dopo ogni risposta (e a ogni cambio di fase) lo stato della partita viene scritto
   in localStorage: una ricarica accidentale non azzera più tutto. Alla riapertura il
   popup di setup propone "Riprendi partita". Il JSON della missione non viene salvato:
   si ricarica dal file, e le categorie si ritrovano per id. */
const SAVE_KEY = 'triviatrek.save.v1';

function currentScreenName() {
  return Object.keys(screens).find(k => !screens[k].classList.contains('hidden')) || 'game';
}

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage non disponibile */ }
}

function readSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const save = JSON.parse(raw);
    if (!save || (save.v !== 1 && save.v !== 2) || !save.missionFile || !Array.isArray(save.players) || save.players.length === 0) return null;
    return save;
  } catch (e) {
    return null;
  }
}

function saveGame() {
  if (!state.players.length || !state.missionFile || state.phase === 3) return;
  try {
    const owners = {};
    Object.keys(state.topicOwners || {}).forEach(i => { owners[i] = state.topicOwners[i].id; });
    localStorage.setItem(SAVE_KEY, JSON.stringify({
      v: 2,
      savedAt: Date.now(),
      missionFile: state.missionFile,
      players: state.players,
      currentIndex: state.currentIndex,
      answered: state.answered,
      phase: state.phase,
      bonusApplied: state.bonusApplied,
      phase2Perfect: state.phase2Perfect,
      topicOwners: owners,
      phase2Queue: state.phase2Queue.map(e => ({ catId: e.cat.id, playerIndex: e.playerIndex })),
      phase2Pos: state.phase2Pos,
      phase2Revealed: state.phase2Revealed,
      screen: currentScreenName()
    }));
  } catch (e) {
    /* storage pieno o non disponibile (es. navigazione privata): si gioca senza salvataggio */
  }
}

/* Riquadro "Partita in sospeso" nel popup di setup (visibile solo se esiste un salvataggio) */
function renderResumeBox() {
  const box = $('resume-box');
  if (!box) return;
  const save = readSave();
  if (!save) {
    box.classList.add('hidden');
    return;
  }
  const mission = (typeof MISSIONS !== 'undefined') ? MISSIONS.find(m => m.file === save.missionFile) : null;
  const when = new Date(save.savedAt);
  const stamp = when.toLocaleDateString('it-IT') + ' ' +
    when.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  const where = save.phase === 2 ? 'Fase II'
    : (save.screen === 'phase1' ? 'Fine Fase I' : 'In corso');
  const played = Object.keys(save.answered || {}).length;
  const scores = save.players
    .map(p => `${escHtml(p.name)} ${Number(p.score || 0).toLocaleString('it-IT')}`)
    .join(' &bull; ');
  $('resume-info').innerHTML = `
    <div class="resume-mission">${escHtml(mission ? mission.name : save.missionFile)}</div>
    <div class="resume-meta">${where} &bull; ${played} ${played === 1 ? 'domanda giocata' : 'domande giocate'} &bull; salvata il ${stamp}</div>
    <div class="resume-scores">${scores}</div>`;
  box.classList.remove('hidden');
  const btn = $('btn-resume');
  if (btn) btn.disabled = false;
}

function disableAnsweredOnBoard() {
  getBoardCategories().forEach(cat => cat.questions.forEach((q, qi) => {
    if (isAnswered(cat, qi)) {
      const btn = $(questionBtnId(cat.id, qi));
      if (btn) btn.disabled = true;
    }
  }));
}

function resumeSavedGame() {
  return guardedStart($('btn-resume'), beginResume);
}

async function beginResume() {
  const save = readSave();
  if (!save) { renderResumeBox(); return false; }

  let data;
  try {
    const res = await fetch(save.missionFile);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const prepared = prepareMissionData(await res.json());
    if (prepared.problems.length) {
      console.error('Missione salvata non valida:', prepared.problems);
      showMissionProblems(prepared.problems, 'La partita salvata non può essere ripresa: i dati della missione non sono validi.');
      return false;
    }
    data = prepared.data;
  } catch (e) {
    console.error('Impossibile caricare la missione salvata:', e);
    alert('Impossibile caricare la missione della partita salvata.');
    return false;
  }

  // Le categorie si ritrovano per id: se la missione è cambiata dopo il salvataggio non si può riprendere
  const cats = (data && data.categories) || [];
  const byId = id => cats.find(c => c.id === id);
  const owners = {};
  let consistent = true;
  Object.keys(save.topicOwners || {}).forEach(i => {
    const cat = byId(save.topicOwners[i]);
    if (cat) owners[i] = cat; else consistent = false;
  });
  const queue = (save.phase2Queue || []).map(e => ({ cat: byId(e.catId), playerIndex: e.playerIndex }));
  if (queue.some(e => !e.cat)) consistent = false;
  if (!consistent) {
    alert('La missione è stata modificata dopo il salvataggio: la partita non può essere ripresa. Puoi scartarla e iniziarne una nuova.');
    return false;
  }

  state.quizData       = data;
  state.missionFile    = save.missionFile;
  state.players        = save.players;
  state.currentIndex   = save.currentIndex || 0;
  // I salvataggi v1 usavano la chiave "catId_punti": si convertono nella chiave per indice
  state.answered       = save.v === 1 ? migrateAnsweredV1(save.answered || {}, cats) : (save.answered || {});
  state.phase          = save.phase === 2 ? 2 : 1;
  state.bonusApplied   = !!save.bonusApplied;
  state.phase2Perfect  = save.phase2Perfect || {};
  state.topicOwners    = owners;
  state.phase2Queue    = queue;
  state.phase2Pos      = typeof save.phase2Pos === 'number' ? save.phase2Pos : -1;
  state.phase2Revealed = !!save.phase2Revealed;

  popups.players.classList.add('hidden');
  playAudio('engage');
  stopAudio('intro');
  playAudio('theme');
  warmUpAudio(['winner']);
  warmUpTrophy();

  buildGameBoard();
  disableAnsweredOnBoard();
  updatePlayerDisplays();
  updateTurnBanner();

  if (state.phase === 2 && hasPhase2()) {
    restorePhase2();
  } else if (save.screen === 'phase1') {
    showPhase1Summary();
  } else {
    showScreen('game');
    // Ricarica avvenuta tra l'ultima risposta e il cambio schermata: si prosegue da dove era rimasta
    if (checkGameOver()) setTimeout(hasPhase2() ? showPhase1Summary : showGameOver, 800);
  }
  return true;
}

/* Ripristina la Fase II: card corrente (saltando quelle già completate) o logo ancora da girare */
function restorePhase2() {
  state.phase = 2;
  if (state.phase2Queue.length === 0) { showGameOver(); return; }
  buildPhase2PlayersBar();
  $('phase2-card-viewport').innerHTML = '';
  showScreen('phase2');
  const flipper = $('phase2-flipper');

  if (!state.phase2Revealed) {
    flipper.classList.remove('flipped');
    $('phase2-hint').classList.remove('hidden');
    $('phase2-players').classList.add('hidden');
    return;
  }

  // Se la ricarica è avvenuta dopo l'ultima risposta di una card, il bonus perfetto va comunque assegnato
  // (il popup resta a schermo fino al clic, poi la ripresa prosegue dalla card successiva)
  const isDone = e => e.cat.questions.every((q, qi) => isAnswered(e.cat, qi));
  const continueResume = startPos => {
    let pos = startPos;
    while (pos < state.phase2Queue.length && isDone(state.phase2Queue[pos])) {
      const entry = state.phase2Queue[pos];
      pos++;
      const next = pos;
      if (applyPhase2PerfectBonus(entry, () => continueResume(next))) { saveGame(); return; }
    }
    if (pos >= state.phase2Queue.length) {
      setTimeout(showGameOver, 1200);
      return;
    }
    state.phase2Pos = pos;
    $('phase2-hint').classList.add('hidden');
    renderPhase2Card(false);
    flipper.classList.add('flipped');
    $('phase2-players').classList.remove('hidden');
  };
  continueResume(Math.max(0, state.phase2Pos));
}

/* ── UTILS ─────────────────────────────────────────────────── */
function getStardate(date) {
  const pad = n => String(n).padStart(2, '0');
  const yy = pad(date.getFullYear() % 100);
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  return '1' + yy + mm + '.' + dd;
}

function escHtml(str) {
  const div = document.createElement('div');
  div.appendChild(document.createTextNode(str));
  return div.innerHTML;
}
