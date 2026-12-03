(() => {
  "use strict";
  const chapters = ["dawn", "dock", "clover", "echo", "home"];
  function normalizeDispatch(value) {
    const mark=n=>Number.isInteger(n)&&n>=0&&n<=6?n:null;
    const route=r=>["four-six","six-four","four-four"].includes(r)?r:null;
    const prediction=mark(value?.prediction), choice=prediction===5?route(value?.choice):null;
    return {open:value?.open===true, selected:mark(value?.selected), prediction, first:mark(value?.first)??prediction,
      choice, firstRoute:route(value?.firstRoute)??choice, won:choice==="four-six"||choice==="six-four"};
  }
  function normalize(raw) {
    const value = raw && typeof raw === "object" ? raw : {};
    const chapter = chapters.includes(value.chapter) ? value.chapter : "dawn";
    const phase = chapter === "home" ? (value.phase === "finale" ? "finale" : "homeward") :
      chapter === "dawn" && value.phase === "rescued" ? "rescued" : "ready";
    const state = {
      version: 3, chapter, phase, everHome: value.everHome === true || (chapter === "home" && phase === "finale"), sound: value.sound !== false,
      dockStep: ["half", "quarter", "ready", "done"].includes(value.dockStep) ? value.dockStep : "half",
      windDispatch: normalizeDispatch(value.windDispatch), netPlan: null, schoolOpen: value.schoolOpen === true,
      schoolState: value.schoolState && typeof value.schoolState === "object" ? value.schoolState : null,
      caught: Array.isArray(value.caught) ? [...new Set(value.caught.filter(item => typeof item === "string"))] : [],
      calmChime: chapter === "dawn" && phase === "rescued" && value.calmChime === "dawn-0-3" ? value.calmChime : null,
      dawnMiss: Number.isInteger(value.dawnMiss) && [4, 6].includes(value.dawnMiss) && phase === "ready" ? value.dawnMiss : null,
    };
    const index = chapter === "clover" ? 1 : chapter === "echo" ? 2 : null;
    const plan = value.netPlan, parts = index === 1 ? 12 : 6;
    if (index && plan?.index === index && (plan.net === null ||
      Number.isInteger(plan.net) && plan.net >= 0 && plan.net <= parts)) {
      const correct = plan.net === (index === 1 ? 7 : 4);
      state.netPlan = {
        index, net: plan.net,
        phase: plan.phase === "caught" && correct ? "caught" :
          plan.phase === "miss" && plan.net !== null && !correct ? "miss" : "planning",
        measuring: plan.measuring === true,
        modelStep: Number.isInteger(plan.modelStep) && plan.modelStep >= 0 && plan.modelStep <= 3 ? plan.modelStep : 0,
        modelFirstStart: [0,3,5].includes(plan.modelFirstStart)?plan.modelFirstStart:null,
        modelStart: [0,3,5].includes(plan.modelStart)?plan.modelStart:null,
        helpFocus: plan.helpFocus === "example" ? "example" : "rescue",
      };
    }
    return state;
  }
  function legacyState(value) {
    if (!value || !Number.isInteger(value.stage)) return null;
    return normalize({
      ...value,
      chapter: value.phase === "finale" ? "home" : value.stage > 0 ? "dock" : "dawn",
    });
  }
  function createStore({ key, reviewRun, persistent, session }) {
    let memory = null;
    let available = true;
    const get = (provider, name) => {
      try {
        const text = provider()?.getItem(name);
        return text ? JSON.parse(text) : null;
      } catch { return null; }
    };
    function write(snapshot) {
      memory = normalize({ ...snapshot, everHome: memory?.everHome || snapshot.everHome });
      try {
        const storage = (reviewRun ? session : persistent)();
        if (!storage) throw new Error("Storage unavailable");
        storage.setItem(key, JSON.stringify(memory));
        available = true;
      } catch { available = false; }
      return memory;
    }
    function read() {
      if (memory) return normalize(memory);
      const saved = reviewRun ? get(session, key) : get(persistent, key) || get(session, key);
      const legacy = get(session, "atlas-cloudwing-preview-v1");
      const old = saved || (reviewRun ? (legacy ? { sound: legacy.sound } : null) : legacyState(legacy));
      memory = normalize(old);
      if (old) write(memory);
      return memory;
    }
    return { read, write, canSave: () => available };
  }
  window.CloudwingSave = { normalize, normalizeDispatch, createStore };
})();
