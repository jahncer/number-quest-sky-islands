// These four encounters use the mathematical move itself to advance the quest.
const missions = {
  bridge: {
    id: "bridge", title: "Repair the sky bridge",
    goal: "Three quarters are in place. Tap the gap or drag the last plank into it.",
    hint: "The bridge has four equal spaces. Each plank fills one quarter.",
    victory: "The bridge holds! Three quarters plus one quarter fills all four spaces. 3/4 + 1/4 = 1."
  },
  fuel: {
    id: "fuel", title: "Power the glider",
    goal: "Pip needs one more quarter tank. First, tap Split the gauge to see the quarters.",
    hint: "Changing the marks keeps the fuel amount the same.",
    victory: "Ready for liftoff! The half tank was two quarters. One more quarter makes 3/4."
  },
  landing: {
    id: "landing", title: "Choose the landing pad",
    goal: "Your glider is halfway across. Fly another 1/8 of the whole route. Tap where you’ll land.",
    hint: "The eight gaps are equal. Start at 1/2 and move right by one gap.",
    victory: "Landing locked! Half the route is 4/8. One more eighth takes you to 5/8."
  },
  gear: {
    id: "gear", title: "Turn Copperwing’s gear",
    goal: "The hand has turned 1/4 clockwise. Turn it another 2/4. Tap where it will stop.",
    hint: "Start at the hand. Follow the clockwise arrow through two quarter-turns.",
    victory: "The gear clicks open! One quarter-turn plus two quarter-turns makes 3/4 of a turn."
  }
};

const openings = [missions.bridge, missions.fuel, missions.landing];

export function getCrossing(levelId, index) {
  if (levelId === "clues") return openings[index] ?? null;
  return levelId === "copperwing" && index === 0 ? missions.gear : null;
}

export function createCrossingState() {
  return { split: false, solved: false, showHint: false, selected: null, message: "" };
}

function moveFocus(move) {
  return `[data-action="crossing"][data-move="${move}"]`;
}

export function moveCrossing(config, state, move) {
  const idle = { state, solved: state.solved, message: "" };
  if (state.solved) return idle;
  let next;
  let focus;
  let message;
  if (move === "hint") {
    const showHint = !state.showHint;
    next = { ...state, showHint };
    message = showHint ? currentHint(config, state) : "";
    focus = moveFocus("hint");
  } else if (config.id === "fuel" && !state.split && move === "split") {
    message = "Same fuel, new marks. One half fills two quarters. Now add one quarter.";
    next = { ...state, split: true, showHint: false, message: "" };
    focus = "#crossing-choice";
  } else if (config.id === "fuel" && state.split && state.selected && move === "undo-cell") {
    next = { ...state, selected: null, message: "" };
    message = "Preview cleared. The tank still holds one half.";
    focus = moveFocus(state.selected);
  } else {
    let answer;
    if (config.id === "bridge" && move === "plank") answer = true;
    if (config.id === "fuel" && state.split && ["cell-8", "cell-4", "cell-2"].includes(move)) {
      answer = move === "cell-4";
      message = move === "cell-8" ? "That cell fills only half of one quarter. Tap a larger cell to try it."
        : "A half tank fills two quarters. Tap a smaller cell that fills just one.";
    }
    if (config.id === "landing" && /^pad-[0-8]$/.test(move)) {
      const position = Number(move.at(-1));
      answer = position === 5;
      if (position < 4) message = "That pad is behind your glider. Begin at the halfway mark and fly to the right.";
      else if (position === 4) message = "That’s your launch pad. Travel one eighth beyond it.";
      else message = `That pad is ${position - 4} eighths past halfway. Your glider travels just one eighth.`;
    }
    if (config.id === "gear" && /^turn-[1-4]$/.test(move)) {
      const stop = Number(move.at(-1));
      answer = stop === 3;
      message = [
        "The hand is already here. Move clockwise two quarter-turns.",
        "That’s one quarter-turn from the hand. Turn another quarter.",
        "",
        "A full turn is three quarter-turns beyond the hand. It only needs two."
      ][stop - 1];
    }
    if (answer === undefined) return idle;
    message = answer ? config.victory : message;
    next = { ...state, solved: answer, selected: move, showHint: false, message };
    if (!answer) focus = moveFocus(move);
  }
  return { state: next, solved: next.solved, message, focus };
}

