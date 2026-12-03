// Five dock jobs use the original Cloud Clues quantities in Viky’s mail delivery.
const jobs = [
  { id: "tank", title: "Fuel the mail boat", clue: "One tap of the big pump moves ten hundredths. How many big taps make thirty hundredths?" },
  { id: "stamps", title: "Pack the stamp pouch", clue: "Count the stamp packs in fours. For the loose stamps, Viky gets one of three equal piles." },
  { id: "depots", title: "Sort the sky mail", clue: "Ten equal shares of 5,000 are 500 each. Split a depot’s share into ten equal crates next." },
  { id: "beacon", title: "Call the closest tower", clue: "The halfway mark is 4.5. From the flare, which tower is a shorter trip?" },
  { id: "winds", title: "Catch the longest tailwind", clue: "Both routes have the same full length. The guide marks split each route into fifteenths. Count the filled spaces." }
];

export function getCargo(levelId, index) {
  return levelId === "clues" ? jobs[index - 3] ?? null : null;
}

export function createCargoState(config) {
  const state = { solved: false, showHint: false, stage: 0, message: "" };
  if (config.id === "tank") state.pumps = [];
  return state;
}

const stampLegs = [
  { goal: "Viky has six packs of four stamps. Tap the number of stamps in the packs.", choices: [10, 24, 6], answer: 24,
    miss: "Count four stamps in each pack. The dots show six equal groups.", hit: "All 24 packed stamps are aboard." },
  { goal: "Share 12 loose stamps equally among three couriers. Tap how many Viky gets.", choices: [9, 36, 4], answer: 4,
    miss: "Viky takes one row of stamps. The other two rows go to the other couriers.", hit: "Viky’s share adds 4 loose stamps." },
  { goal: "Viky has 24 packed stamps and 4 loose stamps. Choose the label for her full pouch.", choices: [28, 20, 96], answer: 28,
    miss: "Both sets go into the pouch. Start at 24 and count on four.", hit: "Pouch packed! (6 × 4) + (12 ÷ 3) = 24 + 4 = 28 stamps." }
];

const depotLegs = [
  { goal: "Send 5,000 letters to 10 depots in equal loads. Tap the load for one depot.", choices: [50, 500, 4990], answer: 500,
    miss: "Ten equal depot loads must add up to 5,000. Try multiplying your choice by ten.", hit: "Each depot gets 500 letters." },
  { goal: "Viky’s depot has 500 letters. Split them into 10 equal crates. Tap one crate’s load.", choices: [5, 500, 50], answer: 50,
    miss: "Ten crate loads must make one depot’s 500 letters. Which load works ten times?", hit: "Cargo sorted! Ten depots with ten crates each make 100 crates. 5,000 ÷ 100 = 50 letters per crate." }
];

const dec = (hundredths) => (hundredths / 100).toFixed(2);
const sum = (values) => values.reduce((total, value) => total + value, 0);
const focusMove = (move) => `[data-action="cargo"][data-move="${move}"]`;

function change(state, changes, message, focus) {
  const next = { ...state, ...changes, message };
  return { state: next, solved: next.solved, message, focus };
}

function pumpFuel(state, move) {
  const taken = sum(state.pumps);
  if (move === "seal") {
    if (taken === 30) return change(state, { solved: true }, "Boat fueled! You pumped out 0.30 L. The tank holds 1.25 − 0.30 = 0.95 L.");
    const difference = Math.abs(30 - taken);
    const tip = taken < 30 ? `Pump ${dec(difference)} L more for the boat.` : `That’s ${dec(difference)} L too much. Undo a pump and try again.`;
    return change(state, {}, tip, focusMove("seal"));
  }
  let pumps;
  if (move === "undo" && state.pumps.length) {
    pumps = state.pumps.slice(0, -1);
  } else if (move === "tenth" || move === "hundredth") {
    const amount = move === "tenth" ? 10 : 1;
    if (taken + amount > 125) return change(state, {}, "The tank has too little fuel left for that pump. Undo a pump.", focusMove(move));
    pumps = [...state.pumps, amount];
  } else return null;
  const moved = sum(pumps);
  const focus = move === "undo" && !pumps.length ? "tenth" : move;
  const message = move === "undo" ? `One pump undone. Boat holds ${dec(moved)} L.` : `Boat holds ${dec(moved)} L. Tank holds ${dec(125 - moved)} L.`;
  return change(state, { pumps }, message, focusMove(focus));
}

