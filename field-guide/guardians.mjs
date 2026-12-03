import { subjects } from "./library.mjs?v=mission-purpose-1";
import { button, esc, link, url } from "./ui.mjs";
import { outcomeScene } from "./outcomes.mjs?v=panel-1";

export const guardianInfo = {
  math: {
    name: "Copperwing",
    invitation: "Share the rescue tank with Copperwing.",
    title: "Fuel the rescue ship",
    prize: "Copperwing’s fuel seal",
  },
  reading: {
    name: "Quill",
    invitation: "Track a missing parcel with Quill.",
    title: "Track the ribbon parcel",
    prize: "Quill’s dispatch seal",
  },
  science: {
    name: "Moss",
    invitation: "Read the field instruments with Moss.",
    title: "Keep the field tea warm",
    prize: "Moss’s field seal",
  },
  history: {
    name: "Argent",
    invitation: "Help Argent label a harbor ledger.",
    title: "Sort Argent’s exhibit tags",
    prize: "Argent’s archive seal",
  },
  studio: {
    name: "Tempo",
    invitation: "Give Tempo a four-beat harbor signal.",
    title: "Conduct the harbor band",
    prize: "Tempo’s rhythm seal",
  },
};

const story = [
  ["ribbon", "Scraps of red ribbon followed the east path."],
  ["bell", "The clock rang six times."],
  ["paper", "A piece of blue wrapping caught on a fence post."],
  ["door", "The bakery door was green."],
];
const evidence = ["ribbon", "paper"];
const searchSites = ["East gate", "West fence", "West gate", "East fence"];
const readings = [
  ["w0", "Wool", "Start", 50],
  ["w10", "Wool", "10 min", 45],
  ["p0", "Paper", "Start", 50],
  ["p10", "Paper", "10 min", 38],
];
const endReadings = ["w10", "p10"];
const historyTags = [
  {
    label: "The ledger lists four repaired oars.",
    answer: "seen",
    correct: "Tag stamped. You can point straight to the four oars in the repair entry.",
    hint: "Find “4 oars” in the repair line. Tap the stamp for something written down.",
  },
  {
    label: "The crew may have been preparing for a boat trip.",
    answer: "inferred",
    correct:
      "Tags filed. The repaired oars are recorded. A possible trip is an idea the evidence suggests.",
    hint: "The repair line says nothing about a trip. Tap the stamp for an idea the repairs suggest.",
  },
];
const instruments = ["Drum", "Bell", "Wood", "Rest"];
const stamps = {
  math: "Two of the three filled quarters is half of the whole tank.",
  reading: "Quill found the parcel at the east fence. The ribbon gave the direction and the wrapping gave the landmark.",
  science: "Moss packed the wool sleeve. In this test its cup was 45 °C after ten minutes, while the paper-sleeved cup was 38 °C.",
  history: "You separated a detail recorded in the ledger from a possible explanation.",
  studio: "Four beats, ending in silence. The harbor band can follow your signal.",
};
const values = {
  math: ["1", "2", "3"],
  reading: story.map(([id]) => id),
  science: readings.map(([id]) => id),
  history: ["seen", "inferred"],
  studio: instruments,
};

function selections(key, row) {
  const picks = row.guardian?.picks;
  return Array.isArray(picks)
    ? picks.filter((v) => values[key].includes(v)).slice(0, key === "studio" ? 4 : key === "math" ? 3 : 2)
    : [];
}

function control(act, label, value, classes = "", extra = "") {
  return button("guardian-" + act, label, value, classes, extra);
}

function pressed(value) {
  return 'aria-pressed="' + value + '"';
}

function controls(html, name) {
  return '<div class="gg-controls" role="group" aria-label="' + name + '">' + html + "</div>";
}

function goal(copy) {
  return '<p class="gg-goal">' + copy + "</p>";
}

function tank(picks) {
  const count = picks.length;
  const parts = [1, 2, 3, 4]
    .map((i) => {
      const picked = picks.includes(String(i));
      const label = i === 4 ? "Empty" : picked ? "Packed" : "Fuel";
      return control(
        "pick",
        label,
        String(i),
        "gg-cell " + (i === 4 ? "gg-empty" : "gg-filled"),
        'aria-label="Quarter ' + i + ", " + label.toLowerCase() + '" ' + pressed(picked),
      );
    })
    .join("");
  return (
    goal("Copperwing needs two thirds of the fuel that’s here. Tap fuel cells to pack your share.") +
    '<div class="gg-tank" role="group" aria-label="One tank divided into four equal quarters">' +
    parts +
    "</div>" +
    '<p class="gg-quantity">' +
    count +
    " of the 3 filled cells packed</p>" +
    (count > 0
      ? '<p class="gg-goal">Ready to ship? Stamp the fraction of the <strong>whole tank</strong> your packed cells fill.</p>' + controls(
          ["1/4", "3/4", "1/2", "2/3"].map((v) => control("ship", v, v)).join(""),
          "Stamp a whole-tank share",
        )
      : "")
  );
}

