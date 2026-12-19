/* ============================================================
   TRIVIA TREK — editor.js
   Admin Panel Logic
   ============================================================ */

"use strict";

/* ── CONFIG ────────────────────────────────────────────────── */
const EDITOR_PASSWORD = "1863";

/* ── DOM REFS ──────────────────────────────────────────────── */
const lockScreen   = document.getElementById("editor-lock-screen");
const editorApp    = document.getElementById("editor-app");
const lockInput    = document.getElementById("lock-password");
const lockBtn      = document.getElementById("lock-btn");
const lockDenied   = document.getElementById("lock-denied-msg");
const loadInput    = document.getElementById("load-json-input");
const catTabsEl    = document.getElementById("cat-tabs");
const questionsEl  = document.getElementById("questions-editor");
const exportBtn    = document.getElementById("btn-export");
const resetPathsBtn = document.getElementById("btn-reset-paths");
const sfxOk        = document.getElementById("sfx-ok");
const sfxWrong     = document.getElementById("sfx-wrong");

const quizTitleInput  = document.getElementById("quiz-title");
const quizPrefixInput = document.getElementById("quiz-prefix");

/* Cartella condivisa delle icone di categoria (una sola copia per tutti i quiz).
   Percorso relativo alla radice del progetto, come tutti gli altri percorsi dei JSON. */
const ICONS_DIR = "img_quiz/icone/";

/* ── NORMALIZZAZIONE DEI DATI ─────────────────────────────────
   Formato ufficiale dei JSON: il tipo della materia è solo `type`
   (normal | riskio | blind | personal), senza il vecchio flag `isRiskio`; i percorsi
   locali di icone e immagini sono relativi (img_quiz/...), senza "/" iniziale.
   Gli URL esterni (http/https) non vengono toccati. */
function normalizeLocalPath(p) {
  if (typeof p !== "string" || !p) return p;
  if (/^(https?:)?\/\/|^data:/i.test(p)) return p;
  return p.replace(/\\/g, "/").replace(/^\/+/, "");
}

function normalizeQuizData(data) {
  if (!data || !Array.isArray(data.categories)) return data;
  // Gli id delle materie devono essere univoci (nell'interfaccia non si vedono né si modificano):
  // il primo resta com'è, i duplicati diventano "<id>-2", "<id>-3", …
  const seenIds = new Set();
  data.categories.forEach(cat => {
    if (!cat.id) cat.id = "materia_" + Date.now() + "_" + seenIds.size;
    let id = cat.id, n = 2;
    while (seenIds.has(id)) id = cat.id + "-" + n++;
    cat.id = id;
    seenIds.add(id);
  });
  data.categories.forEach(cat => {
    if (!cat.type) cat.type = cat.isRiskio ? "riskio" : "normal";
    else if (isPersonalType(cat.type)) cat.type = "personal";
    delete cat.isRiskio;
    delete cat.isNew;
    cat.icon = normalizeLocalPath(cat.icon);
    (cat.questions || []).forEach(q => {
      delete q.isRiskio;
      q.image = normalizeLocalPath(q.image);
    });
  });
  return data;
}

/* Nome file "pulito" a partire dal nome della materia: QO'NOS -> qo-nos */
function slugify(name) {
  const clean = String(name || "")
    .trim()
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || "materia";
}

/* Percorso di default dell'icona di una materia */
function defaultIconPath(name) {
  return ICONS_DIR + slugify(name) + ".svg";
}

/* Percorso consigliato per l'immagine di una domanda (resta nella cartella del quiz) */
function defaultImagePath(folder, name, qi) {
  return "img_quiz/" + (folder || "prefisso") + "/" + slugify(name) + (qi + 1) + ".jpg";
}

/* ── PALETTE COLORI MATERIA ───────────────────────────────────
   Un solo colore base per materia: le card del tabellone lo mostrano come
   gradiente (angolo 135°) dal tono derivato fino al colore base.
   I colori sono quelli già usati nei quiz JSON del progetto
   (topic1, giuliano2, afrodite-2, quiz). Per i colori della palette il
   gradiente è la coppia originale, così le card restano identiche;
   per un colore personalizzato il tono di partenza viene calcolato.
   Per aggiungere un colore: nuova riga con il suo `gradient` [partenza, base]. */
const CATEGORY_PALETTE = [
  { label: "Rosso",         cats: "Comando",                      gradient: ["#b42828", "#e61e1e"] },
  { label: "Teal",          cats: "Scienza / Medicina",           gradient: ["#286e64", "#008080"] },
  { label: "Senape",        cats: "Tattica / Ingegneria",         gradient: ["#bebe00", "#ffc800"] },
  { label: "Arancio",       cats: "USS Afrodite",                 gradient: ["#bf6500", "#ff9900"] },
  { label: "Viola",         cats: "Trek-ology",                   gradient: ["#4b2882", "#7846c8"] },
  { label: "Blu",           cats: "Vulcano",                      gradient: ["#1e3280", "#324696"] },
  { label: "Verde Romulus", cats: "Romulus",                      gradient: ["#006432", "#009646"] },
  { label: "Magenta",       cats: "Qo'nos",                       gradient: ["#803c64", "#b44b82"] },
  { label: "Ambra",         cats: "Bajor",                        gradient: ["#8c4b14", "#c87828"] },
  { label: "Grigio-verde",  cats: "Riskio!",                      gradient: ["#374137", "#647d6e"] },
  { label: "Blu elettrico", cats: "Il Trappolone 1",              gradient: ["#0e0458", "#0008ff"] },
  { label: "Bordeaux",      cats: "Il Trappolone 2",              gradient: ["#ff0026", "#61000f"] }
];
CATEGORY_PALETTE.forEach(p => { p.color = p.gradient[1]; });

const DEFAULT_CAT_COLOR = "#008080";

function normHex(c) {
  c = String(c || "").trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(c)) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3];
  return /^#[0-9a-f]{6}$/.test(c) ? c : "";
}

function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r)      h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else                h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}

function hslToHex(h, s, l) {
  const f = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  let r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = f(p, q, h + 1 / 3); g = f(p, q, h); b = f(p, q, h - 1 / 3);
  }
  const to = x => Math.round(x * 255).toString(16).padStart(2, "0");
  return "#" + to(r) + to(g) + to(b);
}

/* Voce di palette corrispondente a un colore base (o undefined) */
function paletteEntryFor(color) {
  const c = normHex(color);
  return CATEGORY_PALETTE.find(p => p.color === c);
}

/* Gradiente [partenza, fine] ricavato dal colore base: la fine è il colore base */
function deriveGradient(color) {
  const base = normHex(color) || DEFAULT_CAT_COLOR;
  const entry = paletteEntryFor(base);
  if (entry) return entry.gradient.slice();
  const [h, s, l] = hexToHsl(base);
  const start = l < 0.2 ? hslToHex(h, s, Math.min(1, l + 0.14))
                        : hslToHex(h, s, Math.max(0, l * 0.78));
  return [start, base];
}

/* Colore base di una materia: `color` salvato, altrimenti la fine del gradiente */
function baseColorOf(cat) {
  return normHex(cat && cat.color) ||
         normHex(cat && cat.gradient && cat.gradient[1]) ||
         DEFAULT_CAT_COLOR;
}

