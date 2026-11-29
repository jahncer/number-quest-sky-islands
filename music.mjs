const soundtrack = document.querySelector("#soundtrack");
const toggle = document.querySelector("#music-toggle");
const status = document.querySelector("#music-status");
const preferenceKey = "number-quest-music";
let enabled = true;

try {
  enabled = localStorage.getItem(preferenceKey) !== "off";
} catch {}

function updateToggle() {
  toggle.setAttribute("aria-pressed", String(enabled));
}

function reportError() {
  if (!enabled) return;
  enabled = false;
  status.textContent = "Music couldn’t play. Tap Music to try again.";
  updateToggle();
}

function tryPlaying() {
  if (!enabled || !soundtrack.paused) return;
  soundtrack.play().catch((error) => {
    if (error.name !== "NotAllowedError" && error.name !== "AbortError") reportError();
  });
}

soundtrack.addEventListener("error", reportError);
toggle.addEventListener("click", () => {
  enabled = !enabled;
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
tryPlaying();