function dispatch(picks) {
  const ready = picks.length === 2;
  const pages = story
    .map(([id, text]) => control("pick", text, id, "gg-slip", pressed(picks.includes(id))))
    .join("");
  return (
    goal(
      ready ? "Send Quill to the place your two clues point to. Tap a pinned sentence to change it."
        : picks.length ? "Pin a second clue to narrow the search." : "Where did the parcel land? Pin two clues from Quill’s dispatch.",
    ) +
    '<div class="gg-log"><b>Quill’s dispatch</b><p>A gust snatched my blue parcel with its red ribbon.</p>' +
    controls(pages, "Passages from Quill’s dispatch") +
    "</div>" +
    '<p class="gg-quantity">' +
    picks.length +
    " of 2 passages pinned</p>" +
    (ready
      ? controls(
          searchSites.map((v) => control("search", v, v)).join(""),
          "Send Quill to search",
        )
      : "")
  );
}

function lab(picks) {
  const ready = picks.length === 2;
  const table = ["Wool", "Paper"]
    .map(
      (material) =>
        '<tr><th scope="row">' +
        material +
        "</th>" +
        readings
          .filter(([, name]) => name === material)
          .map(
            ([id, name, time, n]) =>
              "<td>" +
              control(
                "pick",
                n + " °C",
                id,
                "gg-reading",
                'aria-label="' +
                  name +
                  ", " +
                  time +
                  ", " +
                  n +
                  ' degrees Celsius" ' +
                  pressed(picks.includes(id)),
              ) +
              "</td>",
          )
          .join("") +
        "</tr>",
    )
    .join("");
  return (
    goal(
      ready ? "Which sleeve will you pack to keep tea warm? Use your two pinned readings to decide."
        : picks.length ? "Pin a second reading for your comparison." : "Which sleeve kept tea warmer after ten minutes? Pin two readings to show Moss.",
    ) +
    '<table class="gg-science"><caption>Equal cups of tea · same room</caption><thead><tr><th scope="col">Sleeve</th><th scope="col">Start</th><th scope="col">10 min</th></tr></thead><tbody>' +
    table +
    "</tbody></table>" +
    (ready
      ? controls(
          ["Paper", "Wool"].map((v) => control("sleeve", v + " sleeve", v)).join(""),
          "Pack a sleeve",
        )
      : "")
  );
}

function archive(picks) {
  const tag = historyTags[Math.min(picks.length, 1)];
  return (
    goal("Read the tag below the ledger. Tap the stamp that fits it.") +
    '<div class="gg-ledger"><b>Tideport harbor ledger</b><small>Invented practice source</small><div><span>Repaired</span><strong>4 oars</strong></div><div><span>Issued</span><strong>2 coils of rope</strong></div></div>' +
    '<p class="gg-tag"><small>Museum tag ' +
    (picks.length + 1) +
    " of 2</small><b>" +
    tag.label +
    "</b></p>" +
    controls(
      control("classify", "Written in the ledger", "seen") +
        control("classify", "An idea it suggests (inference)", "inferred"),
      "Stamp the tag",
    )
  );
}

function selectedBeat(draft, picks) {
  const position = draft?.editing;
  return Number.isInteger(position) && position >= 0 && position < picks.length ? position : -1;
}

function bandScore(picks, editing, editable = true) {
  const target = editing >= 0 ? editing : picks.length;
  const score = Array.from(
    { length: 4 },
    (_, i) => {
      const body = "<small>Beat " + (i + 1) + "</small><b>" + (picks[i] || (target === i ? "Next" : "Empty")) + "</b>";
      if (!picks[i] || !editable) return '<span' + (editable && target === i ? ' class="gg-next"' : "") + ">" + body + "</span>";
      return '<button type="button" data-act="guardian-edit" data-val="' + i + '" aria-label="Change beat ' + (i + 1) +
        ', ' + picks[i] + '" ' + pressed(i === editing) + ">" + body + "</button>";
    },
  ).join("");
  return '<div class="gg-score" data-beat-strip="guardian" role="group" aria-label="Your four-beat pattern">' + score + "</div>";
}

