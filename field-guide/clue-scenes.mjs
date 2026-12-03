import { button } from "./ui.mjs";

const docks = {
  prints: {
    name: "Wet prints",
    quote: "A line of wet prints led from the dock to the little roof.",
    shows: "You can follow the steps from the rainy boards into shelter.",
  },
  bag: {
    name: "Mailbag",
    quote: "Viky found the mailbag dry.",
    shows: "The canvas is dry beneath the roof.",
    rethink: "The dry bag shows where it ended up. Try another clue that marks someone’s path to the roof.",
  },
  glove: {
    name: "Glove",
    quote: "Beside it lay a dripping glove.",
    shows: "The wet glove is lying beside the bag.",
    rethink: "The glove shows someone was there. Tap another clue and look for the route they took.",
  },
};

const rooms = {
  wall: {
    name: "Wall",
    detail: "Rows of stone blocks line the edge of the room.",
    observation: "Rooms have stone walls",
    inference: "These rooms were kitchens",
    rethink: "The sketch shows the blocks. A hearth or cooking pot would be evidence that people cooked here. Try a tag you can point to.",
  },
  doorway: {
    name: "Opening",
    detail: "A row of blocks stops, leaves an open space, then starts again.",
    observation: "There is a gap in the wall",
    inference: "A guard stood here",
    rethink: "You can point to the gap. Where could you point to a guard? Try a tag the lines support.",
  },
  room: {
    name: "Room",
    detail: "Trace two rooms side by side. The same line forms an edge of both rooms.",
    observation: "Two rooms share a wall",
    inference: "One family lived in each room",
    rethink: "The drawing shows where the rooms meet. It doesn’t tell us who lived in them. Try a tag you can show a visitor.",
  },
};

function hotspot(key, label, selected) {
  return button(
    "clue-inspect",
    label,
    key,
    "cs-spot cs-spot-" + key,
    'aria-label="Inspect ' + label.toLowerCase() + '" aria-pressed="' + (selected === key) + '"',
  );
}

function dockView(draft) {
  const key = draft.subject;
  const clue = Object.hasOwn(docks, key) ? docks[key] : null;
  return `<section class="clue-scene" aria-label="Rainy dock investigation">
    <p class="cs-prompt">${clue
      ? "Read the line you found. If it shows someone’s path, pin it. You can also try another clue."
      : "Tap an object on the dock to uncover a line from the story."}</p>
    <div class="cs-dock cs-stage" role="group" aria-label="A wet dock with a little shelter on the right">
      <img class="investigator-pip" src="./viky-and-kiwi.webp" alt="" style="left:${{ prints: 24, glove: 54, bag: 83 }[key] ?? 12}%">
      <div class="cs-shelter" aria-hidden="true"><i></i><b></b></div>
      <div class="cs-footpath" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      <span class="cs-satchel" aria-hidden="true"></span><span class="cs-glove" aria-hidden="true"><i></i></span>
      ${hotspot("prints", docks.prints.name, key)}${hotspot("glove", docks.glove.name, key)}${hotspot("bag", docks.bag.name, key)}
    </div>
    ${
      clue
        ? `<div class="cs-finding"><div><b>${clue.name} · from the story</b><blockquote>“${clue.quote}”</blockquote></div>
      ${button("clue-pin", "Pin this passage", key, "primary")}</div>`
        : ""
    }
  </section>`;
}

function roomPlan(key, tagged = false) {
  const middle = `<i class="cs-wall cs-wall-h cs-top"></i><i class="cs-wall cs-wall-h cs-bottom"></i>
    <i class="cs-wall cs-wall-v cs-left"></i><i class="cs-wall cs-wall-v cs-right"></i>
    <i class="cs-wall cs-wall-h cs-inner-left"></i><i class="cs-wall cs-wall-h cs-inner-right"></i>
    <i class="cs-wall cs-wall-v cs-divider-top"></i><i class="cs-wall cs-wall-v cs-divider-bottom"></i>`;
  return `<figure class="cs-plan-figure"><div class="cs-plan cs-stage" data-feature="${key || ""}"
      role="${tagged ? "img" : "group"}" aria-label="${tagged ? rooms[key].detail : "Practice overhead plan of adjoining rooms. Select a feature to inspect."}">
      <div class="cs-plan-lines" aria-hidden="true">${middle}</div>
      ${tagged ? '<span class="cs-exhibit-label" aria-hidden="true">' + rooms[key].observation + '</span>' :
        Object.entries(rooms).map(([id, item]) => hotspot(id, item.name, key)).join("")}
    </div><figcaption>Practice sketch of rooms · view from above</figcaption></figure>`;
}

