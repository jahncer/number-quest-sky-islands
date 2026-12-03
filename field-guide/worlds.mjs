import { button, esc, link, url } from "./ui.mjs";
import { progress } from "./state.mjs?v=panel-1";

export const locations = {
  reading: {
    sky: "dispatch-port",
    object: "envelope",
    name: ["Dispatch", "Library"],
    theme: "clues",
  },
  science: {
    sky: "field-station",
    object: "jar",
    name: ["Field", "Station"],
    theme: "fractions",
  },
  studio: {
    sky: "maker-wharf",
    object: "drum",
    name: ["Maker’s", "Wharf"],
    theme: "trail",
  },
  math: {
    sky: "maker-wharf",
    object: "parcel",
    name: ["Cargo", "Workshop"],
    theme: "sums",
  },
  history: {
    sky: "exhibit-hall",
    object: "map-roll",
    name: ["Museum of", "the Americas"],
    theme: "equations",
  },
  geography: {
    sky: "boathouse",
    object: "ferry",
    name: ["Hudson River", "Boathouse"],
    theme: "trail",
  },
};
const asset = (name) => new URL(name + ".webp", import.meta.url).href;
const activityArt = {
  "harbor-mysteries": {prop:"satchel", pan:"11% 61%", zoom:133, side:"right"},
  dispatch: {prop:"prints", pan:"86% 84%", zoom:174},
  word: {prop:"envelope", pan:"39% 30%", zoom:143, side:"right"},
  letter: {prop:"envelope", pan:"60% 88%", zoom:169},
  research: {prop:"map-roll", pan:"77% 47%", zoom:148, side:"right"},
  council: {prop:"drum", pan:"12% 96%", zoom:158},
  book: {scene:"library", pan:"65% 66%", zoom:139},
  "ferry-deliveries": {prop:"ferry", pan:"6% 64%", zoom:147},
  rhythm: {prop:"drum", pan:"87% 50%", zoom:151, side:"right"},
  banner: {pan:"32% 8%", zoom:174},
  debug: {prop:"parcel", pan:"73% 83%", zoom:172},
  movement: {prop:"../kiwi", pan:"19% 77%", zoom:141, side:"right"},
  crew: {prop:"../harbor/art/repaired-rail", pan:"91% 65%", zoom:167},
  words: {prop:"map-roll", pan:"23% 42%", zoom:171, side:"right"},
  dock: {prop:"ferry", pan:"76% 64%", zoom:131},
  regions: {prop:"map-roll", pan:"21% 87%", zoom:151, side:"right"},
  matter: {prop:"jar", pan:"66% 60%", zoom:145},
  garden: {pan:"15% 86%", zoom:180},
  water: {prop:"map-roll", pan:"78% 92%", zoom:176, side:"right"},
  sky: {pan:"27% 5%", zoom:164},
  engineer: {prop:"ferry", pan:"63% 82%", zoom:177},
  materials: {prop:"parcel", pan:"93% 57%", zoom:153, side:"right"},
  gravity: {pan:"51% 22%", zoom:141},
  curator: {prop:"map-roll", pan:"23% 48%", zoom:141},
  memory: {pan:"88% 60%", zoom:179},
  culture: {prop:"drum", pan:"49% 30%", zoom:133, side:"right"},
  civic: {prop:"envelope", pan:"75% 92%", zoom:158},
  bridge: {pan:"22% 77%", zoom:178},
  caribbean: {prop:"map-roll", pan:"64% 47%", zoom:177, side:"right"},
  trade: {prop:"parcel", pan:"95% 89%", zoom:148},
};
export const guardianKey = (key) => "guardian-" + key;
export const stars = (items, st) => items.filter((m) => st.missions[m.id]?.finished).length;
export function gateOpen(items, st, key) {
  return stars(items, st) >= 2 || !!st.missions[guardianKey(key)]?.finished;
}
export function guardianPortrait(key) {
  return key === "math"
    ? '<div class="owl-portrait" role="img" aria-label="Copperwing the clockwork owl"></div>'
    : '<img alt="" src="' + asset(key === "geography" ? "heron" : "guardian-" + key) + '">';
}
function unfinishedStop(key, items, state, guardianOpen) {
  const guardianId = guardianKey(key);
  const known = new Set(items.map((m) => m.id));
  if (key !== "geography" && guardianOpen) known.add(guardianId);
  const recent = state.checkpoints?.[key] || [];
  const eligible = (id) => known.has(id) && !state.missions[id]?.finished;
  // Legacy journals have saved work but no visit order.
  return recent.find(eligible) ?? [...known].find((id) => state.missions[id] && eligible(id));
}
function harborUnit(mission, row) {
  const raw = row?.harbor;
  const id = mission.harbor === "dispatch" ? raw?.caseId : raw?.job;
  return mission.steps.find(step => step.id === id) ?? mission.steps[row?.index] ?? mission.steps[0];
}
function savedStep(mission, state) {
  const row = state.missions[mission.id];
  if(row?.workshopStopTitle)return row.workshopStopTitle;
  if (mission.id === "volume" && row?.crane) {
    const s = row.crane;
    if (s.phase === "example" || s.phase === "practice") return "Crane school";
    return s.phase === "receipt" ? "Delivery receipt" : "At the loading dock";
  }
  if (mission.harbor) return harborUnit(mission, row).prompt;
  if (mission.id === "dock") {
    return ["Practice cove", "Orchard delivery", "Guardian chart", "Board the ferry", "Route delivered"][row?.boat?.phase || 0] || "Ferry job";
  }
  const count = mission.steps.length;
  const index = Number.isInteger(row?.index) ? Math.max(0, Math.min(count - 1, row.index)) : 0;
  return "Step " + (index + 1) + " of " + count;
}
export function worldPage(key, subject, items, st, guardians) {
  const place = locations[key],
    count = stars(items, st);
  const guardian = guardians[key] ?? {
    name: "The brass heron",
    invitation: "Use two clues to guide a ferry on a river you haven’t seen.",
  };
  const isDock = key === "geography",
    open = isDock || gateOpen(items, st, key);
  const gate = isDock ? url("play", "dock") : url("guardian", key);
  const checkpoint = unfinishedStop(key, items, st, open);
  const resumeGuardian = checkpoint === guardianKey(key);
  const active = items.find((m) => m.id === checkpoint);
  const next = active ?? items.find((m) => !st.missions[m.id]?.finished) ?? items[0];
  const allDone = count === items.length;
  const nextRow = st.missions[next.id];
  const unit = next.harbor ? harborUnit(next, nextRow) : null;
  const held = unit && (next.harbor === "dispatch"
    ? Boolean(nextRow?.answers?.[next.steps.indexOf(unit)] || nextRow?.harbor?.cases?.[unit.id]?.report?.done)
    : nextRow?.harbor?.phase === "won");
  let action = "Start · " + (unit?.prompt ?? next.title);
  let intro = next.goal;
  if (resumeGuardian) {
    action = "Continue · " + guardian.name;
    intro = guardian.invitation;
  } else if (allDone) {
    action = "Revisit · " + next.title;
    intro = "You found every mission star. Visit the guardian or replay a favorite.";
  } else if (active) {
    action = (held ? "Revisit · " : "Continue · ") + (unit?.prompt ?? next.title);
    intro = unit ? (held ? "This part is complete. Open it to choose what happens next." : unit.goal)
      : savedStep(active, st) + " · " + active.goal;
  }
  const cards = items
    .map(m => {
      const row = progress(st, m.id),
        done = row.finished,
        total = row.workshopStopCount || m.steps.length || 4;
      const n = done ? total : m.id === "dock" ? row.boat?.phase || 0 : row.workshop ? row.workshop.index + Number(row.workshop.won) : m.steps.filter((_, index) => row.answers[index]).length;
      const units = m.harbor === "dispatch" ? "cases solved" : m.harbor === "ferry" ? "deliveries made" : "moves";
      const countText = n + " of " + total + " " + units;
      const artwork = activityArt[m.id] ?? {prop:place.object, pan:"50% 55%", zoom:125};
      const prop = artwork.prop ? '<img src="' + asset(artwork.prop) + '" alt="">' : "";
      return (
        '<a class="island-card ' +
        place.theme +
        '" href="' +
        url("play", m.id) +
        '"><span class="tile-art" data-prop-side="' + (artwork.side ?? "left") + '" style="--card-scene:url(' +
        asset(artwork.scene ?? place.sky) + ');--pan:' + artwork.pan + ';--card-zoom:' + artwork.zoom + '%">' +
        prop +
        (done ? '<span class="tile-star" aria-label="Star earned">★</span>' : "") +
        '</span><span class="tile-copy"><strong>' +
        esc(m.title) +
        "</strong><small>" +
        esc(m.goal) +
        "</small>" +
        (active?.id === m.id ? "<small>" + (held ? "Revisit" : "Continue") + " · " + esc(savedStep(m, st)) + "</small>" : "") +
        (m.harbor ? "<small>" + countText + "</small>" : "") +
        '<span class="tile-meter" ' + (m.harbor ? 'aria-hidden="true"' : 'aria-label="' + countText + '"') +
        '><span style="width:' +
        (100 * n) / total +
        '%"></span></span></span></a>'
      );
    })
    .join("");
  return (
    '<section class="hero world-hero" style="--scene:url(' +
    asset(place.sky + "-crew") +
    ')"><div class="hero-copy"><h1>' +
    esc(place.name[0]) +
    " <span>" +
    esc(place.name[1]) +
    "</span></h1><p>" +
    esc(intro) +
    "</p>" +
    link(action + " →", resumeGuardian ? gate : url("play", next.id), "primary") +
    '</div></section>' +
    '<section class="map world-sunrise" aria-labelledby="world-map"><div class="map-title"><h2 id="world-map">World map</h2><p>' +
    (isDock
      ? "Practice at the dock to meet the guardian."
      : "Earn two mission stars to open the guardian gate.") +
    '</p></div><div class="world-heading"><h3>' +
    esc(subject.name) +
    '</h3><span class="world-count">★ ' +
    count +
    " / " +
    items.length +
    ' stars</span></div><div class="map-grid">' +
    cards +
    "</div>" +
    '<section class="boss-gate world-gate"><div class="gate-art" style="--scene:url(' +
    asset(place.sky) +
    ')">' +
    guardianPortrait(key) +
    '</div><div class="boss-gate-copy"><span class="boss-tag">Guardian challenge</span><h3>' +
    esc(guardian.name) +
    "</h3><p>" +
    esc(guardian.invitation) +
    '</p><div class="gate-actions">' +
    (open
      ? link(
          isDock
            ? ((st.missions.dock?.boat?.phase || 0) >= 2 ? "Return to the guardian chart" : "Practice for Brass Heron")
            : st.missions[guardianKey(key)]?.finished
              ? "Revisit the guardian"
              : "Meet the guardian",
          gate,
          "primary",
        )
      : '<span class="gate-locked">Gate opens at 2 stars · ' + count + " earned</span>") +
    (!isDock ? link("Try a practice battle", gate + "&practice=1", "practice-boss") : "") +
    "</div></div></section>" +
    (key === "math"
      ? '<p class="map-note">' + link("Fly the original Sky Islands route →", "./math.html") + "</p>"
      : "") +
    "</section>"
  );
}
export function missionPurpose(mission) {
  return '<p class="mission-purpose">' + esc(mission.goal) + "</p>";
}

