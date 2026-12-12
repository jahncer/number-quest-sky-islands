import {openStation,moveStation,stationView} from './sky-stations.mjs';
const stationSheet=document.createElement("link");
stationSheet.rel="stylesheet";
stationSheet.href=new URL("./sky-stations.css",import.meta.url);
document.head.append(stationSheet);
import { shores, shoreUrl } from "./island-missions.mjs?v=map-art-1";
import { newMail, renderMail, moveMail } from "./sky-mail.mjs?v=atlas-firstplay-2";
import { usesSkyTool, newSkyTool, renderSkyTool, moveSkyTool, bindSkyFlag } from "./sky-tools.mjs?v=atlas-firstplay-2";
import { mountSiteMenu } from "./site-menu.mjs";
import { cue } from "./harbor/cue.mjs";
import { checkAnswer, gradeNumberAnswer } from "./engine.mjs?v=flight-1";
import { answerFormat, lessonFor } from "./lessons.mjs?v=cloud-clues-1";
import { fieldActions, fieldPractice, firstUnbalancedRow, landingsFor, mismatchHint, placeRune, tryFieldExample } from "./field-tools.mjs?v=flight-1";
import { legacyDelivery, campaignLevels, isComplete, isLevelOpen, isWorldOpen, nextQuest, worlds } from "./campaign.mjs?v=map-art-1";
import { createFractionPractice, fractionPracticeMarkup, mountFractionPractice } from "./fraction-practice.mjs?v=sky-stations-2";
import { getCrossing, createCrossingState, renderCrossing, moveCrossing, bindCrossingDrag } from "./crossings.mjs?v=sky-stations-2";
import { getCargo, createCargoState, renderCargo, moveCargo } from "./cargo.mjs?v=atlas-games-2";

import { readProgress, storageKey } from "./campaign-store.mjs?v=first-island-2";

const main = document.querySelector("main");
const starCount = document.querySelector("#star-count");
const live = document.querySelector("#announcement");

const worldArt = world => "./sky-art/" + world.id + "-playfield.webp";
const guardianArt = level => '<img class="guardian-picture" src="./sky-art/' + level.id + '.webp" alt="">';
const islandCount = worlds.reduce((count, world) => count + world.islands.length, 0);
const progress = readProgress();
let lastIsland;
try { lastIsland = localStorage.getItem("number-quest-last-island"); } catch {}
function unfinishedIsland() {
  return campaignLevels.find((level) => level.id === lastIsland && isLevelOpen(level, progress) && !isComplete(level, progress));
}
let mapWorld = worlds[unfinishedIsland()?.world] ?? worlds.filter((world) => isWorldOpen(world.index, progress)).at(-1);
if (new URLSearchParams(location.search).get("world")==="sunrise") mapWorld=worlds[0];
const originShore = new URLSearchParams(location.search).get("from");
function parentShore(level){
  return originShore===level?.id && Object.hasOwn(shores,originShore) ? originShore : null;
}
let game = null;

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
  if (id === legacyDelivery.id) return legacyDelivery;
  return campaignLevels.find((level) => level.id === id && isLevelOpen(level, progress));
}

function openIsland(level, fromBridge = false, practice = false) {
  if (level.url) { location.assign(level.url); return; }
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
  if(parentShore(game.level)){location.assign(shoreUrl(game.level.id));return;}
  if (history.state?.numberQuestMapBehind) history.back();
  else {
    history.replaceState(null, "", islandUrl());
    showMap();
  }
}

function start(level, fromBridge = false, practice = false) {
  if (level.url) { location.assign(level.url); return; }
  const saved = progress[level.id];
  if (!practice) {
    mapWorld = worlds[level.world];
    lastIsland = level.id;
    try { localStorage.setItem("number-quest-last-island", lastIsland); } catch {}
  }
  game = { level, seed: saved===level.rounds.length?1:0, index: !practice && !fromBridge && saved < level.rounds.length ? saved : 0, reward: false, practiceBattle: practice };
  newRound();
  restoreSkyCheckpoint();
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
  if(!game.extra&&game.level.id!==legacyDelivery.id){
    game.rig=openStation(game.level,game.index,game.seed);
    return;
  }
  game.mail = game.level.id === legacyDelivery.id ? newMail(game.index) : null;
  game.sky = usesSkyTool(game.level,game.index) ? newSkyTool(game.level,game.index) : null;
  game.crossing = getCrossing(game.level.id, game.index);
  game.crossingState = game.crossing ? createCrossingState(game.crossing) : null;
  game.cargo = getCargo(game.level.id, game.index);
  game.cargoState = game.cargo ? createCargoState(game.cargo) : null;
  game.practice = round.practice ? createFractionPractice(round.practice) : null;
  if (round.kind === "bank") [game.slot] = slots(round);
}

