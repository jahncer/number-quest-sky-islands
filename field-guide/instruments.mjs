import { button, esc } from "./ui.mjs";

export function instrumentView(step, draft) {
  if (step.type === "plot") {
    const point = draft.point || [0, 0];
    const cells = [];
    for (let y = 4; y >= 0; y--) {
      cells.push('<span class="axis">' + y + "</span>");
      for (let x = 0; x <= 4; x++) {
        const selected = point[0] === x && point[1] === y;
        cells.push(
          button(
            "point",
            selected ? "◆" : "·",
            [x, y].join(","),
            "grid-point",
            'aria-label="Plot (' + x + ", " + y + ')" aria-pressed="' + selected + '"',
          ),
        );
      }
    }
    cells.push("<span></span>", ...[0, 1, 2, 3, 4].map((n) => '<span class="axis">' + n + "</span>"));
    return (
      '<div class="cartesian" role="group" aria-label="Flight chart. East increases to the right and north increases up.">' +
      cells.join("") +
      '</div><p class="quantity">Your point: (' +
      point.join(", ") +
      ")</p>" +
      button("plot-check", "Launch here", "", "primary")
    );
  }
  if (step.type === "experiment") {
    const phase = draft.phase || 0;
    const names = ["Weigh the sealed jar", "Swirl the jar", "Weigh it again"];
    return (
      '<div class="balance"><div class="jar"><span class="sugar ' +
      (phase >= 2 ? "dissolved" : "") +
      '"></span></div><div class="scale">' +
      (phase === 0 || phase === 2 ? "— g" : "230 g") +
      "</div></div><p>" +
      [
        "Place the closed jar on Pip’s scale. The sugar cube is still visible.",
        "Before swirling: 230 g. Keep the lid closed.",
        "The sugar has dissolved. Check the scale again.",
        "Before: 230 g. After: 230 g. No material escaped.",
      ][phase] +
      "</p>" +
      button("lab-action", names[phase] || "Enter both readings", String(phase), "primary")
    );
  }
  const beats = draft.beats || [];
  return (
    '<div class="beat-strip" aria-label="Your composition">' +
    [0, 1, 2, 3]
      .map((i) => "<span><small>Beat " + (i + 1) + "</small><b>" + esc(beats[i] || "—") + "</b></span>")
      .join("") +
    '</div><div class="choices">' +
    ["Drum", "Bell", "Wood", "Rest"]
      .map((v) => button("beat", v, v, "tile", beats.length === 4 ? "disabled" : ""))
      .join("") +
    '</div><div class="controls">' +
    button("beat-undo", "Undo last beat", "", "", beats.length ? "" : "disabled") +
    button("listen", "Play my signal", "", "", beats.length ? "" : "disabled") +
    button("score-save", "Stitch my signal", "", "primary", beats.length === 4 ? "" : "disabled") +
    "</div>"
  );
}

export function instrumentMove(step, draft, action, value) {
  if (step.type === "plot") {
    if (action === "point") {
      const point = value.split(",").map(Number);
      if (point.length === 2 && point.every((n) => Number.isInteger(n) && n >= 0 && n <= 4))
        return { draft: { point } };
    }
    if (action === "plot-check") {
      const point = draft.point || [0, 0];
      if (point[0] === 3 && point[1] === 2) return { answer: { type: "plot", text: "(3, 2)" } };
      return {
        hint:
          point[0] !== 3
            ? "Find the column three steps east of zero."
            : "Stay in this column and find the row two steps north.",
      };
    }
  }
  if (step.type === "experiment" && action === "lab-action") {
    const phase = draft.phase || 0;
    if (Number(value) !== phase) return {};
    return phase === 3
      ? { answer: { type: "experiment", text: "230 g before and after" } }
      : { draft: { phase: phase + 1 } };
  }
  if (step.type === "compose") {
    const beats = draft.beats || [];
    if (action === "beat" && beats.length < 4 && ["Drum", "Bell", "Wood", "Rest"].includes(value))
      return { draft: { beats: [...beats, value] } };
    if (action === "beat-undo") return { draft: { beats: beats.slice(0, -1) } };
    if (action === "score-save" && beats.length === 4)
      return { answer: { type: "compose", text: beats.join(" · ") } };
  }
  return {};
}
let sound;
export function playNotes(notes) {
  const audio = document.querySelector("#soundtrack");
  if (
    document.body.classList.contains("quiet") ||
    document.querySelector("#music-toggle").getAttribute("aria-pressed") !== "true"
  )
    return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    sound ??= new Ctx();
    sound.resume().catch(() => {});
    notes.forEach((note, i) => {
      if (note === "Rest") return;
      const pitch = { Drum: 115, Bell: 740, Wood: 420 }[note];
      if (!pitch) return;
      const start = sound.currentTime + i * 0.38,
        osc = sound.createOscillator(),
        amp = sound.createGain();
      osc.type = note === "Bell" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(pitch, start);
      amp.gain.setValueAtTime(0.0001, start);
      amp.gain.exponentialRampToValueAtTime(0.06 * audio.volume + 0.0001, start + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
      osc.connect(amp);
      amp.connect(sound.destination);
      osc.start(start);
      osc.stop(start + 0.26);
    });
  } catch {}
}
