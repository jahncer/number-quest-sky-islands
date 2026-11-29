import { subjects } from "./library.mjs?v=sky-worlds-1";
import { button, esc, link, url } from "./ui.mjs";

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
    hint: "Look at the repair entry. Can you point to the words and the number in the ledger?",
  },
  {
    label: "The crew may have been preparing for a boat trip.",
    answer: "inferred",
    correct:
      "Tags filed. The repaired oars are recorded. A possible trip is an idea the evidence suggests.",
    hint: "The ledger records repairs. Does it record a trip, or are we suggesting one possible reason?",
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
        ? "Your two shares are packed. Stamp the fraction of the whole tank they fill."
        : "Three quarters hold fuel. Pack two thirds of that fuel by tapping two of the filled cells.",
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
  const pages = story
    .map(([id, text]) => control("pick", text, id, "gg-slip", pressed(picks.includes(id))))
    .join("");
  return (
    goal(
      ready
        ? "Both clues are pinned. Send Quill to the best place to search."
        : "Pin two details that show where Quill’s missing parcel went.",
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
        ? "The cooling time matches. Choose the sleeve that kept the tea warmer in this test."
        : "Pin the two thermometer readings that show how warm each cup stayed after ten minutes.",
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
    goal("Read the harbor ledger. Stamp each museum tag to show where its claim comes from.") +
    '<div class="gg-ledger"><b>Tideport harbor ledger</b><small>Invented practice source</small><div><span>Repaired</span><strong>4 oars</strong></div><div><span>Issued</span><strong>2 coils of rope</strong></div></div>' +
    '<p class="gg-tag"><small>Museum tag ' +
    (picks.length + 1) +
    " of 2</small><b>" +
    tag.label +
    "</b></p>" +
    controls(
      control("classify", "Recorded in the ledger", "seen") +
        control("classify", "An inference from the ledger", "inferred"),
      "Stamp the tag",
    )
  );
}

function band(picks) {
  const score = Array.from(
    { length: 4 },
    (_, i) => "<span><small>Beat " + (i + 1) + "</small><b>" + (picks[i] || "—") + "</b></span>",
  ).join("");
  return (
    goal("Make a four-beat harbor signal. Use at least one sound and leave the last beat silent.") +
    '<div class="gg-score" role="group" aria-label="Your four-beat pattern">' +
    score +
    "</div>" +
    (picks.length < 4
      ? controls(instruments.map((v) => control("beat", v, v, "gg-pad")).join(""), "Add a beat")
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
      portrait(key) +
      '<div><p class="step-label">' +
      (practice ? "Practice complete" : "Guardian seal earned") +
      '</p><h2 id="step-title" tabindex="-1">' +
      (practice ? "Ready for the guardian gate" : info.prize) +
      "</h2><p>" +
      stamps[key] +
      "</p>" +
      (key === "studio" && picks.length
        ? "<p>" + picks.join(" · ") + "</p>" + control("listen", "Play my signal", "") + " "
        : "") +
      link("Back to " + subjects[key].place, url("subject", key), "primary") +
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
    boards[key](picks) +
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
    if (next.some((id) => !evidence.includes(id)))
      return update(
        next,
        "A time or a door color gives no trail. Look for the parcel’s ribbon and wrapping. Tap a different passage to swap a pin.",
      );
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
      "The start tells how hot the tea was before cooling. Compare both cups at ten minutes. Tap another reading to change a pin.",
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
    return { notes: picks, message: "Playing " + picks.join(", ") + "." };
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
  if (key === "studio" && act === "guardian-beat" && picks.length < 4 && instruments.includes(value)) {
    const next = [...picks, value];
    return {
      ...update(next, "Beat " + next.length + " set to " + value.toLowerCase() + "."),
      ...(value === "Rest" ? {} : { notes: [value] }),
    };
  }
  if (key === "studio" && act === "guardian-conduct" && picks.length === 4) {
    if (picks.every((v) => v === "Rest"))
      return update(
        picks,
        "The whole signal is silent. Undo beats and give the band at least one sound before the final rest.",
      );
    if (picks[3] !== "Rest")
      return update(
        picks,
        "Beat four still sounds. Undo the last beat, then tap Rest to leave a silent beat.",
      );
    return { ...update(picks, stamps.studio, true), notes: picks };
  }
  return {};
}
