let context;

const melodies = {
  select: [660],
  move: [392, 494],
  retry: [392, 349],
  win: [523, 659, 784, 1046],
};
export function cue(kind) {
  if (!melodies[kind] || document.hidden || document.getElementById("music-toggle")?.getAttribute("aria-pressed") !== "true") return;
  try {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === "suspended") void context.resume().catch(() => {});
    melodies[kind].forEach((frequency, index) => {
      const start = context.currentTime + index * 0.09;
      const tone = context.createOscillator();
      const volume = context.createGain();
      tone.type = "sine";
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, start);
      volume.gain.exponentialRampToValueAtTime(0.035, start + 0.014);
      volume.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
      tone.connect(volume).connect(context.destination);
      tone.start(start);
      tone.stop(start + 0.18);
    });
  } catch { /* All clues and results are also presented on-screen. */ }
}