// Keep the current attempt separate from historical star totals. A reload of a
// broken shield restores its held receipt; only the child's Next starts another.
function skyKey() {
  if(game.extra)return null;
  if(game.rig)return "atlas-sky-station-v1:"+(game.practiceBattle?"practice:":"story:")+game.level.id;
  if (!game.mail && !game.sky && !(game.level.id==="copperwing" && game.index===0)) return null;
  return "number-quest-sky-tools-v1:"+(game.practiceBattle?"practice:":"story:")+game.level.id;
}
function saveSkyCheckpoint() {
  const key=skyKey(); if(!key) return;
  try {
    if(game.reward){localStorage.removeItem(key);return;}
    if(game.rig){
      localStorage.setItem(key,JSON.stringify({index:game.index,rig:game.rig}));
      return;
    }
    localStorage.setItem(key,JSON.stringify({index:game.index,sky:game.sky,mail:game.mail,cargo:game.cargoState,gear:game.crossingState,solved:game.status==="correct"}));
  } catch {}
}
function restoreSkyCheckpoint() {
  const key=skyKey(); if(!key)return;
  try {
    const record=JSON.parse(localStorage.getItem(key));
    if(!record || !Number.isInteger(record.index) || !game.level.rounds[record.index])return;
    if(!game.practiceBattle && record.index>progress[game.level.id])return;
    if(game.rig){
      if(!record.rig?.board||!["model","guided","mission"].includes(record.rig.phase))return;
      game.index=record.index;
      game.seed=record.rig.seed;
      game.rig=record.rig;
      if(game.rig.solved)game.status="correct";
      return;
    }
    if(usesSkyTool(game.level,record.index)){
      if(!record.sky || !["model","guided","mission"].includes(record.sky.phase) || !record.sky.board || !record.sky.training)return;
    } else if(game.level.id===legacyDelivery.id){
      if(!record.mail || !record.mail.board || !["model","original","dispatch-ready","dispatch","done"].includes(record.mail.phase))return;
    }else if(game.level.id!=="copperwing"||record.index!==0||!record.gear)return;
    game.index=record.index;newRound();
    if(game.sky)game.sky=record.sky;
    else if(game.mail){game.mail=record.mail;if(record.gear)game.crossingState=record.gear;if(record.cargo)game.cargoState=record.cargo;}
    else game.crossingState=record.gear;
    if(record.solved)game.status="correct";
  } catch {}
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
  return `
    <h1 class="math-map-title" id="page-title" tabindex="-1">Math games</h1>
    <section class="map world-region world-${mapWorld.id}" aria-labelledby="map-title">
      <div class="map-title">
        <h2 id="map-title" tabindex="-1">Sky Islands world map</h2>
        <p>${mapWorld.index===0?"Choose an island. Its star mission lights one star for Copperwing’s gate.":"Five island stars open each guardian gate."}</p>
      </div>
      <nav class="worlds" aria-label="Adventure worlds">${worlds.map(renderWorldChoice).join("")}</nav>
      <div class="world-heading sky-world-banner">
        <img class="sky-world-scene" alt="" src="${mapWorld.index===0?'./viky-and-kiwi-dock.jpg':worldArt(mapWorld)}">
        <div><h3>${safe(mapWorld.name)}</h3><p>${safe(mapWorld.description)}</p></div>
        <span class="world-count">${mapWorld.islands.filter((level) => isComplete(level, progress)).length} / ${mapWorld.islands.length} stars</span>
      </div>
      <div class="map-grid">${mapWorld.islands.map(renderIsland).join("")}</div>
      ${renderBossGate(mapWorld)}
      <p class="map-note">Progress saves on this device.</p>
    </section>
`;
}

function renderWorldChoice(world) {
  const unlocked = isWorldOpen(world.index, progress);
  const cleared = isComplete(world.boss, progress);
  const detail = unlocked ? (cleared ? "Guardian defeated" : world.difficulty) : `Defeat ${worlds[world.index - 1].boss.name} to unlock`;
  return `<button class="world-choice world-${world.id}" type="button" data-action="world" data-world="${world.index}"
    ${mapWorld === world ? 'aria-current="step"' : ""} ${unlocked ? "" : "disabled"}>
    <img class="world-thumbnail" src="${worldArt(world)}" alt="">
    <span><strong>${safe(world.name)}</strong><small>${safe(detail)}</small></span>
  </button>`;
}