function loadStage(legs, state, move) {
  const leg = legs[state.stage];
  const choice = leg.choices.find((value) => move === `load-${value}`);
  if (choice === undefined) return null;
  if (choice !== leg.answer) return change(state, {}, leg.miss, focusMove(move));
  const stage = state.stage + 1;
  return change(state, { stage, solved: stage === legs.length, showHint: false }, leg.hit, "#cargo-goal");
}

function jobClue(config, state) {
  const legs = config.id === "stamps" ? stampLegs : config.id === "depots" ? depotLegs : null;
  return legs?.[state.stage]?.miss ?? config.clue;
}

export function moveCargo(config, state, move) {
  const idle = { state, solved: state.solved, message: "" };
  if (state.solved) return idle;
  if (move === "hint") {
    const showHint = !state.showHint;
    return { state: { ...state, showHint }, solved: false, message: showHint ? jobClue(config, state) : "", focus: focusMove("hint") };
  }
  if (config.id === "tank") return pumpFuel(state, move) ?? idle;
  if (config.id === "stamps" || config.id === "depots") return loadStage(config.id === "stamps" ? stampLegs : depotLegs, state, move) ?? idle;
  if (config.id === "beacon" && ["tower-4", "tower-5"].includes(move)) {
    return move === "tower-5" ? change(state, { solved: true }, "Beacon lit! Tower 5 is only 0.33 away. 4.67 rounds to 5.")
      : change(state, { showHint: true }, "Tower 4 is 0.67 away. Look at the shorter gap on the other side of the flare.", focusMove(move));
  }
  if (config.id === "winds" && ["north", "south"].includes(move)) {
    return move === "north" ? change(state, { solved: true }, "Tailwind caught! Two thirds reaches 10/15. Three fifths reaches 9/15. The north wind carries Viky farther.")
      : change(state, { showHint: true }, "The south wind stops at 9/15. Check where the north wind stops on the same scale.", focusMove(move));
  }
  return idle;
}

function button(move, label, style = "", attrs = "") {
  return `<button type="button" class="cargo-button ${style}" data-action="cargo" data-move="${move}" ${attrs}>${label}</button>`;
}

function fuelBoard(state, solved) {
  const taken = sum(state.pumps);
  const left = 125 - taken;
  return `<div class="cargo-stage"><div class="cargo-readouts"><span>Dock tank <strong>${dec(left)} L</strong></span><span>In the boat <strong>${dec(taken)} L</strong></span></div>
    <div class="cargo-meter" role="img" aria-label="Dock tank holds ${dec(left)} litres on a fixed 1.50 litre scale"><i style="width:${left / 150 * 100}%"></i></div>
    <div class="cargo-meter-ends" aria-hidden="true"><span>0 L</span><span>1.50 L</span></div></div>
    ${solved ? "" : `<div class="cargo-actions">${button("tenth", "Pump 0.10 L")}${button("hundredth", "Pump 0.01 L")}</div>
    <div class="cargo-actions cargo-tools">${button("seal", "Seal the tank", "cargo-main")}${button("undo", "Undo pump", "cargo-undo", state.pumps.length ? "" : "disabled")}</div>`}`;
}

function packs(count, dots) {
  return Array.from({ length: count }, () => `<i class="cargo-pack"><span>${"<b></b>".repeat(dots)}</span></i>`).join("");
}

function stampBoard(stage) {
  const figures = [
    `<div class="cargo-packs" aria-hidden="true">${packs(6, 4)}</div><strong>6 × 4</strong>`,
    `<div class="cargo-packs loose" aria-hidden="true">${packs(3, 4)}</div><strong>12 ÷ 3</strong>`,
    '<div class="cargo-pouch"><span>24 packed</span><b>+</b><span>4 loose</span></div>'
  ];
  return figures[Math.min(stage, 2)];
}

