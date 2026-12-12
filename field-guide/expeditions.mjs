import { mountSiteMenu } from "../site-menu.mjs";
import { openingPracticeView, openingPracticeMove } from "./opening-practice.mjs?v=mission-purpose-1";
import {
  locations,
  worldPage,
  missionPurpose,
  guardianKey,
  gateOpen,
  controlsBar,
  fieldSource,
  guardianPortrait,
} from "./worlds.mjs?v=first-play-3";
import { guardianInfo, guardianView, guardianMove } from "./guardians.mjs?v=mission-purpose-1";
import { clueSceneView, clueSceneMove, museumResultView } from "./clue-scenes.mjs?v=learning-1";
import { makerSceneView, makerSceneMove, rhythmScene, notesFor, transferView, transferMove, jarResultView } from "./maker-scenes.mjs?v=learning-1";
import { outcomeScene, animateOutcome } from "./outcomes.mjs?v=panel-1";
import { savedCall, beatNames, voyageScore, dockingView, dockingMove, swapExample } from "./voyage.mjs?v=panel-1";
import { isInvestigation, investigationOutcome, investigationPracticeView, investigationPracticeMove } from "./investigations.mjs?v=panel-2";
import { scaleView, scaleMove, practiceView, practiceMove } from "./practice-games.mjs?v=clear-cues-1";
import { trailView, trailMove } from "./trail-games.mjs?v=mission-purpose-1";
import { savedSketch, sketchPad, bindSketch } from "./sketch.mjs";
import { readProgress } from "../campaign-store.mjs";
import { worlds, isComplete } from "../campaign.mjs";
import { missions, missionById, subjects, terms, sources, fieldNoteFor } from "./library.mjs?v=stone-pilot-1";
import { esc, button, link, panel, url } from "./ui.mjs";
import {
  explorer,
  explorers,
  switchExplorer,
  load,
  change,
  progress,
  updateMission,
  rememberCheckpoint,
  canSave,
  visit,
  storagePrefix,
} from "./state.mjs?v=panel-1";
import { playNotes, stopNotes } from "./beat-audio.mjs";
import { instrumentView, instrumentMove } from "./instruments.mjs?v=panel-1";
import { boatScreen, moveBoat, boatState } from "./boathouse.mjs?v=first-play-3";

const main = document.querySelector("#main");
const params = new URLSearchParams(location.search);
const mission = missionById(params.get("play"));
const harbor = mission?.harbor ? await import("./harbor-missions.mjs?v=first-play-3") : null;
let harborSession;
const crane = mission?.id === "volume" ? await import("./crane.mjs") : null;
let craneSession;
const guardian = Object.hasOwn(guardianInfo, params.get("guardian")) ? params.get("guardian") : null;
const subjectKey = params.get("subject");
const practiceBattle = Boolean(guardian && params.get("practice") === "1");
const worldKey = mission?.subject ?? guardian ?? (Object.hasOwn(locations, subjectKey) ? subjectKey : null);
const studioKey=mission?.id || (guardian && guardianKey(guardian));
let fieldGame, fieldHost, fieldSession;
if(studioKey==="garden" || studioKey==="dispatch"){
  fieldHost=await import("./quests/host.mjs");
  fieldGame={title:mission.title};
}else if(studioKey && !harbor && mission?.id!=="dock" && worldKey!=="math"){
  const catalog=worldKey==="studio" ? (await import("./studio-games.mjs?v=first-play-3")).studioGames :
    worldKey==="geography" ? (await import("./geography-games.mjs?v=first-play-3")).geographyGames :
    (await import("./field-studios.mjs?v=first-play-3")).humanitiesScience;
  fieldGame=catalog[studioKey];
  if(fieldGame)fieldHost=await import("./workshop-host.mjs?v=first-play-4");
}
let rehearsal = {},
  demo = {},
  demoOpen = false,
  sourcePage = 0,
  sourceOpen = null;
