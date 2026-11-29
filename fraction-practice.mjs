import { speakOverMusic, stopSpeaking } from "./audio-mix.mjs";

const partNames = {
  3: { whole: "three", unit: "third", label: "thirds" },
  4: { whole: "four", unit: "quarter", label: "quarters" },
  8: { whole: "eight", unit: "eighth", label: "eighths" }
};
const numberNames = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight"];

export function createFractionPractice(activity) {
  return {
    mode: activity === "build" ? "build" : "match",
    parts: activity === "eighths" ? 8 : 4,
    filled: 0,
    canExplore: activity === "build",
    started: false
  };
}

export function changeFractionPractice(state, action) {
  const { filled, parts, mode, canExplore } = state;
  if (action === "add" && filled < parts) return { ...state, filled: filled + 1, started: true };
  if (action === "undo" && filled > 0) return { ...state, filled: filled - 1 };
  if (action === "split" && canExplore && mode === "build") {
    return { ...state, parts: parts === 4 ? 3 : 4, filled: 0 };
  }
  if (action === "match" && canExplore) {
    return { ...state, mode: mode === "build" ? "match" : "build", parts: 4, filled: 0 };
  }
  return state;
}

export function describeFractionPractice({ mode, parts, filled }) {
  const { whole, label, unit } = partNames[parts];
  if (mode === "match" && filled * 2 === parts) {
    return `${numberNames[filled]} ${label} and one half cover the same length. Tap Return to puzzle when you’re ready.`;
  }
  if (mode === "build" && filled === parts) return `Bridge complete! ${whole} ${label} make one whole. Try another split or return to your puzzle.`;
  if (!filled && parts === 3) return "Same whole, three equal parts. Each third is bigger than a quarter.";
  if (!filled) return `The bridge has ${whole} equal slots. Add a tile to fill one.`;
  const amount = `${numberNames[filled]} of ${whole} equal parts`;
  if (mode === "match") return `${amount} filled. ${filled * 2 < parts ? "Short of halfway. Add another tile." : "Past halfway. Tap Undo to take one tile off."}`;
  return filled === 1 ? `${amount}. That's one ${unit}.` : `${amount}. That's ${numberNames[filled]} ${label}.`;
}

export const fractionPracticeMarkup = `
  <div class="fraction-practice" data-fraction-practice>
    <p class="practice-question"></p>
    <p class="practice-direction">Tap the tile or drag it onto the strip. Undo takes one tile off.</p>
    <div class="practice-strips">
      <div class="practice-reference" hidden>
        <span class="practice-reference-label"></span>
        <div class="practice-board" aria-hidden="true"></div>
      </div>
      <div class="practice-board practice-drop" aria-hidden="true"></div>
    </div>
    <div class="practice-readout">
      <strong class="practice-value" aria-hidden="true"></strong>
      <p class="practice-feedback" role="status" aria-atomic="true"></p>
    </div>
    <div class="practice-controls">
      <button type="button" class="practice-tile" data-practice-action="add">
        <span class="practice-tile-value" aria-hidden="true"></span><span class="practice-tile-verb">Add tile</span>
      </button>
      <button type="button" class="secondary" data-practice-action="undo" aria-label="Undo last tile">Undo</button>
      <button type="button" class="text-action" data-practice-action="listen" hidden>Listen</button>
    </div>
    <div class="practice-options" hidden>
      <button type="button" class="secondary" data-practice-action="split"></button>
      <button type="button" class="secondary" data-practice-action="match"></button>
    </div>
    <button type="button" class="text-action practice-return" data-action="lesson-return">Return to puzzle</button>
  </div>`;

function paintStrip(board, parts, filled) {
  board.style.setProperty("--tile-count", parts);
  board.innerHTML = Array.from({ length: parts }, (_, position) => {
    const fill = position < filled;
    return `<span class="practice-slot${fill ? " is-filled" : ""}">${fill ? "✓" : ""}</span>`;
  }).join("");
}

export function stopFractionNarration() {
  stopSpeaking();
}

