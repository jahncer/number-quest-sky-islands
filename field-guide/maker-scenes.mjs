import { button, esc } from "./ui.mjs";
import { outcomeScene } from "./outcomes.mjs?v=panel-1";

const predictions = [
  ["less", "Less than 230 g"],
  ["same", "230 g"],
  ["more", "More than 230 g"],
];
const rhythm = ["Tap", "Rest", "Clap", "Ring"];
const instruments = {
  Tap: ["Wood", "wood block"],
  Rest: ["Rest", "one silent beat"],
  Clap: ["Clap", "hand clap"],
  Ring: ["Bell", "brass bell"],
};

function jarModel(onScale, dissolved) {
  return (
    '<span class="maker-glass jar' +
    (onScale ? " on-scale" : "") +
    (dissolved ? " swirled" : "") +
    '" aria-hidden="true">' +
    '<i class="maker-lid"></i><i class="maker-shine"></i><i class="sugar' +
    (dissolved ? " dissolved" : "") +
    '"></i></span>'
  );
}
function jarScene(d) {
  const stage = d.jarStage || "bench";
  const onScale = stage !== "bench";
  const dissolved = ["swirled", "observed"].includes(stage);
  const reading = stage === "swirled" ? "···" : onScale ? "230 g" : "0 g";
  const before = onScale ? "230 g" : "—";
  const after = stage === "observed" ? "230 g" : "—";
  const pred = predictions.find(([id]) => id === d.prediction)?.[1];
  const instruction = {
    bench: "Viky sealed water and a sugar cube inside. Tap the jar to weigh it.",
    loaded: "After the cube dissolves, what will the scale read? Make a guess. Then we’ll test it.",
    predicted: "Swirl the jar to test your idea. Keep the lid on.",
    swirled: "The cube has dissolved. Press Read the balance to weigh the sealed jar again.",
    observed: "Look at the After reading. Tap the weight you measured.",
  }[stage];
  let controls = "";
  if (stage === "loaded") {
    controls =
      '<div class="maker-forecasts" role="group" aria-label="My prediction">' +
      predictions.map(([id, label]) => button("maker-predict", label, id)).join("") +
      "</div>";
  } else if (stage === "swirled") {
    controls = button("maker-read", "Read the balance", "", "primary");
  } else if (stage === "observed") {
    controls =
      '<div class="maker-forecasts" role="group" aria-label="Log the observed mass">' +
      predictions.map(([id, label]) => button("maker-log", label, id)).join("") +
      "</div>";
  }
  const action =
    stage === "bench"
      ? ["maker-load", "Weigh the jar"]
      : stage === "predicted"
        ? ["maker-swirl", "Swirl the jar"]
        : null;
  const jar = jarModel(onScale, dissolved);
  const interactiveJar = action
    ? '<button type="button" data-act="' +
      action[0] +
      '" class="maker-jar-control primary" data-val="" aria-label="' +
      action[1] +
      '">' +
      jar +
      '<span class="maker-jar-label">' +
      action[1] +
      "</span></button>"
    : jar;
  return (
    '<section class="maker-scene maker-laboratory"><p class="maker-direct">' +
    instruction +
    '</p><div class="maker-workbench' +
    (onScale ? " loaded" : "") +
    '"><div class="maker-counter"></div>' +
    '<div class="maker-scale"><span class="maker-pan"></span><span class="scale" aria-label="Scale ' +
    (stage === "swirled" ? "reading covered" : esc(reading)) +
    '">' +
    reading +
    "</span></div>" +
    '<div class="maker-jar-site">' +
    interactiveJar +
    '</div></div><div class="maker-readings">' +
    "<span>Before <b>" +
    before +
    "</b></span><span>After <b>" +
    after +
    "</b></span></div>" +
    (pred ? '<p class="maker-first">My prediction <b>' + esc(pred) + "</b></p>" : "") +
    controls +
    "</section>"
  );
}