function renderBossGate(world) {
  const { boss } = world;
  const open = isLevelOpen(boss, progress);
  const cleared = isComplete(boss, progress);
  return `<section class="boss-gate" aria-labelledby="boss-gate-title">
    <div class="guardian-art" aria-hidden="true">${guardianArt(boss)}</div>
    <div class="boss-gate-copy">
      <span class="boss-tag">${cleared ? "Guardian defeated" : "Boss challenge"}</span>
      <h3 id="boss-gate-title">${safe(boss.name)}</h3>
      <p>${open ? safe(boss.story) : "Earn a star on each of this world’s five islands to open the guardian gate."}</p>
      <button class="primary boss-button" type="button" data-action="start" data-level="${boss.id}" ${open ? "" : "disabled"}>${cleared ? "Replay battle" : open ? `Face ${safe(boss.name)}` : "Gate locked"}</button>
      ${boss === practiceBoss ? '<button class="secondary practice-boss" type="button" data-action="practice-boss">Try a practice battle</button><p class="practice-gate-note">Practice all four shields now. Your island stars stay on the map.</p>' : ""}
    </div>
  </section>`;
}

function renderIsland(level) {
  if (Object.hasOwn(shores,level.id)) {
    const shore=shores[level.id], earned=isComplete(level,progress);
    const art=level.url?'./viky-and-kiwi-dock.jpg':'./sky-art/missions/'+level.id+'-shore.webp';
    return `<a class="island-card ${level.url?'rescue-island':safe(level.theme)}" data-shore="${level.id}" href="${shoreUrl(level.id)}">
      <span class="tile-art"><img class="shore-thumb" src="${art}" alt="">${earned ? '<span class="tile-star" aria-label="Island star earned">★</span>' : ""}</span>
      <span class="tile-copy"><strong>${shore.name}</strong><small>${shore.missions.length} missions · Explore island →</small></span></a>`;
  }
  const count = progress[level.id];
  const complete = count === level.rounds.length;
  const label = `${level.name}, ${level.skill}, ${count} of ${level.rounds.length} solved`;
  return `<button class="island-card ${safe(level.theme)}" type="button" data-action="start" data-level="${safe(level.id)}" aria-label="${safe(label)}">
    <span class="tile-art" aria-hidden="true">
      <img class="shore-thumb" alt="" src="./sky-art/${level.id}.webp">
      ${level.theme==="trail"?'<img class="preview-glider" src="./cloudwing-rescue/art/glider.webp" alt="">':""}
      ${complete ? '<span class="tile-star">★</span>' : ""}
    </span>
    <span class="tile-copy">
      <strong>${safe(level.name)}</strong>
      <small>${safe(level.skill)}</small>
      <span class="tile-meter" aria-hidden="true"><span style="width:${count / level.rounds.length * 100}%"></span></span>
    </span>
  </button>`;
}

const stationOutcomes = {
  trail:"The caravan can cross the mountain on your glider route.",
  fractions:"Your matched beams light the reef for the ferry.",
  sums:"The fruit carts roll across your balanced bridge.",
  equations:"Your gears open the freight gate for the waiting supplies.",
  "crystal-clues":"The library lamps shine. The cloudwings can find their scrolls.",
  "crystal-trail":"The new lamps arrive safely at the far side of Glider Pass.",
  "crystal-fractions":"Your matching beams show the crew a path out of the caverns.",
  "crystal-sums":"The counterweights hold. The crystal convoy crosses the grove.",
  "crystal-equations":"Gemlock’s doors swing open for the convoy.",
  "storm-clues":"Your signal lamps wake up. The crew can read the flight orders.",
  "storm-trail":"Viky carries the crew’s signal across the gale bridges.",
  "storm-fractions":"Your beams show the ship a safe route through the clouds.",
  "storm-sums":"The restored bridge carries the supplies across the storm gap.",
  "storm-equations":"Every seal opens. The last storm supplies are ready for the crew."
};
const routeGoals = {
  clues: "Carry the sky mail", trail: "Hop across the pass", fractions: "Link the mirror lights",
  sums: "Power the grove", equations: "Open the rune vault"
};

