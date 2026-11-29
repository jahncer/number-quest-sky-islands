import { readProgress } from "../campaign-store.mjs";
import { missions, missionById, subjects, terms, sources } from "./library.mjs";
import { esc, button, link, panel, url, hero } from "./ui.mjs";
import {
  explorer,
  explorers,
  switchExplorer,
  load,
  change,
  progress,
  updateMission,
  orderedChoices,
  canSave,
  visit,
  storagePrefix,
} from "./state.mjs";
import { instrumentView, instrumentMove, playNotes } from "./instruments.mjs";
import { boatScreen, moveBoat, boatState } from "./boathouse.mjs";

const main = document.querySelector("#main");
const params = new URLSearchParams(location.search);
const mission = missionById(params.get("play"));
const subjectKey = params.get("subject");
const subject = Object.hasOwn(subjects, subjectKey) ? subjects[subjectKey] : null;
let who = explorer(),
  selectedTerm = Number(params.get("term")) || 0;
let message = "",
  speaking = null;
const data = () => load(who);
const row = () => progress(data(), mission.id);
const emit = (text) => {
  document.querySelector("#announce").textContent = text;
};
function save(fn, counts = false) {
  return updateMission(who, mission.id, fn, counts);
}
function musicScene(scene) {
  document.body.dataset.scene = scene;
  document.dispatchEvent(new Event("number-quest:scene"));
}
function crumbs(label, href) {
  return (
    '<div class="breadcrumbs">' + link("‹ " + label, href) + "<span>" + esc(who) + " crew</span></div>"
  );
}
function pageLink(m) {
  return url("play", m.id);
}
function missionLinks(items, state) {
  return (
    '<ul class="mission-list">' +
    items
      .map((m) => {
        const r = progress(state, m.id);
        const mark = r.finished ? "Saved in journal" : state.missions[m.id] ? "Resume" : "Start";
        return (
          '<li><a href="' +
          pageLink(m) +
          '"><span><b>' +
          esc(m.title) +
          "</b><small>" +
          esc(m.goal) +
          '</small></span><span class="trail-link">' +
          mark +
          " →</span></a></li>"
        );
      })
      .join("") +
    "</ul>"
  );
}
function subjectPage() {
  const st = data(),
    items = missions.filter((m) => m.subject === subjectKey);
  return (
    crumbs("All topics", "./") +
    hero(subject, subject.place, subject.intro) +
    panel(
      "Choose a mission",
      (subjectKey === "math"
        ? "<p>" + link("Fly with Pip in the original Sky Islands adventure →", "./math.html") + "</p>"
        : "") + missionLinks(items, st),
    )
  );
}
function profileOptions() {
  return explorers.map((n) => "<option " + (who === n ? "selected" : "") + ">" + n + "</option>").join("");
}
function pennant(st) {
  const n = Math.min(3, st.days.length);
  return (
    '<div class="pennant"><span class="flag ' +
    esc(st.sail) +
    '" aria-hidden="true"></span><div><b>' +
    n +
    " of 3 pennant stitches</b><p>One stitch on each day you try something. Take as long as you like.</p></div></div>" +
    (n === 3
      ? '<div class="choices" aria-label="Choose a pennant">' +
        ["amber", "teal", "plum"]
          .map((color) =>
            button("sail", color + " sail", color, "chip", 'aria-pressed="' + (st.sail === color) + '"'),
          )
          .join("") +
        "</div>"
      : "")
  );
}
function family() {
  const st = data();
  const filtered = selectedTerm ? missions.filter((m) => m.term === selectedTerm) : missions;
  const guides =
    '<div class="resource-links">' +
    link("Read the full grade 5 map", "./curriculum/grade-5-map.html") +
    link("Print the curriculum map", "./output/pdf/grade-5-map.pdf") +
    link("Print the river game · page 3", "./output/pdf/hudson-boathouse.pdf#page=3") +
    link("Read the chapter brief", "./curriculum/hudson-boathouse.html") +
    "</div>";
  return (
    crumbs("All topics", "./") +
    '<header class="journal-title"><h1>Family journal</h1><p>Choose a mission, revisit a saved idea, or explore the fifth-grade year.</p></header>' +
    panel(
      "Your explorer",
      '<label for="explorer">Local field-guide journal</label> <select id="explorer">' +
        profileOptions() +
        '</select><p>Field expeditions save on this browser. Sky Islands keeps its original shared save.</p><div class="controls">' +
        button(
          "quiet",
          st.quiet ? "Quiet view on" : "Quiet view off",
          "",
          "chip",
          'aria-pressed="' + st.quiet + '"',
        ) +
        button("hide-pennant", st.hidePennant ? "Show pennant" : "Hide pennant") +
        button("paper-visit", "Log a paper expedition") +
        "</div>" +
        (!st.hidePennant ? pennant(st) : "") +
        (message ? '<p role="status">' + esc(message) + "</p>" : ""),
    ) +
    panel("Saved work", journalEntries(st)) +
    panel(
      "Sky Islands on this browser",
      "<p>" +
        Object.values(readProgress()).reduce((sum, n) => sum + n, 0) +
        " of 74 math puzzles solved in the shared campaign.</p>" +
        link("Open Sky Islands", "./math.html"),
    ) +
    panel(
      "Grade 5 year map",
      '<label for="term">Planning window</label> <select id="term"><option value="0">Whole year</option>' +
        terms
          .map(
            (t, i) =>
              '<option value="' +
              (i + 1) +
              '" ' +
              (selectedTerm === i + 1 ? "selected" : "") +
              ">" +
              esc(t) +
              "</option>",
          )
          .join("") +
        "</select><p>These are companion missions for selected skills. The full guide shows the wider curriculum and suggested classroom work.</p>" +
        (selectedTerm === 0 || selectedTerm === 1
          ? "<p>" + link("Math · Sky Islands campaign", "./math.html") + "</p>"
          : "") +
        filtered
          .map(
            (m) =>
              '<div class="year-row"><span>' +
              esc(terms[m.term - 1]) +
              " · " +
              esc(subjects[m.subject].name) +
              "</span><b>" +
              link(m.title, pageLink(m)) +
              "</b><small>" +
              esc(m.standard) +
              " · " +
              esc(m.goal) +
              "</small></div>",
          )
          .join(""),
    ) +
    panel(
      "Family & educator guides",
      guides +
        "<p>The guides describe the original planning edition. Use the linked missions above for current playable coverage. Educator review and school adoption are pending.</p>",
    )
  );
}
function journalEntries(st) {
  let html = "";
  for (const m of missions) {
    if (!st.missions[m.id]) continue;
    const r = progress(st, m.id);
    const savedWork = Object.entries(r.answers || {}).filter(([, a]) => a.type === "record");
    const score = Object.values(r.answers || {}).find((a) => a.type === "compose");
    const samples = savedWork
      .map(
        ([k, a]) =>
          "<p><b>" +
          esc(m.steps[k].prompt) +
          "</b><br>" +
          esc(a.text || "Shared aloud or on paper.") +
          "<br><small>" +
          esc(m.steps[k].lookFor) +
          "</small></p>",
      )
      .join("");
    const boat = r.portfolio;
    const routes = r.previousRoutes || [];
    html +=
      '<details class="work-entry"><summary>' +
      esc(m.title) +
      " · " +
      (r.finished ? "mission completed" : "in progress") +
      "</summary>" +
      (boat
        ? "<p><b>" +
          esc(boat.route) +
          "</b><br>" +
          esc(boat.land) +
          " · " +
          esc(boat.community) +
          "</p><p>" +
          esc(boat.text || "Explained aloud or on paper.") +
          "</p>"
        : "") +
      routes
        .map(
          (sample) =>
            "<p><b>Earlier crossing · " +
            esc(sample.route) +
            "</b><br>" +
            esc(sample.land) +
            " · " +
            esc(sample.community) +
            "<br>" +
            esc(sample.text || "Shared aloud or on paper.") +
            "</p>",
        )
        .join("") +
      (score ? "<p><b>Launch signal</b><br>" + esc(score.text) + "</p>" : "") +
      samples +
      "<p>" +
      (boat?.hinted || Object.values(r.hints || {}).some(Boolean)
        ? "Used a content cue."
        : "No content cue recorded.") +
      " An adult can review the reasoning.</p>" +
      (boat || savedWork.length
        ? '<label>Adult observation <select data-review="' +
          m.id +
          '">' +
          ["Awaiting observation", "Exploring", "With a content cue", "Independent on this task"]
            .map((v) => "<option " + (r.review === v ? "selected" : "") + ">" + v + "</option>")
            .join("") +
          "</select></label>"
        : "") +
      "<p>" +
      link("Open mission", pageLink(m)) +
      "</p></details>";
  }
  return (
    html ||
    "<p>After a field expedition, the crew’s route, written work or shared response will appear here.</p>"
  );
}
function meter(step, count) {
  if (mission.id === "water")
    return (
      '<div class="drop-chart" role="img" aria-label="' +
      count +
      ' fresh drops out of 100">' +
      Array.from({ length: 100 }, (_, i) => '<i class="' + (i < count ? "fresh-drop" : "") + '"></i>').join(
        "",
      ) +
      "</div>"
    );
  if (mission.id === "measure")
    return (
      '<div class="rope-plot" aria-label="Rope lengths"><div>¼ m</div><div><b>' +
      "× ".repeat(count) +
      "</b>½ m</div><div>¾ m</div></div>"
    );
  if (step.unit === "layer of 6 cubes") {
    return (
      '<div class="cube-stack" aria-label="' +
      count +
      " layers, " +
      count * 6 +
      ' cubes">' +
      Array.from({ length: count }, () => "<div>" + "<i></i>".repeat(6) + "</div>").join("") +
      "</div>"
    );
  }
  return (
    '<div class="meter" aria-hidden="true">' +
    Array.from({ length: step.max }, (_, i) => '<i class="' + (i < count ? "filled" : "") + '"></i>').join(
      "",
    ) +
    "</div>"
  );
}
function workControls(step, r, i) {
  const a = r.answers[i],
    d = r.draft[i] || {};
  const key = mission.id + i;
  if (a && !d.revising)
    return (
      '<div class="success"><b>' +
      esc(a.type === "record" ? "Field note saved" : "You did it!") +
      "</b><p>" +
      esc(a.type === "record" ? a.text || "Shared aloud or on paper." : step.why) +
      '</p></div><div class="controls">' +
      button("next", i === mission.steps.length - 1 ? "Finish expedition" : "Continue →", "", "primary") +
      button("redo", "Try this step again") +
      "</div>"
    );
  if (["plot", "experiment", "compose"].includes(step.type)) return instrumentView(step, d);
  if (step.type === "choose") {
    return (
      '<div class="choices tiles">' +
      orderedChoices([step.correct, ...step.alternatives.map((pair) => pair[0])], key)
        .map((v) => button("choose", v, v, "tile"))
        .join("") +
      "</div>"
    );
  }
  if (step.type === "build") {
    const n = d.count || 0;
    return (
      meter(step, n) +
      '<p class="quantity">' +
      n +
      " × " +
      esc(step.unit) +
      '</p><div class="controls">' +
      button("less", "Remove one", "", "", n === 0 ? "disabled" : "") +
      button("more", "Add one", "", "", n === step.max ? "disabled" : "") +
      button("check-build", "Check my model", "", "primary") +
      "</div>"
    );
  }
  if (step.type === "order") {
    const seq = d.seq || [];
    return (
      '<p class="tray" aria-label="Chosen order">' +
      (seq.length
        ? seq.map((v, j) => "<span>" + String(j + 1) + ". " + esc(v) + "</span>").join("")
        : "Tap the pieces in order.") +
      '</p><div class="choices">' +
      orderedChoices(step.sequence, key)
        .map((v) => button("piece", v, v, "chip", seq.includes(v) ? "disabled" : ""))
        .join("") +
      '</div><div class="controls">' +
      button("undo", "Undo last", "", "", seq.length ? "" : "disabled") +
      button(
        "check-order",
        "Check my sequence",
        "",
        "primary",
        seq.length === step.sequence.length ? "" : "disabled",
      ) +
      "</div>"
    );
  }
  return (
    '<label for="work">Your field note</label><textarea id="work" data-draft="note" maxlength="1600" placeholder="' +
    esc(step.starter) +
    '">' +
    esc(d.text || "") +
    '</textarea><div class="controls">' +
    button("record", "Save my words", "", "primary") +
    button("share", "I showed it aloud or on paper") +
    "</div>"
  );
}
function exampleTool(step) {
  const examples = {
    choose: [
      "Tap a clue to try it.",
      "On a rainy day, which clue shows someone has been indoors?",
      "Dry footprints by the stove",
      "Dry prints near a warm stove support that idea. Now try your own clue.",
    ],
    order: [
      "Build a small sequence.",
      "Before a letter can travel, what comes first?",
      "Write the letter",
      "Write it, then post it. For your mission, tap each piece in order. You can undo a piece.",
    ],
    build: [
      "Try a smaller model.",
      "A practice tank has four equal spaces. Add a quarter.",
      "Add one of four",
      "One filled space out of four is one quarter. In your mission, check how many equal pieces make a whole.",
    ],
    plot: [
      "Try another point.",
      "Starting at zero, which way do you move first for (1, 2)?",
      "One space to the right",
      "Then go up two. In your mission, use the bottom numbers first and the side numbers second.",
    ],
    experiment: [
      "Try making a comparison.",
      "How could you tell whether a wrapped parcel lost mass?",
      "Weigh it before and after",
      "Two readings on the same scale let you compare. Try that with the sealed jar.",
    ],
    compose: [
      "Try an echo.",
      "For two steady beats, tap your knee once, then hold still for one beat.",
      "Tap · rest",
      "Silence takes a beat too. Try it in your own four-beat signal.",
    ],
    record: [
      "Try a starter.",
      "Pip chose a sheltered bench for a rainy afternoon. How could she explain her choice?",
      "I chose it because the roof kept me dry.",
      "Name your idea, then point to something you saw, made or measured. You may also show a partner.",
    ],
  };
  const [title, question, tryIt, outcome] = examples[step.type];
  return (
    '<details class="example"><summary>Show me how</summary><p><b>' +
    esc(title) +
    "</b> " +
    esc(question) +
    "</p><details><summary>" +
    esc(tryIt) +
    "</summary>" +
    (step.type === "build"
      ? '<span class="quarter-demo" aria-label="One of four spaces filled">▰ ▱ ▱ ▱</span>'
      : "") +
    "<p>" +
    esc(outcome) +
    "</p></details></details>"
  );
}
function lesson(r) {
  const i = Math.min(r.index, mission.steps.length);
  if (i === mission.steps.length) {
    const course = missions.filter((m) => m.subject === mission.subject && m.id !== mission.id);
    const next = course.find((m) => !data().missions[m.id]?.finished);
    return (
      '<div class="finish"><h2 id="step-title" tabindex="-1">Expedition complete</h2><p>Your work is saved for ' +
      esc(who) +
      ' crew. Share a discovery or return when you’re ready.</p><div class="controls">' +
      (next ? link("Next mission · " + next.title, pageLink(next), "primary") : "") +
      link("Back to " + subjects[mission.subject].place, url("subject", mission.subject)) +
      link("Open family journal", url("family", 1)) +
      button("revisit", "Revisit my steps") +
      "</div></div>"
    );
  }
  const step = mission.steps[i];
  const exhibit =
    mission.id === "curator" && i === 0
      ? '<figure class="stone-sketch"><div class="room-plan" role="img" aria-label="Simplified overhead sketch of four rooms with thick stone walls"><i></i><i></i><i></i><i></i></div><figcaption>Practice sketch · stone walls seen from above</figcaption></figure>'
      : "";
  const passage =
    mission.id === "book"
      ? '<details class="passage" ' +
        (i === 0 ? "open" : "") +
        '><summary>Read Nia’s story</summary><div class="quote">' +
        esc(mission.clue) +
        "</div></details>"
      : '<div class="quote">' + esc(mission.clue) + "</div>";
  return (
    '<div class="step-label">Field mission · ' +
    (i + 1) +
    " / " +
    mission.steps.length +
    '</div><h2 id="step-title" tabindex="-1">' +
    esc(step.prompt) +
    "</h2>" +
    passage +
    exhibit +
    workControls(step, r, i) +
    '<p class="response" id="feedback" role="status">' +
    esc(message) +
    "</p>" +
    '<div class="controls secondary">' +
    (i ? button("previous", "‹ Previous step") : "") +
    (!r.answers[i] || r.draft[i]?.revising ? button("hint", "Give me a clue") : "") +
    "</div>" +
    (!r.answers[i] || r.draft[i]?.revising ? exampleTool(step) : "")
  );
}
function play() {
  const r = row(),
    s = subjects[mission.subject],
    boat = mission.id === "dock";
  return (
    crumbs(s.place, url("subject", mission.subject)) +
    '<header class="play-title"><img alt="" src="./field-guide/' +
    esc(s.cover) +
    '"><div><span>' +
    esc(s.name) +
    "</span><h1>" +
    esc(boat ? "Pip’s Hudson boathouse" : mission.title) +
    "</h1></div></header>" +
    '<section class="paper stage">' +
    (boat ? boatScreen(r, data()) : lesson(r)) +
    '<div class="access">' +
    ("speechSynthesis" in window ? button("read", "Read aloud") : "") +
    button(
      "quiet",
      data().quiet ? "Quiet view on" : "Quiet view off",
      "",
      "chip",
      'aria-pressed="' + data().quiet + '"',
    ) +
    link("Rest at camp", url("subject", mission.subject)) +
    "</div></section>" +
    '<details class="teacher"><summary>For families & educators</summary><p>' +
    esc(mission.standard) +
    " · " +
    esc(mission.goal) +
    "</p>" +
    [sources[mission.subject], mission.source]
      .filter(Boolean)
      .map((s) => link(s[0], s[1]))
      .join(" · ") +
    "</details>"
  );
}
function render(focus = false) {
  const st = data();
  document.body.classList.toggle("quiet", !!st.quiet);
  if (mission) {
    main.innerHTML = play();
    document.title = mission.title + " · Adventure Atlas";
  } else if (subject) {
    main.innerHTML = subjectPage();
    document.title = subject.place + " · Adventure Atlas";
  } else if (params.has("family")) {
    main.innerHTML = family();
    document.title = "Family journal · Adventure Atlas";
  } else main.innerHTML = panel("Find your adventure", link("Return to all topics", "./"));
  if (!canSave())
    main.insertAdjacentHTML(
      "beforeend",
      '<p role="status">Browser storage is unavailable. This visit will last while this page stays open.</p>',
    );
  const boss = mission?.id === "dock" && [2, 3].includes(boatState(row()).phase);
  musicScene(boss ? "boss" : "adventure");
  if (focus) main.querySelector("#step-title,h2,h1")?.focus({ preventScroll: true });
}
function speak() {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const player = document.querySelector("#soundtrack");
  const stage = main.querySelector(".stage");
  const pieces = stage?.querySelectorAll(
    "#step-title, .quote, .response, .success, .stage > p, .stage > label, .stage > fieldset legend",
  );
  const text = [
    ...new Set(Array.from(pieces || [], (part) => part.textContent.trim()).filter(Boolean)),
  ].join(". ");
  speaking = new SpeechSynthesisUtterance(text);
  speaking.lang = "en-US";
  player.volume = 0.22;
  const current = speaking;
  const restore = () => {
    if (current === speaking) player.volume = 1;
  };
  speaking.onend = restore;
  speaking.onerror = restore;
  window.speechSynthesis.speak(speaking);
}
function stopSpeech() {
  if (speaking) {
    speaking = null;
    window.speechSynthesis.cancel();
    document.querySelector("#soundtrack").volume = 1;
  }
}
function lessonAction(act, val) {
  const r = row(),
    i = r.index,
    step = mission.steps[i];
  if (act === "revisit") {
    save((p) => {
      p.index = 0;
    });
    return;
  }
  if (!step) return;
  const draft = r.draft[i] || {};
  const commit = (answer) =>
    save((p) => {
      p.answers[i] = answer;
      if (p.draft[i]) delete p.draft[i].revising;
      p.review = "";
    }, true);
  const hint = (txt) => {
    message = txt;
    save((p) => {
      p.hints[i] = true;
    }, true);
  };
  if (["plot", "experiment", "compose"].includes(step.type)) {
    if (act === "listen") {
      playNotes(draft.beats || []);
      message = "Your signal: " + (draft.beats || []).join(" · ");
      return;
    }
    const move = instrumentMove(step, draft, act, val);
    if (move.answer) {
      commit(move.answer);
      return;
    }
    if (move.draft) {
      if (act === "beat") playNotes([val]);
      save((p) => {
        p.draft[i] = { ...draft, ...move.draft };
      }, true);
      return;
    }
    if (move.hint) {
      hint(move.hint);
      return;
    }
  }
  switch (act) {
    case "choose":
      if (step.type !== "choose") break;
      if (val === step.correct) commit({ type: "choose", text: val });
      else {
        const wrong = step.alternatives.find((a) => a[0] === val);
        if (wrong) hint(wrong[1]);
      }
      break;
    case "more":
    case "less":
      if (step.type === "build")
        save((p) => {
          p.draft[i] = {
            ...draft,
            count: Math.max(0, Math.min(step.max, (draft.count || 0) + (act === "more" ? 1 : -1))),
          };
        }, true);
      break;
    case "check-build":
      if (draft.count === step.goal) commit({ type: "build", count: draft.count });
      else
        hint(
          (draft.count || 0) < step.goal
            ? "Your model needs more. Add one and compare again."
            : "Your model has extra pieces. Try removing one.",
        );
      break;
    case "piece":
      if (step.type === "order" && step.sequence.includes(val) && !(draft.seq || []).includes(val))
        save((p) => {
          p.draft[i] = { ...draft, seq: [...(draft.seq || []), val] };
        }, true);
      break;
    case "undo":
      save((p) => {
        p.draft[i] = { ...draft, seq: (draft.seq || []).slice(0, -1) };
      });
      break;
    case "check-order":
      if (step.type === "order" && step.sequence.every((v, j) => v === draft.seq?.[j]))
        commit({ type: "order", seq: draft.seq });
      else {
        const at = step.sequence.findIndex((v, j) => v !== draft.seq?.[j]);
        hint("Recheck piece " + (at + 1) + ". Try “" + step.sequence[at] + "” there. Use Undo to revise.");
      }
      break;
    case "record":
    case "share":
      if (!draft.text?.trim() && act === "record") {
        message = "Add a few words, or choose the aloud or paper button.";
        break;
      }
      commit({ type: "record", text: (draft.text || "").trim(), shared: act === "share" });
      break;
    case "next":
      if (r.answers[i])
        save((p) => {
          p.index = i + 1;
          if (p.index === mission.steps.length) p.finished = true;
        });
      break;
    case "redo":
      save((p) => {
        p.draft[i] = { ...p.draft[i], revising: true };
      });
      break;
    case "previous":
      save((p) => {
        p.index = Math.max(0, i - 1);
      });
      break;
    case "hint":
      hint(
        step.type === "order"
          ? "Start with “" + step.sequence[0] + "”."
          : step.type === "record"
            ? step.starter
            : mission.clue,
      );
      break;
  }
}
function activate(act, val = "") {
  if (act === "read") {
    speak();
    return;
  }
  stopSpeech();
  message = "";
  const oldTitle = main.querySelector("#step-title")?.textContent;
  if (act === "quiet")
    change(who, (s) => {
      s.quiet = !s.quiet;
    });
  else if (act === "hide-pennant")
    change(who, (s) => {
      s.hidePennant = !s.hidePennant;
    });
  else if (act === "paper-visit") {
    change(who, () => {}, true);
    message = "Paper expedition recorded for today.";
  } else if (act === "sail")
    change(who, (s) => {
      if (s.days.length >= 3 && ["amber", "teal", "plum"].includes(val)) s.sail = val;
    });
  else if (mission?.id === "dock") {
    const old = boatState(row()).site;
    change(who, (s) => {
      const p = progress(s, "dock");
      if (moveBoat(p, act, val)) visit(s);
      s.missions.dock = p;
    });
    if (act === "ring") playNotes(["Bell", "Bell"]);
    if (act === "land") main.dataset.oldSite = String(old ?? 1);
  } else if (mission) lessonAction(act, val);
  render();
  if (act === "land" && main.dataset.oldSite !== undefined) {
    const ferry = main.querySelector(".ferry");
    if (ferry && !data().quiet && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const from = [15, 50, 85][Number(main.dataset.oldSite)],
        to = [15, 50, 85][Number(val)];
      ferry.animate([{ left: from + "%" }, { left: to + "%" }], { duration: 550, easing: "ease-out" });
    }
    delete main.dataset.oldSite;
  }
  if (oldTitle !== main.querySelector("#step-title")?.textContent) {
    main.querySelector("#step-title,.finish h2")?.focus();
  } else {
    const choices = [...main.querySelectorAll("[data-act]")];
    const target =
      choices.find((el) => el.dataset.act === act && el.dataset.val === val && !el.disabled) ??
      main.querySelector(".primary:not(:disabled),#step-title");
    target?.focus({ preventScroll: true });
  }
  const feedback = message || main.querySelector("#boat-feedback,.success")?.textContent;
  if (feedback) emit(feedback);
}
main.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-act]");
  if (b) activate(b.dataset.act, b.dataset.val || "");
});
main.addEventListener("change", (e) => {
  if (e.target.id === "explorer") {
    switchExplorer(e.target.value);
    who = explorer();
    message = "";
    render();
    main.querySelector("#explorer")?.focus();
  }
  if (e.target.id === "term") {
    selectedTerm = Number(e.target.value);
    render();
    main.querySelector("#term")?.focus();
  }
  if (e.target.dataset.review) {
    updateMission(who, e.target.dataset.review, (p) => {
      p.review = e.target.value;
    });
    emit("Observation saved.");
  }
});
main.addEventListener("input", (e) => {
  if (e.target.dataset.draft === "boat")
    save((p) => {
      p.boat = { ...boatState(p), explanation: e.target.value };
    });
  if (e.target.dataset.draft === "note")
    save((p) => {
      p.draft[p.index] = { ...p.draft[p.index], text: e.target.value };
    });
});
let dragging = false;
main.addEventListener("pointerdown", (e) => {
  if (e.target.matches(".ferry")) {
    dragging = true;
    e.target.setPointerCapture(e.pointerId);
  }
});
main.addEventListener("pointerup", (e) => {
  if (!dragging) return;
  dragging = false;
  const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-act="land"]');
  if (target) activate("land", target.dataset.val);
});
main.addEventListener("pointercancel", () => {
  dragging = false;
});
main.addEventListener("dragstart", (e) => {
  if (e.target.matches(".ferry")) e.preventDefault();
});
window.addEventListener("pagehide", stopSpeech);
window.addEventListener("pageshow", () => {
  who = explorer();
  render();
});
window.addEventListener("storage", (e) => {
  if (e.key?.startsWith(storagePrefix) && !main.querySelector("textarea:focus")) {
    who = explorer();
    render();
  }
});
render();
