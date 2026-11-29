import { checkAnswer, gradeNumberAnswer } from "./engine.mjs?v=flight-1";
import { answerFormat, lessonFor } from "./lessons.mjs?v=cloud-clues-1";
import { fieldActions, fieldPractice, firstUnbalancedRow, landingsFor, mismatchHint, placeRune, tryFieldExample } from "./field-tools.mjs?v=flight-1";
import { campaignLevels, isComplete, isLevelOpen, isWorldOpen, nextQuest, restoreProgress, worlds } from "./campaign.mjs?v=sky-courier-1";
import { createFractionPractice, fractionPracticeMarkup, mountFractionPractice, stopFractionNarration } from "./fraction-practice.mjs?v=fraction-tiles-1";
import { getCrossing, createCrossingState, renderCrossing, moveCrossing, bindCrossingDrag } from "./crossings.mjs?v=sky-courier-1";
import { getCargo, createCargoState, renderCargo, moveCargo } from "./cargo.mjs?v=sky-courier-1";

const main = document.querySelector("main");
const starCount = document.querySelector("#star-count");
const live = document.querySelector("#announcement");
const storageKey = "number-quest-sky-islands-v2";
const icons = { clues: "?", trail: "↝", fractions: "½", sums: "+", equations: "=" };
const islandCount = worlds.reduce((count, world) => count + world.islands.length, 0);
const progress = readProgress();
let lastIsland;
try { lastIsland = localStorage.getItem("number-quest-last-island"); } catch {}
function unfinishedIsland() {
  return campaignLevels.find((level) => level.id === lastIsland && isLevelOpen(level, progress) && !isComplete(level, progress));
}
let mapWorld = worlds[unfinishedIsland()?.world] ?? worlds.filter((world) => isWorldOpen(world.index, progress)).at(-1);
let game = null;

function readProgress() {
  for (const key of [storageKey, "number-quest-sky-islands-v1"]) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && typeof saved === "object") return restoreProgress(saved, key !== storageKey);
    } catch {}
  }
  return restoreProgress();
}

function saveProgress() {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)); } catch {}
}