function jarMove(d, act, val) {
  const stage = d.jarStage || "bench";
  if (act === "maker-load" && stage === "bench") {
    return { draft: { jarStage: "loaded" }, message: "The whole sealed jar measures 230 grams." };
  }
  if (act === "maker-predict" && stage === "loaded" && predictions.some(([id]) => id === val)) {
    return {
      draft: { jarStage: "predicted", prediction: val },
      message: "Viky saved your prediction in the lab log.",
    };
  }
  if (act === "maker-swirl" && stage === "predicted") {
    return {
      draft: { jarStage: "swirled" },
      message: "The cube dissolved into the water. Take your second reading.",
    };
  }
  if (act === "maker-read" && stage === "swirled") {
    return {
      draft: { jarStage: "observed" },
      message:
        d.prediction === "same"
          ? "Both readings are 230 g. Your prediction matches the measurement."
          : "Your prediction was different. That’s a discovery! Compare the two readings.",
    };
  }
  if (act === "maker-log" && stage === "observed" && predictions.some(([id]) => id === val)) {
    if (val !== "same")
      return { hint: "Look at After. The liquid changed, and the scale still reads 230 g." };
    const prediction = predictions.find(([id]) => id === d.prediction)?.[1];
    return { answer: { type: "choose", text: "230 g", prediction, before: "230 g", measurement: "230 g" } };
  }
  return {};
}

export function jarResultView(answer, controls) {
  // Older lab logs stored the second reading alone. The first reading in this experiment is fixed.
  const before = answer.before || "230 g", after = answer.measurement || answer.text || "230 g";
  const prediction = predictions.find(([id, label]) => label === answer.prediction || id === answer.prediction);
  const idea = prediction ? "You predicted " + prediction[1].toLowerCase() + ". " : "";
  function sample(label, reading, dissolved) {
    return '<div class="jar-specimen">' + jarModel(true, dissolved) +
      '<span>' + label + '</span><strong>' + esc(reading) + '</strong></div>';
  }
  return '<section class="outcome-result jar-result" data-outcome>' +
    '<h2 class="outcome-caption" tabindex="-1">Your lab log is stamped!</h2>' +
    '<div class="jar-log-board">' + sample("Before swirling", before, false) + sample("After swirling", after, true) +
    '</div><div class="success"><p>' + idea +
    'The scale read ' + esc(before) + ' before and ' + esc(after) + ' after. ' +
    '<span class="jar-finding">The cube dissolved. The closed lid kept all the sugar and water inside.</span></p></div>' +
    controls + '</section>';
}

