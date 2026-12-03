import { button, esc } from "./ui.mjs";

const examples = {
  decimal: "Balance two practice parcels",
  dispatch: "Follow the missing spool",
  curator: "Read a clay tile",
  matter: "Flip a sealed tin",
  rhythm: "Echo Kiwi’s short signal",
  debug: "Deliver the spare rope",
  tray: "Move a weight between two boats",
};

function controls(...items) {
  return '<div class="pg-buttons">' + items.join("") + "</div>";
}

const press = (act, label, value = "", enabled = true) =>
  button("demo-" + act, label, value, "pg-control", enabled ? "" : "disabled");
const task = (text) => '<p class="pg-instruction">' + text + "</p>";

function balanceView(d) {
  const weights = d.weights || 0;
  const blue = d.split ? ((20 + weights) / 100).toFixed(2) : "0.2";
  const row = (name, value) =>
    `<div><b>${name}</b> <meter style="width:min(9rem,42%)" min="0" max="0.30" value="${value}" aria-label="${name} parcel, ${value} kilograms"></meter> <strong>${value} kg</strong></div>`;
  return (
    task(
      d.done
        ? "The parcels balance after adding five hundredths to Blue."
        : !d.split
          ? "Blue weighs 0.2 kg. Gold weighs 0.25 kg. Show Blue in hundredths to compare."
          : weights < 5
            ? "Add a hundredth to Blue each time until it balances Gold."
            : "The loads balance now. Which parcel started heavier?",
    ) +
    '<div class="pg-note">' +
    row("Blue", blue) +
    row("Gold", "0.25") +
    "</div>" +
    (!d.split
      ? controls(press("split-weight", "Show hundredths"))
      : d.done
        ? ""
        : controls(
            press("place-weight", "Add 0.01 kg to Blue", "", weights < 5),
            press("lift-weight", "Lift one weight", "", weights > 0),
          )) +
    (d.split ? `<p class="pg-value">Blue began at 0.2 kg = 0.20 kg. Added weights: ${weights}.</p>` : "") +
    (weights === 5 && !d.done
      ? controls(
          press("compare-weight", "Blue started heavier", "blue"),
          press("compare-weight", "Gold started heavier", "gold"),
        )
      : "")
  );
}

function balanceMove(d, act, val) {
  if (d.done) return d;
  if (!d.split && act === "demo-split-weight")
    return {
      split: true,
      weights: 0,
      message: "The bar stayed still. Two tenths and twenty hundredths weigh the same.",
    };
  const n = d.weights || 0;
  if (d.split && act === "demo-place-weight" && n < 5) {
    const weights = n + 1;
    return {
      ...d,
      weights,
      message:
        weights === 5
          ? "Both read 0.25 kg. Only Blue needed extra weights."
          : `Blue now weighs ${((20 + weights) / 100).toFixed(2)} kg. Its bar still falls short of Gold’s.`,
    };
  }
  if (d.split && act === "demo-lift-weight" && n > 0)
    return { ...d, weights: n - 1, message: "A hundredth came off the Blue parcel." };
  if (d.split && n === 5 && act === "demo-compare-weight" && ["gold", "blue"].includes(val)) {
    return val === "gold"
      ? {
          ...d,
          done: true,
          message: "Gold started 0.05 kg heavier. Five extra hundredths brought Blue up to the same mass.",
        }
      : {
          ...d,
          message: "Blue needed five extra weights to catch up. Which parcel already weighed 0.25 kg?",
        };
  }
  return d;
}

