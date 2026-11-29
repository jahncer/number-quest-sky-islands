const soundtrack = document.querySelector("#soundtrack");
const toggle = document.querySelector("#music-toggle");
const label = toggle.querySelector(".music-label");
const status = document.querySelector("#music-status");
const preferenceKey = "number-quest-music";
const tracks = {
  adventure: { file: "./adventure-theme.mp3?v=gentler-mix-1", title: "The World At Your Door" },
  boss: { file: "./guardian-theme.mp3?v=gentler-mix-1", title: "Showdown of Misdeeds" }
};
let enabled = true;
let scene = "adventure";
let waitingForTap = false;

try {
  enabled = localStorage.getItem(preferenceKey) !== "off";
} catch {}

function updateToggle() {
  toggle.setAttribute("aria-pressed", String(enabled && !waitingForTap));
  label.textContent = waitingForTap ? "Play music" : "Music";
  toggle.title = tracks[scene].title;
  toggle.setAttribute("aria-label", waitingForTap ? "Play background music" : "Background music");
}

function reportError() {
  if (!enabled) return;
  enabled = false;
  waitingForTap = false;
  status.textContent = "Music couldn’t play. Tap Music to try again.";
  updateToggle();
}

function tryPlaying() {
  if (!enabled || !soundtrack.paused) return;
  const requestedScene = scene;
  soundtrack.play().catch((error) => {
    if (scene !== requestedScene || !enabled || error.name === "AbortError") return;
    if (error.name === "NotAllowedError") {
      waitingForTap = soundtrack.paused;
      updateToggle();
    } else reportError();
  });
}

function updateScene() {
  const next = document.body.dataset.scene;
  if (!tracks[next] || next === scene) return;
  scene = next;
  soundtrack.src = tracks[scene].file;
  updateToggle();
  tryPlaying();
}

soundtrack.addEventListener("error", reportError);
soundtrack.addEventListener("playing", () => {
  waitingForTap = false;
  updateToggle();
});
document.addEventListener("number-quest:scene", updateScene);
toggle.addEventListener("click", () => {
  enabled = waitingForTap || !enabled;
  waitingForTap = false;
  status.textContent = "";
  try {
    localStorage.setItem(preferenceKey, enabled ? "on" : "off");
  } catch {}
  updateToggle();
  if (!enabled) {
    soundtrack.pause();
    return;
  }
  if (soundtrack.error) soundtrack.load();
  tryPlaying();
});

document.addEventListener("click", (event) => {
  if (!toggle.contains(event.target)) tryPlaying();
});
document.addEventListener("keydown", (event) => {
  if (!toggle.contains(event.target) && !event.repeat) tryPlaying();
});

updateToggle();
updateScene();
tryPlaying();