function roomView(draft) {
  const key = Object.hasOwn(rooms, draft.subject) ? draft.subject : null;
  const feature = rooms[key];
  const retry = Boolean(feature && draft.triedTag === key + "-inference");
  return `<section class="clue-scene" aria-label="Museum sketch investigation">
    <p class="cs-prompt">${feature
      ? "You’re looking at the " + feature.name.toLowerCase() + "."
      : "Pick a spot on the sketch. Make a museum tag for something you can point to."}</p>
    ${roomPlan(key)}
    ${
      feature
        ? `<div class="cs-museum-tag"><b>Under the magnifier</b><div class="cs-evidence">
        <span class="cs-swatch cs-swatch-${key}" aria-hidden="true"><i></i><i></i></span><p${retry ? "" : " data-trail-feedback"}>${feature.detail}</p></div>
      <fieldset><legend>Which tag can you back up with this detail?</legend><div class="cs-labels">${tagChoices(key, feature, retry)}</div></fieldset>
      ${retry ? '<p class="cs-retry" data-trail-feedback>' + feature.rethink + '</p>' : ""}</div>`
        : ""
    }
  </section>`;
}

function tagChoices(key, feature, retry) {
  // Alternate which side carries the observation while the child explores the plan.
  const order = key === "doorway" ? ["observation", "inference"] : ["inference", "observation"];
  return order
    .map((kind) => button("clue-label", feature[kind], key + "-" + kind,
      "cs-tag-option" + (retry && kind === "inference" ? " cs-tried" : "")))
    .join("");
}

export function museumResultView(answer, controls) {
  // Older journals recorded the tag text without the ID of its feature.
  const key = Object.hasOwn(rooms, answer.feature) ? answer.feature :
    Object.keys(rooms).find(id => rooms[id].observation === answer.text);
  const item = rooms[key];
  return '<section class="outcome-result clue-scene cs-result" data-outcome>' +
    '<h2 class="outcome-caption" tabindex="-1">Your tag is on the exhibit!</h2>' +
    (item ? roomPlan(key, true) + '<div class="success"><p>Your tag reads “' + item.observation +
      '.” ' + item.detail + '</p></div>' : '<div class="success"><p>Your observation is filed with the sketch.</p></div>') +
    controls + '</section>';
}

export function clueSceneView(missionId, draft = {}) {
  if (missionId === "dispatch") return dockView(draft);
  if (missionId === "curator") return roomView(draft);
  return "";
}

export function clueSceneMove(missionId, draft = {}, act, val) {
  if (missionId !== "dispatch" && missionId !== "curator") return {};
  const reading = missionId === "dispatch";
  const features = reading ? docks : rooms;
  if (act === "clue-inspect" && Object.hasOwn(features, val)) {
    const feature = features[val];
    if (reading) return { draft: { ...draft, subject: val }, message: feature.shows };
    return { draft: { subject: val, triedTag: null }, message: feature.detail };
  }
  const key = draft.subject;
  if (!Object.hasOwn(features, key)) return {};
  if (reading && act === "clue-pin" && val === key) {
    if (key === "prints") return { answer: { type: "choose", text: "Wet prints lead to the roof" } };
    return { hint: docks[key].rethink };
  }
  if (!reading && act === "clue-label") {
    if (val === key + "-inference") return { draft: { triedTag: val }, hint: rooms[key].rethink };
    if (val === key + "-observation") {
      return { draft: { triedTag: null }, answer: { type: "choose", text: rooms[key].observation, feature: key } };
    }
  }
  return {};
}