const traces = {
  nail: ["Inspect the nail", "A rusty nail sticks out of the shelf."],
  thread: ["Inspect the thread", "A red thread runs from the shelf and around the green box."],
};
function dispatchView(d) {
  const clue = traces[d.trace];
  return (
    task(d.done ? "Kiwi found a trail. Return to the dock and look for a trail in the mailbag story."
      : clue ? "Does this clue lead away from the shelf? Mark the trail or inspect the other clue."
      : "A spool of red thread rolled off Kiwi’s shelf. Tap the nail or the thread to look for its trail.") +
    controls(...Object.entries(traces).map(([id, [label]]) => press("trace", label, id))) +
    (clue
      ? '<blockquote class="pg-note">' +
        clue[1] +
        "</blockquote>" +
        (d.done ? "" : controls(press("mark-trace", "Mark this trail", d.trace)))
      : "")
  );
}
function dispatchMove(d, act, val) {
  if (act === "demo-trace" && Object.hasOwn(traces, val)) return { trace: val, message: traces[val][1] };
  if (act === "demo-mark-trace" && val === d.trace) {
    if (val === "thread")
      return {
        ...d,
        done: true,
        message:
          "Marked! The thread makes a trail from the shelf to the box. Kiwi knows where to look next.",
      };
    if (val === "nail")
      return {
        ...d,
        message: "The nail tells you something about the shelf. Try the clue that leads away from it.",
      };
  }
  return d;
}

function curatorView(d) {
  const engraving =
    '<span aria-hidden="true" style="display:inline-block;padding:.3rem 1rem;border:3px solid #976447;border-radius:.6rem;background:#e4b692;color:#573825;font:700 1.5rem/1.3 Georgia,serif">◎ ◎</span>';
  return (
    task(
      d.done ? "Your practice label is ready. Try the same idea on the museum’s wall sketch."
        : d.inspected ? "Which label could a visitor check just by looking? Tap it."
        : "Make a label for this clay tile. Tap Look closely to inspect its marks.",
    ) +
    '<div class="pg-post" role="img" aria-label="Clay tile with two round marks">' +
    engraving +
    "</div>" +
    (!d.inspected
      ? controls(press("inspect-tile", "Look closely"))
      : d.done
        ? ""
        : controls(
            press("tile-tag", "A sea captain made it", "captain"),
            press("tile-tag", "Two round marks", "marks"),
          ))
  );
}
function curatorMove(d, act, val) {
  if (d.done) return d;
  if (act === "demo-inspect-tile")
    return { inspected: true, message: "One round mark sits beside another." };
  if (act === "demo-tile-tag" && d.inspected) {
    if (val === "marks")
      return {
        ...d,
        done: true,
        message: "Label attached. Anyone can check your words by counting the two marks.",
      };
    if (val === "captain")
      return {
        ...d,
        message:
          "A captain is a possible maker. The tile gives no clue about who pressed it. What can you point to?",
      };
  }
  return d;
}

const forecasts = { less: "Less than 80 g", same: "80 g", more: "More than 80 g" };
function tinView(d) {
  const phase = d.phase || 0;
  const tin = `<div role="img" aria-label="Sealed tin, three beads at the ${phase >= 3 ? "right" : "left"} end" style="display:flex;justify-content:${phase >= 3 ? "flex-end" : "flex-start"};width:min(100%,11rem);padding:.55rem .65rem;border:3px solid #4c625f;border-radius:.8rem;background:#dce8dc;color:#385964;line-height:1">●●●</div>`;
  return (
    task(
      [
        "Will moving the beads change the tin’s mass? Tap Weigh the tin to get a starting reading.",
        "What do you think the scale will read after a flip? Tap your prediction.",
        "Tap Flip the tin to roll all three beads to the other end.",
        "The beads moved. Tap Weigh it again to check your prediction.",
        "Both readings are 80 g. Tap the thing that changed inside the tin.",
        "Your tin test is complete. Now investigate the sealed jar.",
      ][phase],
    ) +
    tin +
    (phase ? '<p class="pg-value">Before 80 g' + (phase >= 4 ? " · After 80 g" : "") + "</p>" : "") +
    (d.prediction ? `<p>My prediction · ${forecasts[d.prediction]}</p>` : "") +
    [
      controls(press("tin-weigh", "Weigh the tin")),
      controls(...Object.entries(forecasts).map(([id, label]) => press("tin-predict", label, id))),
      controls(press("tin-flip", "Flip the tin")),
      controls(press("tin-check", "Weigh it again")),
      controls(
        press("tin-explain", "Where the beads are", "position"),
        press("tin-explain", "How many beads there are", "number"),
      ),
      "",
    ][phase]
  );
}
function tinMove(d, act, val) {
  const phase = d.phase || 0;
  if (phase === 0 && act === "demo-tin-weigh")
    return { phase: 1, message: "The closed tin weighs 80 grams." };
  if (phase === 1 && act === "demo-tin-predict" && Object.hasOwn(forecasts, val))
    return { phase: 2, prediction: val, message: "Prediction saved. Now try it." };
  if (phase === 2 && act === "demo-tin-flip")
    return { ...d, phase: 3, message: "All three beads rolled to the other end. The lid stayed shut." };
  if (phase === 3 && act === "demo-tin-check")
    return {
      ...d,
      phase: 4,
      message: "The scale still reads 80 grams. Compare this measurement with your prediction.",
    };
  if (phase === 4 && act === "demo-tin-explain") {
    if (val === "position")
      return {
        ...d,
        phase: 5,
        message:
          "Three beads before and three after. Changing their position kept the total mass the same.",
      };
    if (val === "number")
      return {
        ...d,
        message: "Count the three beads again. All three stayed inside. What changed when they rolled?",
      };
  }
  return d;
}

