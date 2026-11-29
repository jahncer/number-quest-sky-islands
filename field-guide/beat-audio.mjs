import { softenMusic } from "../audio-mix.mjs";

export const beatSeconds = 0.6;
const sampleRate = 22050;
const samplesPerBeat = Math.round(beatSeconds * sampleRate);
const sounds = new Map();

// Render a single, gapless clip so a tap starts the whole pattern, including silent beats.
function instrument(note) {
  if (sounds.has(note)) return sounds.get(note);
  const samples = new Int16Array(samplesPerBeat);
  let seed = 7, previousNoise = 0;
  for (let i = 0; i < samples.length; i++) {
    const t = i / sampleRate, phase = 2 * Math.PI * t;
    let value;
    switch (note) {
      case "Wood":
        value = (0.58 * Math.sin(phase * 710) + 0.3 * Math.sin(phase * 1090)) * Math.exp(-35 * t);
        break;
      case "Bell":
        value = 0.46 * Math.sin(phase * 784) * Math.exp(-7 * t) +
          0.21 * Math.sin(phase * 2093) * Math.exp(-12 * t);
        break;
      case "Drum":
        value = 0.78 * Math.sin(phase * 92 + 7 * (1 - Math.exp(-40 * t))) * Math.exp(-16 * t);
        break;
      case "Clap": {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        const noise = seed / 2147483648 - 1;
        const burst = t < 0.036 ? Math.exp(-130 * (t % 0.012)) : Math.exp(-27 * (t - 0.036));
        value = 0.46 * (noise - 0.65 * previousNoise) * burst;
        previousNoise = noise;
        break;
      }
      default:
        return samples; // Rest
    }
    const fade = Math.min(1, i / 40, (samples.length - 1 - i) / 150);
    samples[i] = Math.round(value * fade * 32767);
  }
  sounds.set(note, samples);
  return samples;
}

export function rhythmClip(notes) {
  const samples = notes.map(instrument);
  const size = notes.length * samplesPerBeat * 2;
  const header = new DataView(new ArrayBuffer(44));
  function tag(offset, name) {
    for (let i = 0; i < name.length; i++) header.setUint8(offset + i, name.charCodeAt(i));
  }
  tag(0, "RIFF");
  header.setUint32(4, 36 + size, true);
  tag(8, "WAVE");
  tag(12, "fmt ");
  header.setUint32(16, 16, true);
  header.setUint16(20, 1, true); // PCM, mono, 16-bit.
  header.setUint16(22, 1, true);
  header.setUint32(24, sampleRate, true);
  header.setUint32(28, sampleRate * 2, true);
  header.setUint16(32, 2, true);
  header.setUint16(34, 16, true);
  tag(36, "data");
  header.setUint32(40, size, true);
  return new Blob([header, ...samples], { type: "audio/wav" });
}

let current;
export function stopNotes() {
  if (!current) return;
  const { player, url, frame, lit } = current;
  current = undefined;
  cancelAnimationFrame(frame);
  lit?.classList.remove("sounding");
  player.onended = player.onerror = null;
  player.pause();
  player.removeAttribute("src");
  player.load();
  URL.revokeObjectURL(url);
  softenMusic("rhythm", false);
}

export function playNotes(notes, { strip, explicit = false, action } = {}) {
  stopNotes();
  if (!notes.length || (!explicit && document.body.classList.contains("quiet"))) return;
  const player = document.getElementById("lesson-sound");
  const url = URL.createObjectURL(rhythmClip(notes));
  const run = current = { player, url, lit: null, frame: 0 };
  player.src = url;
  softenMusic("rhythm", true);
  player.onended = stopNotes;
  let visualStart;
  function showBeat() {
    if (current !== run) return;
    const elapsed = visualStart === undefined ? player.currentTime : (performance.now() - visualStart) / 1000;
    const beat = Math.floor(elapsed / beatSeconds);
    if (beat >= notes.length) { stopNotes(); return; }
    const lit = document.querySelector(`[data-beat-strip="${strip}"]`)?.children[beat];
    if (run.lit !== lit) {
      run.lit?.classList.remove("sounding");
      lit?.classList.add("sounding");
      run.lit = lit;
    }
    run.frame = requestAnimationFrame(showBeat);
  }
  function unavailable() {
    if (current !== run || visualStart !== undefined) return;
    visualStart = performance.now();
    softenMusic("rhythm", false);
    if (explicit) {
      const trigger = document.querySelector(`[data-act="${action}"]`);
      const notice = document.createElement("p");
      notice.className = "response";
      notice.setAttribute("role", "status");
      notice.textContent = strip ? "Sound couldn’t play. Follow the highlighted beats or press Play again." :
        "Sound couldn’t play. Check your device’s sound and try again.";
      trigger?.after(notice);
    }
    if (!strip) stopNotes();
  }
  player.onerror = unavailable;
  player.play().catch(unavailable);
  if (strip) run.frame = requestAnimationFrame(showBeat);
}
