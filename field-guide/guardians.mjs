import { subjects } from "./library.mjs?v=sky-worlds-1";
import { button, esc, link, url } from "./ui.mjs";
import { outcomeScene } from "./outcomes.mjs";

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
  ["ribbon", "Its red ribbon hung on the east fence."],
  ["bell", "The clock rang six times."],
  ["paper", "Blue wrapping fluttered just beyond that fence."],
  ["door", "The bakery door was green."],
];
const evidence = ["ribbon", "paper"];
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
  reading: "Both the ribbon and the wrapping lead east.",
  science: "After ten minutes, the wool cup held warmer water in this test.",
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
    ? picks.filter((v) => values[key].includes(v)).slice(0, key === "studio" ? 4 : 2)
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
    goal(
      count === 2
        ? "Look at the whole tank. Tap the fraction your packed fuel fills."
        : count ? "One fuel cell is packed. Tap one more filled cell." : "Three cells hold fuel. Tap two of them to pack two thirds of the fuel.",
    ) +
    '<div class="gg-tank" role="group" aria-label="One tank divided into four equal quarters">' +
    parts +
    "</div>" +
    '<p class="gg-quantity">' +
    count +
    " of the 3 filled cells packed</p>" +
    (count === 2
      ? controls(
          ["3/4", "1/2", "2/3"].map((v) => control("ship", v, v)).join(""),
          "Stamp a whole-tank share",
        )
      : "")
  );
}

function dispatch(picks) {
  const ready = evidence.every((v) => picks.includes(v));
  const changePin = picks.some(v => !evidence.includes(v));
  const pages = story
    .map(([id, text]) => control("pick", text, id, "gg-slip", pressed(picks.includes(id))))
    .join("");
  return (
    goal(
      ready
        ? "Tap the place the ribbon and wrapping point to."
        : changePin ? "Tap the unrelated sentence again to unpin it." : picks.length ? "Tap a second sentence that helps track the parcel." : "Tap a sentence that helps Quill track the missing parcel.",
    ) +
    '<div class="gg-log"><b>Quill’s dispatch</b><p>A gust snatched my blue parcel with its red ribbon.</p>' +
    controls(pages, "Passages from Quill’s dispatch") +
    "</div>" +
    '<p class="gg-quantity">' +
    picks.length +
    " of 2 passages pinned</p>" +
    (ready
      ? controls(
          ["West gate", "East fence", "Clock tower"].map((v) => control("search", v, v)).join(""),
          "Send Quill to search",
        )
      : "")
  );
}

function lab(picks) {
  const ready = endReadings.every((v) => picks.includes(v));
  const changePin = picks.some(v => !endReadings.includes(v));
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
      ready
        ? "Tap the sleeve that kept its cup warmer after ten minutes."
        : changePin ? "Tap the pinned starting temperature again to unpin it." : picks.length ? "Tap the other cup’s temperature after ten minutes." : "Tap one cup’s temperature after ten minutes.",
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
  else if (picks.length === 3) cue = picks.every(v => v === "Rest") ? "The first three beats are silent. Tap beat 1 to change it to a sound." : "Tap Rest for the quiet last beat.";
  else if (picks.every(v => v === "Rest")) cue = "All four beats are silent. Tap beat 1 to give it a sound.";
  else if (picks[3] !== "Rest") cue = "Tap beat 4 to change it to a rest.";
  else cue = "Tap Play my signal to try it, or Cue the band to finish.";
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

function toggle(picks, val) {
  if (picks.includes(val)) return picks.filter((v) => v !== val);
  return [...picks.slice(-1), val];
}

function collectPair(subject, picks, value) {
  const next = toggle(picks, value);
  if (!next.includes(value))
    return update(next, subject === "math" ? "Fuel cell unpacked." : "Pin removed.");
  if (subject === "math") {
    return update(
      next,
      next.length === 2
        ? "Two quarter-cells are packed. Compare them with the whole tank."
        : "One filled quarter packed. Choose one more.",
    );
  }
  if (subject === "reading") {
    const missed = next.find(id => !evidence.includes(id));
    if (missed)
      return update(next, missed === "bell" ? "The clock tells the time. Tap its sentence to unpin it. Look for something from the parcel." :
        "The green door describes the bakery. Tap its sentence to unpin it. Look for something from the parcel.");
    return update(
      next,
      next.length === 2
        ? "Both pieces point the same way. Where should Quill look?"
        : "That piece came from the parcel. Find another detail that points to the same place.",
    );
  }
  if (next.some((id) => !endReadings.includes(id)))
    return update(
      next,
      "50 °C was the starting heat. Tap that reading to unpin it, then pick a reading in the 10 min column.",
    );
  return update(
    next,
    next.length === 2
      ? "Both pins show the ten-minute readings. Which cup stayed warmer?"
      : "One end reading pinned. Find the other sleeve’s reading after the same time.",
  );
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
    if (values[key].includes(value)) return collectPair(key, picks, value);
  }
  if (
    key === "math" &&
    act === "guardian-ship" &&
    picks.length === 2 &&
    ["3/4", "1/2", "2/3"].includes(value)
  ) {
    return value === "1/2"
      ? update(picks, stamps.math, true)
      : update(
          picks,
          "Your two packed cells fill two of the four equal parts of the whole tank. Which fraction is the same as 2/4?",
        );
  }
  if (
    key === "reading" &&
    act === "guardian-search" &&
    evidence.every((v) => picks.includes(v)) &&
    ["West gate", "East fence", "Clock tower"].includes(value)
  ) {
    return value === "East fence"
      ? update(picks, stamps.reading, true)
      : update(
          picks,
          "Follow the ribbon to the fence and the paper just beyond it. Which direction appears in the dispatch?",
        );
  }
  if (
    key === "science" &&
    act === "guardian-sleeve" &&
    endReadings.every((v) => picks.includes(v)) &&
    ["Wool", "Paper"].includes(value)
  ) {
    return value === "Wool"
      ? update(picks, stamps.science, true)
      : update(
          picks,
          "After ten minutes, 38 °C is cooler than 45 °C. Look at which sleeve is beside the higher reading.",
        );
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