const cue = ["Bell", "Rest"];
function strip(notes, name, track) {
  return `<p class="pg-value">${name}</p><div class="pg-beats" data-beat-strip="${track}" role="group" aria-label="${name}">${[0, 1]
    .map(
      (i) =>
        `<div><small>Beat ${i + 1}</small><b aria-hidden="true">${notes[i] === "Bell" ? "♪" : notes[i] === "Rest" ? "—" : "·"}</b><strong>${notes[i] || "Empty"}</strong></div>`,
    )
    .join("")}</div>`;
}
function rhythmView(d) {
  const beats = d.beats || [];
  return (
    task("Ring for one beat, then leave the next beat silent. Tap the pads to echo Kiwi.") +
    strip(cue, "Kiwi’s cue", "demo-cue") +
    controls(press("cue", "Play Kiwi’s cue")) +
    strip(beats, "My echo", "demo-echo") +
    controls(
      press("beat", "Ring bell", "Bell", beats.length < 2),
      press("beat", "Rest", "Rest", beats.length < 2),
      press("listen", "Play my echo", "", beats.length > 0),
      press("undo", "Undo beat", "", beats.length > 0),
    )
  );
}
function rhythmMove(d, act, val) {
  const beats = d.beats || [];
  if (act === "demo-cue")
    return { ...d, playing: "cue", message: "Kiwi rings the bell once, then waits one whole beat." };
  if (act === "demo-listen" && beats.length)
    return { ...d, playing: "echo", message: `Your echo goes ${beats.join(", then ")}.` };
  if (act === "demo-undo" && beats.length)
    return { beats: beats.slice(0, -1), message: "That beat is open again." };
  if (act === "demo-beat" && beats.length < 2 && cue.includes(val)) {
    const next = [...beats, val];
    const wrong = next.findIndex((v, i) => v !== cue[i]);
    if (wrong >= 0)
      return {
        beats: next,
        message: `Beat ${wrong + 1} of Kiwi’s cue is ${cue[wrong] === "Rest" ? "silent" : "a bell"}. Undo back to that beat and try it.`,
      };
    return {
      beats: next,
      done: next.length === 2,
      message:
        next.length === 2
          ? "Signal echoed! One bell and then a whole silent beat."
          : "Beat one matches. Leave room for one silent beat.",
    };
  }
  return d;
}

