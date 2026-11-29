import { checkAnswer } from "./engine.mjs?v=worlds-1";
import { answerFormat, lessonFor } from "./lessons.mjs?v=worlds-1";
import { campaignLevels, isComplete, isLevelOpen, isWorldOpen, nextQuest, worlds } from "./campaign.mjs";

const main = document.querySelector("main");
const starCount = document.querySelector("#star-count");
const live = document.querySelector("#announcement");
const storageKey = "number-quest-sky-islands-v1";
const icons = { clues: "?", trail: "↝", fractions: "½", sums: "+", equations: "=" };
const islandCount = worlds.reduce((count, world) => count + world.islands.length, 0);
const progress = readProgress();
let mapWorld = worlds.filter((world) => isWorldOpen(world.index, progress)).at(-1);
let game = null;

function readProgress() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  return Object.fromEntries(campaignLevels.map((level) => {
    const count = saved?.[level.id];
    return [level.id, Number.isInteger(count) ? Math.max(0, Math.min(count, level.rounds.length)) : 0];
  }));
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

function islandUrl(level) {
  const url = new URL(location.href);
  if (level) url.searchParams.set("island", level.id);
  else url.searchParams.delete("island");
  return url;
}

function islandFromUrl() {
  const id = new URLSearchParams(location.search).get("island");
  return campaignLevels.find((level) => level.id === id && isLevelOpen(level, progress));
}

