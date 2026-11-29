import { button, esc, link, url } from "./ui.mjs";
import { progress } from "./state.mjs?v=panel-1";

export const locations = {
  reading: {
    sky: "dispatch-port",
    object: "envelope",
    name: ["Dispatch", "Library"],
    call: "A mailbag survived the storm. Can you find out who moved it?",
    theme: "clues",
  },
  science: {
    sky: "field-station",
    object: "jar",
    name: ["Field", "Station"],
    call: "Pip has a mystery on the scales. Take the sealed jar to the test bench.",
    theme: "fractions",
  },
  studio: {
    sky: "maker-wharf",
    object: "drum",
    name: ["Maker’s", "Wharf"],
    call: "The launch crew is waiting. Can you conduct the four-beat signal?",
    theme: "trail",
  },
  math: {
    sky: "maker-wharf",
    object: "parcel",
    name: ["Cargo", "Workshop"],
    call: "Two parcels look almost equal. Help Pip weigh the first shipment.",
    theme: "sums",
  },
  history: {
    sky: "exhibit-hall",
    object: "map-roll",
    name: ["Museum of", "the Americas"],
    call: "Pip needs a label for an exhibit. Use the magnifier to see what the walls can tell you.",
    theme: "equations",
  },
  geography: {
    sky: "boathouse",
    object: "ferry",
    name: ["Hudson River", "Boathouse"],
    call: "Pip’s ferry needs a captain. Try a landing before you carry the orchard cart.",
    theme: "trail",
  },
};
const trips = {
  dock: "Steer the ferry",
  regions: "Read two maps",
  decimal: "Weigh two crates",
  rules: "Light the signal towers",
  fraction: "Fill the fuel tank",
  shares: "Divide the bread",
  volume: "Stack a cargo hold",
  measure: "Measure the ropes",
  chart: "Plot a flight",
  orders: "Pack an apple shipment",
  dispatch: "Inspect the wet dock",
  word: "Rebuild a signal",
  letter: "Send a letter",
  research: "Check the ferry log",
  council: "Tell the crew a tale",
  book: "Discover Nia’s signal",
  matter: "Test a sealed jar",
  garden: "Trace a food chain",
  water: "Count fresh drops",
  sky: "Chase the shadow",
  engineer: "Test two hulls",
  materials: "Identify a sample",
  gravity: "Track a falling token",
  curator: "Inspect a room sketch",
  memory: "Read a memorial record",
  culture: "Compare two accounts",
  civic: "Plan a public vote",
  bridge: "Weave a crossing",
  caribbean: "Explore a museum collection",
  trade: "Trace an obsidian trail",
  rhythm: "Conduct the launch",
  banner: "Design a crew flag",
  debug: "Program the ferry",
  movement: "Lead a crew trail",
  crew: "Share the supplies",
  words: "Welcome a visitor",
};
const asset = (name) => new URL(name + ".webp", import.meta.url).href;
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
function savedStep(mission, state) {
  const row = state.missions[mission.id];
  if (mission.id === "dock") {
    return ["Free sailing", "Orchard delivery", "Guardian chart", "Explain your route"][row?.boat?.phase || 0] || "Ferry job";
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
  const first = !checkpoint && !items.some((m) => st.missions[m.id]);
  let intro = "Your next stop is " + next.title + ".";
  if (resumeGuardian) intro = "Pick up " + guardian.name + "’s guardian challenge.";
  else if (first) intro = place.call;
  else if (active) intro = "Pick up “" + active.title + "” · " + savedStep(active, st) + ".";
  else if (count === items.length) intro = "You found every mission star. Visit the guardian or replay a favorite.";
  const cards = items
    .map((m, i) => {
      const row = progress(st, m.id),
        done = row.finished,
        total = m.steps.length || 4;
      const n = done ? total : m.id === "dock" ? row.boat?.phase || 0 : Object.keys(row.answers).length;
      const picture = [place.sky, subject.cover.replace(".webp", ""), place.sky][i % 3];
      const prop =
        {
          dispatch: "satchel",
          word: "envelope",
          letter: "envelope",
          research: "map-roll",
          council: "drum",
          book: "satchel",
          orders: "parcel",
          garden: "jar",
          water: "jar",
          engineer: "ferry",
          regions: "map-roll",
          crew: "parcel",
          debug: "ferry",
          words: "map-roll",
          trade: "parcel",
        }[m.id] || place.object;
      return (
        '<a class="island-card ' +
        place.theme +
        '" href="' +
        url("play", m.id) +
        '"><span class="tile-art" style="--card-scene:url(' +
        asset(picture) +
        ");--pan:" +
        [20, 67, 38, 80, 53][i % 5] +
        '%"><img src="' +
        asset(prop) +
        '" alt="">' +
        (done ? '<span class="tile-star" aria-label="Star earned">★</span>' : "") +
        '</span><span class="tile-copy"><strong>' +
        esc(m.title) +
        "</strong><small>" +
        esc(active?.id === m.id ? "Continue · " + savedStep(m, st) : trips[m.id] || m.title) +
        '</small><span class="tile-meter" aria-label="' +
        n +
        " of " +
        total +
        ' moves"><span style="width:' +
        (100 * n) / total +
        '%"></span></span></span></a>'
      );
    })
    .join("");
  return (
    '<section class="hero world-hero" style="--scene:url(' +
    asset(place.sky) +
    ')"><div class="hero-copy"><h1>' +
    esc(place.name[0]) +
    " <span>" +
    esc(place.name[1]) +
    "</span></h1><p>" +
    esc(intro) +
    "</p>" +
    link(first ? "Set off with Pip →" : "Continue with Pip →", resumeGuardian ? gate : url("play", next.id), "primary") +
    '</div><img class="hero-pip" src="./pip.webp" alt="Pip the fox courier on a skyboard"></section>' +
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
            ? "Visit the boathouse"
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
export function controlsBar(key, subject, title, counter) {
  return (
    '<div class="expedition-bar">' +
    link("← Map", url("subject", key), "back") +
    '<span class="expedition-location">' +
    esc(subject.place) +
    " <span>/</span> <strong>" +
    esc(title) +
    '</strong></span><span class="expedition-counter">' +
    esc(counter) +
    "</span>" +
    ("speechSynthesis" in window ? button("read", "Read aloud", "", "read-mission") : "") +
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
    (parts.length > 1 ? "Read the story" : "Open Pip’s field notes") +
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
