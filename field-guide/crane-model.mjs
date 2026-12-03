// Each placement owns a rectangular set of unit cubes on one horizontal layer.
export const holds = {
  example: [2, 2, 2],
  practice: [3, 2, 1],
  harbor: [3, 2, 3],
  island: [4, 2, 2],
  redesign: [6, 3, 1],
};
export const manifests = { harbor: [6, 12, 18], island: [16, 8, 18], redesign: [12, 18, 24] };
export const capacity = ([w, d, h]) => w * d * h;
export function newVoyage(job = "harbor") {
  return { job, order: null, firstOrder: null, placements: [], viewed: 0, top: false, tray: null,
    assisted: false, predictionHelp: false, loadingHelp: false, revised: false, sent: false };
}
export function initialCrane() {
  return { version: 1, phase: "example", exampleLayers: 0, exampleReturn: "", practiceSize: 0,
    voyage: newVoyage(), receipts: {}, redesignChoice: "" };
}
export function cubesIn(placements) {
  return placements.reduce((sum, p) => sum + p.w * p.d, 0);
}
export function cells(placements) {
  const occupied = new Set();
  for (const p of placements) {
    for (let y = p.y; y < p.y + p.d; y++)
      for (let x = p.x; x < p.x + p.w; x++) occupied.add([x, y, p.z].join(","));
  }
  return occupied;
}
export function placementIssue(shape, built, p, stock) {
  const [width, depth, height] = shape;
  if (![p.x, p.y, p.z, p.w, p.d].every(Number.isInteger) || p.w < 1 || p.d < 1 ||
      p.x < 0 || p.y < 0 || p.z < 0 || p.z >= height || p.x + p.w > width || p.y + p.d > depth)
    return "edge";
  const occupied = cells(built);
  for (let y = p.y; y < p.y + p.d; y++) {
    for (let x = p.x; x < p.x + p.w; x++) {
      if (occupied.has([x,y,p.z].join(","))) return "overlap";
      if (p.z && !occupied.has([x,y,p.z-1].join(","))) return "support";
    }
  }
  return cubesIn(built) + p.w * p.d > stock ? "stock" : "";
}
export function canSail(v) {
  const shape = holds[v.job];
  if (!shape || v.order !== capacity(shape)) return false;
  const placed = [];
  for (const p of v.placements) {
    if (placementIssue(shape, placed, p, v.order)) return false;
    placed.push(p);
  }
  return cells(placed).size === capacity(shape);
}
export function openLayer(v) {
  const [w,d,h] = holds[v.job];
  for (let z = 0; z < h; z++) if (cubesIn(v.placements.filter(p=>p.z===z)) < w*d) return z;
  return h - 1;
}
export function recordShipment(s) {
  if (!canSail(s.voyage) || s.voyage.sent) return false;
  const v = s.voyage;
  v.sent = true;
  const receipt = { cubes: cubesIn(v.placements), firstOrder: v.firstOrder, assisted: v.assisted,
    predictionHelp: v.predictionHelp ?? v.assisted, loadingHelp: v.loadingHelp ?? false,
    revised: v.revised, independentPrediction: !v.familiar && v.job !== "redesign" &&
      !(v.predictionHelp ?? v.assisted) && v.firstOrder === capacity(holds[v.job]) };
  if (v.job === "redesign") {
    receipt.firstShape = s.redesignChoice;
    receipt.independentShapeChoice = s.redesignChoice === "long";
  }
  // First-run evidence survives a voluntary replay of the same known problem.
  s.receipts[v.job] ??= receipt;
  s.phase = "receipt";
  return true;
}