function openIsland(level) {
  if (!isLevelOpen(level, progress)) return;
  if (game && history.state?.numberQuestMapBehind) {
    history.replaceState({ numberQuestMapBehind: true }, "", islandUrl(level));
  } else {
    history.pushState({ numberQuestMapBehind: true }, "", islandUrl(level));
  }
  start(level);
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

function start(level) {
  const saved = progress[level.id];
  mapWorld = worlds[level.world];
  game = { level, index: saved < level.rounds.length ? saved : 0, reward: false };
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
  const ready = nextQuest(progress, mapWorld.index) ?? nextQuest(progress);
  const buttonText = ready
    ? (ready.isBoss ? `Face ${ready.name}` : Object.values(progress).some(Boolean) ? "Continue adventure" : "Start adventure")
    : "Play again";
  return `
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <h1 id="page-title" tabindex="-1">The Sky <span>Islands</span></h1>
        <p>Find the sky stars, outsmart the guardians, and open the way to three worlds.</p>
        <button class="primary" type="button" data-action="start" data-level="${safe((ready ?? mapWorld.islands[0]).id)}">
          <span aria-hidden="true">✦</span> ${safe(buttonText)}
        </button>
      </div>
    </section>
    <section class="map world-region world-${mapWorld.id}" aria-labelledby="map-title">
      <div class="map-title">
        <h2 id="map-title" tabindex="-1">World map</h2>
        <p>Earn every star in a world to face its guardian.</p>
      </div>
      <nav class="worlds" aria-label="Adventure worlds">${worlds.map(renderWorldChoice).join("")}</nav>
      <div class="world-heading">
        <div><h3>${safe(mapWorld.name)}</h3><p>${safe(mapWorld.description)}</p></div>
        <span class="world-count">${mapWorld.islands.filter((level) => isComplete(level, progress)).length} / ${mapWorld.islands.length} stars</span>
      </div>
      <div class="map-grid">${mapWorld.islands.map(renderIsland).join("")}</div>
      ${renderBossGate(mapWorld)}
      <p class="map-note">Progress saves on this device.</p>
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

function renderPlay() {
  const { level, index, reward, status } = game;
  const world = worlds[level.world];
  const broken = Math.min(level.rounds.length, index + (status === "correct" ? 1 : 0));
  return `<div class="play ${safe(level.theme)} world-${world.id}">
    <button class="back" type="button" data-action="map">Back to map</button>
    ${level.isBoss ? `<div class="boss-arena">
      <div class="guardian-art" aria-hidden="true"></div>
      <div class="boss-arena-copy">
        <p class="arena-kicker">${safe(world.name)} guardian</p>
        <h1 id="page-title" tabindex="-1">${safe(level.name)}</h1>
        <p>${safe(level.story)}</p>
        <div class="shield-status" role="progressbar" aria-label="Guardian shields remaining"
          aria-valuemin="0" aria-valuemax="${level.rounds.length}" aria-valuenow="${level.rounds.length - broken}">
          ${level.rounds.map((_, i) => `<span class="${i < broken ? "broken" : ""}" aria-hidden="true"></span>`).join("")}
        </div>
        <p class="shield-label">${reward ? "Guardian defeated" : `Trial ${index + 1} of ${level.rounds.length} · ${level.rounds.length - broken} shields left`}</p>
      </div>
    </div>` : `<div class="play-header">
      <span class="play-icon" aria-hidden="true">${icons[level.theme]}</span>
      <div><h1 id="page-title" tabindex="-1">${safe(level.name)}</h1><p>${safe(world.name)} · ${safe(level.skill)}</p></div>
      <span class="round-label">${reward ? "Star found" : `Puzzle ${index + 1} of ${level.rounds.length}`}</span>
    </div>`}
    <div class="step-track" aria-hidden="true">
      ${level.rounds.map((_, i) => `<span class="${i < broken || reward ? "past" : i === index ? "current" : ""}"></span>`).join("")}
    </div>
    ${reward ? renderReward() : renderRound(currentRound())}
  </div>`;
}

function renderReward() {
  const { level } = game;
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
  let content;
  switch (round.kind) {
    case "trail": content = renderTrail(round); break;
    case "match": content = renderMatch(round); break;
    case "sum": content = renderSum(round); break;
    case "bank": content = renderBank(round); break;
    default: content = renderEntry(round, false);
  }
  return `<form class="puzzle-card" id="puzzle-form" aria-labelledby="puzzle-title">
    <h2 class="prompt-long" id="puzzle-title" tabindex="-1">${safe(round.prompt)}</h2>
    ${content}
    <div class="actions">
      ${solved
        ? `<button class="primary" type="button" data-action="next" id="next">${game.level.isBoss
          ? (game.index + 1 === game.level.rounds.length ? "Open the gate" : "Next trial")
          : game.index + 1 === game.level.rounds.length ? "Collect star" : "Next puzzle"}</button>`
        : `<button class="primary" type="submit" id="check" ${hasAnswer(round) ? "" : "disabled"}>Check answer</button>
          <button class="secondary" type="button" data-action="lesson" aria-expanded="${game.showLesson}" aria-controls="puzzle-lesson">${game.showLesson ? "Hide example" : "Show me how"}</button>
          ${["match", "sum", "bank"].includes(round.kind) ? '<button class="text-action" type="button" data-action="clear">Clear</button>' : ""}`}
    </div>
    ${solved ? "" : renderLesson(round)}
    ${solved ? `<p class="feedback success"><strong>You got it!</strong> ${safe(round.explanation)}</p>` : ""}
    ${game.status === "incorrect" ? '<p class="feedback retry"><strong>Try again.</strong> Tap Show me how to see a worked example.</p>' : ""}
  </form>`;
}

function renderLesson(round) {
  const lesson = lessonFor(round, game.index);
  return `<section class="lesson" id="puzzle-lesson" aria-labelledby="lesson-title" ${game.showLesson ? "" : "hidden"}>
    <h3 id="lesson-title">${safe(lesson.title)}</h3>
    <p class="lesson-example"><strong>Worked example</strong> ${safe(lesson.example)}</p>
    ${lesson.bars ? `<div class="lesson-bars" aria-hidden="true">
      ${lesson.bars.map((amount, index) => `${index === 0 ? "" : index === 1 ? "+" : "="}
        <span class="lesson-bar">${Array.from({ length: 5 }, (_, i) => `<i class="${i < amount ? "colored" : ""}"></i>`).join("")}</span>`).join("")}
    </div>` : ""}
    <ol>${lesson.steps.map((step) => `<li>${safe(step)}</li>`).join("")}</ol>
    <p class="lesson-next"><strong>Now try your puzzle.</strong> ${safe(round.hint)}</p>
  </section>`;
}

function renderEntry(round, trail) {
  return `<label class="entry-label" for="entry">${trail ? "Next stepping stone" : "Your answer"}
    <input class="entry" id="entry" name="answer" type="text" value="${safe(game.entry)}" autocomplete="off" spellcheck="false"
      aria-describedby="answer-format" ${game.status === "correct" ? "readonly" : ""}>
  </label>
  <p class="answer-format" id="answer-format">${safe(answerFormat(round, game.index))}</p>`;
}

function renderTrail(round) {
  return `<div class="trail-board" aria-label="Apply the operation to the current value">
    <span class="trail-stone">${safe(round.current)}<small>Start here</small></span>
    <span class="trail-operation">${safe(round.operation)}</span><span aria-hidden="true" class="trail-operation">=</span>
    <span class="trail-stone trail-next">${game.status === "correct" ? safe(round.answer) : "?"}<small>Next stone</small></span>
  </div>${renderEntry(round, true)}`;
}

function renderMatch(round) {
  return `<p class="puzzle-instruction">Pick one card in each column. Look for the same amount.</p>
    <div class="choice-columns">${["left", "right"].map((side) => `<fieldset class="choice-group">
      <legend>${side === "left" ? "Left cards" : "Right cards"}</legend>
      ${round[side].map((card) => `<button class="option fraction-option" type="button" data-action="match" data-side="${side}" data-card="${safe(card.id)}"
        aria-label="${safe(cardDescription(card))}" aria-pressed="${game.match[side] === card.id}" ${game.status === "correct" ? "disabled" : ""}>${renderFraction(card)}</button>`).join("")}
    </fieldset>`).join("")}</div>`;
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
  const icons = ["+", "="];
  return `<p class="puzzle-instruction">Tap the two addends first, then tap their total.</p>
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
    aria-label="Blank ${id.toUpperCase()}, ${digit ?? "empty"}" aria-pressed="${game.slot === id}"
    ${game.status === "correct" ? "disabled" : ""}>${digit ?? id.toUpperCase()}</button>`;
}

function renderBank(round) {
  const used = Object.values(game.bank);
  return `<p class="puzzle-instruction">Pick a letter space, then a digit. Matching letters share a digit. Use each digit once.</p>
    <div class="equation-rows">${round.rows.map(({ left, right }, row) => `<div class="equation-row">
      ${[...left, "=", ...right].map((token, index) => bankToken(token, row, index)).join("")}
    </div>`).join("")}</div>
    <p class="bank-label">Number bank</p>
    <div class="digit-bank">${round.bank.map((digit) => `<button class="digit" type="button" data-action="digit" data-number="${digit}"
      ${used.includes(digit) || game.status === "correct" ? "disabled" : ""}>${digit}</button>`).join("")}</div>`;
}

function hasAnswer(round) {
  if (round.kind === "match") return game.match.left !== null && game.match.right !== null;
  if (round.kind === "sum") return game.sum.length === 3;
  if (round.kind === "bank") return slots(round).every((slot) => game.bank[slot] !== undefined);
  return game.entry.trim() !== "";
}

function check(round) {
  const choice = { match: game.match, sum: game.sum, bank: game.bank };
  const correct = checkAnswer(round, choice[round.kind] ?? game.entry);
  game.status = correct ? "correct" : "incorrect";
  if (correct) {
    const { level, index } = game;
    progress[level.id] = Math.max(progress[level.id], index + 1);
    saveProgress();
  }
  render(false, correct ? "#next" : round.kind === "entry" || round.kind === "trail" ? "#entry" : "#check");
  announce(correct ? `You got it! ${round.explanation}` : "Try again. A worked example is available.");
}

function render(move, focus = null) {
  starCount.innerHTML = `<span aria-hidden="true">★</span> ${stars()} / ${islandCount} stars`;
  main.innerHTML = game ? renderPlay() : renderMap();
  const scene = game?.level.isBoss && !game.reward ? "boss" : "adventure";
  if (document.body.dataset.scene !== scene) {
    document.body.dataset.scene = scene;
    document.dispatchEvent(new Event("number-quest:scene"));
  }
  if (move) {
    window.scrollTo(0, 0);
    main.querySelector(game?.reward ? "#puzzle-title" : "#page-title").focus({ preventScroll: true });
  } else if (focus) main.querySelector(focus)?.focus({ preventScroll: true });
}

function announce(message) {
  live.textContent = message;
}

function next() {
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
  if (game.status === "incorrect") {
    game.status = null;
    main.querySelector(".retry")?.remove();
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
  if (action === "next" && game.status === "correct") {
    next();
    return;
  }
  if (game.status === "correct") return;
  const round = currentRound();
  if (action === "lesson") {
    game.showLesson = !game.showLesson;
    const lesson = main.querySelector("#puzzle-lesson");
    lesson.hidden = !game.showLesson;
    button.setAttribute("aria-expanded", String(game.showLesson));
    button.textContent = game.showLesson ? "Hide example" : "Show me how";
    if (game.showLesson) announce("Worked example opened below.");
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
    game.bank[game.slot] = Number(number);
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
  else if (game?.level !== level) start(level);
});

document.querySelector(".skip-link").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});

const initialIsland = islandFromUrl();
if (initialIsland) {
  if (!history.state?.numberQuestMapBehind) {
    history.replaceState(null, "", islandUrl());
    openIsland(initialIsland);
  } else start(initialIsland);
} else {
  if (new URLSearchParams(location.search).has("island")) history.replaceState(null, "", islandUrl());
  render(false);
}