export function controlsBar(key, subject, title, counter) {
  return (
    '<div class="expedition-bar"><img class="mission-crew" src="./viky-and-kiwi.webp" alt="Viky and her kitten Kiwi">' +
    link("← Map", url("subject", key), "back") +
    '<span class="expedition-location">' +
    esc(subject.place) +
    " <span>/</span> <strong>" +
    esc(title) +
    '</strong></span><span class="expedition-counter">' +
    esc(counter) +
    "</span>" +
    "</div>"
  );
}

export function fieldSource(text, page, open) {
  const parts = text.includes("\n\n") ? text.split("\n\n") : [text];
  const current = Math.max(0, Math.min(page, parts.length - 1));
  return (
    '<details data-source class="mission-source" ' +
    (open ? "open" : "") +
    "><summary>" +
    (parts.length > 1 ? "Read the story" : "Open Viky’s field notes") +
    '</summary><div class="note-paper"><p class="quote">' +
    esc(parts[current]) +
    "</p>" +
    (parts.length > 1
      ? '<div class="controls">' +
        button("source-prev", "‹ Previous passage", "", "", current === 0 ? "disabled" : "") +
        "<span>" +
        (current + 1) +
        " / " +
        parts.length +
        "</span>" +
        button("source-next", "Next passage →", "", "", current === parts.length - 1 ? "disabled" : "") +
        "</div>"
      : "") +
    "</div></details>"
  );
}
