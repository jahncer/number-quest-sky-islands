import { button, esc } from "./ui.mjs";

const crates = {
  star: { name: "Star", mark: "★", mass: "0.405 kg", grams: 405 },
  moon: { name: "Moon", mark: "☾", mass: "0.40 kg", grams: 400 },
};
const pans = ["left", "right"];
const isCrate = (key) => Object.hasOwn(crates, key);
const isLoaded = (d, id) => d.left === id || d.right === id;
const loadedBoth = (d) => isCrate(d.left) && isCrate(d.right);

function scaleInstruction(d) {
  if (loadedBoth(d)) return "Both crates are on the scale. Tap the heavier crate on its pan.";
  if (isCrate(d.selectedCrate)) return `Tap an empty pan for the ${crates[d.selectedCrate].name} crate.`;
  if (pans.includes(d.selectedPan)) return `Tap a crate to load the ${d.selectedPan} pan.`;
  return d.left || d.right
    ? "Load the other crate to compare them."
    : "Make a guess. Tap a crate, then tap an empty pan to weigh it.";
}

function crateFace(id) {
  const c = crates[id];
  return `<span class="pg-crate-face pg-${id}" aria-hidden="true"><b>${c.mark}</b><strong>${c.mass}</strong></span>`;
}

export function scaleView(draft = {}) {
  draft ??= {};
  const left = crates[draft.left]?.grams || 0,
    right = crates[draft.right]?.grams || 0;
  const both = loadedBoth(draft);
  const direction = left === right ? "level" : left > right ? "left" : "right";
  const reading =
    !left && !right
      ? "Both pans are empty."
      : both
        ? `The ${direction} pan dips slightly.`
        : `The ${direction} pan is lower.`;
  const makePan = (side) => {
    const id = draft[side],
      c = crates[id];
    const label = c
      ? `${side} pan. ${c.name} crate, ${c.mass}${both ? ". Pick this crate as heavier." : "."}`
      : `Load the ${side} pan`;
    return `<button type="button" data-act="scale-pan" data-val="${side}" class="pg-pan pg-pan-${side}" aria-label="${label}"
      ${draft.selectedPan === side ? 'aria-pressed="true"' : ""} ${c && !both ? "disabled" : ""}>
      ${c ? crateFace(id) : '<span class="pg-pan-plus" aria-hidden="true">＋</span>'}
      <span class="pg-pan-label">${side} pan</span></button>`;
  };
  const depot = both
    ? ""
    : `<div class="pg-dock" role="group" aria-label="Crates to load">${Object.entries(crates)
        .filter(([id]) => !isLoaded(draft, id))
        .map(
          ([id, c]) =>
            `<button type="button" data-act="scale-crate" data-val="${id}" class="pg-supply" aria-pressed="${id === draft.selectedCrate}" aria-label="Pick up ${c.name} crate, ${c.mass}">${crateFace(id)}<span>${c.name} crate</span></button>`,
        )
        .join("")}</div>`;
  return `<section class="pg-scale" aria-label="Cargo balance">
    <p class="pg-instruction">${scaleInstruction(draft)}</p>
    <div class="pg-balance pg-tilt-${direction} ${both ? "pg-close" : ""}">
      <div class="pg-bal-mechanism" aria-hidden="true"><i></i><b></b></div>
      ${pans.map(makePan).join("")}
    </div>
    <p class="pg-scale-reading">${reading}</p>
    ${depot}
    <div class="pg-scale-tools">${both ? button("scale-equal", "They balance") : ""}
      ${left || right || draft.selectedCrate || draft.selectedPan ? button("scale-reset", "Return crates to dock") : ""}</div>
  </section>`;
}