function ferryExampleView(d) {
  const crate = '<img class="demo-rope-crate" src="./field-guide/parcel.webp" alt="Crate of spare rope">';
  const place = (name, cargo) =>
    '<div><strong>' + name + '</strong>' + (cargo ? crate : '<span>Empty</span>') + '</div>';
  const instruction = d.done ? "The dock crew has the rope. Try the crate’s journey in your mission." :
    "This practice ferry is already tied to the crew’s dock. A crate of rope is on deck. Pick one command to leave the rope with the crew.";
  return task(instruction) + '<div class="demo-ferry-dock">' +
    place("Ferry deck", !d.done) + place("Crew’s dock", !!d.done) + '</div>' +
    (d.done ? "" : controls(
      button("demo-rope-pick", "Load cargo", "load", "pg-control", 'aria-pressed="' + (d.command === "load") + '"'),
      button("demo-rope-pick", "Unload cargo", "unload", "pg-control", 'aria-pressed="' + (d.command === "unload") + '"'),
      press("rope-run", "Run my command", "", !!d.command),
    ));
}
function ferryExampleMove(d, act, val) {
  if (d.done) return d;
  if (act === "demo-rope-pick" && ["load", "unload"].includes(val))
    return { command: val, message: (val === "load" ? "Load cargo" : "Unload cargo") + " is ready. Run it to see what happens." };
  if (act === "demo-rope-run" && d.command === "load")
    return { ...d, message: "The deck is already full. The rope stayed on the ferry. Try the other command." };
  if (act === "demo-rope-run" && d.command === "unload")
    return { ...d, done: true, message: "The crate moved from the ferry to the dock. Where cargo starts changes which command works." };
  return d;
}

function trayExampleView(d) {
  const moved = Boolean(d.moved);
  const pan = (name, grams) => '<div><strong>' + name + '</strong><span>' + grams + ' g</span></div>';
  return task("Both little boats sit on one scale. A 10 g weight starts in Boat A. Move it to Boat B, then check the scale.") +
    '<div class="demo-ferry-dock">' + pan("Boat A", moved ? 20 : 30) + pan("Boat B", moved ? 30 : 20) + '</div>' +
    '<p class="pg-value">' + (d.checked ? "Scale after the move: 50 g" : "Starting reading: 50 g") + "</p>" +
    controls(press("tray-shift", "Move the 10 g weight", "", !moved),
      press("tray-weigh", "Weigh both boats", "", moved && !d.checked));
}
function trayExampleMove(d, act) {
  if (act === "demo-tray-shift" && !d.moved)
    return { moved: true, message: "Boat A lost 10 g. Boat B gained it. What will the scale read?" };
  if (act === "demo-tray-weigh" && d.moved)
    return { moved: true, checked: true, message: "Still 50 g. The weight changed boats, but it never left the scale." };
  return d;
}

const views = {
  decimal: balanceView,
  dispatch: dispatchView,
  curator: curatorView,
  matter: tinView,
  rhythm: rhythmView,
  debug: ferryExampleView,
  tray: trayExampleView,
};
const reducers = {
  decimal: balanceMove,
  dispatch: dispatchMove,
  curator: curatorMove,
  matter: tinMove,
  rhythm: rhythmMove,
  debug: ferryExampleMove,
  tray: trayExampleMove,
};

export function openingPracticeView(id, state = {}) {
  if (!Object.hasOwn(examples, id)) return "";
  const d = state || {};
  const repeat = id === "dispatch" && traces[d.trace]?.[1] === d.message;
  return (
    '<section class="pg-practice" aria-label="Practice example"><h3>' +
    examples[id] +
    "</h3>" +
    views[id](d) +
    '<p class="pg-feedback' + (repeat ? " sr-only" : "") + '" role="status" aria-atomic="true">' +
    esc(d.message || "") +
    "</p>" +
    (d.message ? button("demo-reset", "Start example over", "", "pg-restart") : "") +
    "</section>"
  );
}

export function openingPracticeMove(id, state = {}, act, val) {
  const d = state || {};
  if (!Object.hasOwn(reducers, id)) return d;
  if (act === "demo-reset") return {};
  return reducers[id](d, act, val);
}