function currentHint(config, state) {
  return config.id === "fuel" && state.split
    ? "Look at a single space on the four-part gauge. Which cell fills exactly that much?"
    : config.hint;
}

function button(move, content, classes, attributes = "") {
  return `<button type="button" class="${classes}" data-action="crossing" data-move="${move}" ${attributes}>${content}</button>`;
}

const pip = '<img class="cx-pip" src="./pip.webp" alt="" draggable="false">';

function bridge(solved) {
  return `<div class="crossing-stage cx-bridge-stage"><div class="cx-bridge-wrap">${pip}
  <div class="cx-bridge" role="${solved ? "img" : "group"}" aria-label="${solved ? "Four of four planks in place, one whole bridge" : "Three of four equal planks in place, the last space is empty"}">
    ${[0, 1, 2, 3].map(i => i === 3 && !solved
      ? button("plank", '<span aria-hidden="true">＋</span>', "cx-gap", 'data-plank-drop aria-label="Place the last quarter plank in the gap"')
      : `<span aria-hidden="true" class="cx-board${i === 3 ? " cx-new-board" : ""}">1/4</span>`).join("")}
  </div></div></div>${solved ? "" : button("plank", '<span class="cx-pocket-plank" aria-hidden="true">1/4</span><span>Place the plank</span>', "cx-plank-control", "data-plank-source")}`;
}

function fuelPreview(move) {
  if (move !== "cell-8" && move !== "cell-2") return "";
  const added = move === "cell-8" ? 1 : 4;
  const unit = added === 1 ? "1/8" : "1/2";
  return `<div class="cx-fuel-preview"><div class="cx-preview-caption"><strong>Test fill</strong>
    <span>1/2 + ${unit} = ${added === 1 ? "5/8" : "1 whole tank"}</span></div>
    <div class="cx-preview-meter" aria-hidden="true">${Array.from({ length: 8 }, (_, i) =>
      `<i class="${i < 4 ? "cx-existing" : i < 4 + added ? "cx-added" : ""}"></i>`).join("")}</div>
    ${button("undo-cell", "Undo test fill", "cx-hint-button")}
  </div>`;
}

function fuel(state, solved) {
  const divisions = state.split || solved ? 4 : 2;
  const original = divisions / 2;
  const amount = solved ? "3/4" : divisions === 4 ? "1/2 = 2/4" : "1/2";
  const gauge = `<div class="crossing-stage cx-fuel-stage"><div class="cx-gauge-wrap">${pip}
    <div class="cx-fuel-gauge" role="img" aria-label="Fuel gauge at ${amount}">
    <div class="cx-fuel-meter" style="--count:${divisions}">${Array.from({ length: divisions }, (_, i) =>
      `<span class="${i < original ? "cx-full" : solved && i === original ? "cx-new-fuel" : ""}">${i < original || solved && i === original ? `1/${divisions}` : ""}</span>`).join("")}</div>
    <span class="cx-meter-value">${amount}</span>
  </div></div></div>`;
  if (solved) return gauge;
  if (!state.split) return gauge + button("split", "Split the gauge", "cx-action-button");
  return gauge + `<div class="cx-cells" role="group" aria-label="Fuel cells">${[8, 4, 2].map(parts =>
    button(`cell-${parts}`, `<span class="cx-cell-art" aria-hidden="true" style="--cell-fill:${100 / parts}%"></span><strong>1/${parts}</strong>`,
      "cx-cell", `aria-label="Add a 1/${parts} fuel cell"${state.selected === `cell-${parts}` ? ' data-tried' : ""}`)).join("")}</div>` + fuelPreview(state.selected);
}

function padLabel(i) {
  return i === 0 ? "0" : i === 4 ? "1/2" : i === 8 ? "1" : `${i}/8`;
}

function landing(state, solved) {
  return `<div class="crossing-stage cx-landing-stage"><div class="cx-flight-route">
    <div class="cx-flight-line" role="group" aria-label="Landing pads from zero to one whole route">
      <span class="cx-flight-path" aria-hidden="true"></span>
      ${pip}
      ${Array.from({ length: 9 }, (_, i) => {
        const move = `pad-${i}`;
        const attributes = `style="left:${i * 12.5}%" aria-label="Land at ${padLabel(i)}"${state.selected === move ? " data-tried" : ""}${solved ? " disabled" : ""}`;
        return button(move, `<span class="cx-pad-dot" aria-hidden="true"></span><span class="cx-pad-value">${padLabel(i)}</span>`,
          `cx-pad ${i % 2 ? "cx-pad-below" : "cx-pad-above"}`, attributes);
      }).join("")}
    </div>
  </div></div>`;
}