function depotBoard(stage) {
  const source = stage ? "500 letters in one depot" : "5,000 letters";
  const targets = stage ? "10 crates" : "10 depots";
  return `<div class="cargo-depot"><span>${source}</span><div class="cargo-bin-row" aria-hidden="true">${"<i></i>".repeat(10)}</div><strong>${targets}</strong></div>`;
}

function choices(legs, state, solved) {
  if (solved) return "";
  return `<div class="cargo-actions cargo-loads">${legs[state.stage].choices.map(value =>
    button(`load-${value}`, value.toLocaleString("en-US"))).join("")}</div>`;
}

function beaconBoard(solved, hint) {
  return `<div class="cargo-stage cargo-skyline" role="img" aria-label="Number line from tower 4 to tower 5. The flare is at 4.67."${hint ? ' data-midpoint' : ""}>
    <div class="cargo-tower-labels" aria-hidden="true"><span>4</span><span>5</span></div>
    <div class="cargo-beacon-line" aria-hidden="true"><i class="cargo-flare"><b>4.67</b></i></div>
    <span class="cargo-midlabel" aria-hidden="true">${hint ? "4.5 · halfway" : "4.5"}</span>
  </div>${solved ? "" : `<div class="cargo-actions cargo-towers">${button("tower-4", "Call tower 4")}${button("tower-5", "Call tower 5")}</div>`}`;
}

function windBoard(solved, guide) {
  return `<div class="cargo-stage cargo-winds">${[[2, 3, "North"], [3, 5, "South"]].map(([n, d, label]) =>
    `<div class="cargo-route"><span>${label} <b>${n}/${d}</b></span><div class="cargo-strip" aria-hidden="true" style="--divisions:${d};--fill:${n / d * 100}%"><i></i>${guide || solved ? "<em></em>" : ""}</div></div>`).join("")}</div>
    ${solved ? "" : `<div class="cargo-actions">${button("north", "Ride north")}${button("south", "Ride south")}</div>`}`;
}

export function renderCargo(config, state, solved = state.solved) {
  let goal;
  let board;
  switch (config.id) {
    case "tank": {
      const loaded = sum(state.pumps);
      goal = loaded === 30 ? "The boat has exactly 0.30 L. Tap Seal the tank to finish fueling."
        : loaded > 30 ? "The boat has more than 0.30 L. Tap Undo pump to return the last amount."
        : "Viky needs 0.30 L in her boat. Tap either pump to move fuel from the dock tank.";
      board = fuelBoard(state, solved);
      break;
    }
    case "stamps":
    case "depots": {
      const stamps = config.id === "stamps";
      const legs = stamps ? stampLegs : depotLegs;
      goal = legs[Math.min(state.stage, legs.length - 1)].goal;
      board = `<div class="cargo-stage cargo-packing">${stamps ? stampBoard(state.stage) : depotBoard(state.stage)}</div>${choices(legs, state, solved)}`;
      break;
    }
    case "beacon":
      goal = "Viky’s flare is at 4.67. Call the tower at the nearest whole number.";
      board = beaconBoard(solved, state.showHint);
      break;
    case "winds":
      goal = "Both routes are the same length. Choose the wind that carries Viky farther.";
      board = windBoard(solved, state.showHint);
      break;
  }
  return `<section class="cargo-job${solved ? " cargo-done" : ""}" aria-labelledby="puzzle-title">
    <h2 id="puzzle-title" tabindex="-1">${config.title}</h2>
    ${solved ? "" : `<p class="cargo-goal" id="cargo-goal" tabindex="-1">${goal}</p>`}
    ${board}
    ${state.message ? `<p class="cargo-feedback">${state.message}</p>` : ""}
    ${solved ? "" : button("hint", state.showHint ? "Hide clue" : "Give me a clue", "cargo-hint", `aria-controls="cargo-clue" aria-expanded="${state.showHint}"`)}
    ${!solved ? `<p class="cargo-clue" id="cargo-clue" ${state.showHint ? "" : "hidden"}>${jobClue(config, state)}</p>` : ""}
  </section>`;
}