export function scaleMove(draft = {}, act, val) {
  draft ??= {};
  function load(side, id) {
    const next = { ...draft, [side]: id, selectedPan: null, selectedCrate: null };
    return {
      draft: next,
      message: `${crates[id].name} crate on the ${side} pan. ${scaleInstruction(next)}`,
    };
  }
  if (act === "scale-reset")
    return {
      draft: { left: null, right: null, selectedPan: null, selectedCrate: null },
      message: "Both pans are empty.",
    };
  if (act === "scale-crate" && isCrate(val) && !isLoaded(draft, val)) {
    if (pans.includes(draft.selectedPan) && !draft[draft.selectedPan]) return load(draft.selectedPan, val);
    return {
      draft: { ...draft, selectedCrate: val, selectedPan: null },
      message: `Pick a pan for the ${crates[val].name} crate.`,
    };
  }
  if (act === "scale-pan" && pans.includes(val)) {
    if (loadedBoth(draft)) {
      return draft[val] === "star"
        ? {
            answer: { type: "choose", text: crates.star.mass },
            message: "405 grams is 5 grams heavier than 400 grams.",
          }
        : {
            hint: "The Moon crate is on the higher pan. Its 0.40 kg is 400 grams. Compare it with 405 grams.",
          };
    }
    if (draft[val]) return {};
    if (isCrate(draft.selectedCrate) && !isLoaded(draft, draft.selectedCrate))
      return load(val, draft.selectedCrate);
    return {
      draft: { ...draft, selectedPan: val, selectedCrate: null },
      message: `The ${val} pan is ready. Tap a crate to load it.`,
    };
  }
  if (act === "scale-equal" && loadedBoth(draft))
    return { hint: "Look at the pan rims. One sits a little lower. Compare 0.405 with 0.400." };
  return {};
}

const demoTitles = {
  choose: "Keep the letter dry",
  order: "Send a tiny letter",
  build: "Light half the lantern",
  plot: "Steer to the buoy",
  experiment: "Weigh a sponge",
  compose: "Make a two-beat echo",
  record: "Build a field note",
};
const sequence = ["Write", "Seal", "Send"];
const beats = ["Drum", "Bell", "Rest"];
const beatIcon = { Drum: "●", Bell: "♪", Rest: "—" };
const toggle = (act, label, val, active) =>
  button(act, label, val, "pg-control", `aria-pressed="${Boolean(active)}"`);
const practiceButtons = (html) => `<div class="pg-buttons">${html}</div>`;
const enabled = (act, label, val, available) =>
  button(act, label, val, "pg-control", available ? "" : "disabled");
const titlesByType = {
  choose: "Which cover will keep a letter dry in the rain? Try one.",
  order: "Pip has a blank letter and an envelope. Tap the jobs in the order she needs them.",
  build: "Tap glass panes to light exactly half of the four-pane lantern. Tap again to turn one off.",
  plot: "The orange buoy is at (2, 1). Steer east and north to reach it.",
  experiment: "Weigh the dry sponge. Then add some water and weigh it again.",
  compose: "A signal lasts two beats. Give it a sound and a silent beat.",
  record: "The blue kite reached flag 4. The red kite reached flag 2. Make a note using what you see.",
};