function gear(state, solved) {
  return `<div class="crossing-stage cx-gear-stage"><div class="cx-clock" role="group" aria-label="Gear dial. One quarter is right, two quarters bottom, three quarters left and one full turn at the top.">
    <div class="cx-clock-face" aria-hidden="true"></div>
    <div class="cx-clock-hand" aria-hidden="true" style="--rotation:${solved ? 270 : 90}deg"></div>
    <span class="cx-clock-hub" aria-hidden="true">↻</span>
    ${[1, 2, 3, 4].map(i => button(`turn-${i}`, i === 4 ? "1 turn" : `${i}/4`, `cx-stop cx-stop-${i}`,
      `aria-label="${i === 4 ? "One full turn" : i === 1 ? "One quarter of a turn" : i + " quarters of a turn"}"${state.selected === `turn-${i}` ? " data-tried" : ""}${solved ? " disabled" : ""}`)).join("")}
  </div></div>`;
}

export function renderCrossing(config, state, solved = state.solved) {
  const goal = config.id === "fuel" && state.split ? "Half a tank is two quarters. Tap the cell that adds one more quarter." : config.goal;
  const boards = { bridge: () => bridge(solved), fuel: () => fuel(state, solved), landing: () => landing(state, solved), gear: () => gear(state, solved) };
  return `<section class="crossing cx-${config.id}-mission${solved ? " cx-won" : ""}" aria-labelledby="puzzle-title">
    <h2 id="puzzle-title" tabindex="-1">${config.title}</h2>
    ${solved ? "" : `<p class="cx-goal" id="crossing-choice" tabindex="-1">${goal}</p>`}
    ${boards[config.id]()}
    ${solved || state.message ? `<p class="cx-result">${solved ? config.victory : state.message}</p>` : ""}
    ${solved ? "" : button("hint", state.showHint ? "Hide clue" : "Give me a clue", "cx-hint-button", `aria-expanded="${state.showHint}" aria-controls="crossing-clue"`)}
    ${solved ? "" : `<p id="crossing-clue" class="cx-hint" ${state.showHint ? "" : "hidden"}>${currentHint(config, state)}</p>`}
  </section>`;
}

export function bindCrossingDrag(container, onMove) {
  const source = container.querySelector("[data-plank-source]");
  const target = container.querySelector("[data-plank-drop]");
  if (!source || !target) return;
  let press = null;
  let swallowClick = false;
  function isOverTarget(event) {
    const box = target.getBoundingClientRect();
    return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
  }
  function clear() {
    press?.ghost?.remove();
    press = null;
    target.classList.remove("cx-drop-ready");
  }
  source.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    swallowClick = false;
    press = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
    source.setPointerCapture(event.pointerId);
  });
  source.addEventListener("pointermove", event => {
    if (event.pointerId !== press?.id) return;
    if (!press.ghost) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < 7) return;
      swallowClick = true;
      const ghost = document.createElement("span");
      ghost.className = "cx-board cx-ghost";
      ghost.textContent = "1/4";
      ghost.setAttribute("aria-hidden", "true");
      ghost.style.width = `${target.getBoundingClientRect().width}px`;
      container.append(ghost);
      press.ghost = ghost;
    }
    press.ghost.style.left = `${event.clientX}px`;
    press.ghost.style.top = `${event.clientY}px`;
    target.classList.toggle("cx-drop-ready", isOverTarget(event));
  });
  source.addEventListener("pointerup", event => {
    if (event.pointerId !== press?.id) return;
    const landed = press.ghost && isOverTarget(event);
    clear();
    if (landed) onMove("plank");
  });
  source.addEventListener("pointercancel", clear);
  source.addEventListener("lostpointercapture", clear);
  source.addEventListener("click", event => {
    if (event.detail > 0 && swallowClick) {
      event.preventDefault();
      event.stopPropagation();
    }
    swallowClick = false;
  });
}
