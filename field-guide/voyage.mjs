import { button, esc } from "./ui.mjs";
import { savedSketch } from "./sketch.mjs";
import { instrumentArt } from "./maker-scenes.mjs?v=panel-1";
import { outcomeScene } from "./outcomes.mjs?v=panel-1";

const sounds = { Wood: "Tap", Rest: "Rest", Clap: "Clap", Bell: "Ring", Drum: "Drum" };
const practiceCall = ["Wood", "Rest", "Clap", "Bell"];
const allowed = (value) => Object.hasOwn(sounds, value);
const valid = (notes) => Array.isArray(notes) && notes.length === 4 && notes.every(allowed);
const clean = (notes) => Array.isArray(notes) ? notes.filter(allowed).slice(0, 4) : [];
const quietCount = (notes) => notes.filter(n => n === "Rest").length;
const differentSounds = (notes) => new Set(notes.filter(n => n !== "Rest")).size;
const fitsBrief = (notes) => valid(notes) && quietCount(notes) === 1 && differentSounds(notes) >= 2;
const slot = (n) => Number.isInteger(n) && n >= 0 && n < 4;
export const beatNames = (notes) => notes.map(n => sounds[n]).join(" · ");

export function savedCall(answer) {
  if (valid(answer?.beats)) return answer.beats;
  // Older journals stored instrument names in a single string.
  return clean(answer?.text?.split(" · "));
}

export function voyageScore(beats, label, strip, edit = "", selected = -1) {
  const cards = Array.from({ length: 4 }, (_, i) => {
    const name = sounds[beats[i]] || "Empty";
    const body = '<small>Beat ' + (i + 1) + "</small><b>" + name + "</b>";
    if (!edit || !beats[i]) return '<span>' + body + "</span>";
    return `<button type="button" data-act="${edit}" data-val="${i}" aria-pressed="${i === selected}"
      aria-label="${label}, beat ${i + 1}, ${name}">${body}</button>`;
  });
  return `<p class="voyage-label">${label}</p><div class="voyage-score" role="group" aria-label="${label}"
    data-beat-strip="${strip}">${cards.join("")}</div>`;
}

export function composeView(d) {
  const beats = clean(d.beats);
  const editing = slot(d.editBeat) && d.editBeat < beats.length ? d.editBeat : beats.length;
  const next = editing === 4 ? "Tap a beat to change it, or send your call." :
    `Pick a pad for beat ${editing + 1}.`;
  return '<div class="voyage-board"><p class="field-action">The lookout needs one quiet count to listen. Make a four-beat call with one rest and at least two different sounds.</p>' +
    outcomeScene("musicLaunch", { waiting: true }) +
    voyageScore(beats, "Your departure call", "composition", "beat-edit", editing) +
    '<p class="maker-direct">' + next + '</p><div class="voyage-pads">' +
    practiceCall.map(n => `<button type="button" data-act="beat" data-val="${n}" class="maker-pad pad-${sounds[n].toLowerCase()}"
      ${editing === 4 ? "disabled" : ""}>${instrumentArt(sounds[n])}<b>${sounds[n]}</b></button>`).join("") +
    '</div><div class="controls">' + button("listen", "Hear my call", "", "", beats.length ? "" : "disabled") +
    button("beat-undo", "Undo last beat", "", "", beats.length ? "" : "disabled") +
    button("score-save", "Send my call", "", "primary", beats.length === 4 ? "" : "disabled") + "</div></div>";
}

export function composeMove(d, act, value) {
  const beats = clean(d.beats);
  const i = Number(value);
  if (act === "beat-edit" && slot(i) && i < beats.length) return { draft: { editBeat: i } };
  if (act === "beat-undo") return { draft: { beats: beats.slice(0, -1), editBeat: null } };
  if (act === "beat" && allowed(value)) {
    const target = slot(d.editBeat) && d.editBeat < beats.length ? d.editBeat : beats.length;
    if (target === 4) return {};
    beats[target] = value;
    return { draft: { beats, editBeat: null } };
  }
  if (act === "score-save" && beats.length === 4) {
    if (quietCount(beats) !== 1) return { hint: quietCount(beats) === 0
      ? "The crew heard sounds on every beat. Tap a beat and give the lookout one quiet count."
      : "Listen to the gaps. Keep one quiet count and change the other rests into sounds." };
    if (differentSounds(beats) < 2) return { hint: "The rowers heard just one kind of instrument. Tap a sounding beat and try a different pad." };
    return { answer: { type: "compose", beats, text: beats.join(" · ") } };
  }
  return {};
}

