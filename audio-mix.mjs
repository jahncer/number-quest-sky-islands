// The music files carry the quieter play level, including on tablets with hardware volume.
const foreground = new Set();
let mutedForCue = false;

export function softenMusic(reason, active) {
  if (active) foreground.add(reason);
  else foreground.delete(reason);
  const music = document.getElementById("soundtrack");
  if (!music) return;
  const softer = foreground.size > 0;
  music.volume = softer ? 0.28 : 1;
  // Some tablet players ignore per-element volume but honor mute.
  if (softer && music.volume > 0.5 && !music.muted) {
    music.muted = true;
    mutedForCue = true;
  } else if (!softer && mutedForCue) {
    music.muted = false;
    mutedForCue = false;
  }
}