const openers = {
  decimal: "Weigh the delivery",
  dispatch: "Which clue shows the path to shelter?",
  curator: "Make a museum label",
  matter: "Test Viky’s sealed jar",
  rhythm: "Copy Kiwi’s launch signal",
};
const openingHints = {
  decimal: "Line up the decimal points. Compare 0.400 with 0.405.",
  dispatch: "The bag tells you where it ended up. Look for something that shows how someone got there.",
  matter: "Compare a reading before and after swirling. Keep the lid on.",
  curator: "Pick a tag you can prove by pointing to the sketch.",
  rhythm: "Give each action one beat, including the silent one.",
};
const isOpener = (m, i) => i === 0 && Object.hasOwn(openers, m?.id);
function firstView(id, d) {
  if (id === "decimal") return scaleView(d);
  return ["matter", "rhythm"].includes(id) ? makerSceneView(id, d) : clueSceneView(id, d);
}
function firstMove(id, d, act, val) {
  if (id === "decimal") return scaleMove(d, act, val);
  return ["matter", "rhythm"].includes(id)
    ? makerSceneMove(id, d, act, val)
    : clueSceneMove(id, d, act, val);
}
const routeMissions = (key) => missions.filter((m) => m.subject === key);
const subject = Object.hasOwn(subjects, subjectKey) ? subjects[subjectKey] : null;
let who = explorer(),
  selectedTerm = Number(params.get("term")) || 0;