const line = 'stroke="#3f3336" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"';
const art = {
  Tap:
    "<g " +
    line +
    '><path d="m11 33 39-8 11 7-40 10z" fill="#edad68"/><path d="m21 42 40-10-2 10-40 9-8-8v-10l10 9z" fill="#9e5b36"/><path d="m25 42 27-7" stroke="#623723"/><path d="m17 14 31 12" stroke="#57424b" stroke-width="5"/><ellipse cx="15" cy="13" rx="6" ry="5" fill="#ffe7aa"/></g>',
  Rest:
    "<g " +
    line +
    '><path d="M19 41c4-5 6-11 8-15l1-9c.5-3 4-3 4 0l-1 9 3-15c1-3 5-2 4 1l-2 14 4-11c1-3 5-2 4 1l-4 14 4-7c2-3 5-1 4 2l-6 13-7 8z" fill="#eac096"/><path d="m17 39 20 7-4 7-20-8z" fill="#799da2"/><path d="m51 12-2 6m9-1-5 4" stroke="#897556"/></g>',
  Clap:
    "<g " +
    line +
    '><path d="m13 36 10-11 8-11c2-2 5 0 3 2l-7 11 10-11c2-2 5 0 3 2l-7 9 8-7c3-2 5 1 2 3l-7 7 5-3c3-1 5 2 2 4L31 42l-8 5z" fill="#e8b58a"/><path d="m29 44 8-14 1-12c.4-3 4-3 4 0v8l3-14c1-3 5-2 4 1l-3 13 4-10c2-3 5-1 4 2l-4 12 4-5c2-2 5 0 3 3l-8 13-10 8z" fill="#ffdbad"/><path d="m10 38 11 10m8-2 10 6" stroke="#836358" stroke-width="5"/><path d="m18 15-3-5m9 3-1-6" stroke="#a86b32"/></g>',
  Ring:
    "<g " +
    line +
    '><circle cx="41" cy="13" r="4" fill="#cfa346"/><path d="M24 32c1-5 3-14 9-17s14 1 15 7c2 8-1 13 3 17L20 43c4-5 4-7 4-11z" fill="#f9cb62"/><path d="M21 41c9-5 23-6 31-4l1 5c-11 5-24 6-34 5z" fill="#ffdf85"/><path d="M32 46a6 6 0 0 0 11-1" fill="#c08a36"/><path d="m15 23-3 5m42-10 4 5" stroke="#9a653b"/></g>',
};
export function instrumentArt(note) {
  return (
    '<svg class="maker-instrument" viewBox="0 0 70 57" aria-hidden="true" focusable="false">' +
    art[note] +
    "</svg>"
  );
}
function performance(d) {
  return Array.isArray(d.seq) ? d.seq.slice(0, 4).filter((n) => rhythm.includes(n)) : [];
}
function nextBeat(seq) {
  const mismatch = seq.findIndex((note, i) => note !== rhythm[i]);
  return mismatch < 0 ? seq.length : mismatch;
}
const beatDirections = [
  "Press Tap to add the wood block.",
  "Press Rest to add one silent beat.",
  "Press Clap to add the hand clap.",
  "Press Ring to add the bell.",
];
export function rhythmScene(d, resultControls = "") {
  const seq = performance(d);
  const next = nextBeat(seq);
  const fix = next < seq.length;
  const score = (notes, own) =>
    '<ol class="maker-score" data-beat-strip="' + (own ? "mine" : "cue") + '" aria-label="' +
    (own ? "Your signal" : "Kiwi’s cue") +
    '">' +
    rhythm
      .map((_, i) => {
        const note = notes[i];
        const cls = [
          "maker-score-beat",
          note ? "filled" : "",
          own && i === next ? "next-beat" : "",
        ].join(" ");
        return (
          '<li class="' +
          cls +
          '"' + (own && i === next ? ' aria-current="step"' : "") + '><small>Beat ' +
          (i + 1) +
          (own && i === next ? (fix ? " · Fix" : " · Next") : "") +
          "</small>" +
          (note ? "<b>" + note + "</b>" : '<span aria-label="empty">—</span>') +
          "</li>"
        );
      })
      .join("") +
    "</ol>";
  const pads = rhythm
    .map(
      (note) =>
        '<button type="button" class="maker-pad pad-' +
        note.toLowerCase() +
        '" data-act="maker-pad" data-val="' +
        note +
        '" aria-label="' +
        note +
        ", " +
        instruments[note][1] +
        '"' +
        (next === 4 ? " disabled" : "") +
        ">" +
        instrumentArt(note) +
        "<b>" +
        note +
        "</b></button>",
    )
    .join("");
  const direction = next === 4
    ? "Your four beats match! Press Signal the crew to launch."
    : (fix ? "Beat " + (next + 1) + " has " + seq[next] + ". " : "Beat " + (next + 1) + " of 4. ") +
      (fix || next === 0 ? beatDirections[next] : "Look at this beat in Kiwi’s cue. Which pad matches?") + (fix ? " That changes just this beat." : "");
  const input = resultControls ? "" :
    '<p class="maker-direct">' + direction + '</p><div class="maker-pads" role="group" aria-label="Instrument pads">' + pads + '</div>';
  const controls = resultControls || '<div class="controls">' +
    button("maker-undo", "Undo last beat", "", "", seq.length ? "" : "disabled") +
    button("maker-play", "Hear my signal", "", "", seq.length ? "" : "disabled") +
    button("maker-send", "Signal the crew", "", "primary", seq.length === 4 ? "" : "disabled") + '</div>';
  const goal = resultControls
    ? "Replay the crossing, or press Continue when you’re ready."
    : "Play Kiwi’s cue to hear the four beats. Then copy them with the pads below, at your own speed.";
  return '<section class="maker-scene maker-studio"><p class="maker-goal">' + goal + '</p>' +
    outcomeScene("musicLaunch", { waiting: !resultControls }) +
    '<div class="harbor-console"><strong>Kiwi’s cue</strong>' + score(rhythm, false) +
    (resultControls ? "" : button("maker-hear", "Play Kiwi’s cue", "", "maker-audition")) +
    '</div>' + input + '<div class="maker-myscore"><strong>Your signal</strong>' +
    score(seq, true) + '</div>' + controls + '</section>';
}
export function notesFor(seq) {
  return seq.map((note) => instruments[note][0]);
}
function rhythmMove(d, act, val) {
  const seq = performance(d);
  if (act === "maker-hear")
    return {
      notes: notesFor(rhythm),
      message: "Kiwi plays tap, rest, clap, ring.",
    };
  if (act === "maker-play" && seq.length)
    return {
      notes: notesFor(seq),
      message: "Your signal plays " + seq.join(", ") + ".",
    };
  const next = nextBeat(seq);
  if (act === "maker-pad" && next < 4 && rhythm.includes(val)) {
    seq[next] = val;
    return {
      draft: { seq },
      notes: notesFor([val]),
      message: val === rhythm[next] ? "Beat " + (next + 1) + " matches Kiwi’s cue." :
        "Try beat " + (next + 1) + " again. " + beatDirections[next],
    };
  }
  if (act === "maker-undo" && seq.length) {
    return {
      draft: { seq: seq.slice(0, -1) },
      message: "Beat " + seq.length + " is open again.",
    };
  }
  if (act === "maker-send" && seq.length === 4) {
    const wrong = rhythm.findIndex((note, i) => note !== seq[i]);
    if (wrong !== -1)
      return {
        hint:
          "Look at beat " +
          (wrong + 1) +
          ". Kiwi uses " +
          rhythm[wrong] +
          " there. " + beatDirections[wrong],
      };
    return {
      answer: { type: "order", seq },
      notes: notesFor(seq),
      message: "Signal received! The crew is ready to launch.",
    };
  }
  return {};
}