export function mountFractionPractice(panel, initial, save) {
  let state = initial;
  const control = (action) => panel.querySelector(`[data-practice-action="${action}"]`);
  const add = control("add");
  const undo = control("undo");
  const listen = control("listen");
  const split = control("split");
  const match = control("match");
  const drop = panel.querySelector(".practice-drop");
  const reference = panel.querySelector(".practice-reference");
  const feedback = panel.querySelector(".practice-feedback");
  const tileValue = panel.querySelector(".practice-tile-value");
  const tileVerb = panel.querySelector(".practice-tile-verb");
  const question = panel.querySelector(".practice-question");
  const value = panel.querySelector(".practice-value");
  const options = panel.querySelector(".practice-options");
  const referenceLabel = reference.querySelector(".practice-reference-label");
  const referenceBoard = reference.querySelector(".practice-board");
  listen.hidden = !window.speechSynthesis || typeof SpeechSynthesisUtterance !== "function";

  function update() {
    const { parts, mode, filled, canExplore, started } = state;
    const matching = mode === "match";
    const full = filled === parts;
    const focused = document.activeElement;
    question.textContent = matching ? `How many ${partNames[parts].label} make one half?` : "Build a bridge with fraction tiles.";
    reference.hidden = !matching && parts !== 3;
    if (!reference.hidden) {
      referenceLabel.textContent = matching ? "Target · one half" : "Compare · one quarter";
      paintStrip(referenceBoard, matching ? 2 : 4, 1);
    }
    paintStrip(drop, parts, filled);
    drop.classList.toggle("is-complete", matching ? filled * 2 === parts : full);
    value.textContent = full ? `${filled}/${parts} = 1` : matching && filled * 2 === parts ? `${filled}/${parts} = 1/2` : `${filled}/${parts}`;
    feedback.textContent = describeFractionPractice(state);
    tileValue.textContent = `1/${parts}`;
    tileVerb.textContent = full ? "Bridge full" : `Add one ${partNames[parts].unit}`;
    add.disabled = full;
    undo.disabled = filled === 0;
    options.hidden = !canExplore || !started;
    split.hidden = matching;
    split.textContent = parts === 3 ? "Split into fourths" : "Split into thirds";
    match.textContent = matching ? "Back to building" : "Match one half";
    if (focused === add && add.disabled) undo.focus({ preventScroll: true });
    if (focused === undo && undo.disabled) add.focus({ preventScroll: true });
  }

  function act(action) {
    if (action === "listen") {
      const narration = new SpeechSynthesisUtterance(feedback.textContent);
      narration.lang = "en-US";
      narration.rate = 0.92;
      stopFractionNarration();
      speakOverMusic(narration);
      return;
    }
    const next = changeFractionPractice(state, action);
    if (next === state) return;
    stopFractionNarration();
    state = next;
    save(state);
    update();
    if (action === "split" || action === "match") add.focus({ preventScroll: true });
  }

  let dragged = false;
  let gesture = null;
  panel.addEventListener("click", (event) => {
    const button = event.target.closest("[data-practice-action]");
    if (!button) return;
    const action = button.dataset.practiceAction;
    if (action !== "add" || !dragged || event.detail === 0) act(action);
  });

  function isOverBoard(event) {
    const { left, right, top, bottom } = drop.getBoundingClientRect();
    return event.clientX >= left && event.clientX <= right && event.clientY >= top && event.clientY <= bottom;
  }

  function clearDrag() {
    gesture?.preview?.remove();
    gesture = null;
    drop.classList.remove("is-drop-target");
  }

  add.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || add.disabled) return;
    dragged = false;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    add.setPointerCapture(event.pointerId);
  });
  add.addEventListener("pointermove", (event) => {
    if (event.pointerId !== gesture?.id) return;
    if (!dragged && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 7) return;
    if (!dragged) {
      dragged = true;
      const preview = document.createElement("span");
      preview.className = "practice-drag-tile";
      preview.textContent = tileValue.textContent;
      preview.setAttribute("aria-hidden", "true");
      preview.style.width = `${drop.clientWidth / state.parts}px`;
      panel.append(preview);
      gesture.preview = preview;
    }
    gesture.preview.style.left = `${event.clientX}px`;
    gesture.preview.style.top = `${event.clientY}px`;
    drop.classList.toggle("is-drop-target", isOverBoard(event));
  });
  add.addEventListener("pointerup", (event) => {
    if (event.pointerId !== gesture?.id) return;
    const landed = dragged && isOverBoard(event);
    clearDrag();
    if (landed) act("add");
  });
  add.addEventListener("lostpointercapture", clearDrag);
  update();
}