function crossing(draft, departure) {
  const original = savedCall(departure);
  const legacy = !fitsBrief(original);
  const from = legacy ? practiceCall : original;
  const draftMatches = draft.departure?.join("|") === from.join("|") && valid(draft.arrival)
    && [...draft.arrival].sort().join("|") === [...from].sort().join("|");
  const to = draftMatches ? draft.arrival.slice() : from.slice();
  const target = (from.indexOf("Rest") + 2) % 4;
  return { from, to, target, legacy, picked: draftMatches && slot(draft.picked) ? draft.picked : null };
}

export function dockingView(draft, departure) {
  const { from, to, target, legacy, picked } = crossing(draft, departure);
  const direction = picked === null ? "Tap two beats in your arrival call to swap their places." :
    `Beat ${picked + 1} is picked. Tap another beat to swap, or tap it again to let go.`;
  return '<div class="voyage-board"><p class="field-action">The lookout calls from shore on <b>beat ' + (target + 1) +
    '</b>. Move the quiet count there so the crew can hear her. Keep the same sounds.</p>' +
    outcomeScene("musicHome", { waiting: true, title: "Approaching the dock" }) +
    voyageScore(from, legacy ? "Kiwi’s practice departure" : "Your departure call", "departure") +
    button("dock-listen-from", "Hear departure") + voyageScore(to, "Your arrival call", "return", "dock-swap", picked) +
    '<p class="maker-direct">' + direction + '</p><div class="controls">' +
    button("dock-listen-to", "Hear arrival") + button("dock-reset", "Reset swaps") +
    button("dock-arrive", "Bring the ferry home", "", "primary") +
    '</div><details class="captains-note"><summary>Add a captain’s note (optional)</summary>' +
    '<label for="work">What did you change for the lookout?</label><textarea id="work" data-draft="note" maxlength="1600">' +
    esc(draft.text) + "</textarea>" + savedSketch(draft.strokes) + "</details></div>";
}

export function dockingMove(draft, departure, act, val) {
  const { from, to, target, picked } = crossing(draft, departure);
  if (act === "dock-listen-from") return { notes: from, strip: "departure" };
  if (act === "dock-listen-to") return { notes: to, strip: "return" };
  if (act === "dock-reset") return { draft: { arrival: from.slice(), departure: from.slice(), picked: null } };
  if (act === "dock-swap" && slot(Number(val))) {
    const i = Number(val);
    if (picked !== null) [to[i], to[picked]] = [to[picked], to[i]];
    return { draft: { arrival: to, departure: from.slice(), picked: picked === null ? i : null } };
  }
  if (act !== "dock-arrive") return {};
  if (to[target] !== "Rest") return { hint: `On beat ${target + 1}, the crew hears ${sounds[to[target]]} over the lookout. Swap the quiet count into her spot and try docking again.` };
  return { notes: to, strip: "return", answer: { type: "record", departure: from.slice(), arrival: to,
    text: draft.text?.trim() || `Rest moved from beat ${from.indexOf("Rest") + 1} to beat ${target + 1}.`,
    ...(draft.strokes?.length ? { strokes: draft.strokes } : {}) } };
}

export function swapExample(swapped) {
  return '<div class="pg-practice"><h3>Try a two-beat crossing</h3><p class="pg-instruction">' +
    (swapped ? "Now the deckhand hears the first count and can listen on the second. Try swapping back." :
      "The deckhand listens on beat 2. Swap these two cards and watch where the rest goes.") +
    '</p><div class="pg-beats"><div><small>Beat 1</small><strong>' + (swapped ? "Ring" : "Rest") +
    '</strong></div><div><small>Beat 2</small><strong>' + (swapped ? "Rest" : "Ring") +
    '</strong></div></div>' + button("demo-swap-counts", "Swap the cards") + "</div>";
}