function gradientCss(color) {
  const g = deriveGradient(color);
  return "linear-gradient(135deg, " + g[0] + ", " + g[1] + ")";
}

function colorLabelFor(color, cat) {
  const e = paletteEntryFor(color);
  return e ? e.label : "Personalizzato " + normHex(color).toUpperCase();
}

function isPersonalType(type) {
  return type === "personal" || type === "personal-topic" || type === "personalTopic";
}

/* Numero massimo di domande per materia: 4 per i Personal Topic, 3 per le altre */
const MAX_QUESTIONS        = 3;
const MAX_QUESTIONS_TOPIC  = 4;
function maxQuestionsFor(cat) {
  return cat && isPersonalType(cat.type) ? MAX_QUESTIONS_TOPIC : MAX_QUESTIONS;
}

/* Punteggio predefinito della domanda n. qi (0-based) di una materia.
   Il gioco riconosce le domande dal punteggio, quindi il valore proposto
   non deve coincidere con quello di un'altra domanda della stessa materia. */
function defaultPointsFor(cat, qi) {
  const isRiskio = cat && cat.type === "riskio";
  const table = isRiskio ? [200, 500, 1000, 1500] : [100, 250, 500, 1000];
  let pts = table[qi] !== undefined ? table[qi] : table[table.length - 1];
  const used = (cat && cat.questions ? cat.questions : []).map(q => q.points);
  while (used.indexOf(pts) !== -1) pts += 250;
  return pts;
}

/* ── STATE ─────────────────────────────────────────────────── */
let quizData     = null;   // parsed data/quiz.json
let activeCatIdx = 0;
let prevPrefix   = "";

/* ── AUDIO HELPERS ─────────────────────────────────────────── */
function playOk()    { sfxOk.currentTime = 0;    sfxOk.play().catch(() => {}); }
function playWrong() { sfxWrong.currentTime = 0; sfxWrong.play().catch(() => {}); }

/* ── LOCK SCREEN ───────────────────────────────────────────── */
function tryUnlock() {
  const val = lockInput.value.trim();
  if (val === EDITOR_PASSWORD) {
    playOk();
    lockDenied.style.visibility = "hidden";

    // Fade out lock screen
    lockScreen.classList.add("fade-out");
    setTimeout(() => {
      lockScreen.style.display = "none";
      editorApp.classList.add("visible");
    }, 500);

    // Load default quiz data
    loadDefaultQuizData();
  } else {
    playWrong();
    lockDenied.style.visibility = "visible";
    lockInput.value = "";
    lockInput.focus();
    // Shake animation
    lockInput.style.animation = "none";
    lockInput.offsetHeight; // reflow
    lockInput.style.animation = "shake 0.3s ease";
  }
}

lockBtn.addEventListener("click", tryUnlock);
lockInput.addEventListener("keydown", e => {
  if (e.key === "Enter") tryUnlock();
});

/* simple shake via inline style */
const shakeStyle = document.createElement("style");
shakeStyle.textContent = 
  "@keyframes shake {" +
  "  0%,100%{transform:translateX(0)}" +
  "  20%{transform:translateX(-6px)}" +
  "  40%{transform:translateX(6px)}" +
  "  60%{transform:translateX(-4px)}" +
  "  80%{transform:translateX(4px)}" +
  "}";
document.head.appendChild(shakeStyle);

/* ── LOAD JSON ─────────────────────────────────────────────── */
async function loadDefaultQuizData() {
  try {
    const res = await fetch("data/quiz.json");
    quizData = normalizeQuizData(await res.json());
    buildEditor();
  } catch (e) {
    // If fetch fails (e.g. opening file directly), start with empty structure
    quizData = { categories: [] };
    buildEditor();
  }
}

loadInput.addEventListener("change", e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      quizData = normalizeQuizData(JSON.parse(ev.target.result));
      buildEditor();
    } catch (err) {
      alert("Errore: file JSON non valido.");
    }
  };
  reader.readAsText(file);
  // Reset input so same file can be re-loaded
  loadInput.value = "";
});

if (quizTitleInput) {
  quizTitleInput.addEventListener("input", () => {
    if (quizData) {
      quizData.title = quizTitleInput.value.trim();
      if (quizPrefixInput) {
        const prefissoGenerato = quizTitleInput.value.toLowerCase().replace(/\s+/g, "-");
        quizPrefixInput.value = prefissoGenerato;
        quizPrefixInput.dispatchEvent(new Event("input"));
      }
    }
  });
}

if (quizPrefixInput) {
  quizPrefixInput.addEventListener("input", () => {
    if (quizData) {
      const currentFolder = quizPrefixInput.value.trim();
      quizData.imagePrefix = currentFolder;

      const folder = currentFolder || "prefisso";
      const oldFolder = prevPrefix || "prefisso";

      // Le icone di categoria stanno nella cartella condivisa ICONS_DIR e non
      // dipendono dal prefisso: qui si aggiornano solo le immagini delle domande.
      const cat = quizData.categories[activeCatIdx];
      const catName = cat ? cat.name : "";

      const cards = questionsEl.querySelectorAll(".q-form-card");
      cards.forEach((card) => {
        const qi = parseInt(card.dataset.qi, 10);
        const imageInput = card.querySelector(".f-image");

        const oldSuggested = defaultImagePath(oldFolder, catName, qi);
        const newSuggested = defaultImagePath(folder, catName, qi);

        // Se l'input corrisponde al vecchio suggerimento o è vuoto, lo aggiorna dinamicamente
        if (imageInput.value === "" || imageInput.value === oldSuggested) {
          imageInput.value = newSuggested;
        }

        // Aggiorna anche il testo del percorso consigliato
        const suggestedStrong = card.querySelector(".suggested-path-str");
        if (suggestedStrong) {
          suggestedStrong.textContent = newSuggested;
        }
      });

      prevPrefix = currentFolder;
      updateExportButtonLabel();
    }
  });
}

/* ── BUILD EDITOR UI ───────────────────────────────────────── */
function updateExportButtonLabel() {
  const prefix = (quizPrefixInput ? quizPrefixInput.value.trim() : "") || "quiz";
  if (exportBtn) {
    exportBtn.innerHTML = "<i class=\"fa-solid fa-download\"></i> &nbsp;ESPORTA DATI (" + prefix + ".json)";
  }
}

function buildEditor() {
  if (!quizData) {
    quizData = { categories: [] };
  }

  if (quizTitleInput) {
    quizTitleInput.value = quizData.title || "";
  }
  if (quizPrefixInput) {
    quizPrefixInput.value = quizData.imagePrefix || "";
    prevPrefix = quizPrefixInput.value.trim();
  }

  updateExportButtonLabel();
  buildTabs();
  renderCategory(activeCatIdx);
  updateExportButtonState();
}

/* ── RIORDINO MATERIE ──────────────────────────────────────────
   Sposta la materia dalla posizione "from" alla posizione "to".
   L'ordine dell'array è quello usato dal tabellone di gioco. */
