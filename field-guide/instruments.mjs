import { composeMove, composeView } from "./voyage.mjs?v=panel-1";
import { button } from "./ui.mjs";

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
  return composeView(draft);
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
  if (step.type === "compose") return composeMove(draft, action, value);
  return {};
}
