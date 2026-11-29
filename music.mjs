const soundtrack = document.querySelector("#soundtrack");
const toggle = document.querySelector("#music-toggle");
const status = document.querySelector("#music-status");

function updateToggle() {
  toggle.setAttribute("aria-pressed", String(!soundtrack.paused && !soundtrack.ended));
}

function reportError() {
  status.textContent = "Music couldn’t play. Tap Music to try again.";
  updateToggle();
}

for (const event of ["play", "pause", "ended"]) {
  soundtrack.addEventListener(event, updateToggle);
}
soundtrack.addEventListener("error", reportError);

toggle.addEventListener("click", async () => {
  status.textContent = "";
  if (!soundtrack.paused) {
    soundtrack.pause();
    return;
  }
  try {
    if (soundtrack.error) soundtrack.load();
    await soundtrack.play();
  } catch (error) {
    if (error.name !== "AbortError") reportError();
  }
});