function moveCategory(from, to) {
  if (!quizData || !quizData.categories) return;
  const cats = quizData.categories;
  if (from < 0 || from >= cats.length) return;
  to = Math.max(0, Math.min(cats.length - 1, to));
  if (from === to) return;

  saveCategoryFromForm(activeCatIdx);
  const activeCat = cats[activeCatIdx];
  const moved = cats.splice(from, 1)[0];
  cats.splice(to, 0, moved);
  // La materia selezionata resta la stessa, anche se ha cambiato posizione
  activeCatIdx = Math.max(0, cats.indexOf(activeCat));

  buildTabs();
  renderCategory(activeCatIdx);
}

let dragFromIdx = null;   // indice della materia che si sta trascinando

function clearDropMarkers() {
  catTabsEl.querySelectorAll(".drop-before, .drop-after").forEach(el => {
    el.classList.remove("drop-before", "drop-after");
  });
}

// Uscendo dalla barra delle materie durante il trascinamento, toglie l'indicatore
catTabsEl.addEventListener("dragleave", e => {
  if (!catTabsEl.contains(e.relatedTarget)) clearDropMarkers();
});

function buildTabs() {
  catTabsEl.innerHTML = "";
  if (quizData && quizData.categories) {
    const total = quizData.categories.length;
    quizData.categories.forEach((cat, idx) => {
      const isActive = idx === activeCatIdx;

      // Contenitore trascinabile: [◀] MATERIA [▶] (frecce solo sulla materia attiva)
      const wrap = document.createElement("div");
      wrap.className = "cat-tab-wrap" + (isActive ? " active" : "");
      wrap.dataset.idx = idx;
      wrap.draggable = true;

      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = "cat-tab" + (isActive ? " active" : "");
      tab.textContent = cat.name;
      tab.dataset.idx = idx;
      tab.title = "Clic per modificare • Trascina per riordinare";
      tab.addEventListener("click", () => {
        // Save current before switching
        saveCategoryFromForm(activeCatIdx);
        activeCatIdx = idx;
        buildTabs();
        renderCategory(idx);
      });

      if (isActive && total > 1) {
        const mkArrow = (dir) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "cat-move-btn cat-move-" + (dir < 0 ? "left" : "right");
          b.innerHTML = "<i class=\"fa-solid fa-chevron-" + (dir < 0 ? "left" : "right") + "\"></i>";
          b.title = dir < 0 ? "Sposta a sinistra" : "Sposta a destra";
          b.setAttribute("aria-label", b.title);
          b.disabled = dir < 0 ? idx === 0 : idx === total - 1;
          b.addEventListener("click", () => {
            moveCategory(idx, idx + dir);
            // Mantiene il focus sulla freccia per spostamenti ripetuti
            const again = catTabsEl.querySelector(".cat-move-" + (dir < 0 ? "left" : "right"));
            if (again && !again.disabled) again.focus();
          });
          return b;
        };
        wrap.appendChild(mkArrow(-1));
        wrap.appendChild(tab);
        wrap.appendChild(mkArrow(1));
      } else {
        wrap.appendChild(tab);
      }

      // ── Drag & drop ──
      wrap.addEventListener("dragstart", e => {
        dragFromIdx = idx;
        wrap.classList.add("dragging");
        e.dataTransfer.effectAllowed = "move";
        try { e.dataTransfer.setData("text/plain", String(idx)); } catch (err) {}
      });
      wrap.addEventListener("dragend", () => {
        dragFromIdx = null;
        wrap.classList.remove("dragging");
        clearDropMarkers();
      });
      wrap.addEventListener("dragover", e => {
        if (dragFromIdx === null) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const r = wrap.getBoundingClientRect();
        const after = e.clientX > r.left + r.width / 2;
        clearDropMarkers();
        if (idx !== dragFromIdx) wrap.classList.add(after ? "drop-after" : "drop-before");
      });
      wrap.addEventListener("drop", e => {
        if (dragFromIdx === null) return;
        e.preventDefault();
        const r = wrap.getBoundingClientRect();
        const after = e.clientX > r.left + r.width / 2;
        let to = idx + (after ? 1 : 0);
        if (dragFromIdx < to) to -= 1;
        const from = dragFromIdx;
        dragFromIdx = null;
        clearDropMarkers();
        moveCategory(from, to);
      });

      catTabsEl.appendChild(wrap);
    });
  }

  // Pulsante aggiungi materia
  const addTab = document.createElement("button");
  addTab.className = "cat-tab add-tab-btn";
  addTab.innerHTML = "<i class=\"fa-solid fa-plus\"></i> Aggiungi Materia";
  addTab.addEventListener("click", () => {
    if (!quizData) {
      quizData = { categories: [] };
    }
    saveCategoryFromForm(activeCatIdx);
    const newCat = {
      id: "materia_" + Date.now(),
      name: "NUOVA MATERIA",
      icon: null,
      color: DEFAULT_CAT_COLOR,
      gradient: ["#286e64", "#008080"],
      type: "normal",
      isNew: true, // solo per l'editor: non viene esportato
      questions: [
        { points: 100, text: "Domanda 1", options: ["Opzione A", "Opzione B", "Opzione C"], correct: "A", image: null },
        { points: 250, text: "Domanda 2", options: ["Opzione A", "Opzione B", "Opzione C"], correct: "A", image: null },
        { points: 500, text: "Domanda 3", options: ["Opzione A", "Opzione B", "Opzione C"], correct: "A", image: null }
      ]
    };
    quizData.categories.push(newCat);
    activeCatIdx = quizData.categories.length - 1;
    buildTabs();
    renderCategory(activeCatIdx);
  });
  // Rilasciare una materia su "Aggiungi Materia" la sposta in fondo
  addTab.addEventListener("dragover", e => {
    if (dragFromIdx === null) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    clearDropMarkers();
    addTab.classList.add("drop-before");
  });
  addTab.addEventListener("dragleave", () => addTab.classList.remove("drop-before"));
  addTab.addEventListener("drop", e => {
    if (dragFromIdx === null) return;
    e.preventDefault();
    const from = dragFromIdx;
    dragFromIdx = null;
    clearDropMarkers();
    moveCategory(from, quizData.categories.length - 1);
  });
  catTabsEl.appendChild(addTab);
  updateExportButtonState();
  renderBoardPreview();
}

/* ── ANTEPRIMA DEL TABELLONE ───────────────────────────────────
   Mostra come stanno le card nel tabellone di Fase I: stessa griglia a 3 colonne del gioco,
   solo colore (gradiente) e icona. Le materie "wide" occupano l'intera riga; i Personal Topic
   (Fase II) non compaiono. Si ridisegna solo se qualcosa di visibile è cambiato. */
const BOARD_PREVIEW_COLUMNS = 3;
const boardPreviewGrid  = document.getElementById("board-preview-grid");
const boardPreviewCount = document.getElementById("board-preview-count");
let boardPreviewSig = "";

function previewGradientOf(cat) {
  return Array.isArray(cat.gradient) && cat.gradient.length >= 2
    ? cat.gradient
    : deriveGradient(baseColorOf(cat));
}

