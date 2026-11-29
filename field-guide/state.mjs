export const explorers = ["Fox", "Heron", "Otter", "Finch"];
export const storagePrefix = "adventure-atlas-field-v1:";
const memory = new Map();
const unsaved = new Set();
let storageWorks = true;

function read(key) {
  if (unsaved.has(key)) return memory.get(key);
  try {
    const value = localStorage.getItem(key);
    if (value !== null) memory.set(key, value);
    return value;
  } catch {
    storageWorks = false;
    return memory.get(key);
  }
}

function write(key, value) {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
    unsaved.delete(key);
    storageWorks = unsaved.size === 0;
  } catch {
    unsaved.add(key);
    storageWorks = false;
  }
}

export const canSave = () => storageWorks;
export function explorer() {
  const saved = read(storagePrefix + "explorer");
  return explorers.includes(saved) ? saved : explorers[0];
}
export function switchExplorer(name) {
  if (explorers.includes(name)) write(storagePrefix + "explorer", name);
}
export function fresh() {
  return { missions: {}, days: [], quiet: false, hidePennant: false, sail: "amber" };
}
export function load(name = explorer()) {
  let saved;
  try {
    saved = JSON.parse(read(storagePrefix + name));
  } catch {}
  if (!saved || typeof saved !== "object") return fresh();
  const state = fresh();
  if (saved.missions && typeof saved.missions === "object" && !Array.isArray(saved.missions)) {
    state.missions = saved.missions;
  }
  if (Array.isArray(saved.days))
    state.days = [...new Set(saved.days.filter((day) => typeof day === "string"))];
  state.quiet = saved.quiet === true;
  state.hidePennant = saved.hidePennant === true;
  if (["amber", "teal", "plum"].includes(saved.sail)) state.sail = saved.sail;
  return state;
}
export function localDay(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function visit(state, day = localDay()) {
  if (!state.days.includes(day)) state.days.push(day);
}
export function change(name, fn, counts = false) {
  const state = load(name);
  fn(state);
  if (counts) visit(state);
  write(storagePrefix + name, JSON.stringify(state));
  return state;
}
export function progress(state, id) {
  return {
    index: 0,
    answers: {},
    hints: {},
    draft: {},
    review: "",
    finished: false,
    ...state.missions[id],
  };
}
export function updateMission(name, id, fn, counts = false) {
  return change(
    name,
    (state) => {
      const row = progress(state, id);
      fn(row);
      state.missions[id] = row;
    },
    counts,
  );
}
export function orderedChoices(items, key) {
  // Keep pieces in the same positions on retries and resumed visits.
  const out = items.slice();
  let seed = 1;
  for (const char of key) seed = (Math.imul(seed, 31) + char.codePointAt(0)) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  if (out.length > 1 && out.every((item, i) => item === items[i])) out.push(out.shift());
  return out;
}
