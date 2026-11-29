import { esc } from "./ui.mjs";

// Use the scenery and painted props the player has already met in each world.
const scenes = {
  musicLaunch: ["river", "ferry", "sail", "Your signal launched the ferry!"],
  musicHome: ["river", "ferry", "home", "Your ferry is home!"],
  geography: ["river", "ferry", "sail", "Under way on the Hudson!"],
  reading: ["dispatch-port", "envelope", "deliver", "Mail for the dispatch crew!"],
  math: ["maker-wharf", "parcel", "load", "Cargo aboard!"],
  history: ["exhibit-hall", "map-roll", "file", "Into the museum archive!"],
  science: ["field-station", "jar", "discover", "A discovery for the field station!"],
  studio: ["maker-wharf", "drum", "drum", "The wharf band cheers!"],
};

export function outcomeScene(key, { waiting = false, title } = {}) {
  const [background, prop, action, earned] = scenes[key];
  const caption = title || (waiting ? "Ready at the dock" : earned);
  return `<div class="outcome-scene outcome-${action} ${waiting ? "at-dock" : "earned"}"
    style="--backdrop:url('${new URL(background + ".webp", import.meta.url).href}')" ${waiting ? "" : "data-outcome"}>
    <div class="outcome-art" aria-hidden="true">
      <img class="outcome-prop" alt="" src="./field-guide/${prop}.webp">
      ${action === "deliver" ? '<img class="outcome-bag" alt="" src="./field-guide/satchel.webp">' : ""}
    </div>
    <${waiting ? "p" : "h2"} class="outcome-caption"${waiting ? "" : ' tabindex="-1"'}>${esc(caption)}</${waiting ? "p" : "h2"}>
  </div>`;
}

export function animateOutcome(scene) {
  if (!scene) return;
  const still = document.body.classList.contains("quiet") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still) {
    scene.classList.add("celebrating");
    // A replay can start while the first crossing is still in progress.
    for (const animation of scene.getAnimations({ subtree: true })) {
      animation.currentTime = 0;
      animation.play();
    }
  }
  scene.scrollIntoView({ block: "nearest", behavior: still ? "instant" : "smooth" });
}