function renderBoardPreview() {
  if (!boardPreviewGrid) return;
  const cats = (quizData && quizData.categories) || [];
  const board = [];
  cats.forEach((cat, idx) => {
    if (!isPersonalType(cat.type)) board.push({ cat, idx });
  });

  const sig = JSON.stringify(board.map(({ cat, idx }) =>
    [idx, idx === activeCatIdx, previewGradientOf(cat), cat.icon || defaultIconPath(cat.name), cat.wide === true]));
  if (sig === boardPreviewSig) return;
  boardPreviewSig = sig;

  boardPreviewGrid.innerHTML = "";
  let rows = 0, col = 0;
  board.forEach(({ cat, idx }) => {
    const wide = cat.wide === true;
    // Conteggio righe: una card larga chiude la riga in corso e ne occupa una intera
    if (wide) { if (col > 0) rows++; rows++; col = 0; }
    else { if (col === 0) rows++; col = (col + 1) % BOARD_PREVIEW_COLUMNS; }

    const g = previewGradientOf(cat);
    const card = document.createElement("button");
    card.type = "button";
    card.className = "bp-card" + (wide ? " wide" : "") + (idx === activeCatIdx ? " active" : "");
    card.style.background = "linear-gradient(135deg, " + g[0] + ", " + g[1] + ")";
    card.title = cat.name || "";                       // il nome non è scritto sulla card, solo nel suggerimento
    card.setAttribute("aria-label", "Modifica la materia " + (cat.name || ""));

    const showFallback = () => {
      img.remove();
      const fb = document.createElement("i");
      fb.className = "fa-solid fa-star bp-icon-fallback";
      card.appendChild(fb);
    };
    const img = document.createElement("img");
    img.className = "bp-icon";
    img.alt = "";
    img.addEventListener("error", showFallback);
    img.src = cat.icon || defaultIconPath(cat.name);
    card.appendChild(img);

    card.addEventListener("click", () => {
      if (idx === activeCatIdx) return;
      saveCategoryFromForm(activeCatIdx);
      activeCatIdx = idx;
      buildTabs();
      renderCategory(idx);
    });
    boardPreviewGrid.appendChild(card);
  });

  if (boardPreviewCount) {
    boardPreviewCount.textContent = board.length
      ? "· " + board.length + (board.length === 1 ? " materia · " : " materie · ") + rows + (rows === 1 ? " riga" : " righe")
      : "";
  }
}

