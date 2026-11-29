import { orderedChoices } from "./state.mjs";
import { button, esc } from "./ui.mjs";

const districts = {
  math: ["Cargo bench", "cargo tag", "parcel.webp", "maker-wharf.webp"],
  reading: ["Dispatch desk", "dispatch slip", "envelope.webp", "dispatch-port.webp"],
  science: ["Investigation bench", "field tag", "jar.webp", "field-station.webp"],
  history: ["Exhibit desk", "exhibit label", "satchel.webp", "exhibit-hall.webp"],
  geography: ["Chart table", "map card", "map-roll.webp", "boathouse.webp"],
  studio: ["Maker’s bench", "workshop card", "satchel.webp", "maker-wharf.webp"],
};

// The same physical move produces a different artifact in each mission.
const work = {
  decimal: ["Weigh the freight", "The heavier crate is marked for loading."],
  rules: ["Light the towers", "The signal tower lights up."],
  fraction: ["Fill the hold", "The cargo crew has its tank plan."],
  shares: ["Pack the portions", "The crews have their sharing plan."],
  volume: ["Pack the cubes", "The hold has a volume label."],
  measure: ["Sort the rigging", "The rope keeper has the measurement."],
  chart: ["File the flight chart", "The shape is filed in its family."],
  dispatch: ["Rebuild the mail trail", "The mailbag’s trail is recorded."],
  word: ["Repair the word signal", "The dispatch has a readable signal."],
  letter: ["Prepare the ferry letter", "The crew can send its request."],
  research: ["Match the field records", "Your source is pinned to the dispatch."],
  council: ["Tell the river tale", "The story circle receives your scene."],
  matter: ["Weigh the sealed jar", "The field log has its measured mass."],
  garden: ["Trace the garden exchange", "The garden diagram has a new link."],
  water: ["Trace the runoff", "The river report now links the two systems."],
  sky: ["Read the sky log", "Your claim is pinned to the sky log."],
  engineer: ["Test the hulls", "The boatbuilders have a fair test plan."],
  curator: ["Label the exhibit", "Your evidence is filed with the exhibit."],
  memory: ["Edit the museum account", "Your source is filed with the museum account."],
  culture: ["Prepare a gallery caption", "Your evidence is attached to the caption."],
  civic: ["Map the civic links", "Your finding is on the civic display."],
  rhythm: ["Score the launch", "The crew has its launch cue."],
  banner: ["Raise the signal flag", "The crew can spot the signal flag."],
  debug: ["Program the ferry", "The ferry has a working instruction."],
  movement: ["Plan a crew rehearsal", "The crew can begin its rehearsal."],
  crew: ["Assign the dock crew", "The landing crew has its assignment."],
  words: ["Build a dock sign", "The landing has a new wayfinding sign."],
  orders: ["Fill the cargo order", "Your packing choice is on the manifest."],
  book: ["Track Nia’s signal", "Your evidence is pinned to the story board."],
  materials: ["Identify the samples", "Your finding is in the sample log."],
  gravity: ["Track the falling token", "The token’s motion is in the observation log."],
  regions: ["Equip the map case", "The crew has a map for its question."],
  bridge: ["Build the bridge display", "Your label is on the bridge display."],
  caribbean: ["Edit the gallery label", "Your choice is filed with the gallery."],
  trade: ["Trace the obsidian evidence", "Your claim is filed with its evidence."],
};