function actionDemo(type, state) {
  switch (type) {
    case "choose": {
      const wet = state.cover === "sieve",
        dry = state.cover === "lid";
      return (
        `<div class="pg-mail-rain ${wet ? "pg-wet" : dry ? "pg-dry" : ""}" role="img" aria-label="${dry ? "The lid stops the rain above a dry envelope" : wet ? "Rain passes through holes onto the envelope" : "Rain above an uncovered envelope"}">
        <div class="pg-shower">╵ ╵ ╵ ╵ ╵</div><div class="pg-roof"></div><div class="pg-letter">✉</div></div>` +
        practiceButtons(
          toggle("demo-cover", "Try a sieve", "sieve", wet) + toggle("demo-cover", "Try a lid", "lid", dry),
        )
      );
    }
    case "order": {
      const phase = state.phase || 0;
      return (
        `<div class="pg-post" role="img" aria-label="${["Blank letter", "Letter written", "Envelope sealed", "Letter delivered"][phase]}">
        <span aria-hidden="true">${["▤", "✎", "✉", "⚑"][phase]}</span><strong>${["Blank letter", "Words on paper", "Envelope sealed", "Delivered"][phase]}</strong></div>` +
        practiceButtons(
          ["Send", "Write", "Seal"]
            .map((v) => enabled("demo-order", v, v, !sequence.slice(0, phase).includes(v)))
            .join(""),
        )
      );
    }
    case "build": {
      const glass = state.panes || [];
      return `<div class="pg-lantern" role="group" aria-label="Four equal glass panes">${[0, 1, 2, 3]
        .map((n) =>
          button(
            "demo-pane",
            glass.includes(n) ? "✦" : "○",
            String(n),
            "pg-pane",
            `aria-label="Pane ${n + 1}" aria-pressed="${glass.includes(n)}"`,
          ),
        )
        .join("")}</div>
        <p class="pg-value">${glass.length}/4 lit${glass.length === 2 ? " = one half" : ""}</p>`;
    }
    case "plot": {
      const [x, y] = state.point || [0, 0];
      const cells = [];
      for (let j = 2; j >= 0; j--) {
        cells.push(`<b>${j}</b>`);
        for (let i = 0; i <= 2; i++) {
          const marker = i === x && j === y ? "⛵" : i === 2 && j === 1 ? "◆" : "·";
          cells.push(`<i class="${i === 2 && j === 1 ? "pg-buoy" : ""}">${marker}</i>`);
        }
      }
      return (
        `<div class="pg-map" role="img" aria-label="Boat at (${x}, ${y}), buoy at (2, 1)">${cells.join("")}<b></b><b>0</b><b>1</b><b>2</b></div>
        <p class="pg-value">Boat at (${x}, ${y})</p>` +
        practiceButtons(
          enabled("demo-sail", "← West", "west", x > 0) +
            enabled("demo-sail", "East →", "east", x < 2) +
            enabled("demo-sail", "North ↑", "north", y < 2) +
            enabled("demo-sail", "South ↓", "south", y > 0),
        )
      );
    }
    case "experiment": {
      const phase = state.phase || 0;
      return (
        `<div class="pg-sponge-scale" role="img" aria-label="${phase > 1 ? "Wet" : "Dry"} sponge, ${["scale ready", "10 grams", "waiting for next reading", "13 grams"][phase]}">
        <i class="pg-sponge ${phase > 1 ? "pg-soaked" : ""}"></i><strong>${["— g", "10 g", "— g", "13 g"][phase]}</strong></div>` +
        (phase < 3
          ? practiceButtons(
              button(
                "demo-lab",
                ["Weigh dry sponge", "Add 3 g of water", "Weigh wet sponge"][phase],
                String(phase),
                "pg-control",
              ),
            )
          : "")
      );
    }
    case "compose": {
      const notes = state.beats || [];
      return (
        `<div class="pg-beats" aria-label="Your two beats">${[0, 1]
          .map((i) => {
            const note = notes[i];
            return `<div class="${state.playing ? "pg-playing" : ""}"><small>Beat ${i + 1}</small><b aria-hidden="true">${beatIcon[note] || "·"}</b><strong>${note || "Empty"}</strong></div>`;
          })
          .join("")}</div>` +
        practiceButtons(
          beats.map((v) => enabled("demo-beat", v, v, notes.length < 2)).join("") +
            enabled("demo-listen", "Play echo", "", notes.length > 0) +
            enabled("demo-undo", "Undo beat", "", notes.length > 0),
        )
      );
    }
    case "record": {
      const seen = state.evidence;
      return (
        `<div class="pg-kites" aria-label="Blue kite reached flag 4, red kite reached flag 2" role="img">
        <div><span style="--flag:4">◆</span><b>Blue · 4</b></div><div><span style="--flag:2">◆</span><b>Red · 2</b></div></div>` +
        (state.claim
          ? `<p class="pg-note"><b>My note</b> The blue kite flew higher${seen ? " because it reached flag 4 and the red kite reached flag 2." : " …"}</p>` +
            (seen
              ? ""
              : practiceButtons(
                  button("demo-evidence", "The string felt soft", "string") +
                    button("demo-evidence", "Flag 4 and flag 2", "flags"),
                ))
          : practiceButtons(
              button("demo-claim", "Blue flew higher", "blue") +
                button("demo-claim", "Red flew higher", "red"),
            ))
      );
    }
    default:
      return "";
  }
}

export function practiceView(type, state = {}) {
  state ??= {};
  if (!Object.hasOwn(demoTitles, type)) return "";
  return `<section class="pg-practice" aria-label="Practice example"><h3>${demoTitles[type]}</h3>
    <p class="pg-instruction">${titlesByType[type]}</p>
    ${actionDemo(type, state)}
    <p class="pg-feedback" role="status" aria-atomic="true">${esc(state.message || "")}</p>
    ${state.message ? button("demo-reset", "Start example over", "", "pg-restart") : ""}</section>`;
}