function renderCategory(idx) {
  questionsEl.innerHTML = "";
  if (!quizData || !quizData.categories || !quizData.categories[idx]) {
    questionsEl.innerHTML = "<p style=\"color:var(--text-dim);letter-spacing:2px\">Nessuna materia attiva. Aggiungine una o carica un JSON.</p>";
    return;
  }

  const cat = quizData.categories[idx];

  // Box impostazioni materia attiva
  const settingsCard = document.createElement("div");
  settingsCard.className = "category-settings-card";

  // Percorso consigliato per l'icona: cartella condivisa /img_quiz/icone/<materia>.svg
  const suggestedIconPath = defaultIconPath(cat.name);
  const iconVal = cat.icon ? cat.icon : suggestedIconPath;
  const catIsPersonal = isPersonalType(cat.type);

  // Colore base della materia (il gradiente delle card è derivato da questo)
  const baseColor = baseColorOf(cat);
  const swatchesHtml = CATEGORY_PALETTE.map(p =>
    "<button type=\"button\" class=\"color-swatch" + (p.color === baseColor ? " selected" : "") + "\"" +
      " data-color=\"" + p.color + "\" role=\"option\" aria-selected=\"" + (p.color === baseColor) + "\"" +
      " title=\"" + escHtml(p.label + " — " + p.cats) + "\" aria-label=\"" + escHtml(p.label + " — " + p.cats) + "\"" +
      " style=\"background:" + gradientCss(p.color) + "\"><i class=\"fa-solid fa-check\"></i></button>"
  ).join("");

  settingsCard.innerHTML = 
    "<div class=\"category-settings-row\">" +
      "<div class=\"form-row\">" +
        "<label>Nome Materia / Argomento</label>" +
        "<input type=\"text\" id=\"active-cat-name\" value=\"" + escHtml(cat.name) + "\" style=\"text-transform: uppercase;\">" +
      "</div>" +
      "<div class=\"form-row\">" +
        "<label>Icona Materia / Argomento (percorso)</label>" +
        "<div class=\"icon-input-wrap\">" +
          "<img class=\"icon-preview\" id=\"active-cat-icon-preview\" alt=\"\">" +
          "<input type=\"text\" id=\"active-cat-icon\" value=\"" + escHtml(iconVal) + "\">" +
        "</div>" +
        "<div class=\"suggestion-text\">" +
          "<span>Percorso consigliato: <strong class=\"suggested-icon-str\">" + suggestedIconPath + "</strong></span>" +
          "<div>" +
            "<button type=\"button\" class=\"use-suggested-btn reset-icon-btn\">Resetta URL</button>" +
          "</div>" +
        "</div>" +
      "</div>" +
    "</div>" +
    "<div class=\"form-row subtitle-row" + (catIsPersonal ? "" : " hidden") + "\" style=\"margin-top:14px\">" +
      "<label>Sottotitolo card Fase II (Personal Topic)</label>" +
      "<input type=\"text\" id=\"active-cat-subtitle\" value=\"" + escHtml(cat.subtitle || "") + "\" placeholder=\"Es: Ufficiale tattico della USS Afrodite\">" +
    "</div>" +
    "<div style=\"margin-top:14px\">" +
      "<div class=\"form-row\">" +
        "<label>Colore Materia</label>" +
        "<div class=\"color-picker-wrap\">" +
          "<button type=\"button\" class=\"color-trigger\" id=\"active-cat-color-btn\" aria-haspopup=\"listbox\" aria-expanded=\"false\">" +
            "<span class=\"color-trigger-swatch\" style=\"background:" + gradientCss(baseColor) + "\"></span>" +
            "<span class=\"color-trigger-label\">" + escHtml(colorLabelFor(baseColor, cat)) + "</span>" +
            "<i class=\"fa-solid fa-chevron-down\"></i>" +
          "</button>" +
          "<input type=\"hidden\" id=\"active-cat-color\" value=\"" + escHtml(baseColor) + "\">" +
          "<div class=\"color-popover hidden\" id=\"active-cat-color-popover\" role=\"listbox\" aria-label=\"Colore materia\">" +
            "<div class=\"color-grid\">" + swatchesHtml + "</div>" +
            "<label class=\"color-custom\">" +
              "<input type=\"color\" id=\"active-cat-color-custom\" value=\"" + escHtml(baseColor) + "\">" +
              "<span>Colore personalizzato</span>" +
            "</label>" +
          "</div>" +
          "<span class=\"color-hint\">Il colore base diventa un gradiente nelle schede del tabellone</span>" +
        "</div>" +
      "</div>" +
    "</div>" +
    "<div class=\"form-row-checkbox wide-row" + (catIsPersonal ? " hidden" : "") + "\">" +
      "<label style=\"display:flex;align-items:center;gap:10px;cursor:pointer\">" +
        "<input type=\"checkbox\" id=\"active-cat-wide\"" + (cat.wide === true ? " checked" : "") + ">" +
        "<span>Card larga: occupa tutta la riga del tabellone (3 colonne)</span>" +
      "</label>" +
    "</div>" +
    "<div class=\"category-settings-bottom\">" +
      "<div>" +
        "<span class=\"cat-type-label\">Tipologia domande</span>" +
        "<div class=\"cat-type-container\">" +
          "<label><input type=\"radio\" name=\"cat-type\" value=\"normal\" " + (!cat.type || cat.type === "normal" ? "checked" : "") + "> Normale</label>" +
          "<label><input type=\"radio\" name=\"cat-type\" value=\"riskio\" " + (cat.type === "riskio" ? "checked" : "") + "> Riskio!</label>" +
          "<label><input type=\"radio\" name=\"cat-type\" value=\"blind\" " + (cat.type === "blind" ? "checked" : "") + "> Blind</label>" +
          "<label><input type=\"radio\" name=\"cat-type\" value=\"personal\" " + (cat.type === "personal" || cat.type === "personal-topic" || cat.type === "personalTopic" ? "checked" : "") + "> Personal Topic</label>" +
        "</div>" +
        "<div class=\"cat-type-help\"><i class=\"fa-solid fa-circle-user\"></i> Personal Topic: argomenti giocati nella FASE II, uno per concorrente, con fino a 4 domande (le altre tipologie ne hanno al massimo 3).Il titolo deve coincidere con il nome del concorrente (come verrà digitato a inizio partita); l'immagine (foto o icona) appare in un cerchio bordato e sotto il titolo compare il sottotitolo. In caso di risposta errata il concorrente non perde punti e gli avversari guadagnano 250 punti ciascuno, indipendentemente dal valore della domanda.</div>" +
      "</div>" +
      "<button type=\"button\" class=\"delete-cat-btn\" id=\"delete-cat-btn\">" +
        "<i class=\"fa-solid fa-trash\"></i> &nbsp;Elimina questo argomento" +
      "</button>" +
    "</div>";

  // Cambiamento dinamico del nome della tab e dell'icona mentre si scrive
  const nameInput = settingsCard.querySelector("#active-cat-name");
  const iconInput = settingsCard.querySelector("#active-cat-icon");
  const iconPreview = settingsCard.querySelector("#active-cat-icon-preview");
  const resetIconBtn = settingsCard.querySelector(".reset-icon-btn");
  const subtitleRow = settingsCard.querySelector(".subtitle-row");
  const wideRow = settingsCard.querySelector(".wide-row");

  // Anteprima dell'icona: bordo rosso tratteggiato se il file non esiste
  const refreshIconPreview = () => {
    const val = iconInput.value.trim();
    iconPreview.classList.remove("broken");
    iconPreview.classList.toggle("personal", isPersonalType(cat.type));
    iconPreview.classList.toggle("svg-icon", !isPersonalType(cat.type) && /\.svg(\?|$)/i.test(val));
    if (!val) {
      iconPreview.removeAttribute("src");
      iconPreview.classList.add("broken");
      return;
    }
    iconPreview.src = val;
  };
  iconPreview.addEventListener("error", () => iconPreview.classList.add("broken"));
  iconPreview.addEventListener("load", () => iconPreview.classList.remove("broken"));
  iconInput.addEventListener("input", refreshIconPreview);
  refreshIconPreview();

  // Tendina colore: griglia di colori precaricati + colore personalizzato
  const colorWrap    = settingsCard.querySelector(".color-picker-wrap");
  const colorBtn     = settingsCard.querySelector("#active-cat-color-btn");
  const colorPopover = settingsCard.querySelector("#active-cat-color-popover");
  const colorHidden  = settingsCard.querySelector("#active-cat-color");
  const colorCustom  = settingsCard.querySelector("#active-cat-color-custom");
  const colorSwatches = Array.from(settingsCard.querySelectorAll(".color-swatch"));

  const setColorPopoverOpen = open => {
    colorPopover.classList.toggle("hidden", !open);
    colorBtn.setAttribute("aria-expanded", open ? "true" : "false");
  };
  const applyColor = color => {
    const c = normHex(color) || DEFAULT_CAT_COLOR;
    colorHidden.value = c;
    colorHidden.dataset.changed = "1";
    colorCustom.value = c;
    colorSwatches.forEach(sw => {
      const on = sw.dataset.color === c;
      sw.classList.toggle("selected", on);
      sw.setAttribute("aria-selected", on ? "true" : "false");
    });
    colorBtn.querySelector(".color-trigger-swatch").style.background = gradientCss(c);
    colorBtn.querySelector(".color-trigger-label").textContent = colorLabelFor(c, cat);
    // notifica il salvataggio automatico (gestore "input" su editorApp)
    colorHidden.dispatchEvent(new Event("input", { bubbles: true }));
  };
  colorBtn.addEventListener("click", () => setColorPopoverOpen(colorPopover.classList.contains("hidden")));
  colorSwatches.forEach(sw => sw.addEventListener("click", () => {
    applyColor(sw.dataset.color);
    setColorPopoverOpen(false);
    colorBtn.focus();
  }));
  colorCustom.addEventListener("input", () => applyColor(colorCustom.value));
  colorWrap.addEventListener("keydown", e => {
    if (e.key === "Escape" && !colorPopover.classList.contains("hidden")) {
      setColorPopoverOpen(false);
      colorBtn.focus();
    }
  });

  nameInput.addEventListener("input", () => {
    nameInput.value = nameInput.value.toUpperCase();
    const oldName = cat.name || "";
    cat.name = nameInput.value.trim();
    const activeTab = catTabsEl.querySelector(".cat-tab[data-idx=\"" + idx + "\"]");
    if (activeTab) activeTab.textContent = cat.name;

    const newSuggestedIcon = defaultIconPath(cat.name);

    // Aggiorna la label del percorso consigliato
    const suggestedIconStrong = settingsCard.querySelector(".suggested-icon-str");
    if (suggestedIconStrong) {
      suggestedIconStrong.textContent = newSuggestedIcon;
    }

    // Aggiornamento dinamico dell'icona solo se la materia è nuova
    if (cat.isNew) {
      iconInput.value = newSuggestedIcon;
      cat.icon = newSuggestedIcon;
      refreshIconPreview();
    }
  });

  resetIconBtn.addEventListener("click", () => {
    const path = defaultIconPath(cat.name);
    iconInput.value = path;
    cat.icon = path;
    refreshIconPreview();
  });

  // Gestione del cambio di tipo argomento tramite i nuovi radio-button
  const typeRadios = settingsCard.querySelectorAll("input[name=\"cat-type\"]");
  const initialRadio = Array.from(typeRadios).find(r => r.checked);
  let committedType = initialRadio ? initialRadio.value : "normal";
  typeRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      // Nota: l'evento "input" (gestito da editorApp) ha già copiato il nuovo
      // tipo in cat.type, quindi il tipo precedente si legge da committedType.
      const prevType = committedType;
      const prevMax = maxQuestionsFor({ type: prevType });
      const newMax = maxQuestionsFor({ type: radio.value });

      // Da Personal Topic (max 4) a un altro tipo (max 3): le domande in più vanno eliminate
      if (cat.questions.length > newMax) {
        const extra = cat.questions.length - newMax;
        const ok = confirm(
          "Questo tipo di argomento ammette al massimo " + newMax + " domande.\n" +
          (extra === 1 ? "La domanda " + cat.questions.length + " verrà eliminata."
                       : "Le domande dalla " + (newMax + 1) + " alla " + cat.questions.length + " verranno eliminate.") +
          "\n\nContinuare?"
        );
        if (!ok) {
          const prevRadio = Array.from(typeRadios).find(r => r.value === prevType);
          if (prevRadio) prevRadio.checked = true;
          cat.type = prevType;
          return;
        }
        saveCategoryFromForm(idx);
        cat.questions.splice(newMax);
      }

      committedType = radio.value;
      cat.type = radio.value;
      subtitleRow.classList.toggle("hidden", !isPersonalType(cat.type));
      // I Personal Topic non stanno sul tabellone di Fase I: l'opzione "card larga" non li riguarda
      wideRow.classList.toggle("hidden", isPersonalType(cat.type));
      refreshIconPreview();

      // Cambia il numero massimo di domande: ridisegna per mostrare/nascondere "Aggiungi Domanda"
      if (newMax !== prevMax) {
        saveCategoryFromForm(idx);
        renderCategory(idx);
      }
    });
  });

  const deleteBtn = settingsCard.querySelector("#delete-cat-btn");
  deleteBtn.addEventListener("click", () => {
    if (confirm("Sei sicuro di voler eliminare la materia \"" + cat.name + "\"? Tutte le sue domande andranno perse.")) {
      quizData.categories.splice(idx, 1);
      activeCatIdx = 0;
      buildTabs();
      renderCategory(activeCatIdx);
    }
  });

  questionsEl.appendChild(settingsCard);

  // Render questions
  cat.questions.forEach((q, qi) => {
    const card = buildQuestionForm(cat, q, qi, idx);
    questionsEl.appendChild(card);
  });

  // Pulsante per aggiungere una domanda finché non si raggiunge il massimo
  // (3 domande, 4 per i Personal Topic)
  const maxQ = maxQuestionsFor(cat);
  if (cat.questions.length < maxQ) {
    const addQDiv = document.createElement("div");
    addQDiv.style.textAlign = "center";
    addQDiv.style.marginTop = "20px";
    addQDiv.innerHTML =
      "<button type=\"button\" class=\"ed-btn\" id=\"add-question-btn\" style=\"border-color:var(--teal); color:var(--teal)\">" +
        "<i class=\"fa-solid fa-plus\"></i> &nbsp;Aggiungi Domanda a questo argomento" +
        " (" + cat.questions.length + "/" + maxQ + ")" +
      "</button>";
    const addQBtn = addQDiv.querySelector("#add-question-btn");
    addQBtn.addEventListener("click", () => {
      saveCategoryFromForm(idx);
      const qi = cat.questions.length;
      if (qi >= maxQuestionsFor(cat)) return;
      const defPoints = defaultPointsFor(cat, qi);
      cat.questions.push({
        points: defPoints,
        text: "Domanda " + (qi + 1),
        options: ["Opzione A", "Opzione B", "Opzione C"],
        correct: "A",
        image: null
      });
      renderCategory(idx);
    });
    questionsEl.appendChild(addQDiv);
  }

  updateExportButtonState();
}