export function makerSceneView(missionId, draft = {}) {
  if (missionId === "matter") return jarScene(draft);
  if (missionId === "rhythm") return rhythmScene(draft);
  return "";
}
export function makerSceneMove(missionId, draft = {}, act, val) {
  if (missionId === "matter") return jarMove(draft, act, val);
  if (missionId === "rhythm") return rhythmMove(draft, act, val);
  return {};
}

const transferWeights = [190, 220, 250];
const transferStages = ["pour", "move", "weigh", "balanced"];

function transferStage(draft) {
  // Previous versions saved a separate "phase" for the sealed-jar rehearsal.
  return transferStages.includes(draft.transferStage) ? draft.transferStage : "pour";
}
function vessel(type, poured) {
  return (
    '<i aria-hidden="true" class="transfer-vessel is-' + type + (poured ? " poured" : "") + '"><i></i></i>'
  );
}
function vesselStation(type, poured) {
  const jar = type === "jar";
  const mass = jar ? (poured ? 150 : 180) : poured ? 70 : 40;
  return (
    '<span class="transfer-station">' +
    vessel(type, poured) +
    '<span class="transfer-reading"><b>' +
    (jar ? "Water jar" : poured ? "Cup + water" : "Empty cup") +
    "</b><strong>" +
    mass +
    " g</strong></span></span>"
  );
}
function transferBalance(weight) {
  const tilt = weight > 220 ? "right-heavy" : weight === 220 ? "level" : "left-heavy";
  return (
    '<div class="transfer-balance ' +
    tilt +
    '" role="img" aria-label="' +
    (weight === 220
      ? "Both pans are level with the 220 gram weight."
      : weight > 220
        ? "The counterweight pan is lower."
        : "The pan holding the jar and cup is lower.") +
    '"><div class="transfer-pivot"></div><div class="transfer-beam"></div>' +
    '<div class="transfer-pan left-pan">' +
    vessel("jar", true) +
    vessel("cup", true) +
    "</div>" +
    '<div class="transfer-pan right-pan">' +
    (weight
      ? '<i class="transfer-test-weight"><b>' + weight + " g</b></i>"
      : '<b class="transfer-open-pan">Weight goes here</b>') +
    "</div></div>"
  );
}