function renderFieldScene(level, reached, total) {
  return `<aside class="route-scene field-${level.theme}" aria-label="${safe(level.name)} route">
    <div class="route-picture" aria-hidden="true"><img src="./viky-and-kiwi.webp" alt="" style="--travel:${11 + 73 * reached / total}%"></div>
    <div class="route-caption"><span class="scene-label">Viky’s route</span><h2>${routeGoals[level.theme]}</h2>
      <div class="route-lights" aria-hidden="true">${level.rounds.map((_, i) => `<i class="${i < reached ? "lit" : ""}"></i>`).join("")}</div>
      <small>${reached} of ${total} stops reached</small>
    </div></aside>`;
}

function renderArena(level, world, reached) {
  const remaining = level.rounds.length - reached;
  return `<aside class="boss-arena" aria-label="${safe(level.name)} guardian">
    <div class="guardian-art sk-guardian" data-guardian="${level.id}" data-hit="${game.status==="correct"}" aria-hidden="true">${guardianArt(level)}<div class="sk-wards">${level.rounds.map((_,i)=>'<i class="'+(i<reached?"sk-broken":"")+'"></i>').join("")}</div></div><div class="boss-arena-copy">
      <p class="arena-kicker">${safe(world.name)} guardian</p><h2>${safe(level.name)}</h2>
      <p>${game.practiceBattle ? "Try four shield puzzles with Viky. Each correct move breaks one practice shield." : safe(level.story)}</p>
      <div class="shield-status" role="progressbar" aria-label="Guardian shields remaining"
        aria-valuemin="0" aria-valuemax="${level.rounds.length}" aria-valuenow="${remaining}">
        ${level.rounds.map((_, i) => `<span class="${i < reached ? "broken" : ""}${i === reached - 1 && game.status === "correct" ? " shield-hit" : ""}" aria-hidden="true"></span>`).join("")}</div>
      <p class="shield-label">${remaining ? `${remaining} shield${remaining===1?"":"s"} left` : game.practiceBattle ? "All practice shields cleared" : "Gate open"}</p></div></aside>`;
}

function renderGearPractice() {
  const stage=game.crossingState.lessonStage??"model";
  if(stage==="mission")return "";
  const practiced=stage==="guided"||stage==="ready";
  const help=game.crossingState.lessonMessage;
  return `<section class="sk-game sk-gear-school" aria-labelledby="puzzle-title"><div class="sk-brief"><small>${practiced?"Guided practice":"Kiwi’s example"}</small><h2 id="puzzle-title" tabindex="-1">Turn the training gear</h2><p>The little wheel has three equal gaps. Its starting notch is on the left. Each gap is one third of a full turn.</p></div>
  <div class="sk-playfield" data-motion="${stage==="ready"?"success":"idle"}"><div class="sk-crew" aria-hidden="true"><span class="sk-plank"></span><span class="sk-viky"><i class="actor viky-actor"></i></span><span class="sk-kiwi"><i class="actor kiwi-actor"></i></span></div>
  <div class="sk-device"><div class="sk-third-dial" role="img" aria-label="Three equal sectors. The starting notch is at the left, then the upper right, then the lower right clockwise."><b>Start</b><i></i><em style="transform:rotate(${stage==="shown"?30:stage==="ready"?150:-90}deg)"></em></div></div></div>
  <div class="sk-desk"><p>${help|| (stage==="model"?"Watch the pointer turn clockwise through one gap.":stage==="shown"?"One gap brings the pointer to the upper right.":"From the starting notch on the left, where do two gaps land?")}</p>
  ${stage==="model"?'<button data-action="gear-school" data-value="show">Watch one third-turn</button>':stage==="shown"?'<button data-action="gear-school" data-value="try">Try two gaps</button>':stage==="guided"?'<button data-action="gear-school" data-value="upper">Upper right</button><button data-action="gear-school" data-value="lower">Lower right</button>':""}
  ${stage==="ready"?'<button data-action="gear-school" data-value="go">Take Copperwing’s four-part gear</button>':""}</div></section>`;
}