function buildQuestionForm(cat, q, qi, catIdx) {
  const labels = ["A", "B", "C"];
  const card = document.createElement("div");
  card.className = "q-form-card";
  card.dataset.qi = qi;

  const points = q.points !== undefined ? q.points : defaultPointsFor(cat, qi);

  // Genera percorso consigliato per l'immagine
  const folder = (quizPrefixInput ? quizPrefixInput.value.trim() : "") || "prefisso";
  const suggestedPath = defaultImagePath(folder, cat ? cat.name : "", qi);

  // Pre-popola se q.image non è presente
  const imageVal = q.image ? q.image : suggestedPath;

  let optionsHtml = "";
  labels.forEach((lbl, li) => {
    optionsHtml += 
      "<div class=\"option-row\">" +
        "<div class=\"option-label-badge\">" + lbl + "</div>" +
        "<input type=\"text\" class=\"f-option\" data-li=\"" + li + "\" value=\"" + (q.options[li] ? escHtml(q.options[li]) : "") + "\">" +
        "<input type=\"radio\" name=\"correct-" + qi + "\" class=\"f-correct\" data-ans=\"" + lbl + "\" " +
          (q.correct === lbl ? "checked" : "") + " title=\"Risposta corretta\">" +
      "</div>";
  });

  card.innerHTML = 
    "<div style=\"display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;\">" +
      "<h4 style=\"margin:0;\">" +
        "<i class=\"fa-solid fa-circle-question\"></i>" +
        " &nbsp;DOMANDA " + (qi + 1) +
      "</h4>" +
      "<button type=\"button\" class=\"delete-q-btn\" title=\"Elimina questa domanda\"" + (cat.questions.length <= 1 ? " disabled" : "") + ">" +
        "<i class=\"fa-solid fa-square-minus\" style=\"font-size:1.1rem;\"></i> ELIMINA DOMANDA" +
      "</button>" +
    "</div>" +
    "<div class=\"form-row\">" +
      "<label>PUNTEGGIO DOMANDA</label>" +
      "<input type=\"number\" class=\"f-points\" value=\"" + points + "\" style=\"width:100px;\">" +
    "</div>" +
    "<div class=\"form-row\">" +
      "<label>TESTO DELLA DOMANDA</label>" +
      "<textarea class=\"f-text\" rows=\"3\">" + escHtml(q.text) + "</textarea>" +
    "</div>" +
    "<div class=\"form-row\">" +
      "<label>IMMAGINE (percorso opzionale)</label>" +
      "<input type=\"text\" class=\"f-image\" value=\"" + escHtml(imageVal) + "\">" +
      "<div class=\"suggestion-text\">" +
        "<span>Percorso consigliato: <strong class=\"suggested-path-str\">" + suggestedPath + "</strong></span>" +
        "<div>" +
          "<button type=\"button\" class=\"use-suggested-btn\">Usa consigliato</button>" +
          "<button type=\"button\" class=\"delete-image-btn\">Elimina immagine</button>" +
        "</div>" +
      "</div>" +
    "</div>" +
    "<div class=\"correct-radio-hint\">" +
      "<i class=\"fa-solid fa-circle-check\" style=\"color:var(--correct)\"></i>" +
      " &nbsp;Seleziona la risposta corretta <i class=\"fa-solid fa-arrow-right\"></i>" +
    "</div>" +
    "<div class=\"options-grid\">" +
      optionsHtml +
    "</div>";

  const useBtn = card.querySelector(".use-suggested-btn");
  const delImgBtn = card.querySelector(".delete-image-btn");
  const imageInput = card.querySelector(".f-image");
  const deleteQBtn = card.querySelector(".delete-q-btn");

  useBtn.addEventListener("click", () => {
    const currentFolder = (quizPrefixInput ? quizPrefixInput.value.trim() : "") || "prefisso";
    imageInput.value = defaultImagePath(currentFolder, cat ? cat.name : "", qi);
  });

  delImgBtn.addEventListener("click", () => {
    imageInput.value = "";
  });

  deleteQBtn.addEventListener("click", () => {
    if (confirm("Sei sicuro di voler eliminare la Domanda " + (qi + 1) + "?")) {
      saveCategoryFromForm(catIdx);
      cat.questions.splice(qi, 1);
      renderCategory(catIdx);
    }
  });

  return card;
}

