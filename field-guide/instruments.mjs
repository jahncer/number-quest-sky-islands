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
        "Tap Weigh the sealed jar. Remember its starting mass.",
        "The jar weighs 230 g. Tap Swirl the jar to mix the sugar and water.",
        "The sugar has dissolved. Tap Weigh it again to see if the mass changed.",
        "Both readings are 230 g. Tap Save both readings to add them to your field log.",
      ][phase] +
      "</p>" +
      button("lab-action", names[phase] || "Save both readings", String(phase), "primary")
    );
  }
  const beats = draft.beats || [];
  return (
    '<p class="field-action">' + (beats.length < 4
      ? "Tap a sound or Rest for beat " + (beats.length + 1) + ". Each tap fills one beat."
      : "Four beats are ready. Play your signal, change a beat with Undo, or save it for the crew.") +
    '</p><div class="beat-strip" data-beat-strip="composition" aria-label="Your composition">' +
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
    button("score-save", "Save my signal", "", "primary", beats.length === 4 ? "" : "disabled") +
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