function renderFlight() {
  if(game.mail && game.mail.phase!=="original")return renderMail(game.index,game.mail);
  const solved = game.status === "correct";
  const boss = game.level.isBoss;
  if(boss && game.crossing?.id==="gear" && !solved){
    const tutorial=renderGearPractice();
    if(tutorial)return tutorial;
  }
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
  const chapter = game.extra ? "Extra practice" : game.mail ? "Mail delivery" : game.practiceBattle ? "Practice battle" : flight ? "First flight" : level.isBoss ? "Guardian trial" : "Island quest";
  const count = flight && !game.mail ? `${index + 1} / 3` : `${index + 1} / ${level.rounds.length}`;
  return `<div class="play expedition ${safe(level.theme)} world-${world.id}${level.isBoss ? " guardian-play" : ""}">
    <div class="expedition-bar"><button class="back" type="button" data-action="map"><span aria-hidden="true">←</span> ${parentShore(level)?safe(shores[level.id].name):"Map"}</button>
      <span class="expedition-location">${safe(world.name)} <span aria-hidden="true">/</span> <strong>${safe(level.name)}</strong></span>
      <span class="expedition-counter">${reward ? (game.practiceBattle ? "Practice complete" : "Quest complete") : `${chapter} · ${count}`}</span>
      </div>
    <h1 class="sr-only" id="page-title" tabindex="-1">${safe(level.name)} · ${chapter}</h1>
    ${reward ? renderReward() : game.rig ? stationView(level,index,game.rig,game.practiceBattle) : game.crossing && !level.isBoss ? renderFlight() :
      `<div class="quest-layout${(game.sky||game.mail)&&!level.isBoss?' sk-solo':''}">${level.isBoss ? renderArena(level, world, reached) : game.sky || game.mail ? "" : renderFieldScene(level, reached, level.rounds.length)}
        ${game.crossing ? renderFlight() : game.cargo ? renderCargoJob() : game.sky ? renderSkyTool(level,index,game.sky) : renderRound(currentRound())}</div>`}
    </div>`;
}

function renderCargoJob() {
  if(game.mail && game.mail.phase!=="original")return renderMail(game.index,game.mail);
  const solved = game.status === "correct";
  return `<div class="puzzle-card">${renderCargo(game.cargo, game.cargoState, solved)}
    ${solved ? `<div class="actions"><button class="primary" type="button" data-action="next" id="next">${game.index === game.level.rounds.length - 1 ? "Finish the deliveries" : "Fly to the next stop"} →</button></div>` : ""}</div>`;
}

function recordSolved() {
  if (game.practiceBattle || game.extra) return;
  const { level, index } = game;
  progress[level.id] = Math.max(progress[level.id], index + 1);
  saveProgress();
}

function playMove(move) {
  if (!game || game.status === "correct" || game.reward || (game.mail && game.mail.phase!=="original") || !(game.crossing || game.cargo)) return;
  const result = game.crossing ? moveCrossing(game.crossing, game.crossingState, move) : moveCargo(game.cargo, game.cargoState, move);
  if (game.crossing) game.crossingState = result.state;
  else game.cargoState = result.state;
  if(game.crossing?.id==="gear" && /^turn-[1-4]$/.test(move))cue(result.solved?"win":"retry");
  if(result.solved && game.mail){
    game.mail.phase="dispatch-ready";
    game.mail.message=result.message;
  } else if (result.solved) {
    game.status = "correct";
    recordSolved();
  }
  saveSkyCheckpoint();
  render(false, result.solved ? (game.mail ? '[data-action="mail"][data-move="dispatch"]' : "#next") : result.focus);
  announce(result.message);
}

function earnedScene(level) {
  const image = Object.hasOwn(shores, level.id)
    ? `./sky-art/missions/${level.id}-shore.webp`
    : `./sky-art/${level.id}.webp`;
  return `<div class="sk-earned-scene${level.isBoss ? ' sk-earned-guardian' : ''}" aria-hidden="true"><img src="${image}" alt=""><span>★</span></div>`;
}