/* ── SAVE CATEGORY (read form into quizData) ────────────────── */
function saveCategoryFromForm(idx) {
  if (!quizData || !quizData.categories || !quizData.categories[idx]) return;
  const cat = quizData.categories[idx];
  const cards = questionsEl.querySelectorAll(".q-form-card");

  const activeCatName = document.getElementById("active-cat-name");
  if (activeCatName) {
    cat.name = activeCatName.value.trim();
  }
  
  const activeTypeRadio = document.querySelector("input[name=\"cat-type\"]:checked");
  if (activeTypeRadio) {
    cat.type = activeTypeRadio.value;
  }

  const activeCatIcon = document.getElementById("active-cat-icon");
  if (activeCatIcon) {
    cat.icon = activeCatIcon.value.trim() || null;
  }
  const activeCatSubtitle = document.getElementById("active-cat-subtitle");
  if (activeCatSubtitle) {
    const sub = activeCatSubtitle.value.trim();
    if (sub) cat.subtitle = sub; else delete cat.subtitle;
  }
  const wideInput = document.getElementById("active-cat-wide");
  if (wideInput) {
    // Campo facoltativo: presente solo se attivo ("wide": true), così i JSON esistenti restano invariati
    if (wideInput.checked) cat.wide = true; else delete cat.wide;
  }
  const colorInput = document.getElementById("active-cat-color");
  if (colorInput) {
    cat.color = normHex(colorInput.value) || DEFAULT_CAT_COLOR;
    // Il gradiente si ricalcola solo se l'utente ha scelto un colore (o manca):
    // i JSON esistenti non vengono alterati dalla semplice modifica di una domanda.
    if (colorInput.dataset.changed === "1" || !cat.gradient) {
      cat.gradient = deriveGradient(cat.color);
    }
  }

  cards.forEach((card, qi) => {
    if (!cat.questions[qi]) return;
    cat.questions[qi].points   = parseInt(card.querySelector(".f-points").value, 10) || 0;
    cat.questions[qi].text     = card.querySelector(".f-text").value.trim();
    cat.questions[qi].image    = card.querySelector(".f-image").value.trim() || null;
    cat.questions[qi].options  = Array.from(card.querySelectorAll(".f-option")).map(i => i.value.trim());
    const checkedRadio = card.querySelector(".f-correct:checked");
    cat.questions[qi].correct  = checkedRadio ? checkedRadio.dataset.ans : "A";
  });
}

/* ── VALIDATION HELPERS ────────────────────────────────────── */
function isDefaultText(text) {
  if (!text) return true;
  const t = text.trim().toLowerCase();
  return t === "" || t === "nuova materia" || /^domanda \d+\??$/.test(t) || /^doamnda \d+\??$/.test(t);
}

function isIconDefaultOrInvalid(icon) {
  if (!icon) return true;
  const i = icon.trim().toLowerCase();
  return i.indexOf("prefisso") !== -1 || i.startsWith("img/m") || i.startsWith("img/default");
}

function isImageDefaultOrInvalid(img) {
  if (!img) return false;
  return img.trim().toLowerCase().indexOf("prefisso") !== -1;
}

function validateQuizData() {
  const errors = [];
  const warnings = [];
  if (!quizData || !quizData.categories) return { isValid: false, errors: [], warnings: [] };

  quizData.categories.forEach((cat, catIdx) => {
    if (isDefaultText(cat.name)) {
      errors.push({ catIdx: catIdx, type: "name" });
    }
    if (isIconDefaultOrInvalid(cat.icon)) {
      errors.push({ catIdx: catIdx, type: "icon" });
    }
    // Personal Topic senza sottotitolo: in Fase II il titolo dell'argomento è proprio il sottotitolo
    if (isPersonalType(cat.type) && !(cat.subtitle && String(cat.subtitle).trim())) {
      warnings.push({ catIdx: catIdx, type: "cat-subtitle", msg: "Personal Topic senza sottotitolo (si userà il nome del concorrente come titolo dell'argomento)" });
    }
    if (cat.questions) {
      const pointsSeen = {};
      cat.questions.forEach((q, qIdx) => {
        if (isDefaultText(q.text)) {
          errors.push({ catIdx: catIdx, type: "q-text", qIdx: qIdx });
        }
        if (isImageDefaultOrInvalid(q.image)) {
          errors.push({ catIdx: catIdx, type: "q-image", qIdx: qIdx });
        }

        // Opzioni A/B/C: nessuna vuota (errore); opzioni uguali tra loro solo come avviso
        const opts = [0, 1, 2].map(i => String((q.options || [])[i] || "").trim());
        const emptyOpts = [];
        opts.forEach((o, i) => { if (o === "" || isDefaultOption(o)) emptyOpts.push(i); });
        if (emptyOpts.length) {
          errors.push({ catIdx: catIdx, type: "q-option", qIdx: qIdx, optIdx: emptyOpts, msg: "opzioni vuote o non compilate" });
        }
        const dupOpts = [];
        opts.forEach((o, i) => {
          if (o === "" || isDefaultOption(o)) return;
          const same = opts.some((x, j) => j !== i && x.toLowerCase() === o.toLowerCase());
          if (same) dupOpts.push(i);
        });
        if (dupOpts.length) {
          // Avviso e non errore: un'opzione ripetuta può essere voluta (battuta, domanda a trabocchetto)
          warnings.push({ catIdx: catIdx, type: "q-option-dup", qIdx: qIdx, optIdx: dupOpts, msg: "opzioni uguali tra loro (la risposta giusta sarà ambigua)" });
        }

        // Punteggio: zero (o campo vuoto) non è valido
        if (!q.points) {
          errors.push({ catIdx: catIdx, type: "q-points", qIdx: qIdx, msg: "punteggio mancante o a zero" });
        } else {
          // Stesso punteggio due volte nella stessa materia: ammesso (le domande si distinguono per posizione), ma segnalato
          (pointsSeen[q.points] = pointsSeen[q.points] || []).push(qIdx);
        }
      });
      Object.keys(pointsSeen).forEach(pt => {
        if (pointsSeen[pt].length > 1) {
          warnings.push({ catIdx: catIdx, type: "q-points-dup", qIdxs: pointsSeen[pt], points: pt });
        }
      });
    }
  });

  return {
    isValid: errors.length === 0,
    errors: errors,
    warnings: warnings
  };
}

/* Segnaposto lasciati dall'editor nelle nuove domande ("Opzione A"…) */
function isDefaultOption(text) {
  return /^opzione [abc]$/i.test(String(text || "").trim());
}

/* Messaggi leggibili per gli errori/avvisi di validazione "nuovi" (opzioni, punteggi) */
function describeIssue(issue) {
  const cat = quizData.categories[issue.catIdx];
  const where = (cat && cat.name ? cat.name : "materia " + (issue.catIdx + 1));
  if (issue.type === "cat-subtitle") {
    return where + ": " + issue.msg;
  }
  if (issue.type === "q-points-dup") {
    return where + ", domande " + issue.qIdxs.map(i => i + 1).join(" e ") + ": stesso punteggio (" + issue.points + ")";
  }
  return where + ", domanda " + (issue.qIdx + 1) + ": " + issue.msg;
}