export function practiceMove(type, state = {}, act, val) {
  state ??= {};
  if (!Object.hasOwn(demoTitles, type)) return state;
  if (act === "demo-reset") return {};
  if (type === "choose" && act === "demo-cover" && ["lid", "sieve"].includes(val))
    return {
      cover: val,
      message:
        val === "lid"
          ? "Dry delivery! A solid lid stops the drops."
          : "The letter got wet. Rain fits through the holes. Try the other cover.",
    };
  if (type === "order" && act === "demo-order" && sequence.includes(val)) {
    const phase = state.phase || 0;
    if (phase >= 3) return state;
    if (sequence[phase] === val)
      return {
        phase: phase + 1,
        message: [
          "Pip’s words are on paper. What keeps them safe inside the envelope?",
          "The envelope is closed. It’s ready for the mail boat.",
          "Delivered! Each step prepared the letter for the next.",
        ][phase],
      };
    return {
      ...state,
      message:
        phase === 0
          ? "The letter is still blank. Give Pip something to send."
          : "The envelope is open. What will keep the letter inside?",
    };
  }
  if (type === "build" && act === "demo-pane" && /^[0-3]$/.test(val)) {
    const index = Number(val),
      old = state.panes || [];
    const panes = old.includes(index) ? old.filter((i) => i !== index) : [...old, index];
    return {
      panes,
      message: [
        "The lantern is dark. Try lighting a pane.",
        "One of four equal panes is lit. The light covers a quarter.",
        "Two bright panes and two dark panes. Exactly half the lantern glows!",
        "Three quarters glow. Turn one light off to find half.",
        "All four panes glow. The whole lantern is lit.",
      ][panes.length],
    };
  }
  if (type === "plot" && act === "demo-sail") {
    const delta = { east: [1, 0], west: [-1, 0], north: [0, 1], south: [0, -1] };
    if (!Object.hasOwn(delta, val)) return state;
    const old = state.point || [0, 0];
    const point = old.map((v, i) => v + delta[val][i]);
    if (point.some((v) => v < 0 || v > 2)) return state;
    const [x, y] = point;
    return {
      point,
      message:
        x === 2 && y === 1
          ? "At the buoy! Two east and one north gives (2, 1)."
          : `Now at (${x}, ${y}). ${delta[val][0] ? "East and west change the first number." : "North and south change the second number."}`,
    };
  }
  if (type === "experiment" && act === "demo-lab") {
    const phase = state.phase || 0;
    if (phase >= 3 || val !== String(phase)) return state;
    return {
      phase: phase + 1,
      message: [
        "Dry mass is 10 g. Keep that reading so you can compare.",
        "The sponge absorbed the water. Predict what its mass will do.",
        "Wet mass is 13 g. The extra 3 g came from the water.",
      ][phase],
    };
  }
  if (type === "compose") {
    const old = state.beats || [];
    if (act === "demo-undo" && old.length)
      return { beats: old.slice(0, -1), message: "Last beat cleared. Put a new sound or rest there." };
    if (act === "demo-listen" && old.length)
      return { beats: old, playing: true, message: `Your echo goes ${old.join(", then ")}.` };
    if (act === "demo-beat" && old.length < 2 && beats.includes(val)) {
      const notes = [...old, val];
      const silence = notes.filter((v) => v === "Rest").length;
      return {
        beats: notes,
        message:
          notes.length === 1
            ? silence
              ? "Beat one is quiet. Add a sound on beat two."
              : "Beat one sounds. Give the next beat some space."
            : silence === 1
              ? "One sound and one rest. Silence takes up a full beat too. Play your echo."
              : silence === 0
                ? "Two sounds fill the signal. Undo one and try a rest to leave some space."
                : "Two rests fill the signal with silence. Try replacing one with a sound.",
      };
    }
  }
  if (type === "record") {
    if (act === "demo-claim" && ["red", "blue"].includes(val))
      return val === "blue"
        ? { claim: true, message: "You made a claim. Pick the detail that shows how you know." }
        : { message: "The red kite reached the lower flag. Look again at the blue kite’s height." };
    if (act === "demo-evidence" && state.claim && ["flags", "string"].includes(val))
      return val === "flags"
        ? {
            claim: true,
            evidence: true,
            message:
              "Your note connects an idea to two things you measured. You can say your own note aloud, too.",
          }
        : { ...state, message: "Softness tells how the string felt. Which detail shows height?" };
  }
  return state;
}