function renderReward() {
  const { level } = game;
  if(game.extra)return `<section class="puzzle-card reward">${earnedScene(level)}<h2 id="puzzle-title" tabindex="-1">Extra practice complete!</h2><button class="primary" data-action="map">Return to map</button></section>`;
  const practice='<button class="secondary" data-action="extra">Extra practice · original puzzles</button>';
  if (game.practiceBattle) return `<section class="puzzle-card reward" aria-labelledby="puzzle-title">
    ${earnedScene(level)}
    <h2 id="puzzle-title" tabindex="-1">You outsmarted Copperwing!</h2>
    <p>Four shields down. You’ve finished the practice battle. ${isLevelOpen(level, progress) ? "The guardian gate is open on your map." : "Collect five Sunrise Isles stars to challenge Copperwing in your adventure."}</p>
    <div class="actions"><button class="primary" type="button" data-action="map">Back to map</button>
    <button class="secondary" type="button" data-action="practice-boss">Practice again</button></div></section>`;
  if (level.id === legacyDelivery.id) return `<section class="puzzle-card reward"><h2 id="puzzle-title" tabindex="-1">The sky mail is delivered!</h2><p>You finished all eight delivery jobs.</p><button class="primary" type="button" data-action="map">Return to the world map</button></section>`;
  if(parentShore(level)){
    return `<section class="puzzle-card reward">${earnedScene(level)}<h2 id="puzzle-title" tabindex="-1">${safe(level.name)} star earned!</h2><p>${safe(stationOutcomes[level.id]||'The island star is lit.')} Choose another mission on ${safe(level.name)}.</p><a class="primary" href="${shoreUrl(level.id)}">Return to ${safe(level.name)} →</a><div class="actions">${practice}</div></section>`;
  }
  const ready = nextQuest(progress, level.world);
  const unlocked = level.isBoss ? worlds[level.world + 1] : null;
  const lastBattle = level.isBoss && !unlocked;
  const title = lastBattle ? "You saved the Sky Islands!" : level.isBoss ? `${level.name} defeated!` : `${level.name} star earned!`;
  const description = lastBattle ? "All three guardians are defeated. The Sky Islands can fly in peace again."
    : unlocked ? `The gate to ${unlocked.name} is open. Harder puzzles await!`
      : `${stationOutcomes[level.id]||'Your sky star is shining.'} ${stars()} of ${islandCount} sky stars are shining.`;
  return `<section class="puzzle-card reward" aria-labelledby="puzzle-title">
    ${earnedScene(level)}
    <h2 id="puzzle-title" tabindex="-1">${safe(title)}</h2>
    <p>${safe(description)}</p>
    <div class="actions">
      ${unlocked ? `<button class="primary" type="button" data-action="world" data-world="${unlocked.index}">Enter ${safe(unlocked.name)}</button>`
        : ready ? `<button class="primary" type="button" data-action="start" data-level="${safe(ready.id)}">${ready.isBoss ? "Face" : "Visit"} ${safe(ready.name)}</button>` : ""}
      <button class="${ready || unlocked ? "secondary" : "primary"}" type="button" data-action="map">Back to map</button>
      ${practice}
    </div>
  </section>`;
}

function renderRound(round) {
  const solved = game.status === "correct";
  const teachingRound = round.format === "total";
  const action = fieldActions[round.kind];
  const clearLabel = { match: "Clear both mirrors", sum: "Clear my numbers", bank: "Clear all runes" }[round.kind];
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
          ? (game.index + 1 === game.level.rounds.length ? (game.practiceBattle ? "Finish practice" : "Open the gate") : "Next trial")
          : game.index + 1 === game.level.rounds.length ? "Collect star" : action.next}</button>`
        : `${landingChoices ? "" : `<button class="primary" type="submit" id="check" ${hasAnswer(round) ? "" : "disabled"}>${safe(action.act)}</button>`}
          ${teachingRound ? "" : renderLessonButton()}
          ${clearLabel ? `<button class="text-action" type="button" data-action="clear">${clearLabel}</button>` : ""}`}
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
  const label = round.format === "total" ? "Type just the total" : trail ? "Type your landing number" : "Type your answer, then send the signal";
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
  if (game.status !== "incorrect") return "";
  const hint = mismatchHint(round, game);
  if (round.kind === "entry") return `${hint} Change your answer and send again.`;
  if (round.kind === "trail") return `${hint} ${game.trailAttempt?.typed ? "Change your number and try the jump again." : "Tap another landing stone."}`;
  return hint;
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
  return `${board}<fieldset class="landing-choices"><legend>Start at ${safe(round.current)}. Work out the move, then tap your landing number.</legend>
    <div class="landing-options">${choices.map((value, index) => `<button class="landing-choice" data-action="land" data-landing="${index}" type="button" aria-label="Land on ${safe(value)}">${safe(String(value).replace("-", "−"))}</button>`).join("")}</div>
    </fieldset><details class="trail-write" ${typed ? "open" : ""}><summary>Write my own number</summary>
    ${renderEntry(round, true)}<button class="primary" type="submit" id="check" ${hasAnswer(round) ? "" : "disabled"}>${fieldActions.trail.act}</button></details>`;
}

function renderMatch(round) {
  const instructions = game.match.left && game.match.right ? "Tap Link the mirrors to test your pair. You can still change either mirror."
    : game.match.left ? "Tap a right-hand mirror that shows the same amount."
    : game.match.right ? "Tap a left-hand mirror that shows the same amount." : "Tap one mirror on the left. Then find the same amount on the right.";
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
  const instructions = hasAnswer(round) ? "Try Turn the lock. To swap two digits, tap a letter and choose the digit you want there."
    : "Make every row true. Tap a digit for the highlighted letter. That letter fills in every row.";
  return `${solved ? "" : `<p class="puzzle-instruction">${instructions}</p>`}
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
  starCount.innerHTML = `<span aria-hidden="true">★</span> ${stars()} / ${islandCount} stars`;
  main.innerHTML = game ? renderPlay() : renderMap();
  const panel = main.querySelector("[data-fraction-practice]");
  if (panel) mountFractionPractice(panel, game.practice, (state) => { game.practice = state; });
  bindSkyFlag(main);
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

