import { button } from "./ui.mjs";

const docks = {
  prints: {
    name: "Wet prints",
    quote: "A line of wet prints led from the dock to the little roof.",
    shows: "You can follow the steps from the rainy boards into shelter.",
  },
  bag: {
    name: "Mailbag",
    quote: "Pip found the mailbag dry.",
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
    detail: "The wall is drawn as rows of stone blocks.",
    observation: "Rooms have stone walls",
    inference: "These rooms were kitchens",
    rethink: "To say people cooked here, you would need more evidence. Tap the label about the material in the wall.",
  },
  doorway: {
    name: "Opening",
    detail: "A gap interrupts the row of stone blocks between two spaces.",
    observation: "There is a gap in the wall",
    inference: "A guard stood here",
    rethink: "The sketch gives no evidence of a guard. Look at the break in the line, then try the other label.",
  },
  room: {
    name: "Room",
    detail: "One room sits beside another. A shared wall divides them.",
    observation: "Two rooms share a wall",
    inference: "One family lived in each room",
    rethink: "The plan shows where the rooms meet. It gives no names. Tap the label about how the rooms connect.",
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
      : "Find the path someone took with Pip’s mailbag. Tap an object on the dock to uncover a line from the story."}</p>
    <div class="cs-dock cs-stage" role="group" aria-label="A wet dock with a little shelter on the right">
      <img class="investigator-pip" src="./pip.webp" alt="" style="left:${{ prints: 24, glove: 54, bag: 83 }[key] ?? 12}%">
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

function roomView(draft) {
  const key = draft.subject;
  const feature = Object.hasOwn(rooms, key) ? rooms[key] : null;
  const middle = `<i class="cs-wall cs-wall-h cs-top"></i><i class="cs-wall cs-wall-h cs-bottom"></i>
    <i class="cs-wall cs-wall-v cs-left"></i><i class="cs-wall cs-wall-v cs-right"></i>
    <i class="cs-wall cs-wall-h cs-inner-left"></i><i class="cs-wall cs-wall-h cs-inner-right"></i>
    <i class="cs-wall cs-wall-v cs-divider-top"></i><i class="cs-wall cs-wall-v cs-divider-bottom"></i>`;
  return `<section class="clue-scene" aria-label="Museum sketch investigation">
    <p class="cs-prompt">${feature
      ? "Read what you found under the magnifier. Tap the label you could prove by pointing at the sketch."
      : "Make a tag that tells museum visitors what the walls are made of. Tap a feature to look closer."}</p>
    <figure class="cs-plan-figure"><div class="cs-plan cs-stage" role="group" aria-label="Practice overhead plan of adjoining rooms. Select a feature to inspect.">
      <div class="cs-plan-lines" aria-hidden="true">${middle}</div>
      ${hotspot("wall", rooms.wall.name, key)}${hotspot("doorway", rooms.doorway.name, key)}${hotspot("room", rooms.room.name, key)}
    </div><figcaption>Reconstructed practice sketch · view from above</figcaption></figure>
    ${
      feature
        ? `<div class="cs-museum-tag"><b>Under the magnifier</b><p>${feature.detail}</p>
      <fieldset><legend>Which label describes what you can see?</legend><div class="cs-labels">${tagChoices(key, feature)}</div></fieldset></div>`
        : ""
    }
  </section>`;
}

function tagChoices(key, feature) {
  // Alternate which side carries the observation while the child explores the plan.
  const order = key === "doorway" ? ["observation", "inference"] : ["inference", "observation"];
  return order
    .map((kind) => button("clue-label", feature[kind], key + "-" + kind, "cs-tag-option"))
    .join("");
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
    return { draft: { ...draft, subject: val }, message: reading ? feature.shows : feature.detail };
  }
  const key = draft.subject;
  if (!Object.hasOwn(features, key)) return {};
  if (reading && act === "clue-pin" && val === key) {
    if (key === "prints") return { answer: { type: "choose", text: "Wet prints lead to the roof" } };
    return { hint: docks[key].rethink };
  }
  if (!reading && act === "clue-label") {
    if (val === key + "-inference") return { hint: rooms[key].rethink };
    if (val === key + "-observation") {
      if (key === "wall") return { answer: { type: "choose", text: rooms.wall.observation } };
      return {
        message: "You found a detail you can point to. Next, tap Wall to find what the walls are made of.",
      };
    }
  }
  return {};
}