export function transferView(draft = {}) {
  const stage = transferStage(draft);
  const first = stage === "pour",
    weighing = stage === "weigh" || stage === "balanced";
  const weight = transferWeights.includes(draft.transferWeight) ? draft.transferWeight : 0;
  const directions = {
    pour: "Press Pour 30 g to move water from the jar into the empty cup. Watch both readings.",
    move: "Press Weigh both together to put the jar and cup on the same pan.",
    weigh: "Put a counterweight on the other pan. Which will make the beam level?",
    balanced: "The beam is level. Press Stamp the balance log to save your result.",
  };
  const labels = vesselStation("jar", !first) + vesselStation("cup", !first);
  let scene;
  if (stage === "pour") {
    scene =
      '<div class="transfer-tray"><button type="button" class="transfer-pour" data-act="maker-transfer-pour" data-val="">' +
      vesselStation("jar", false) +
      "<b>Pour 30 g →</b></button>" +
      vesselStation("cup", false) +
      "</div>";
  } else if (stage === "move") {
    scene =
      '<button type="button" class="transfer-move" data-act="maker-transfer-load" data-val="">' +
      '<span class="transfer-tray">' +
      labels +
      "</span><b>Weigh both together</b></button>";
  } else {
    scene = transferBalance(weight);
  }
  const weights =
    weighing && stage !== "balanced"
      ? '<div class="transfer-weights" role="group" aria-label="Pick a counterweight">' +
        transferWeights
          .map((value) =>
            button(
              "maker-transfer-weight",
              value + " g",
              value,
              "transfer-weight",
              'aria-pressed="' + (weight === value) + '"',
            ),
          )
          .join("") +
        "</div>"
      : "";
  return (
    '<section class="maker-scene maker-transfer"><p class="maker-direct">' +
    directions[stage] +
    '</p><div class="transfer-workbench">' +
    scene +
    "</div>" +
    '<p class="transfer-log">Before pouring <b>180 g + 40 g = 220 g</b></p>' +
    (weighing
      ? '<p class="transfer-log">After pouring <b>150 g + 70 g' +
        (stage === "balanced" ? " = 220 g" : "") +
        "</b></p>"
      : "") +
    weights +
    (stage === "balanced" ? button("maker-transfer-log", "Stamp the balance log", "", "primary") : "") +
    "</section>"
  );
}

export function transferMove(draft = {}, act, val) {
  const stage = transferStage(draft);
  if (act === "maker-transfer-pour" && stage === "pour") {
    return {
      draft: { transferStage: "move", transferWeight: 0 },
      message: "Jar, 150 grams. Cup with water, 70 grams. You moved 30 grams of water.",
    };
  }
  if (act === "maker-transfer-load" && stage === "move") {
    return {
      draft: { transferStage: "weigh" },
      message: "The jar and cup are together on the left pan. Choose a weight for the right pan.",
    };
  }
  if (act === "maker-transfer-weight" && stage === "weigh") {
    const weight = Number(val);
    if (!transferWeights.includes(weight)) return {};
    if (weight === 220) {
      return {
        draft: { transferStage: "balanced", transferWeight: weight },
        message: "Level! 150 grams plus 70 grams balances 220 grams.",
      };
    }
    return {
      draft: { transferWeight: weight },
      hint:
        weight < 220
          ? "The jar and cup sink lower. Together they weigh more than 190 g. Try a heavier counterweight."
          : "The 250 g weight sinks lower. Try a lighter counterweight.",
    };
  }
  if (act === "maker-transfer-log" && stage === "balanced") {
    return {
      answer: {
        type: "experiment",
        text: "Before pouring, 180 g + 40 g = 220 g. After moving 30 g of water, the 150 g jar and 70 g cup still balanced 220 g.",
      },
    };
  }
  return {};
}