// A finger can place a flag directly on the flight line. Every mark also
// remains a button for keyboard users and players who prefer tapping.
let landingDrag;
function hoverLanding(event){
  const a=landingDrag.axis.getBoundingClientRect();
  const flags=landingDrag.axis.children;
  const k=Math.min(flags.length-1,Math.max(0,Math.floor((event.clientX-a.left)*flags.length/a.width)));
  Array.from(flags).forEach((button,i)=>button.classList.toggle("ss-over",i===k));
  return flags[k];
}
main.addEventListener("pointerdown",event=>{
  const line=event.target.closest(".ss-sky");
  if(!line||!event.isPrimary||event.button!==0||!line.nextElementSibling?.querySelector("button"))return;
  line.setPointerCapture(event.pointerId);
  landingDrag={axis:line.nextElementSibling,id:event.pointerId};
  hoverLanding(event);
});
main.addEventListener("pointermove",event=>{
  if(landingDrag?.id===event.pointerId)hoverLanding(event)
});
main.addEventListener("pointerup",event=>{
  if(landingDrag?.id!==event.pointerId)return;
  const choice=hoverLanding(event);
  landingDrag=null;
  stationTurn(choice.dataset.rig);
});
main.addEventListener("pointercancel",()=>{
  main.querySelector(".ss-over")?.classList.remove("ss-over");
  landingDrag=null;
});
function stationTurn(move){
  const state=game.rig;
  if(move==="reset"){
    const dialog=document.createElement("dialog");
    dialog.className="ss-dialog";
    dialog.innerHTML='<form method="dialog"><h2>Start this adventure over?</h2><p>Return to the first example. Your earned stars stay on the map.</p><button value="cancel">Keep playing</button> <button value="reset">Start over</button></form>';
    main.append(dialog);
    dialog.onclose=()=>dialog.remove();
    dialog.querySelector("form").onsubmit=event=>{
      if(event.submitter?.value!=="reset"||game?.rig!==state)return;
      event.preventDefault();
      dialog.close();
      game.index=0;newRound();saveSkyCheckpoint();render(true);
    };
    dialog.showModal();
    return;
  }
  moveStation(game.level,game.index,state,move);
  if(state.solved){game.status="correct";recordSolved()}
  saveSkyCheckpoint();
  render(false);
  cue(state.solved||state.passed?"win":state.board.miss?"retry":"select");
  const hint=main.querySelector(".ss-instructions");
  const button=main.querySelector('[data-rig="'+move+'"]');
  const focus=state.solved?main.querySelector("#next"):move.startsWith("unit:")&&main.querySelector("[data-blue]")||button||main.querySelector("#puzzle-title");
  focus?.focus({preventScroll:true});
  if(["show","test","continue","help","return"].includes(move)||hint.getBoundingClientRect().bottom>innerHeight)hint.scrollIntoView({block:"nearest",behavior:"instant"});
  announce(hint.innerText);
}
main.addEventListener("change",event=>{
  if(game?.rig&&event.target.matches("[data-blue]"))stationTurn("unit:"+event.target.value)
});
main.addEventListener("input",event=>{
  if(!game?.rig||!event.target.matches("[data-blue]"))return;
  const n=Number(event.target.value),max=Number(event.target.max),parts=game.rig.board.parts;
  main.querySelector(".ss-blue").style.width=n*100/max+"%";
  const label=main.querySelectorAll(".ss-line")[1];
  label.textContent="Blue · "+n+"/"+parts+(max>parts?" · "+max/parts+" whole lengths":"");
});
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
  saveSkyCheckpoint();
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
    openIsland(legacyDelivery, true);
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
  if(action==="extra" && game?.reward && game.rig && !game.practiceBattle){
    game={level:game.level,index:0,extra:true,reward:false};
    newRound();render(true);return;
  }
  if (!game || game.reward) return;
  if (action === "station" && game.rig){
    stationTurn(button.dataset.rig);
    return;
  }
  if (action === "crossing" || action === "cargo") {
    playMove(button.dataset.move);
    return;
  }
  if(action==="mail" && game.mail && game.status!=="correct"){
    const previous=game.mail.phase;
    moveMail(game.index,game.mail,button.dataset.move,button.dataset.value);
    if(game.mail.phase==="done"){game.status="correct";recordSolved();}
    saveSkyCheckpoint();
    render(false);
    const same='[data-action="mail"][data-move="'+CSS.escape(button.dataset.move)+'"][data-value="'+CSS.escape(button.dataset.value||"")+'"]';
    (game.mail.phase==="done"?main.querySelector("#next"):previous===game.mail.phase?main.querySelector(same)||main.querySelector("#puzzle-title"):main.querySelector("#puzzle-title"))?.focus({preventScroll:true});
    announce(game.mail.message);return;
  }
  if(action==="gear-school" && game.crossing?.id==="gear" && game.status!=="correct"){
    const v=button.dataset.value,cs=game.crossingState;
    if(v==="go"&&cs.lessonStage==="ready"){cs.lessonStage="mission";cs.lessonMessage="";}
    else if(v==="show"){cs.lessonStage="shown";cs.lessonMessage="Watch the pointer. From the left, one clockwise gap ends at the upper right.";}
    else if(v==="try"){cs.lessonStage="guided";cs.lessonMessage="From the left, where will two clockwise gaps land?";}
    else if(cs.lessonStage==="guided"){cs.lessonStage=v==="lower"?"ready":"guided";cs.lessonMessage=v==="lower"?"Two of three equal gaps end at the lower right. Copperwing’s larger gear uses quarters.":"The upper right is one gap. Trace one more clockwise.";}
    saveSkyCheckpoint();render(false,"#puzzle-title");announce(cs.lessonMessage);return;
  }
  if (action === "sky" && game.sky && game.status !== "correct") {
    const state=game.sky;
    const oldPhase=state.phase;
    const misses=state.misses;
    moveSkyTool(game.level,game.index,state,button.dataset.move,button.dataset.value);
    if(button.dataset.move==="check"){
      if(state.won || state.trained || state.branch)cue("win");
      else if(state.misses>misses || state.phase==="guided")cue("retry");
    }
    if(state.won){game.status="correct";recordSolved();}
    saveSkyCheckpoint();
    const selector='[data-action="sky"][data-move="'+CSS.escape(button.dataset.move)+'"][data-value="'+CSS.escape(button.dataset.value)+'"]';
    render(false);
    const nextControl=state.won?main.querySelector("#next"):oldPhase!==state.phase?main.querySelector("#puzzle-title"):
      main.querySelector(selector)||main.querySelector(".sk-desk button:not(:disabled)")||main.querySelector("#puzzle-title");
    nextControl?.focus({preventScroll:true});
    if(oldPhase!==state.phase || state.won || state.branch || ["prepare","show","check"].includes(button.dataset.move)){
      const region=oldPhase!==state.phase?nextControl:main.querySelector(".sk-desk");
      region?.scrollIntoView({block:"nearest",behavior:"instant"});
    }
    announce(state.message);
    return;
  }
  if (action === "lesson-return" && game.crossing) {
    const workshop = main.querySelector(".tile-workshop");
    workshop.open = false;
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
    }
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
      announce("Tap a selected number to remove it, or choose Clear my numbers.");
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
  if (!parentShore(initialIsland) && !history.state?.numberQuestMapBehind) {
    history.replaceState(null, "", islandUrl());
    openIsland(initialIsland, fromBridge, practice);
  } else start(initialIsland, fromBridge, practice);
} else {
  if (new URLSearchParams(location.search).has("island")) history.replaceState(null, "", islandUrl());
  render(false);
}

function refreshMap() {
  if (!game) { Object.assign(progress, readProgress()); render(false); }
}
window.addEventListener("pageshow", event => { if (event.persisted) refreshMap(); });
window.addEventListener("storage", event => {
  if (!event.key || event.key === storageKey || event.key === "atlas-cloudwing-v2-game") refreshMap();
});
mountSiteMenu();