let message = "";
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
function subjectPage() {
  return worldPage(subjectKey, subject, routeMissions(subjectKey), data(), guardianInfo);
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
    panel(
      "Saved work",
      journalEntries(st) +
        Object.entries(guardianInfo)
          .filter(([k]) => st.missions[guardianKey(k)]?.finished)
          .map(([, g]) => "<p>★ " + esc(g.prize) + " · guardian challenge completed</p>")
          .join(""),
    ) +
    panel(
      "Sky Islands on this browser",
      "<p>" +
        islandStars() +
        " of 15 island stars earned in the shared campaign.</p>" +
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
function islandStars() {
  const saved=readProgress();
  return worlds.flatMap(world=>world.islands).filter(island=>isComplete(island,saved)).length;
}
function navigationEvidence(sample) {
  const descriptions={"guided-crew":"Boarded after a clue","independent-navigation":"Navigated the route independently","shared-reflection":"Shared a reflection","written-reflection":"Wrote a route explanation"};
  const mode=descriptions[sample.evidence?.mode];
  return mode ? "<br><small>"+esc(mode)+"</small>" : "";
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
          esc(a.text || (a.strokes?.length ? "Drew a field sketch." : "Shared aloud or on paper.")) +
          (a.arrival && a.departure ? "<br>Departure · " + esc(beatNames(a.departure)) +
            "<br>Arrival · " + esc(beatNames(a.arrival)) : "") +
          savedSketch(a.strokes) +
          "<br><small>" +
          esc(m.steps[k].lookFor) +
          "</small></p>",
      )
      .join("");
    const tools=Object.values(r.workshop?.records ?? {}).filter(record=>record.kind==="mission" || record.kind==="transfer");
    const instrumentSamples=tools.map(record=>{
      const latest=record.latest ?? record;
      if(!latest.title)return "";
      const how=latest.observationOnly?"Shared work · awaiting observation":latest.independent?"Completed independently on this task":latest.helped?"Completed after a worked example":"Completed after revision";
      return "<p><b>"+esc(latest.title)+"</b><br>"+esc(latest.outcome||"")+"<br><small>"+esc(how)+"</small></p>";
    }).join("");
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
          esc(boat.demonstration || boat.text || "Explained aloud or on paper.") + navigationEvidence(boat) +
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
            esc(sample.demonstration || sample.text || "Shared aloud or on paper.") + navigationEvidence(sample) +
            "</p>",
        )
        .join("") +
      (score ? "<p><b>Launch signal</b><br>" + esc(score.text) + "</p>" : "") +
      samples + instrumentSamples +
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
  if (a && !d.revising) {
    const musical = mission.id === "rhythm" && (i < 2 || a.arrival);
    const controls = '<div class="controls">' +
      button("next", i === mission.steps.length - 1 ? "Finish expedition" : "Continue →", "", "primary") +
      button("replay-outcome", musical ? (i === 2 ? "Replay arrival" : "Replay launch") : "Watch again", "", musical ? "" : "visual-replay") +
      button("redo", "Try this step again") +
      "</div>";
    if (i === 0 && mission.id === "matter") return jarResultView(a, controls);
    if (i === 0 && mission.id === "curator") return museumResultView(a, controls);
    if (musical) {
      if (i === 0) return rhythmScene({ seq: a.seq || step.sequence }, controls);
      return '<div class="outcome-result">' + outcomeScene(i === 1 ? "musicLaunch" : "musicHome") +
        (i === 1 ? voyageScore(savedCall(a), "Your departure call", "composition") :
          voyageScore(a.departure, "Your departure call", "departure") +
          voyageScore(a.arrival, "Your arrival call", "return")) + controls + "</div>";
    }
    const detail = a.type === "record"
      ? a.text || (a.strokes?.length ? "Your drawing is in the family journal." : "Shared aloud or on paper.")
      : a.type === "experiment" ? a.text : step.why;
    return '<div class="outcome-result">' +
      outcomeScene(mission.subject, { title: a.type === "record" ? "Field note saved!" : investigationOutcome(mission.id, i) }) +
      '<div class="success"><p>' + esc(detail) + "</p></div>" + controls + "</div>";
  }
  if (isOpener(mission, i)) return firstView(mission.id, d);
  if (mission.id === "rhythm" && i === 1) return instrumentView(step, d);
  if (mission.id === "rhythm" && i === 2) return dockingView(d, r.answers[1]);
  if (mission.id === "matter" && i === 1) return transferView(d);
  if (step.type === "choose" || step.type === "order") return trailView(mission, step, i, d);
  if (step.type === "record") {
    const mode = d.mode || "";
    const exhibit = mission.id === "caribbean"
      ? '<p><a href="' + esc(mission.source[1]) + '" target="_blank" rel="noopener noreferrer">Open the Smithsonian museum guide in a new tab</a></p>'
      : "";
    return (
      exhibit +
      '<div class="note-bench"><img alt="" src="./field-guide/' +
      locations[mission.subject].object +
      '.webp"><div class="note-tools"><b>Choose how to show your idea.</b><div class="controls">' +
      button("note-mode", "Draw", "draw", "chip", 'aria-pressed="' + (mode === "draw") + '"') +
      button("note-mode", "Write", "write", "chip", 'aria-pressed="' + (mode === "write") + '"') +
      button(
        "note-mode",
        "Aloud or on paper",
        "share",
        "chip",
        'aria-pressed="' + (mode === "share") + '"',
      ) +
      "</div></div></div>" +
      (mode === "draw"
        ? sketchPad(d.strokes)
        : mode === "write"
          ? '<label for="work">Your field note</label><p class="field-action" id="note-starter">Need a start? ' +
            esc(step.starter) +
            '</p><textarea id="work" data-draft="note" aria-describedby="note-starter" maxlength="1600">' +
            esc(d.text || "") +
            "</textarea>" +
            button("record", "Save my words", "", "primary")
          : mode === "share"
            ? '<p class="field-action">Say your answer aloud or show it on paper. Then save this step in your journal.</p>' +
              button("share", "I shared my answer", "", "primary")
            : "")
    );
  }
  if (step.type === "build") {
    const n = d.count || 0;
    const specific = {
      water: "Each dot stands for one drop. Tap Place one fresh drop to mark a dot. Check your model when the fresh drops are marked.",
      crew: "Each tile is one board for signs. Tap Place one board for each board left after building the ramp. Then check your model.",
    }[mission.id];
    return (
      (specific ? '<p class="field-action">' + specific + '</p>' : "") +
      '<div class="model-land"><img class="model-pip" src="./viky-and-kiwi.webp" alt=""><div class="model-tray">' +
      meter(step, n) +
      '<p class="quantity">' +
      n +
      " × " +
      esc(step.unit) +
      "</p>" +
      button("more", "Place one " + step.unit, "", "primary", n >= step.max ? "disabled" : "") +
      '</div></div><div class="controls">' +
      button("less", "Undo one", "", "", n === 0 ? "disabled" : "") +
      button("check-build", "Check my model", "", "primary") +
      "</div>"
    );
  }
  return (
    '<div class="instrument-land"><div class="instrument-station">' +
    instrumentView(step, d) +
    "</div></div>"
  );
}
function missionPracticeKey(index) {
  if (isOpener(mission, index) || (mission.id === "debug" && index < 2)) return mission.id;
  if (mission.id === "matter" && index === 1) return "tray";
}
function workedExample(step, index) {
  const practiceKey = missionPracticeKey(index);
  if (practiceKey) return openingPracticeView(practiceKey, demo);
  if (isInvestigation(mission, step, index)) return investigationPracticeView(mission.id, index, demo);
  if (mission.id === "rhythm" && index === 2) return swapExample(demo.swapped);
  return practiceView(step.type, demo);
}
function lesson(r) {
  const i = Math.min(r.index, mission.steps.length);
  if (i === mission.steps.length) {
    const course = missions.filter((m) => m.subject === mission.subject && m.id !== mission.id);
    const next = course.find((m) => !data().missions[m.id]?.finished);
    return (
      '<div class="finish star-arrival"><img alt="" src="./star.svg"><h2 id="step-title" tabindex="-1">Expedition complete</h2><p>One mission star earned. Your work is saved for ' +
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
  const opener = isOpener(mission, i),
    d = r.draft[i] || {},
    answered = r.answers[i] && !d.revising;
  const title = opener ? openers[mission.id] : step.prompt;
  const trail = !opener && ["choose", "order"].includes(step.type);
  const sourceFirst =
    !opener && mission.id !== "rhythm" &&
    !(mission.id === "matter" && i === 1) &&
    (mission.id === "book" || (!trail && step.type !== "record"));
  const notes = fieldSource(
    fieldNoteFor(mission, i),
    sourcePage,
    sourceOpen ?? ((mission.id === "book" && i === 0) || step.type === "build"),
  );
  return (
    '<h1 id="step-title" tabindex="-1">' +
    esc(title) +
    "</h1>" +
    (!answered ? missionPurpose(mission) : "") +
    (sourceFirst && !answered ? notes : "") +
    workControls(step, r, i) +
    '<p class="response" id="feedback">' +
    esc(answered ? "" : message) +
    "</p>" +
    (answered
      ? ""
      : '<div class="controls secondary">' +
        button("hint", "Give me a clue") +
        (i ? button("previous", "‹ Previous step") : "") +
        "</div>" +
        '<details class="demo-drawer" ' +
        (demoOpen ? "open" : "") +
        "><summary>Show me how</summary>" +
        workedExample(step, i) +
        button("leave-example", "Back to my mission", "", "demo-return") +
        "</details>") +
    (!sourceFirst && !answered && !trail ? notes : "")
  );
}
function play() {
  const r = row(),
    s = subjects[mission.subject],
    boat = mission.id === "dock";
  const count = boat
    ? boatState(r).phase >= 2
      ? "Guardian chart"
      : "First crossing"
    : "Mission · " + Math.min(r.index + 1, mission.steps.length) + " / " + mission.steps.length;
  return (
    controlsBar(mission.subject, s, mission.title, count) +
    '<section class="paper stage flight-panel">' +
    (boat ? boatScreen(r, data(), missionPurpose(mission)) : lesson(r)) +
    "</section>" +
    campFooter(mission.subject)
  );
}
function campFooter(key) {
  return (
    '<div class="access game-access">' +
    link("Rest at camp", url("subject", key)) +
    "</div>"
  );
}
function getGuardianRow() {
  return practiceBattle ? rehearsal : progress(data(), guardianKey(guardian));
}
function canMeet() {
  return practiceBattle || gateOpen(routeMissions(guardian), data(), guardian);
}
function guardianPage() {
  const g = guardianInfo[guardian],
    r = getGuardianRow(),
    home = url("subject", guardian);
  return (
    controlsBar(
      guardian,
      subjects[guardian],
      g.name,
      practiceBattle ? "Practice battle" : "Guardian gate",
    ) +
    (canMeet()
      ? '<section class="battle-frame"><aside class="battle-companion">' +
        guardianPortrait(guardian) +
        "<div><span>Guardian</span><h2>" +
        esc(g.name) +
        '</h2></div></aside><section class="paper stage flight-panel">' +
        guardianView(guardian, r, practiceBattle) +
        (practiceBattle && r.finished ? button("reset-rehearsal", "Play again", "", "primary") : "") +
        "</section></section>"
      : '<section class="paper stage"><h1 id="step-title">The guardian gate</h1><p>Finish two missions in this world to earn your entry stars.</p>' +
        link("Back to the map", home, "primary") +
        " " +
        link("Try a practice battle", url("guardian", guardian) + "&practice=1") +
        "</section>") +
    campFooter(guardian)
  );
}
function render(focus = false) {
  const st = data();
  document.body.classList.toggle("quiet", !!st.quiet);
  if (worldKey) {
    main.className = "guide shell " + (mission || guardian ? "expedition" : "field-world");
    main.style.setProperty(
      "--scene",
      "url(" + new URL(locations[worldKey].sky + ".webp", import.meta.url).href + ")",
    );
    const top = document.querySelector(".atlas-brand");
    if (top && !top.dataset.game) {
      top.dataset.game = "true";
      top.innerHTML = '<span class="brand-mark" aria-hidden="true">✦</span>Adventure Atlas';
    }
  }
  if (fieldGame && (!guardian || canMeet())) {
    if(fieldSession?.who!==who){
      fieldSession?.destroy();
      fieldSession=fieldHost.mountWorkshop(main,who,fieldGame,studioKey,practiceBattle,emit,worldKey);
    }else fieldSession.refresh();
    document.title=fieldGame.title+" · Adventure Atlas";
  } else if (crane) {
    if (craneSession?.who !== who) {
      craneSession?.destroy();
      craneSession = crane.mountCrane(main, who, emit);
    } else craneSession.refresh();
  } else if (harbor) {
    if (harborSession?.who !== who) {
      harborSession?.destroy();
      harborSession = harbor.mountHarborMission(main, mission, subjects[worldKey], who, emit);
    }
  } else if (mission) {
    main.innerHTML = play();
    document.title = mission.title + " · Adventure Atlas";
  } else if (guardian) {
    fieldSession?.destroy();fieldSession=null;
    main.innerHTML = guardianPage();
    document.title = guardianInfo[guardian].name + " · Guardian challenge";
  } else if (subject) {
    main.innerHTML = subjectPage();
    document.title = subject.place + " · Adventure Atlas";
  } else if (params.has("family")) {
    main.innerHTML = family();
    document.title = "Family journal · Adventure Atlas";
  } else main.innerHTML = panel("Find your adventure", link("Return to all topics", "./"));
  const inlineRetry = main.querySelector("[data-trail-feedback]");
  const generalFeedback = main.querySelector("#feedback");
  if (inlineRetry && generalFeedback && inlineRetry.textContent.trim() === generalFeedback.textContent.trim())
    generalFeedback.hidden = true;
  if (!canSave() && !main.querySelector("[data-storage-notice]"))
    main.insertAdjacentHTML(
      "beforeend",
      '<p data-storage-notice role="status">Browser storage is unavailable. This visit will last while this page stays open.</p>',
    );
  const boss =
    (guardian && canMeet() && !getGuardianRow().finished) ||
    (mission?.id === "dock" && [2, 3].includes(boatState(row()).phase));
  musicScene(boss ? "boss" : "adventure");
  if (focus) main.querySelector("#step-title,h2,h1")?.focus({ preventScroll: true });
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
  const commit = (answer) => {
    save((p) => {
      p.answers[i] = answer;
      if (p.draft[i]) delete p.draft[i].revising;
      p.review = "";
    }, true);
    return true;
  };
  const hint = (txt) => {
    message = txt;
    save((p) => {
      p.hints[i] = true;
    }, true);
  };
  if (act === "leave-example") {
    demoOpen = false;
    return;
  }
  if (act.startsWith("demo-")) {
    if (act === "demo-swap-counts") {
      demo = { swapped: !demo.swapped };
      demoOpen = true;
      return;
    }
    if (act === "demo-cue" && mission.id === "rhythm") playNotes(["Bell", "Rest"], { explicit: true, strip: "demo-cue", action: act });
    if (act === "demo-beat" && val !== "Rest") playNotes([val]);
    if (act === "demo-listen") playNotes(demo.beats || [], { explicit: true, strip: "demo-echo", action: act });
    const practiceKey = missionPracticeKey(i);
    if (practiceKey) demo = openingPracticeMove(practiceKey, demo, act, val);
    else if (isInvestigation(mission, step, i)) demo = investigationPracticeMove(mission.id, i, demo, act, val);
    else demo = practiceMove(step.type, demo, act, val);
    demoOpen = true;
    return;
  }
  if (act === "source-prev" || act === "source-next") {
    sourcePage = Math.max(0, sourcePage + (act === "source-next" ? 1 : -1));
    sourceOpen = true;
    return;
  }
  if (act === "note-mode") {
    if (["share", "draw", "write"].includes(val))
      save((p) => {
        p.draft[i] = { ...draft, mode: val };
      });
    return;
  }
  if (act === "ink-undo") {
    save((p) => {
      p.draft[i] = { ...draft, strokes: (draft.strokes || []).slice(0, -1) };
    });
    return;
  }
  if (act === "ink-save" && draft.strokes?.length) {
    return commit({ type: "record", strokes: draft.strokes, text: draft.text || "" });
  }
  if (act === "next" || act === "previous") {
    demoOpen = false;
    demo = {};
    sourcePage = 0;
    sourceOpen = null;
  }
  if (mission.id === "rhythm" && i === 2 && act.startsWith("dock-")) {
    const move = dockingMove(draft, r.answers[1], act, val);
    if (move.notes) playNotes(move.notes, { strip: move.strip, explicit: act !== "dock-arrive", action: act });
    if (move.answer) return commit(move.answer);
    if (move.hint) hint(move.hint);
    if (move.draft) save(p => { p.draft[i] = { ...draft, ...move.draft }; });
    return;
  }
  if (isOpener(mission, i) || act.startsWith("maker-transfer-") || act.startsWith("trail-")) {
    const move = isOpener(mission, i)
      ? firstMove(mission.id, draft, act, val)
      : mission.id === "matter" && i === 1
        ? transferMove(draft, act, val)
        : trailMove(mission, step, i, draft, act, val);
    if (Object.keys(move).length) {
      if (move.notes) {
        const strip = act === "maker-hear" ? "cue" : ["maker-play", "maker-send"].includes(act) ? "mine" : undefined;
        playNotes(move.notes, { strip, explicit: act === "maker-hear" || act === "maker-play", action: act });
      }
      if (move.draft || move.answer || move.hint)
        save((p) => {
          if (move.draft) p.draft[i] = { ...draft, ...move.draft };
          if (move.answer) {
            p.answers[i] = move.answer;
            if (p.draft[i]) delete p.draft[i].revising;
            p.review = "";
          }
          if (move.hint) p.hints[i] = true;
        }, true);
      message = move.hint || move.message || "";
      return Boolean(move.answer);
    }
  }
  if (["plot", "experiment", "compose"].includes(step.type)) {
    if (act === "listen") {
      playNotes(draft.beats || [], { explicit: true, strip: "composition", action: act });
      message = "Your signal: " + beatNames(draft.beats || []);
      return;
    }
    const move = instrumentMove(step, draft, act, val);
    if (move.answer) {
      if (move.answer.type === "compose") playNotes(move.answer.beats, { strip: "composition" });
      return commit(move.answer);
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
    case "check-build": {
      const count = draft.count || 0;
      const needsMore = count < step.goal;
      if (count === step.goal) return commit({ type: "build", count });
      else if (mission.id === "water") {
        const retry = needsMore ? "Place another fresh drop." : "Use Undo one to return a drop.";
        hint(`You marked ${count} of the 100 drops. The field note tells how many are fresh. ${retry}`);
      } else if (mission.id === "crew") {
        const retry = needsMore ? "Place another board for signs." : "Use Undo one to leave enough for the ramp.";
        hint(`You set aside ${count} boards for signs. The ramp uses four of the six boards. ${retry}`);
      } else hint(needsMore ? "Your model needs more. Add one and compare again." : "Your model has extra pieces. Try removing one.");
      break;
    }
    case "record":
    case "share":
      if (!draft.text?.trim() && act === "record") {
        message = "Type your idea above, or choose Draw or Aloud or on paper.";
        break;
      }
      return commit({ type: "record", text: (draft.text || "").trim(), shared: act === "share" });
    case "next":
      if (r.answers[i])
        save((p) => {
          p.index = i + 1;
          if (p.index === mission.steps.length) p.finished = true;
        });
      break;
    case "redo":
      save((p) => {
        const freshExperiment = i === 0 && ["matter", "curator"].includes(mission.id);
        p.draft[i] = { ...(freshExperiment ? {} : p.draft[i]), revising: true };
      });
      break;
    case "previous":
      save((p) => {
        p.index = Math.max(0, i - 1);
      });
      break;
    case "hint":
      if (isOpener(mission, i)) hint(openingHints[mission.id]);
      else if (mission.id === "rhythm" && i === 2) hint("Find the rest in your arrival call. Tap it, then tap the beat where the lookout calls.");
      else if (step.type === "compose") hint("Count your quiet beats. Can the lookout hear one gap? Can the rowers tell two instrument sounds apart?");
      else if (step.type === "order") {
        const next = step.sequence.findIndex((piece, j) => piece !== draft.seq?.[j]);
        if (next === -1) hint("Your pieces are in place. Use the send button below the route.");
        else if (next === 0) hint("Find the piece that has to happen first. Open a field clue for help.");
        else hint("You placed “" + step.sequence[next - 1] + "”. Look for what comes immediately after it.");
      } else if (step.type === "record") hint(step.starter);
      else hint(fieldNoteFor(mission, i));
      break;
  }
}
function activate(act, val = "") {
  stopNotes();
  if (act === "replay-outcome") {
    const scene = main.querySelector("[data-outcome]");
    if (mission?.id === "rhythm" && scene) {
      const r = row(), answer = r.answers[r.index];
      const notes = r.index === 0 ? notesFor(answer?.seq ?? mission.steps[0].sequence)
        : r.index === 1 ? savedCall(answer) : answer?.arrival;
      const strips = ["mine", "composition", "return"];
      if (notes?.length) playNotes(notes, { explicit: true, strip: strips[r.index], action: act });
    }
    animateOutcome(scene);
    return;
  }
  let earned = false;
  message = "";
  const previousPip = main.querySelector(".investigator-pip")?.style.left;
  const oldTitle = main.querySelector("#step-title")?.textContent;
  demoOpen = main.querySelector(".demo-drawer")?.open || false;
  sourceOpen = main.querySelector("[data-source]")?.open ?? null;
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
  else if (guardian && canMeet()) {
    if (act === "reset-rehearsal" && practiceBattle) rehearsal = {};
    else {
      const move = guardianMove(guardian, getGuardianRow(), act, val);
      earned = move.finished === true;
      if (move.notes) playNotes(move.notes, {
        strip: act === "guardian-listen" ? "guardian" : undefined,
        explicit: act === "guardian-listen",
        action: act,
      });
      if (move.draft || move.finished) {
        const apply = (p) => {
          if (move.draft) p.guardian = move.draft;
          if (move.finished) p.finished = true;
        };
        if (practiceBattle) apply(rehearsal);
        else updateMission(who, guardianKey(guardian), apply, true);
      }
      message = move.message || "";
    }
  } else if (mission?.id === "dock") {
    const old = boatState(row()).site;
    change(who, (s) => {
      const p = progress(s, "dock");
      const before = boatState(p).phase;
      if (moveBoat(p, act, val)) visit(s);
      earned = before === 3 && boatState(p).phase === 4;
      s.missions.dock = p;
    });
    if (act === "ring") playNotes(["Bell", "Bell"], { explicit: true, action: act });
    if (act === "land") main.dataset.oldSite = String(old ?? 1);
  } else if (mission) earned = lessonAction(act, val) === true;
  render();
  if (earned) {
    const scene = main.querySelector("[data-outcome]");
    scene?.querySelector(".outcome-caption")?.focus({ preventScroll: true });
    animateOutcome(scene);
    const detail = main.querySelector(".outcome-result .success p")?.textContent ||
      scene?.querySelector(".outcome-caption")?.textContent;
    emit(detail || "");
    return;
  }
  if (
    act === "clue-inspect" &&
    mission?.id === "dispatch" &&
    !data().quiet &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    const pip = main.querySelector(".investigator-pip");
    if (pip && previousPip)
      pip.animate([{ left: previousPip }, { left: pip.style.left }], { duration: 370, easing: "ease-out" });
  }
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
    const nextControl = {
      "maker-pad": main.querySelector('[data-act="maker-pad"]:not(:disabled)') ? null : '[data-act="maker-send"]',
      "leave-example": ".demo-drawer summary",
      "trail-place": '[data-act="trail-deliver"]',
      "clue-inspect": '[data-act="clue-pin"],[data-act="clue-label"]',
      "maker-load": '[data-act="maker-predict"]',
      "maker-predict": '[data-act="maker-swirl"]',
      "maker-swirl": '[data-act="maker-read"]',
      "maker-read": '[data-act="maker-log"]',
      "maker-transfer-pour": '[data-act="maker-transfer-load"]',
      "note-mode": val === "write" ? "#work" : val === "draw" ? "[data-pad]" : '[data-act="share"]',
    }[act];
    const enabledNext = nextControl ? main.querySelector(nextControl) : null;
    const target =
      (enabledNext && !enabledNext.disabled ? enabledNext : null) ??
      choices.find((el) => el.dataset.act === act && el.dataset.val === val && !el.disabled) ??
      (demoOpen ? main.querySelector(".demo-drawer button:not(:disabled),.demo-drawer summary") : null) ??
      main.querySelector(".stage .primary:not(:disabled),.stage button:not(:disabled)") ??
      main.querySelector("#step-title");
    target?.focus({ preventScroll: true });
  }
  if(mission?.id==="dock"){
    const b=boatState(row()),map=main.querySelector(".river-chart");
    const next=b.phase===0?(b.site==null?"boat-model":"guide"):b.phase===1?(b.site===1?"guardian":b.layer==="land"?"layer":"land"):b.phase===2?(b.site==null?"land":!b.land?"pin-land":!b.community?"pin-community":"explain"):b.phase===3?(b.approach?"boat-board":"boat-path"):"boat-next";
    const controls=main.querySelectorAll('[data-act="'+next+'"]:not([aria-pressed=true])');
    controls.forEach(n=>n.classList.add("wf-turn"));
    const el=controls[0];
    if(el){
      el.focus({preventScroll:true});
      const feedback=main.querySelector("#boat-feedback");
      const zone=b.phase===2&&b.site!=null?main.querySelector(".bh-ticket"):el.closest("fieldset,.controls")||el;
      const a=(map||feedback||zone).getBoundingClientRect(),z=zone.getBoundingClientRect();
      if(z.bottom>innerHeight-8||z.top<0)zone.scrollIntoView({block:"nearest",behavior:"instant"});
      else if(map&&a.top<0&&z.bottom-a.top<innerHeight-8)map.scrollIntoView({block:"start",behavior:"instant"});
    }
  }
  const feedback =
    message || main.querySelector("#boat-feedback,.success,.pg-feedback,.gg-feedback")?.innerText;
  emit(feedback || "");
}
main.addEventListener("click", (e) => {
  const landing=e.target.closest("[data-dock-target]");
  if(landing){activate("land",landing.dataset.dockTarget);return}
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
bindSketch(main, (path) => {
  if (!mission) return;
  save((p) => {
    const i = p.index,
      d = p.draft[i] || {};
    p.draft[i] = { ...d, strokes: [...(d.strokes || []), path].slice(-48) };
  }, true);
  for (const name of ["ink-undo", "ink-save"]) {
    const btn = main.querySelector('[data-act="' + name + '"]');
    if (btn) btn.disabled = false;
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
window.addEventListener("pagehide", () => {
  stopNotes();
  fieldSession?.destroy();
  fieldSession=undefined;
  harborSession?.destroy();
  harborSession = undefined;
  craneSession?.destroy();
  craneSession = undefined;
});
function rememberArrival() {
  who = explorer();
  if (mission) rememberCheckpoint(who, worldKey, mission.id);
  else if (guardian && !practiceBattle && canMeet()) rememberCheckpoint(who, worldKey, guardianKey(guardian));
}
window.addEventListener("pageshow", event => {
  if (!event.persisted) return;
  rememberArrival();
  render();
});
window.addEventListener("storage", (e) => {
  if (e.key?.startsWith(storagePrefix) && !main.querySelector("textarea:focus")) {
    who = explorer();
    render();
  }
});
rememberArrival();
render();

const references=[sources[worldKey], mission?.source].filter(Boolean);
if(mission?.id==="trade")references.push(["National Park Service · Hopewell Culture Obsidian","https://www.nps.gov/articles/000/hopewell-culture-obsidian.htm"]);
if(fieldGame?.references)references.push(...fieldGame.references);
if(studioKey==="regions")references.push(["Natural Earth · map data","https://www.naturalearthdata.com/"],["USGS · Andes range map","https://pubs.usgs.gov/cp/49/report.pdf#page=61"]);
if(studioKey==="words")references.push(["RAE · muelle","https://dle.rae.es/muelle#2"],["RAE · mercado","https://dle.rae.es/mercado"]);
mountSiteMenu({mission,references:references.filter((entry,i,all)=>all.findIndex(other=>other[1]===entry[1])===i)});