const routes = {
  rules: [
    "Light the tower",
    "Before the first bell, how many lights are on?",
    "Each bell adds two to the previous count.",
  ],
  dispatch: [
    "Send the mail trail",
    "What happened before anyone moved the bag?",
    "Follow the rain, the person, and the shelter.",
  ],
  word: [
    "Assemble the word",
    "Say “misreading.” Which part do you hear before “read”?",
    "Say the word slowly and listen for the next part.",
  ],
  letter: [
    "Send the letter",
    "Open by telling the reader what you want.",
    "Support the request before asking for the next action.",
  ],
  council: [
    "Tell the tale",
    "A story begins with a problem.",
    "A clue helps the storyteller reach the ending.",
  ],
  garden: [
    "Trace the energy",
    "Where does the plant get light energy?",
    "Follow the energy into the plant, then to the animal that eats it.",
  ],
  engineer: [
    "Launch the test plan",
    "Decide what a successful test must do first.",
    "A fair test gives you results to use for a revision.",
  ],
  civic: [
    "Deliver the apples",
    "Where are the apples grown?",
    "The apples travel before the customer can buy them.",
  ],
  rhythm: ["Send the rhythm", "Check the first sound in Pip’s cue.", "Find your beat number in Pip’s cue. Rest means one quiet count."],
  debug: [
    "Run the program",
    "What needs to be aboard before the ferry leaves?",
    "Keep the cargo aboard until it reaches the far bank.",
  ],
  gravity: [
    "File the observation",
    "What should you mark before the token falls?",
    "Release the token before recording which way it moves.",
  ],
  bridge: [
    "Connect the crossing",
    "What material must the makers collect first?",
    "Small cords are twisted together before large cables can span the canyon.",
  ],
};