function safe(text) {
  return String(text ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function stars() {
  return campaignLevels.filter((level) => !level.isBoss && isComplete(level, progress)).length;
}

const practiceBoss = worlds[0].boss;

function wantsBossPractice() {
  const query = new URLSearchParams(location.search);
  return !query.has("island") && query.get("preview") === practiceBoss.id;
}

function islandUrl(level, fromBridge = false, practice = false) {
  const url = new URL(location.href);
  url.searchParams.delete("flight");
  url.searchParams.delete("preview");
  if (fromBridge) url.searchParams.set("flight", "first");
  if (level && !practice) url.searchParams.set("island", level.id);
  else url.searchParams.delete("island");
  if (practice) url.searchParams.set("preview", practiceBoss.id);
  return url;
}

function islandFromUrl() {
  if (wantsBossPractice()) return practiceBoss;
  const id = new URLSearchParams(location.search).get("island");
  return campaignLevels.find((level) => level.id === id && isLevelOpen(level, progress));
}

function openIsland(level, fromBridge = false, practice = false) {
  if (practice ? level !== practiceBoss : !isLevelOpen(level, progress)) return;
  const url = islandUrl(level, fromBridge, practice);
  if (game && history.state?.numberQuestMapBehind) {
    history.replaceState({ numberQuestMapBehind: true }, "", url);
  } else {
    history.pushState({ numberQuestMapBehind: true }, "", url);
  }
  start(level, fromBridge, practice);
}

function showMap() {
  if (!game) return;
  game = null;
  render(true);
}

function backToMap() {
  if (!game) return;
  if (history.state?.numberQuestMapBehind) history.back();
  else {
    history.replaceState(null, "", islandUrl());
    showMap();
  }
}

function start(level, fromBridge = false, practice = false) {
  const saved = progress[level.id];
  if (!practice) {
    mapWorld = worlds[level.world];
    lastIsland = level.id;
    try { localStorage.setItem("number-quest-last-island", lastIsland); } catch {}
  }
  game = { level, index: !practice && !fromBridge && saved < level.rounds.length ? saved : 0, reward: false, practiceBattle: practice };
  newRound();
  render(true);
}

function newRound() {
  Object.assign(game, {
    entry: "",
    match: { left: null, right: null },
    sum: [],
    bank: {},
    slot: null,
    showLesson: false,
    status: null
  });
  const round = currentRound();
  game.crossing = getCrossing(game.level.id, game.index);
  game.crossingState = game.crossing ? createCrossingState(game.crossing) : null;
  game.cargo = getCargo(game.level.id, game.index);
  game.cargoState = game.cargo ? createCargoState(game.cargo) : null;
  game.practice = round.practice ? createFractionPractice(round.practice) : null;
  if (round.kind === "bank") [game.slot] = slots(round);
}

function currentRound() {
  return game.level.rounds[game.index];
}

function slots(round) {
  const tokens = round.rows.flatMap(({ left, right }) => [...left, ...right]);
  return [...new Set(tokens.filter(isSlot).map((token) => token.slice(1)))];
}

function isSlot(token) {
  return typeof token === "string" && /^@[a-z]$/.test(token);
}

function renderMap() {
  const recent = unfinishedIsland();
  const ready = (recent?.world === mapWorld.index ? recent : null) ?? nextQuest(progress, mapWorld.index) ?? nextQuest(progress);
  const firstFlight = ready?.id === "clues" && !progress.clues;
  const buttonText = firstFlight ? "Fly with Pip" : ready ? `${ready.isBoss ? "Face" : "Explore"} ${ready.name}` : "Fly again";
  return `
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <h1 id="page-title" tabindex="-1">Sky <span>Islands</span></h1>
        <p>${firstFlight ? "Pip’s delivery route is missing a bridge. Can you get this fox across?" : ready ? `Pip’s next stop is ${safe(ready.name)}. Your last checkpoint is saved.` : "The sky gates are open. Choose an island for another flight."}</p>
        <button class="primary" type="button" data-action="start" data-level="${safe((ready ?? mapWorld.islands[0]).id)}">
          ${safe(buttonText)} <span aria-hidden="true">→</span>
        </button>
        ${progress.clues > 0 ? '<button type="button" class="hero-replay" data-action="replay-bridge">Replay the first flight</button>' : ""}
      </div>
      <img class="hero-pip" src="./pip.webp" alt="Pip, a fox courier with goggles and a skyboard">
    </section>
    <section class="map world-region world-${mapWorld.id}" aria-labelledby="map-title">
      <div class="map-title">
        <h2 id="map-title" tabindex="-1">World map</h2>
        <p>${progress.clues >= 3 ? 'First Flight badge earned · ' : ''}Five island stars open each guardian gate.</p>
      </div>
      <nav class="worlds" aria-label="Adventure worlds">${worlds.map(renderWorldChoice).join("")}</nav>
      <div class="world-heading">
        <div><h3>${safe(mapWorld.name)}</h3><p>${safe(mapWorld.description)}</p></div>
        <span class="world-count">${mapWorld.islands.filter((level) => isComplete(level, progress)).length} / ${mapWorld.islands.length} stars</span>
      </div>
      <div class="map-grid">${mapWorld.islands.map(renderIsland).join("")}</div>
      ${renderBossGate(mapWorld)}
      <p class="map-note">Progress saves on this device.</p>
      <details class="music-credits"><summary>Music credits</summary>
        <p><a href="https://opengameart.org/node/108343">The World At Your Door</a> and
        <a href="https://opengameart.org/node/116755">Showdown of Misdeeds</a>, composed by
        <a href="https://www.jshaw.co.uk/">Jonathan Shaw</a>. Licensed under
        <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Edited for looping and playback level.</p>
      </details>
    </section>`;
}

function renderWorldChoice(world) {
  const unlocked = isWorldOpen(world.index, progress);
  const cleared = isComplete(world.boss, progress);
  const detail = unlocked ? (cleared ? "Guardian defeated" : world.difficulty) : `Defeat ${worlds[world.index - 1].boss.name} to unlock`;
  return `<button class="world-choice world-${world.id}" type="button" data-action="world" data-world="${world.index}"
    ${mapWorld === world ? 'aria-current="step"' : ""} ${unlocked ? "" : "disabled"}>
    <span class="world-symbol" aria-hidden="true">${unlocked ? world.boss.emblem : "🔒"}</span>
    <span><strong>${safe(world.name)}</strong><small>${safe(detail)}</small></span>
  </button>`;
}

function renderBossGate(world) {
  const { boss } = world;
  const open = isLevelOpen(boss, progress);
  const cleared = isComplete(boss, progress);
  return `<section class="boss-gate" aria-labelledby="boss-gate-title">
    <div class="guardian-art" aria-hidden="true"></div>
    <div class="boss-gate-copy">
      <span class="boss-tag">${cleared ? "Guardian defeated" : "Boss challenge"}</span>
      <h3 id="boss-gate-title">${safe(boss.name)}</h3>
      <p>${open ? safe(boss.story) : "Finish all five islands in this world to open the guardian gate."}</p>
      <button class="primary boss-button" type="button" data-action="start" data-level="${boss.id}" ${open ? "" : "disabled"}>${cleared ? "Replay battle" : open ? `Face ${safe(boss.name)}` : "Gate locked"}</button>
      ${boss === practiceBoss ? '<button class="secondary practice-boss" type="button" data-action="practice-boss">Try a practice battle</button>' : ""}
    </div>
  </section>`;
}

function renderIsland(level) {
  const count = progress[level.id];
  const complete = count === level.rounds.length;
  const label = `${level.name}, ${level.skill}, ${count} of ${level.rounds.length} solved`;
  return `<button class="island-card ${safe(level.theme)}" type="button" data-action="start" data-level="${safe(level.id)}" aria-label="${safe(label)}">
    <span class="tile-art" aria-hidden="true">
      <span class="tile-icon">${icons[level.theme]}</span>
      ${complete ? '<span class="tile-star">★</span>' : ""}
    </span>
    <span class="tile-copy">
      <strong>${safe(level.name)}</strong>
      <small>${complete ? "Star found" : safe(level.skill)}</small>
      <span class="tile-meter" aria-hidden="true"><span style="width:${count / level.rounds.length * 100}%"></span></span>
    </span>
  </button>`;
}

const routeGoals = {
  clues: "Carry the sky mail", trail: "Hop across the pass", fractions: "Link the mirror lights",
  sums: "Power the grove", equations: "Open the rune vault"
};

function renderFieldScene(level, reached, total) {
  return `<aside class="route-scene field-${level.theme}" aria-label="${safe(level.name)} route">
    <div class="route-picture" aria-hidden="true"><img src="./pip.webp" alt="" style="--travel:${11 + 73 * reached / total}%"></div>
    <div class="route-caption"><span class="scene-label">Pip’s route</span><h2>${routeGoals[level.theme]}</h2>
      <div class="route-lights" aria-hidden="true">${level.rounds.map((_, i) => `<i class="${i < reached ? "lit" : ""}"></i>`).join("")}</div>
      <small>${reached} of ${total} stops reached</small>
    </div></aside>`;
}

function renderArena(level, world, reached) {
  const remaining = level.rounds.length - reached;
  return `<aside class="boss-arena" aria-label="${safe(level.name)} guardian">
    <div class="guardian-art" aria-hidden="true"></div><div class="boss-arena-copy">
      <p class="arena-kicker">${safe(world.name)} guardian</p><h2>${safe(level.name)}</h2>
      <p>${safe(level.story)}</p>
      <div class="shield-status" role="progressbar" aria-label="Guardian shields remaining"
        aria-valuemin="0" aria-valuemax="${level.rounds.length}" aria-valuenow="${remaining}">
        ${level.rounds.map((_, i) => `<span class="${i < reached ? "broken" : ""}${i === reached - 1 && game.status === "correct" ? " shield-hit" : ""}" aria-hidden="true"></span>`).join("")}</div>
      <p class="shield-label">${remaining ? `${remaining} shields left` : "Gate open"}</p></div></aside>`;
}

function renderFlight() {
  const solved = game.status === "correct";
  const boss = game.level.isBoss;
  const camp = !boss && game.index === 2;
  const nextLabel = boss ? "Challenge the next shield" : ["Cross the bridge", "Launch the glider", "Explore Cloud Clues"][game.index];
  return `<div class="flight-panel${solved ? " flight-solved" : ""}">
    ${renderCrossing(game.crossing, game.crossingState, solved)}
    ${solved ? `<div class="flight-continue">${camp ? '<div class="flight-badge"><strong>First Flight badge earned</strong><small>Your landing is saved.</small></div>' : ""}
      <button type="button" class="primary" data-action="next" id="next">${nextLabel} <span aria-hidden="true">→</span></button>
      ${camp ? '<button type="button" class="secondary" data-action="map">Rest at camp</button>' : ""}</div>` : ""}
    ${!solved && game.practice ? `<details class="tile-workshop"><summary>Play with extra tiles</summary><div class="lesson">${fractionPracticeMarkup}</div></details>` : ""}
  </div>`;
}

function renderPlay() {
  const { level, index, reward, status } = game;
  const world = worlds[level.world];
  const reached = Math.min(level.rounds.length, index + (status === "correct" || reward ? 1 : 0));
  const flight = !level.isBoss && !!game.crossing;
  const chapter = game.practiceBattle ? "Practice battle" : flight ? "First flight" : level.isBoss ? "Guardian trial" : "Island quest";
  const count = flight ? `${index + 1} / 3` : `${index + 1} / ${level.rounds.length}`;
  return `<div class="play expedition ${safe(level.theme)} world-${world.id}${level.isBoss ? " guardian-play" : ""}">
    <div class="expedition-bar"><button class="back" type="button" data-action="map"><span aria-hidden="true">←</span> Map</button>
      <span class="expedition-location">${safe(world.name)} <span aria-hidden="true">/</span> <strong>${safe(level.name)}</strong></span>
      <span class="expedition-counter">${reward ? (game.practiceBattle ? "Practice complete" : "Quest complete") : `${chapter} · ${count}`}</span>
      ${!reward && window.speechSynthesis && typeof SpeechSynthesisUtterance === "function" ? '<button class="read-mission" type="button" data-action="read-mission">Read aloud</button>' : ""}</div>
    <h1 class="sr-only" id="page-title" tabindex="-1">${safe(level.name)} · ${chapter}</h1>
    ${reward ? renderReward() : game.crossing && !level.isBoss ? renderFlight() :
      `<div class="quest-layout">${level.isBoss ? renderArena(level, world, reached) : renderFieldScene(level, reached, level.rounds.length)}
        ${game.crossing ? renderFlight() : game.cargo ? renderCargoJob() : renderRound(currentRound())}</div>`}
    </div>`;
}

function renderCargoJob() {
  const solved = game.status === "correct";
  return `<div class="puzzle-card">${renderCargo(game.cargo, game.cargoState, solved)}
    ${solved ? `<div class="actions"><button class="primary" type="button" data-action="next" id="next">${game.index === game.level.rounds.length - 1 ? "Collect star" : "Fly to the next stop"} →</button></div>` : ""}</div>`;
}

function recordSolved() {
  if (game.practiceBattle) return;
  const { level, index } = game;
  progress[level.id] = Math.max(progress[level.id], index + 1);
  saveProgress();
}

function playMove(move) {
  if (!game || game.status === "correct" || game.reward || !(game.crossing || game.cargo)) return;
  const result = game.crossing ? moveCrossing(game.crossing, game.crossingState, move) : moveCargo(game.cargo, game.cargoState, move);
  if (game.crossing) game.crossingState = result.state;
  else game.cargoState = result.state;
  if (result.solved) {
    game.status = "correct";
    recordSolved();
  }
  render(false, result.solved ? "#next" : result.focus);
  announce(result.message);
}

function renderReward() {
  const { level } = game;
  if (game.practiceBattle) return `<section class="puzzle-card reward" aria-labelledby="puzzle-title">
    <div class="reward-icon" aria-hidden="true">${level.emblem}</div>
    <h2 id="puzzle-title" tabindex="-1">You outsmarted Copperwing!</h2>
    <p>Four shields down. You’ve finished the practice battle. ${isLevelOpen(level, progress) ? "The guardian gate is open on your map." : "Collect five Sunrise Isles stars to challenge Copperwing in your adventure."}</p>
    <div class="actions"><button class="primary" type="button" data-action="map">Back to map</button>
    <button class="secondary" type="button" data-action="practice-boss">Practice again</button></div></section>`;
  const ready = nextQuest(progress, level.world);
  const unlocked = level.isBoss ? worlds[level.world + 1] : null;
  const lastBattle = level.isBoss && !unlocked;
  const title = lastBattle ? "You saved the Sky Islands!" : level.isBoss ? `${level.name} defeated!` : "You found a sky star!";
  const description = lastBattle ? "All three guardians are defeated. The Sky Islands can fly in peace again."
    : unlocked ? `The gate to ${unlocked.name} is open. Harder puzzles await!`
      : `You solved every puzzle on ${level.name}. ${stars()} of ${islandCount} sky stars are shining.`;
  return `<section class="puzzle-card reward" aria-labelledby="puzzle-title">
    <div class="reward-icon" aria-hidden="true">${level.isBoss ? level.emblem : "★"}</div>
    <h2 id="puzzle-title" tabindex="-1">${safe(title)}</h2>
    <p>${safe(description)}</p>
    <div class="actions">
      ${unlocked ? `<button class="primary" type="button" data-action="world" data-world="${unlocked.index}">Enter ${safe(unlocked.name)}</button>`
        : ready ? `<button class="primary" type="button" data-action="start" data-level="${safe(ready.id)}">${ready.isBoss ? "Face" : "Visit"} ${safe(ready.name)}</button>` : ""}
      <button class="${ready || unlocked ? "secondary" : "primary"}" type="button" data-action="map">Back to map</button>
    </div>
  </section>`;
}

function renderRound(round) {
  const solved = game.status === "correct";
  const teachingRound = round.format === "total";
  const action = fieldActions[round.kind];
  const landingChoices = round.kind === "trail" && landingsFor(round).length > 0;
  let content;
  switch (round.kind) {
    case "trail": content = renderTrail(round); break;
    case "match": content = renderMatch(round); break;
    case "sum": content = renderSum(round); break;
    case "bank": content = renderBank(round); break;
    default: content = renderEntry(round, false);
  }
  return `<form class="puzzle-card field-round field-${round.kind}${solved ? " field-complete" : ""}" id="puzzle-form" aria-labelledby="puzzle-title">
    <div class="puzzle-heading">
      <h2 class="prompt-long" id="puzzle-title" tabindex="-1">${safe(round.prompt)}</h2>
      ${teachingRound && !solved ? renderLessonButton() : ""}
    </div>
    ${teachingRound && !solved ? renderLesson(round) : ""}
    ${round.model ? renderModel(round.model) : ""}
    ${content}
    ${round.kind === "entry" || solved ? "" : renderRetry(round)}
    ${solved ? `<p class="feedback success"><strong>${safe(game.level.isBoss ? "Shield broken!" : action.success)}</strong> ${safe(round.explanation)}</p>` : ""}
    <div class="actions">
      ${solved
        ? `<button class="primary" type="button" data-action="next" id="next">${game.level.isBoss
          ? (game.index + 1 === game.level.rounds.length ? "Open the gate" : "Next trial")
          : game.index + 1 === game.level.rounds.length ? "Collect star" : action.next}</button>`
        : `${landingChoices ? "" : `<button class="primary" type="submit" id="check" ${hasAnswer(round) ? "" : "disabled"}>${safe(action.act)}</button>`}
          ${teachingRound ? "" : renderLessonButton()}
          ${["match", "sum", "bank"].includes(round.kind) ? '<button class="text-action" type="button" data-action="clear">Clear</button>' : ""}`}
    </div>
    ${solved || teachingRound ? "" : renderLesson(round)}
  </form>`;
}

function renderLessonButton() {
  return `<button class="secondary" type="button" data-action="lesson" aria-expanded="${game.showLesson}" aria-controls="puzzle-lesson">${lessonButtonLabel()}</button>`;
}

function lessonButtonLabel() {
  if (!game.showLesson) return "Show me how";
  return game.practice ? "Hide tiles" : "Hide example";
}

function renderModel({ strips, caption }) {
  return `<figure class="strip-model">
    <div class="strip-rows" aria-hidden="true">${strips.map(([n, d]) => `
      <span class="strip-row">${n}/${d}${renderFraction({ style: "bar", n, d })}</span>`).join("")}</div>
    <figcaption>${safe(caption)}</figcaption>
  </figure>`;
}

function renderLesson(round) {
  if (round.practice) return `<section class="lesson" id="puzzle-lesson" aria-labelledby="lesson-title" ${game.showLesson ? "" : "hidden"}>
    <h3 id="lesson-title">Try it with tiles</h3>
    ${fractionPracticeMarkup}
  </section>`;
  const lesson = lessonFor(round, game.index);
  const demo = fieldPractice(round.kind);
  const back = '<button type="button" class="secondary field-return" data-action="lesson-return">Back to my challenge</button>';
  if (demo) return `<section class="lesson" id="puzzle-lesson" aria-labelledby="lesson-title" ${game.showLesson ? "" : "hidden"}>${demo}${back}</section>`;
  return `<section class="lesson" id="puzzle-lesson" aria-labelledby="lesson-title" ${game.showLesson ? "" : "hidden"}>
    <h3 id="lesson-title">${safe(lesson.title)}</h3>
    <p class="lesson-example"><strong>Worked example</strong> ${safe(lesson.example)}</p>
    ${lesson.bars ? `<div class="lesson-bars" aria-hidden="true">
      ${lesson.bars.map(([n, d], index) => `${["", "+", "="][index]}${renderFraction({ style: "bar", n, d })}`).join("")}
    </div>` : ""}
    <p>${safe(lesson.steps[0])}</p>
    <details class="field-steps"><summary>Walk through the rest</summary><ol start="2">${lesson.steps.slice(1).map((step) => `<li>${safe(step)}</li>`).join("")}</ol></details>
    ${back}
  </section>`;
}

function renderEntry(round, trail) {
  const retry = trail ? "" : renderRetry(round);
  const label = round.format === "total" ? "Type just the total" : trail ? "Next stepping stone" : "Your answer";
  return `<div class="entry-group">
    <label class="entry-label" for="entry">${label}</label>
    <p class="answer-format" id="answer-format">${safe(answerFormat(round, game.index))}</p>
    <div class="entry-line">
      ${round.equation ? `<span class="entry-equation" aria-hidden="true">${safe(round.equation)} =</span>` : ""}
    <input class="entry" id="entry" name="answer" type="text" value="${safe(game.entry)}" autocomplete="off" spellcheck="false"
      aria-describedby="answer-format${retry ? " answer-retry" : ""}" ${game.status === "invalid" ? 'aria-invalid="true"' : ""}
      ${game.status === "correct" ? "readonly" : ""}>
    </div>
    ${retry}
  </div>`;
}

function retryMessage(round) {
  if (game.status === "invalid") return answerFormat(round, game.index);
  if (game.status === "incorrect") return mismatchHint(round, game);
  return "";
}

function renderRetry(round) {
  const message = retryMessage(round);
  if (!message) return "";
  const heading = game.status === "invalid" ? "Check the format." : "Try this.";
  return `<p class="feedback retry" id="answer-retry"><strong>${heading}</strong> ${safe(message)}</p>`;
}

function renderTrail(round) {
  const choices = landingsFor(round);
  const solved = game.status === "correct";
  const typed = game.trailAttempt?.round === round && game.trailAttempt.typed;
  const board = `<div class="trail-board" aria-label="Apply the operation to the current value">
    <span class="trail-stone">${safe(round.current)}<small>Start here</small></span>
    <span class="trail-operation">${safe(round.operation)}</span><span aria-hidden="true" class="trail-operation">=</span>
    <span class="trail-stone trail-next">${game.status === "correct" ? safe(round.answer) : "?"}<small>Next stone</small></span>
  </div>`;
  if (!choices.length) return board + renderEntry(round, true);
  if (solved) return board;
  return `${board}<fieldset class="landing-choices"><legend>Tap the stone to land on.</legend>
    <div class="landing-options">${choices.map((value, index) => `<button class="landing-choice" data-action="land" data-landing="${index}" type="button" aria-label="Land on ${safe(value)}">${safe(String(value).replace("-", "−"))}</button>`).join("")}</div>
    </fieldset><details class="trail-write" ${typed ? "open" : ""}><summary>Write my own number</summary>
    ${renderEntry(round, true)}<button class="primary" type="submit" id="check" ${hasAnswer(round) ? "" : "disabled"}>${fieldActions.trail.act}</button></details>`;
}

function renderMatch(round) {
  const instructions = game.match.left && game.match.right ? "Link the mirrors, or change your pick."
    : game.match.left ? "Find the same amount in the right mirror."
    : game.match.right ? "Find the same amount in the left mirror." : "Pick a mirror on each side that shows the same amount.";
  return `${game.status === "correct" ? "" : `<p class="puzzle-instruction">${instructions}</p>`}
    <div class="choice-columns">${["left", "right"].map((side) => `<fieldset class="choice-group">
      <legend>${side === "left" ? "Left mirror" : "Right mirror"}</legend>
      ${round[side].map((card) => `<button class="option fraction-option" type="button" data-action="match" data-side="${side}" data-card="${safe(card.id)}"
        aria-label="${safe(cardDescription(card))}" aria-pressed="${game.match[side] === card.id}" ${game.status === "correct" ? "disabled" : ""}>${renderFraction(card)}</button>`).join("")}
    </fieldset>`).join("")}</div>${renderMirrorLengths(round)}`;
}

function renderMirrorLengths(round) {
  if (game.status !== "incorrect" && game.status !== "correct") return "";
  const cards = ["left", "right"].map((side) => round[side].find((card) => card.id === game.match[side]));
  const wholeCount = Math.max(...cards.map((card) => Math.ceil(card.n / card.d)));
  return `<figure class="mirror-measure"><figcaption>${wholeCount === 1 ? "Both mirrors on one whole strip" : `Both mirrors on a ${wholeCount}-whole strip`}</figcaption>
    ${cards.map(({ n, d }) => `<div><b>${n}/${d}</b><span class="mirror-meter" aria-hidden="true"><i style="width:${100 * n / (d * wholeCount)}%"></i>${wholeCount === 2 ? '<em></em>' : ""}</span></div>`).join("")}
    </figure>`;
}

function cardDescription(card) {
  if (card.style === "words") return card.label;
  if (card.style === "fraction") return `${card.n} over ${card.d}`;
  const shape = card.style === "bar" ? "bar" : "circle";
  return `${shape} with ${card.n} of ${card.d} equal parts shaded`;
}

function renderFraction(card) {
  if (card.style === "words") return safe(card.label);
  if (card.style === "bar") return `<span aria-hidden="true" class="fraction-bar">${Array.from({ length: card.d }, (_, i) => `<i class="${i < card.n ? "filled" : ""}"></i>`).join("")}</span>`;
  if (card.style === "pie") {
    const section = 360 / card.d;
    const pie = `repeating-conic-gradient(#5a4387 0deg 1.35deg, transparent 1.35deg ${section}deg),conic-gradient(#a17aeb 0 ${section * card.n}deg,#fff 0)`;
    return `<span aria-hidden="true" class="fraction-pie" style="--pie:${pie}"></span>`;
  }
  return `<span aria-hidden="true" class="fraction"><span>${safe(card.n)}</span><span>${safe(card.d)}</span></span>`;
}

function renderSum(round) {
  const icons = ["+", game.status === "incorrect" ? "≠" : "="];
  const instructions = ["Pick a first number to fuel the beacon.", "Pick a second number to add.", "Now find their total on the board.", "Light the beacon, or tap a number again to remove it."];
  return `${game.status === "correct" ? "" : `<p class="puzzle-instruction">${instructions[game.sum.length]}</p>`}
    <div class="number-options">${round.options.map((number) => {
      const position = game.sum.indexOf(number);
      const label = position < 0 ? number : `${number}, ${["first addend", "second addend", "total"][position]}`;
      return `<button class="option number-option" type="button" data-action="sum" data-number="${number}" aria-label="${safe(label)}"
        aria-pressed="${position >= 0}" ${game.status === "correct" ? "disabled" : ""}>${number}</button>`;
    }).join("")}</div>
    <div class="sum-preview" aria-label="Your equation">
      ${[0, 1, 2].map((index) => `<span>${game.sum[index] ?? "?"}</span>${icons[index] ?? ""}`).join("")}
    </div>`;
}

function bankToken(token, row, index) {
  if (!isSlot(token)) return `<span>${safe(token)}</span>`;
  const id = token.slice(1);
  const digit = game.bank[id];
  return `<button class="slot" type="button" data-action="slot" data-slot="${id}" data-focus="${row}-${index}"
    aria-label="Rune ${id.toUpperCase()}, ${digit ?? "empty"}" aria-pressed="${game.slot === id}"
    ${game.status === "correct" ? "disabled" : ""}>${digit === undefined ? id.toUpperCase() : `<small>${id.toUpperCase()}</small>${digit}`}</button>`;
}

function renderBank(round) {
  const solved = game.status === "correct";
  const revise = game.status === "incorrect" ? firstUnbalancedRow(round, game.bank) : -1;
  return `${solved ? "" : '<p class="puzzle-instruction">Give each letter a digit. The same letter changes in every row.</p>'}
    <div class="equation-rows">${round.rows.map(({ left, right }, row) => `<div class="equation-row${revise === row ? " revise-row" : ""}">
      ${[...left, revise === row ? "≠" : "=", ...right].map((token, index) => bankToken(token, row, index)).join("")}
    </div>`).join("")}</div>
    ${solved ? "" : `<p class="bank-label">Pick a digit for ${safe(game.slot.toUpperCase())}</p>
    <div class="digit-bank">${round.bank.map((digit) => {
      const placed = Object.keys(game.bank).find((slot) => game.bank[slot] === digit);
      return `<button class="digit" type="button" data-action="digit" data-number="${digit}" aria-label="Place ${digit} in ${game.slot.toUpperCase()}${placed ? `, currently in ${placed.toUpperCase()}` : ""}">${digit}${placed ? `<small>in ${placed.toUpperCase()}</small>` : ""}</button>`;
    }).join("")}</div>`}`;
}

function hasAnswer(round) {
  if (round.kind === "match") return game.match.left !== null && game.match.right !== null;
  if (round.kind === "sum") return game.sum.length === 3;
  if (round.kind === "bank") return slots(round).every((slot) => game.bank[slot] !== undefined);
  return game.entry.trim() !== "";
}

function check(round, landingIndex = null) {
  const choice = { match: game.match, sum: game.sum, bank: game.bank };
  const typed = round.kind === "entry" || round.kind === "trail";
  game.status = typed ? gradeNumberAnswer(round, game.entry)
    : (checkAnswer(round, choice[round.kind]) ? "correct" : "incorrect");
  const correct = game.status === "correct";
  if (round.kind === "trail") game.trailAttempt = { round, typed: landingIndex === null };
  if (correct) recordSolved();
  const retryFocus = landingIndex !== null ? `[data-landing="${landingIndex}"]` : typed ? "#entry" : "#check";
  render(false, correct ? "#next" : retryFocus);
  const outcome = game.level.isBoss ? "Shield broken!" : fieldActions[round.kind].success;
  announce(correct ? `${outcome} ${round.explanation}` : retryMessage(round));
}

function render(move, focus = null) {
  stopFractionNarration();
  starCount.innerHTML = `<span aria-hidden="true">★</span> ${stars()} / ${islandCount} stars`;
  main.innerHTML = game ? renderPlay() : renderMap();
  const panel = main.querySelector("[data-fraction-practice]");
  if (panel) mountFractionPractice(panel, game.practice, (state) => { game.practice = state; });
  const flight = main.querySelector(".crossing");
  if (flight) bindCrossingDrag(flight, playMove);
  const scene = game?.level.isBoss && !game.reward ? "boss" : "adventure";
  if (document.body.dataset.scene !== scene) {
    document.body.dataset.scene = scene;
    document.dispatchEvent(new Event("number-quest:scene"));
  }
  if (move) {
    announce("");
    window.scrollTo(0, 0);
    main.querySelector(game?.reward ? "#puzzle-title" : "#page-title").focus({ preventScroll: true });
  } else if (focus) main.querySelector(focus)?.focus({ preventScroll: true });
}

function announce(message) {
  live.textContent = message;
}

function next() {
  if (new URL(location.href).searchParams.has("flight")) {
    history.replaceState(history.state, "", islandUrl(game.level));
  }
  if (game.index + 1 >= game.level.rounds.length) game.reward = true;
  else {
    game.index += 1;
    newRound();
  }
  render(true);
  if (!game.reward) main.querySelector("#puzzle-title").focus({ preventScroll: true });
}

main.addEventListener("submit", (event) => {
  event.preventDefault();
  if (game && !game.reward && game.status !== "correct" && hasAnswer(currentRound())) check(currentRound());
});

main.addEventListener("input", (event) => {
  if (event.target.id !== "entry" || !game || game.status === "correct") return;
  game.entry = event.target.value;
  main.querySelector("#check").disabled = !hasAnswer(currentRound());
  if (game.status === "incorrect" || game.status === "invalid") {
    game.status = null;
    main.querySelector(".retry")?.remove();
    event.target.setAttribute("aria-describedby", "answer-format");
    event.target.removeAttribute("aria-invalid");
    announce("");
  }
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, level, side, card, number, slot, focus, world: worldIndex } = button.dataset;
  if (action === "map") {
    backToMap();
    return;
  }
  if (action === "replay-bridge") {
    openIsland(worlds[0].islands[0], true);
    return;
  }
  if (action === "practice-boss") {
    openIsland(practiceBoss, false, true);
    return;
  }
  if (action === "start") {
    const choice = campaignLevels.find((item) => item.id === level);
    if (choice) openIsland(choice);
    return;
  }
  if (action === "world") {
    const choice = worlds[Number(worldIndex)];
    if (!choice || !isWorldOpen(choice.index, progress)) return;
    mapWorld = choice;
    if (game) backToMap();
    else render(false, "#map-title");
    return;
  }
  if (!game || game.reward) return;
  if (action === "crossing" || action === "cargo") {
    playMove(button.dataset.move);
    return;
  }
  if (action === "read-mission") {
    stopFractionNarration();
    const copy = ["#puzzle-title", ".cx-goal, .cargo-goal, .puzzle-instruction", ".cx-result, .cargo-feedback, .feedback", ".cx-hint:not([hidden]), .cargo-clue:not([hidden])"]
      .map((selector) => main.querySelector(selector)?.innerText).filter(Boolean).join(". ");
    const narration = new SpeechSynthesisUtterance(copy);
    narration.lang = "en-US";
    narration.rate = .92;
    window.speechSynthesis.speak(narration);
    return;
  }
  if (action === "lesson-return" && game.crossing) {
    const workshop = main.querySelector(".tile-workshop");
    workshop.open = false;
    stopFractionNarration();
    workshop.querySelector("summary").focus();
    return;
  }
  if (action === "next" && game.status === "correct") {
    next();
    return;
  }
  if (game.status === "correct") return;
  const round = currentRound();
  if (action === "field-example") {
    tryFieldExample(button);
    return;
  }
  if (action === "land" && round.kind === "trail") {
    const landingIndex = Number(button.dataset.landing);
    const landing = landingsFor(round)[landingIndex];
    if (landing !== undefined) {
      game.entry = String(landing);
      check(round, landingIndex);
    }
    return;
  }
  if (action === "lesson" || action === "lesson-return") {
    game.showLesson = action === "lesson" && !game.showLesson;
    const lesson = main.querySelector("#puzzle-lesson");
    const trigger = main.querySelector('[data-action="lesson"]');
    lesson.hidden = !game.showLesson;
    trigger.setAttribute("aria-expanded", String(game.showLesson));
    trigger.textContent = lessonButtonLabel();
    if (game.showLesson) {
      const heading = lesson.querySelector("h3");
      heading.tabIndex = -1;
      heading.focus();
    } else stopFractionNarration();
    if (action === "lesson-return") {
      const actions = { entry: "#entry", trail: '[data-action="land"], #entry', sum: '[data-action="sum"]',
        match: `[data-side="${game.match.left ? "right" : "left"}"]`, bank: `[data-slot="${game.slot}"]` };
      main.querySelector(actions[round.kind])?.focus();
    }
    return;
  }
  game.status = null;
  let target;
  if (action === "match") {
    game.match[side] = game.match[side] === card ? null : card;
    target = `[data-side="${side}"][data-card="${CSS.escape(card)}"]`;
  } else if (action === "sum") {
    const digit = Number(number);
    if (game.sum.includes(digit)) game.sum = game.sum.filter((value) => value !== digit);
    else if (game.sum.length < 3) game.sum.push(digit);
    else {
      announce("Tap a selected number to remove it, or tap Clear.");
      return;
    }
    target = `[data-number="${digit}"]`;
  } else if (action === "slot") {
    game.slot = slot;
    target = `[data-focus="${focus}"]`;
  } else if (action === "digit" && game.slot) {
    game.bank = placeRune(game.bank, game.slot, Number(number));
    const remaining = slots(round).find((key) => game.bank[key] === undefined);
    if (remaining !== undefined) game.slot = remaining;
    target = remaining === undefined ? "#check" : `[data-slot="${remaining}"]`;
  } else if (action === "clear") {
    game.match = { left: null, right: null };
    game.sum = [];
    game.bank = {};
    if (round.kind === "bank") [game.slot] = slots(round);
    target = '[data-action="clear"]';
  }
  render(false, target);
});

window.addEventListener("popstate", () => {
  const level = islandFromUrl();
  if (!level) showMap();
  else if (game?.level !== level || game.practiceBattle !== wantsBossPractice()) start(level, wantsFirstFlight(level), wantsBossPractice());
});

document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});

function wantsFirstFlight(level) {
  return level.id === "clues" && new URL(location.href).searchParams.get("flight") === "first";
}

const initialIsland = islandFromUrl();
if (initialIsland) {
  const fromBridge = wantsFirstFlight(initialIsland);
  const practice = wantsBossPractice();
  if (!history.state?.numberQuestMapBehind) {
    history.replaceState(null, "", islandUrl());
    openIsland(initialIsland, fromBridge, practice);
  } else start(initialIsland, fromBridge, practice);
} else {
  if (new URLSearchParams(location.search).has("island")) history.replaceState(null, "", islandUrl());
  render(false);
}