function band(picks, draft) {
  const editing = selectedBeat(draft, picks);
  const target = editing >= 0 ? editing : picks.length;
  let cue;
  if (editing >= 0) cue = "Tap a pad to replace beat " + (editing + 1) + ".";
  else if (!picks.length) cue = "Tap a pad for beat 1. Make a four-count signal with at least one sound and a quiet last beat.";
  else if (picks.length < 3) cue = "Tap a pad for beat " + (picks.length + 1) + ". A rest is one quiet count.";
  else if (picks.length === 3) cue = "The band needs a signal it can hear, with a quiet last count. Which pad finishes your call?";
  else cue = "Try Play my signal, tap a beat to edit it, or Cue the band when you’re ready.";
  return (
    goal(cue) +
    bandScore(picks, editing) +
    (target < 4
      ? controls(instruments.map((v) => control("beat", v === "Rest" ? "Rest · silence" : v === "Wood" ? "Wood block" : v, v, "gg-pad")).join(""), "Choose a sound or rest")
      : "") +
    controls(
      (picks.length ? control("listen", "Play my signal", "") : "") +
        (picks.length === 4 ? control("conduct", "Cue the band", "", "primary") : ""),
      "Signal controls",
    )
  );
}

const boards = { math: tank, reading: dispatch, science: lab, history: archive, studio: band };
const titles = {
  math: "Fuel cells",
  reading: "Dispatch slips",
  science: "Instrument readings",
  history: "Exhibit tags",
  studio: "Bandstand",
};

function portrait(key) {
  return key === "math"
    ? '<div class="gg-portrait gg-copperwing" aria-hidden="true"></div>'
    : '<img class="gg-portrait" alt="" src="./field-guide/guardian-' + key + '.webp">';
}

export function guardianView(key, row = {}, practice = false) {
  if (!Object.hasOwn(guardianInfo, key)) return "";
  const info = guardianInfo[key];
  const picks = selections(key, row);
  if (row.finished) {
    return (
      '<section class="gg-stage gg-finish">' +
      outcomeScene(key) +
      '<div><p class="step-label">' +
      (practice ? "Practice complete" : "Guardian seal earned") +
      '</p><h2 id="step-title" tabindex="-1">' +
      (practice ? "Ready for the guardian gate" : info.prize) +
      "</h2><p>" +
      stamps[key] +
      "</p>" +
      (key === "studio" && picks.length
        ? bandScore(picks, -1, false) + control("listen", "Play my signal", "") + " "
        : "") +
      link("Back to " + subjects[key].place, url("subject", key), "primary") +
      " " + button("replay-outcome", "Watch again", "", "visual-replay") +
      "</div></section>"
    );
  }
  return (
    '<section class="gg-stage"><header class="gg-header">' +
    portrait(key) +
    '<div><p class="step-label">' +
    info.name +
    "’s guardian trial</p>" +
    '<h2 id="step-title" tabindex="-1">' +
    info.title +
    '</h2></div></header><div class="gg-board" aria-label="' +
    titles[key] +
    '">' +
    boards[key](picks, row.guardian) +
    '<div class="gg-foot">' +
    (picks.length
      ? control("undo", key === "studio" ? "Undo last beat" : "Undo last move", "", "gg-undo")
      : "") +
    "</div></div>" +
    (row.guardian?.feedback ? '<p class="gg-feedback">' + esc(row.guardian.feedback) + "</p>" : "") +
    "</section>"
  );
}

function update(picks, message, finished = false) {
  return { draft: { picks, feedback: message }, message, ...(finished ? { finished: true } : {}) };
}

function collectEvidence(subject, picks, value) {
  if (picks.includes(value)) return update(picks.filter(v => v !== value), subject === "math" ? "Fuel cell unpacked." : "Pin removed.");
  if (subject === "math") return update([...picks, value], "Fuel cell packed. Check your share before shipping.");
  const next = [...picks.slice(-1), value];
  return update(next, picks.length === 2 ? "New clue pinned in place of the oldest pin." : `${next.length} of 2 clues pinned.`);
}

function checkCargo(picks, value) {
  if (picks.length === 1) return update(picks, "The ship is still docked. One of the three fuel cells is packed. That’s one third of the fuel. Add to your load.");
  if (picks.length === 3) return update(picks, "The ship is still docked. You packed all the fuel. Copperwing needs a share left here. Tap a packed cell to unload it.");
  if (value !== "1/2") return update(picks, "Your cargo load is right. Look at all four tank spaces, including the empty one. Which stamp shows the amount your packed cells fill?");
  return update(picks, stamps.math, true);
}

