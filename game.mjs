import { levels, checkAnswer } from "./engine.mjs?v=playtest-2";
import { answerFormat, lessonFor } from "./lessons.mjs";

const main = document.querySelector("main");
const starCount = document.querySelector("#star-count");
const live = document.querySelector("#announcement");
const storageKey = "number-quest-sky-islands-v1";
const icons = { clues: "?", trail: "↝", fractions: "½", sums: "+", equations: "=" };
const progress = readProgress();
let game = null;

function readProgress() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  return Object.fromEntries(levels.map((level) => {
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
  return levels.filter((level) => progress[level.id] === level.rounds.length).length;
}

function nextUnfinished() {
  return levels.find((level) => progress[level.id] < level.rounds.length);
}

function islandUrl(level) {
  const url = new URL(location.href);
  if (level) url.searchParams.set("island", level.id);
  else url.searchParams.delete("island");
  return url;
}

function islandFromUrl() {
  const id = new URLSearchParams(location.search).get("island");
  return levels.find((level) => level.id === id);
}

function openIsland(level) {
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
  const ready = nextUnfinished();
  const buttonText = ready
    ? (Object.values(progress).some(Boolean) ? "Continue adventure" : "Start adventure")
    : "Play again";
  return `
    <section class="hero" aria-labelledby="page-title">
      <div class="hero-copy">
        <h1 id="page-title" tabindex="-1">The Sky <span>Islands</span></h1>
        <p>Solve puzzles, find the five lost sky stars, and bring the islands back to life.</p>
        <button class="primary" type="button" data-action="start" data-level="${safe((ready ?? levels[0]).id)}">
          <span aria-hidden="true">✦</span> ${buttonText}
        </button>
      </div>
    </section>
    <section class="map" aria-labelledby="map-title">
      <div class="map-title">
        <h2 id="map-title">Island map</h2>
        <p>Choose any island. Finish its puzzles to earn a star.</p>
      </div>
      <div class="map-grid">${levels.map(renderIsland).join("")}</div>
      <p class="map-note">Progress saves on this device.</p>
    </section>`;
}

function renderIsland(level) {
  const count = progress[level.id];
  const complete = count === level.rounds.length;
  const label = `${level.name}, ${level.skill}, ${count} of ${level.rounds.length} solved`;
  return `<button class="island-card ${safe(level.id)}" type="button" data-action="start" data-level="${safe(level.id)}" aria-label="${safe(label)}">
    <span class="tile-art" aria-hidden="true">
      <span class="tile-icon">${icons[level.id]}</span>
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
  const { level, index, reward } = game;
  return `<div class="play ${safe(level.id)}">
    <button class="back" type="button" data-action="map">Back to map</button>
    <div class="play-header">
      <span class="play-icon" aria-hidden="true">${icons[level.id]}</span>
      <div><h1 id="page-title" tabindex="-1">${safe(level.name)}</h1><p>${safe(level.skill)}</p></div>
      <span class="round-label">${reward ? "Star found" : `Puzzle ${index + 1} of ${level.rounds.length}`}</span>
    </div>
    <div class="step-track" aria-hidden="true">
      ${level.rounds.map((_, i) => `<span class="${i < index || reward ? "past" : i === index ? "current" : ""}"></span>`).join("")}
    </div>
    ${reward ? renderReward() : renderRound(currentRound())}
  </div>`;
}

function renderReward() {
  const ready = nextUnfinished();
  return `<section class="puzzle-card reward" aria-labelledby="puzzle-title">
    <div class="reward-icon" aria-hidden="true">★</div>
    <h2 id="puzzle-title" tabindex="-1">${ready ? "You found a sky star!" : "You saved the Sky Islands!"}</h2>
    <p>${ready ? `You solved every puzzle on ${safe(game.level.name)}. ${stars()} of ${levels.length} sky stars are shining.`
      : "All five sky stars are shining again. Replay any island whenever you like."}</p>
    <div class="actions">
      ${ready ? `<button class="primary" type="button" data-action="start" data-level="${safe(ready.id)}">Visit ${safe(ready.name)}</button>` : ""}
      <button class="${ready ? "secondary" : "primary"}" type="button" data-action="map">Back to island map</button>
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
        ? `<button class="primary" type="button" data-action="next" id="next">${game.index + 1 === game.level.rounds.length ? "Collect star" : "Next puzzle"}</button>`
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
  starCount.innerHTML = `<span aria-hidden="true">★</span> ${stars()} / ${levels.length} stars`;
  main.innerHTML = game ? renderPlay() : renderMap();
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
  const { action, level, side, card, number, slot, focus } = button.dataset;
  if (action === "map") {
    backToMap();
    return;
  }
  if (action === "start") {
    const choice = levels.find((item) => item.id === level);
    if (choice) openIsland(choice);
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
} else render(false);