function updateExportButtonState() {
  if (!exportBtn) return;
  const val = validateQuizData();
  if (val.isValid) {
    exportBtn.classList.remove("disabled-btn");
  } else {
    exportBtn.classList.add("disabled-btn");
  }
}

/* ── EXPORT JSON ────────────────────────────────────────────── */
exportBtn.addEventListener("click", (e) => {
  saveCategoryFromForm(activeCatIdx);
  const val = validateQuizData();

  // Rimuovi errori precedenti
  document.querySelectorAll(".validation-error").forEach((el) => {
    el.classList.remove("validation-error");
  });

  if (!val.isValid) {
    e.preventDefault();
    e.stopPropagation();

    val.errors.forEach((err) => {
      // Evidenzia tab
      const tab = catTabsEl.querySelector(".cat-tab[data-idx=\"" + err.catIdx + "\"]");
      if (tab) {
        tab.classList.add("validation-error");
      }

      if (err.catIdx === activeCatIdx) {
        if (err.type === "name") {
          const nameInput = document.getElementById("active-cat-name");
          if (nameInput) nameInput.classList.add("validation-error");
        }
        if (err.type === "icon") {
          const iconInput = document.getElementById("active-cat-icon");
          if (iconInput) iconInput.classList.add("validation-error");
          const resetIconBtn = document.querySelector(".reset-icon-btn");
          if (resetIconBtn) resetIconBtn.classList.add("validation-error");
        }
        if (err.type === "q-text") {
          const qCard = questionsEl.querySelector(".q-form-card[data-qi=\"" + err.qIdx + "\"]");
          if (qCard) {
            const txt = qCard.querySelector(".f-text");
            if (txt) txt.classList.add("validation-error");
          }
        }
        if (err.type === "q-option") {
          const qCard = questionsEl.querySelector(".q-form-card[data-qi=\"" + err.qIdx + "\"]");
          if (qCard) {
            const inputs = qCard.querySelectorAll(".f-option");
            err.optIdx.forEach(i => { if (inputs[i]) inputs[i].classList.add("validation-error"); });
          }
        }
        if (err.type === "q-points") {
          const qCard = questionsEl.querySelector(".q-form-card[data-qi=\"" + err.qIdx + "\"]");
          if (qCard) {
            const pts = qCard.querySelector(".f-points");
            if (pts) pts.classList.add("validation-error");
          }
        }
        if (err.type === "q-image") {
          const qCard = questionsEl.querySelector(".q-form-card[data-qi=\"" + err.qIdx + "\"]");
          if (qCard) {
            const imgInput = qCard.querySelector(".f-image");
            if (imgInput) imgInput.classList.add("validation-error");
            const useBtn = qCard.querySelector(".use-suggested-btn");
            if (useBtn) useBtn.classList.add("validation-error");
          }
        }
      }
    });

    const details = val.errors.filter(err => err.msg).map(describeIssue);
    const detailText = details.length
      ? "\n\nDa correggere:\n- " + details.slice(0, 10).join("\n- ") + (details.length > 10 ? "\n- … e altri " + (details.length - 10) : "")
      : "";
    alert("Errore: Impossibile esportare. Alcuni campi o percorsi non sono stati personalizzati. Gli elementi errati sono stati evidenziati in rosso." + detailText);
    return;
  }

  // Avvisi non bloccanti (es. stesso punteggio due volte nella stessa materia): si può esportare comunque
  if (val.warnings && val.warnings.length) {
    const lines = val.warnings.slice(0, 10).map(describeIssue);
    const more = val.warnings.length > 10 ? "\n- … e altri " + (val.warnings.length - 10) : "";
    if (!window.confirm("Attenzione:\n- " + lines.join("\n- ") + more + "\n\nEsportare comunque?")) {
      e.preventDefault();
      e.stopPropagation();
      return;
    }
  }

  // Assicurati che i valori globali siano salvati
  if (quizData) {
    if (quizTitleInput) quizData.title = quizTitleInput.value.trim();
    if (quizPrefixInput) quizData.imagePrefix = quizPrefixInput.value.trim();
  }

  // Formato ufficiale: solo `type` e percorsi relativi; i flag interni dell'editor (isNew) non si esportano
  normalizeQuizData(quizData);
  const json = JSON.stringify(quizData, (key, value) => key === "isNew" ? undefined : value, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url  = URL.createObjectURL(blob);
  
  const prefix = (quizPrefixInput ? quizPrefixInput.value.trim() : "") || "quiz";
  const filename = prefix + ".json";

  const a    = document.createElement("a");
  a.href     = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  // Brief visual feedback
  exportBtn.textContent = "✓ FILE SCARICATO!";
  setTimeout(() => {
    updateExportButtonLabel();
    updateExportButtonState();
  }, 2500);
});

/* ── RESET ALL PATHS ────────────────────────────────────────── */
if (resetPathsBtn) {
  resetPathsBtn.addEventListener("click", () => {
    if (confirm("Sei sicuro di voler resettare tutti i percorsi?\n\n• Icone materie: " + ICONS_DIR + "<materia>.svg (le icone già presenti nella cartella condivisa e le foto dei Personal Topic vengono mantenute)\n• Immagini domande: img_quiz/<prefisso>/<materia><n>.jpg")) {
      saveCategoryFromForm(activeCatIdx);
      const folder = (quizPrefixInput ? quizPrefixInput.value.trim() : "") || "prefisso";

      quizData.categories.forEach((cat) => {
        const keepIcon = cat.icon && (cat.icon.indexOf("img_quiz/icone/") !== -1 || (isPersonalType(cat.type) && !isIconDefaultOrInvalid(cat.icon)));
        if (!keepIcon) {
          cat.icon = defaultIconPath(cat.name);
        }

        if (cat.questions) {
          cat.questions.forEach((q, qIdx) => {
            q.image = defaultImagePath(folder, cat.name, qIdx);
          });
        }
      });

      renderCategory(activeCatIdx);
      updateExportButtonState();
      renderBoardPreview();
      
      document.querySelectorAll(".validation-error").forEach((el) => {
        el.classList.remove("validation-error");
      });

      alert("Tutti i percorsi sono stati resettati ai valori consigliati!");
    }
  });
}

/* ── MONITOR INPUT CHANGE ───────────────────────────────────── */
if (editorApp) {
  editorApp.addEventListener("input", () => {
    saveCategoryFromForm(activeCatIdx);
    updateExportButtonState();
    renderBoardPreview();
  });
  editorApp.addEventListener("change", () => {
    saveCategoryFromForm(activeCatIdx);
    updateExportButtonState();
    renderBoardPreview();
  });
}

/* ── CHIUSURA TENDINA COLORE al click fuori ───────────────── */
document.addEventListener("click", e => {
  document.querySelectorAll(".color-picker-wrap").forEach(wrap => {
    if (wrap.contains(e.target)) return;
    const pop = wrap.querySelector(".color-popover");
    const btn = wrap.querySelector(".color-trigger");
    if (pop && !pop.classList.contains("hidden")) {
      pop.classList.add("hidden");
      if (btn) btn.setAttribute("aria-expanded", "false");
    }
  });
});

/* ── UTILS ─────────────────────────────────────────────────── */
function escHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