function checkSearch(picks, value) {
  const missed = picks.find(id => !evidence.includes(id));
  if (missed) return update(picks, missed === "bell" ? "Quill needs a route. The clock tells the time. Unpin that line and look for a trace of the parcel."
    : "Quill needs a route. The door tells you its color. Unpin that line and look for a trace of the parcel.");
  if (value === "East fence") return update(picks, stamps.reading, true);
  return update(picks, value === "East gate" ? "Quill checked the east gate. Right path! Read what the wrapping caught on, then try the other spot on that path."
    : value === "West fence" ? "Quill found a fence on the west path. Read which way the ribbon went and try the fence on that side."
    : "The west gate was empty. Read the ribbon clue for a direction, then the wrapping clue for a landmark.");
}

function checkSleeve(picks, value) {
  if (!endReadings.every(id => picks.includes(id))) {
    if (picks.every(id => !endReadings.includes(id))) return update(picks, "Both pins show 50 °C before cooling. Moss needs to see which cup stayed warmer. Move a pin to a ten-minute reading.");
    if (picks[0][0] === picks[1][0]) return update(picks, "Both pins describe the same cup. Keep its ten-minute reading. Replace its starting reading with one from the other cup.");
    return update(picks, "These pins compare the cups at different times. Replace the starting reading so both cups had equal time to cool.");
  }
  if (value !== "Wool") return update(picks, "The paper-sleeved cup cooled to 38 °C. Compare that with the other cup after the same time, then choose a sleeve again.");
  return update(picks, stamps.science, true);
}

export function guardianMove(key, row = {}, act, value = "") {
  if (!Object.hasOwn(guardianInfo, key) || !act.startsWith("guardian-")) return {};
  const picks = selections(key, row);
  if (key === "studio" && act === "guardian-listen" && picks.length)
    return { notes: picks, message: "Your signal goes " + picks.join(", ") + "." };
  if (row.finished) return {};
  if (act === "guardian-undo" && picks.length) return update(picks.slice(0, -1), "Last move undone.");
  if (act === "guardian-pick" && ["math", "reading", "science"].includes(key)) {
    if (key === "math" && value === "4")
      return update(picks, "That quarter is empty. Choose from the three quarters that hold fuel.");
    if (values[key].includes(value)) return collectEvidence(key, picks, value);
  }
  if (
    key === "math" &&
    act === "guardian-ship" &&
    picks.length > 0 &&
    ["1/4", "3/4", "1/2", "2/3"].includes(value)
  ) {
    return checkCargo(picks, value);
  }
  if (
    key === "reading" &&
    act === "guardian-search" &&
    picks.length === 2 &&
    searchSites.includes(value)
  ) {
    return checkSearch(picks, value);
  }
  if (
    key === "science" &&
    act === "guardian-sleeve" &&
    picks.length === 2 &&
    ["Wool", "Paper"].includes(value)
  ) {
    return checkSleeve(picks, value);
  }
  if (
    key === "history" &&
    act === "guardian-classify" &&
    picks.length < 2 &&
    values.history.includes(value)
  ) {
    const tag = historyTags[picks.length];
    return value === tag.answer
      ? update([...picks, value], tag.correct, picks.length === 1)
      : update(picks, tag.hint);
  }
  const editing = selectedBeat(row.guardian, picks);
  if (key === "studio" && act === "guardian-edit" && /^[0-3]$/.test(value) && Number(value) < picks.length) {
    const position = Number(value);
    const message = "Choose a new sound or rest for beat " + (position + 1) + ".";
    return { draft: { picks, editing: position, feedback: message }, message };
  }
  if (key === "studio" && act === "guardian-beat" && (picks.length < 4 || editing >= 0) && instruments.includes(value)) {
    const next = [...picks];
    const position = editing >= 0 ? editing : next.length;
    next[position] = value;
    return {
      ...update(next, "Beat " + (position + 1) + " set to " + value.toLowerCase() + "."),
      ...(value === "Rest" ? {} : { notes: [value] }),
    };
  }
  if (key === "studio" && act === "guardian-conduct" && picks.length === 4) {
    if (picks.every((v) => v === "Rest"))
      return update(
        picks,
        "The whole signal is silent. Tap beat 1, then tap a sound. Your last rest will stay in place.",
      );
    if (picks[3] !== "Rest")
      return update(
        picks,
        "Beat 4 still sounds. Tap beat 4, then tap Rest to leave a quiet count.",
      );
    return { ...update(picks, stamps.studio, true), notes: picks };
  }
  return {};
}
