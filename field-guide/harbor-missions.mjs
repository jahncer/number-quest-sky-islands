import { mountDispatch } from "../harbor/dispatch.mjs?v=atlas-whole-1";
import { mountFerry, recoverFerry } from "../harbor/ferry.mjs?v=atlas-whole-1";
import { cue } from "../harbor/cue.mjs";
import { change, load, progress, visit } from "./state.mjs?v=panel-1";
import { esc, link, url } from "./ui.mjs";

// Each item or delivery is independent. Keep discoveries earned in another tab or on an earlier play.
export function saveHarborProgress(row, mission, snapshot) {
  const reading = mission.harbor === "dispatch";
  const activeId = reading ? snapshot.caseId : snapshot.job;
  const previous = row.harbor;
  const stored = { ...snapshot };
  if (reading) {
    stored.cases = { ...snapshot.cases, ...previous?.cases };
    const current = previous?.cases?.[activeId];
    const incoming = snapshot.cases[activeId];
    const olderAttempt = current && (incoming.replays < current.replays ||
      (incoming.replays === current.replays && current.phase === "found" && incoming.phase !== "found"));
    if (!olderAttempt) {
      stored.cases[activeId] = { ...incoming, completion: current?.completion || incoming.completion, report: current?.report?.done ? current.report : incoming.report };
    }
  } else {
    stored.results = { ...snapshot.results, ...previous?.results };
  }
  row.harbor = stored;
  if(reading)for(const step of mission.steps){
    const report=stored.cases[step.id]?.report;
    if(report?.done){row.dispatchEvidence??={};row.dispatchEvidence[step.id]??={phrase:report.phrase,observed:[...report.observed],site:report.site,independent:report.wrong===0};}
  }
  row.index = mission.steps.findIndex(step => step.id === activeId);
  let newlyEarned = false;
  mission.steps.forEach((step, index) => {
    // Keep stars already in the journal. New case credits require sending an evidence-backed report.
    const mystery = reading ? stored.cases[step.id] : null;
    const result = reading ? mystery?.report?.done || mystery?.completion?.source==="previous-version" : stored.results[step.id];
    if (!result || row.answers[index]) return;
    row.answers[index] = { type: "harbor", unit: step.id };
    newlyEarned = true;
  });
  row.finished ||= mission.steps.every((_, index) => Boolean(row.answers[index]));
  return newlyEarned;
}

export function mountHarborMission(main, mission, subject, who, announce) {
  const reading = mission.harbor === "dispatch";
  const map = url("subject", mission.subject);
  const back = "Back to " + subject.place;
  main.innerHTML = '<div class="expedition-bar harbor-heading"><img class="mission-crew" src="./viky-and-kiwi.webp" alt="Viky and her kitten Kiwi">' + link("← " + back, map, "back") +
    '<h1 id="harbor-title" tabindex="-1"></h1></div><div class="harbor-mission"></div>';
  const heading = main.querySelector("#harbor-title");
  const setTitle = title => {
    heading.textContent = title;
    document.title = title + " · Adventure Atlas";
  };
  setTitle(mission.title);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const open = reading ? mountDispatch : mountFerry;
  let lastSnapshot;
  const game = open(main.querySelector(".harbor-mission"), {
    caseId: new URL(location.href).searchParams.get("case"),
    load() {
      const saved = progress(load(who), mission.id).harbor;
      lastSnapshot = JSON.stringify(reading ? saved : recoverFerry(saved));
      return saved;
    },
    save(snapshot) {
      const serialized = JSON.stringify(snapshot);
      if (serialized === lastSnapshot) return;
      lastSnapshot = serialized;
      change(who, state => {
        const row = progress(state, mission.id);
        if (saveHarborProgress(row, mission, snapshot)) visit(state);
        state.missions[mission.id] = row;
      });
    },
    setTitle,
    onCaseChange(id) {
      const next = new URL(location.href);
      next.searchParams.set("case", id);
      history.replaceState(history.state, "", next);
    },
    cue, announce,
    quiet: () => reduced.matches || document.body.classList.contains("quiet"),
    finishLabel: back,
    completedMessage: (reading ? "Both couriers received your evidence!" : "Both deliveries made!") +
      " Your " + subject.place + " star is saved.",
    finish: () => location.assign(map),
  });
  const updateSettings = () => game.settingsChanged();
  reduced.addEventListener("change", updateSettings);
  return {
    who,
    destroy() {
      reduced.removeEventListener("change", updateSettings);
      game.destroy();
    },
  };
}
