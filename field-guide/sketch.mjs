import { button } from "./ui.mjs";
const clamp = (n, max) => Math.max(0, Math.min(max, Math.round(Number(n) || 0)));
export function drawingLines(paths = []) {
  if (!Array.isArray(paths)) return "";
  return paths
    .slice(-48)
    .map((path) => {
      if (!Array.isArray(path) || !path.length) return "";
      const points = path.slice(0, 160).map((point) => [clamp(point?.[0], 400), clamp(point?.[1], 180)]);
      if (points.length === 1)
        return '<circle cx="' + points[0][0] + '" cy="' + points[0][1] + '" r="2" fill="currentColor"/>';
      return '<polyline points="' + points.map((p) => p.join(",")).join(" ") + '"/>';
    })
    .join("");
}
export function savedSketch(paths) {
  return paths?.length
    ? '<svg class="ink-pad saved-sketch" viewBox="0 0 400 180" role="img" aria-label="Saved field sketch">' +
        drawingLines(paths) +
        "</svg>"
    : "";
}
export function sketchPad(paths = []) {
  return (
    '<div class="sketch-box"><p>Draw with your finger, or use the keyboard arrows and Space to mark a line.</p><svg viewBox="0 0 400 180" preserveAspectRatio="none" class="ink-pad" data-pad tabindex="0" role="group" aria-label="Field sketch. Arrow keys move, Space starts or ends a line."><g>' +
    drawingLines(paths) +
    '</g><g data-preview></g><circle class="ink-cursor" cx="200" cy="90" r="4"/></svg><div class="controls">' +
    button("ink-undo", "Undo last stroke", "", "", paths.length ? "" : "disabled") +
    button("ink-save", "Save my sketch", "", "primary", paths.length ? "" : "disabled") +
    "</div></div>"
  );
}
export function bindSketch(root, onStroke) {
  let line = null,
    pointer = null;
  const cursor = [200, 90];
  const position = (pad, x, y) => {
    const box = pad.getBoundingClientRect();
    return [clamp(((x - box.left) * 400) / box.width, 400), clamp(((y - box.top) * 180) / box.height, 180)];
  };
  function update(pad, point) {
    if (line && line.length < 160) {
      const last = line.at(-1);
      if (!last || Math.abs(point[0] - last[0]) + Math.abs(point[1] - last[1]) >= 2) line.push([...point]);
      pad.querySelector("[data-preview]").innerHTML = drawingLines([line]);
    }
  }
  function finish(pad) {
    const path = line;
    line = null;
    pointer = null;
    if (!path?.length) return;
    pad.querySelector("g").insertAdjacentHTML("beforeend", drawingLines([path]));
    pad.querySelector("[data-preview]").replaceChildren();
    onStroke(path);
  }
  root.addEventListener("pointerdown", (e) => {
    const pad = e.target.closest("[data-pad]");
    if (!pad || pointer !== null) return;
    line = [];
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    update(pad, position(pad, e.clientX, e.clientY));
  });
  root.addEventListener("pointermove", (e) => {
    const pad = e.target.closest("[data-pad]");
    if (pad && e.pointerId === pointer) update(pad, position(pad, e.clientX, e.clientY));
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    root.addEventListener(type, (e) => {
      const pad = e.target.closest("[data-pad]");
      if (pad && e.pointerId === pointer) finish(pad);
    });
  }
  root.addEventListener("focusout", (e) => {
    const pad = e.target.closest("[data-pad]");
    if (pad && line) finish(pad);
  });
  root.addEventListener("keydown", (e) => {
    const pad = e.target.closest("[data-pad]");
    if (!pad || pointer !== null) return;
    if (e.key === " ") {
      e.preventDefault();
      if (line) finish(pad);
      else {
        line = [];
        update(pad, cursor);
      }
      return;
    }
    const dir = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowDown: [0, 8], ArrowUp: [0, -8] }[e.key];
    if (!dir) return;
    e.preventDefault();
    cursor[0] = clamp(cursor[0] + dir[0], 400);
    cursor[1] = clamp(cursor[1] + dir[1], 180);
    const dot = pad.querySelector(".ink-cursor");
    dot.setAttribute("cx", cursor[0]);
    dot.setAttribute("cy", cursor[1]);
    update(pad, cursor);
  });
}