function fieldCards(mission) {
  // Do not split decimals, abbreviations, or words inside quotations.
  return String(mission.clue || "")
    .split(/\n\s*\n|(?<=[.!?])\s+(?=[A-Z“‘])/u)
    .map((v) => v.trim())
    .filter(Boolean);
}
function diagram(mission, index) {
  if (mission.id === "sky" && index === 0) {
    return (
      '<figure class="trail-shadow"><figcaption>Shadow log · same stick</figcaption>' +
      [
        ["Morning", 8],
        ["Near midday", 3],
        ["Afternoon", 7],
      ]
        .map(
          ([label, n]) =>
            "<span><b>" +
            label +
            '</b><i aria-hidden="true" style="width:' +
            (n / 8) * 100 +
            '%"></i><em>' +
            n +
            " units</em></span>",
        )
        .join("") +
      "</figure>"
    );
  }
  if (mission.id === "materials") {
    return '<dl class="trail-specimens"><div><dt>A</dt><dd>Dissolves in water</dd></div><div><dt>B</dt><dd>Stays solid · magnet attracts it</dd></div><div><dt>C</dt><dd>Stays solid · magnet leaves it</dd></div></dl>';
  }
  return "";
}
function lens(mission, index, d) {
  const clues = fieldCards(mission);
  if (!clues.length) return "";
  const page = Number.isInteger(d.trailPage) ? Math.max(0, Math.min(clues.length - 1, d.trailPage)) : 0;
  return (
    '<details class="trail-lens"' +
    (Number.isInteger(d.trailPage) ||
    ["sky", "materials", "research", "regions", "civic"].includes(mission.id)
      ? " open"
      : "") +
    '><summary>Inspect a field clue</summary><div class="trail-lens-paper">' +
    diagram(mission, index) +
    "<p>" +
    esc(clues[page]) +
    "</p>" +
    (clues.length > 1
      ? '<div class="trail-leaf">' +
        button("trail-page", "Previous clue", page - 1, "", page === 0 ? "disabled" : "") +
        "<span>" +
        (page + 1) +
        " / " +
        clues.length +
        "</span>" +
        button("trail-page", "Next clue", page + 1, "", page === clues.length - 1 ? "disabled" : "") +
        "</div>"
      : "") +
    "</div></details>"
  );
}
function orderState(step, draft) {
  const old = Array.isArray(draft.seq) ? draft.seq : [];
  let position = 0;
  while (position < step.sequence.length && old[position] === step.sequence[position]) position++;
  const misplaced = draft.trailTry || old[position];
  return {
    seq: step.sequence.slice(0, position),
    trial:
      step.sequence.includes(misplaced) && !step.sequence.slice(0, position).includes(misplaced)
        ? misplaced
        : "",
  };
}
function choiceDetail(mission, value) {
  if (mission.id === "banner") {
    const design = value.includes("sun") ? "sun" : value.includes("dot") ? "dot" : "threads";
    return '<i class="trail-sail" aria-hidden="true"><i class="mark-' + design + '"></i></i>';
  }
  return "";
}
function choicePanel(mission, step, index, draft, district) {
  const values = orderedChoices(
    [step.correct, ...step.alternatives.map(([label]) => label)],
    mission.id + index,
  );
  const missed = step.alternatives.find(([label]) => label === draft.trailTry);
  return (
    (missed ? retryLine(missed[1]) : "") +
    '<p class="trail-command">' +
    (missed ? "Tap another card to try again." : "Tap one card to answer.") +
    '</p><div class="trail-choices" role="group" aria-label="Pick a ' +
    esc(district[1]) +
    '">' +
    values
      .map((value) => {
        const rejected = draft.trailTry === value;
        return (
          '<button type="button" class="trail-tag' +
          (rejected ? " needs-look" : "") +
          '" data-act="trail-choose" data-val="' +
          esc(value) +
          '">' +
          choiceDetail(mission, value) +
          "<span>" +
          esc(value) +
          "</span>" +
          (rejected ? "<small>Last try</small>" : "") +
          "</button>"
        );
      })
      .join("") +
    "</div>"
  );
}
function retryLine(text) {
  return '<p class="trail-retry" data-trail-feedback>' + esc(text) + "</p>";
}
function routeTip(mission, trial, position) {
  const tips = routes[mission.id];
  const tip = tips?.[position === 0 ? 1 : 2] || "Which step has to happen first?";
  return "“" + trial + "” comes later. " + tip;
}
function routePanel(mission, step, index, draft) {
  const { seq, trial } = orderState(step, draft);
  const capacity = step.sequence.length;
  const complete = seq.length === capacity;
  const long = step.sequence.some((v) => String(v).length > 18);
  const routeLabel = routes[mission.id]?.[0] || "Deliver the route";
  const unit = mission.id === "rhythm" ? "beat" : "space";
  const slots =
    '<ol class="trail-sockets' +
    (long ? " long-route" : "") +
    '" aria-label="Route in order">' +
    step.sequence
      .map((_, i) => {
        const loose = i === seq.length && trial;
        const label = seq[i] ?? (loose ? trial : "");
        return (
          '<li class="' +
          (i < seq.length ? "set" : loose ? "loose" : i === seq.length ? "next" : "") +
          '"><b>' +
          (i + 1) +
          "</b><span>" +
          (label ? esc(label) : i === seq.length ? "Next" : "Empty") +
          (loose ? "<small>Try another piece</small>" : "") +
          "</span></li>"
        );
      })
      .join("") +
    "</ol>";
  const pieces = orderedChoices(step.sequence, mission.id + index)
    .map((v) => {
      const placed = seq.includes(v);
      return button("trail-place", v, v, "trail-piece", placed ? "disabled" : "");
    })
    .join("");
  return (
    '<p class="trail-command">' +
    (complete
      ? "All the pieces fit. Tap “" + esc(routeLabel) + "” to finish."
      : (trial ? "Tap a different piece for " : "Tap a piece below for ") + unit + " " + (seq.length + 1) + " of " + capacity + ".") +
    "</p>" +
    slots +
    (trial ? retryLine(routeTip(mission, trial, seq.length)) : "") +
    '<div class="trail-pieces" role="group" aria-label="Route pieces">' +
    pieces +
    '</div><div class="trail-control">' +
    button("trail-undo", "Undo last", "", "", seq.length || trial ? "" : "disabled") +
    button("trail-clear", "Clear route", "", "", seq.length || trial ? "" : "disabled") +
    (complete ? button("trail-deliver", routeLabel, "", "primary") : "") +
    "</div>"
  );
}
function deliveryTrack(step, draft, district) {
  const { seq } = orderState(step, draft);
  const distance = (seq.length * 100) / step.sequence.length;
  return (
    '<div class="trail-delivery" aria-hidden="true" style="--distance:' +
    distance +
    '%">' +
    '<div class="trail-path"><i></i>' +
    Array.from(
      { length: step.sequence.length + 1 },
      (_, i) => '<span class="' + (i <= seq.length ? "reached" : "") + '"></span>',
    ).join("") +
    "</div>" +
    '<img class="trail-traveler" alt="" src="./field-guide/' +
    district[2] +
    '"></div>'
  );
}
function sceneSource(url, fallback) {
  if (typeof url === "string" && /^(?:\.\/)?(?:field-guide\/)?[a-z\d-]+\.(?:webp|jpg|png)$/i.test(url)) {
    return "./" + url.replace(/^(?:\.\/)?(?:field-guide\/)?/, "field-guide/");
  }
  return "./field-guide/" + fallback;
}
export function trailView(mission, step, index, draft = {}, sceneUrl) {
  if (!mission || !["choose", "order"].includes(step?.type)) return "";
  const district = districts[mission.subject] || districts.geography;
  const [caption] = work[mission.id] || [district[0]];
  const route = step.type === "order";
  const goal = route ? routes[mission.id]?.[0] || caption : caption;
  return (
    '<section class="trail-game trail-' +
    esc(mission.subject) +
    '" aria-label="' +
    esc(district[0]) +
    '"><img class="trail-backdrop" alt="" src="' +
    esc(sceneSource(sceneUrl, district[3])) +
    '"><div class="trail-counter' +
    (route ? " has-route" : "") +
    '"><div class="trail-job">' +
    (route ? "" : '<img src="./field-guide/' + district[2] + '" alt="">') +
    "<b>" +
    esc(goal) +
    "</b></div>" +
    (route ? deliveryTrack(step, draft, district) : "") +
    '</div><div class="trail-work">' +
    (route ? routePanel(mission, step, index, draft) : choicePanel(mission, step, index, draft, district)) +
    lens(mission, index, draft) +
    "</div></section>"
  );
}
export function trailMove(mission, step, index, draft = {}, act, val) {
  if (!mission || !["choose", "order"].includes(step?.type)) return {};
  if (act === "trail-page") {
    const page = Number(val);
    const count = fieldCards(mission).length;
    if (Number.isInteger(page) && page >= 0 && page < count) return { draft: { trailPage: page } };
    return {};
  }
  const result = work[mission.id]?.[1] || "Your finding has been delivered.";
  if (step.type === "choose" && act === "trail-choose") {
    if (val === step.correct)
      return { draft: { trailTry: "" }, answer: { type: "choose", text: val }, message: result };
    const picked = step.alternatives.find(([label]) => label === val);
    return picked ? { draft: { trailTry: val }, hint: picked[1] } : {};
  }
  if (step.type !== "order") return {};
  const { seq, trial } = orderState(step, draft);
  if (act === "trail-undo" && (seq.length || trial)) {
    return {
      draft: { seq: trial ? seq : seq.slice(0, -1), trailTry: "" },
      message: "The last piece is back on the bench.",
    };
  }
  if (act === "trail-clear" && (seq.length || trial)) {
    return { draft: { seq: [], trailTry: "" }, message: "Your route is clear. Choose the first piece." };
  }
  if (act === "trail-place" && step.sequence.includes(val) && !seq.includes(val)) {
    const next = seq.length;
    if (step.sequence[next] !== val) {
      return { draft: { seq, trailTry: val }, hint: routeTip(mission, val, next) };
    }
    const placed = [...seq, val];
    return {
      draft: { seq: placed, trailTry: "" },
      message: "Stop " + placed.length + " connected · " + val + ".",
    };
  }
  if (act === "trail-deliver" && seq.length === step.sequence.length) {
    return { answer: { type: "order", seq }, message: result };
  }
  return {};
}
