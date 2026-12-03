import { orderedChoices } from "./state.mjs?v=panel-1";
import { button, esc } from "./ui.mjs";

const times = [
  ["Morning", 8, 15, 47],
  ["Near midday", 3, 45, 9],
  ["Afternoon", 7, 83, 37],
];
const samples = ["A", "B", "C"];
const stems = {
  materials: "Sample bench",
  sky: "Sky lookout",
  research: "Ferry records desk",
};
const outcomes = {
  materials: ["You separated the two samples!", "You matched the dissolving sample!"],
  sky: ["You logged the shortest shadow!", "Viky’s lookout found the brighter light!"],
  research: ["The bike count reached the crew!", "The crew knows where the cyclists waited!"],
};

export function investigationOutcome(missionId, index) {
  return outcomes[missionId]?.[index];
}
const commands = {
  materials: [
    "Help Viky tell two look-alike samples apart. Try the same tool on B and C.",
    "Match the mystery sample’s behavior. Dip a known sample in the same amount of water.",
  ],
  sky: [
    "Help Viky file today’s observation. Tap a time to move the sun and measure the shadow.",
    "Help Viky read a faraway light. Move the same lamp closer or farther from your lookout.",
  ],
  research: [
    "Viky needs Tuesday’s count for the bike crew. Tap the record that can supply it.",
    "Help Viky plan the bike stop. Pin how many cyclists came and where they waited.",
  ],
};

export function isInvestigation(mission, step, index) {
  return Object.hasOwn(stems, mission?.id || "") && index >= 0 && index < 2 && step?.type === "choose";
}
function tag(act, label, val, selected) {
  return button("trail-" + act, label, val, "ig-tool", 'aria-pressed="' + selected + '"');
}
function retry(d, action) {
  return d.investRetry?.action === action
    ? '<p class="trail-retry" data-trail-feedback>' + esc(d.investRetry.text) + "</p>"
    : "";
}
function choices(step, index, d) {
  return (
    retry(d, "trail-claim") +
    '<div class="ig-claims" role="group" aria-label="Your claim">' +
    orderedChoices([step.correct, ...step.alternatives.map(([name]) => name)], step.prompt + index)
      .map((value) => button("trail-claim", value, value, "ig-claim"))
      .join("") +
    "</div>"
  );
}
function specimen(name, tool, dispersed = false, attracted = name === "B") {
  const magnet = tool === "magnet",
    water = tool === "water";
  const result = dispersed
    ? "Dissolved · still in the water"
    : magnet
      ? attracted
        ? "Pulled toward the magnet"
        : "Stayed on the bench"
      : water
        ? "Stayed solid in water"
        : "Ready to test";
  return (
    '<div class="ig-sample"><b>' +
    name +
    '</b><div aria-hidden="true" class="ig-chamber ' +
    (water ? "wet" : magnet ? "magnetic" : "") +
    (name === "Steel clip" ? " with-clip" : name === "Glass bead" ? " with-bead" : "") +
    (dispersed ? " dispersed" : "") +
    '">' +
    (magnet ? '<i class="ig-magnet"></i>' : "") +
    '<i class="ig-grain' +
    (magnet && attracted ? " lifted" : "") +
    '"></i></div><span>' +
    result +
    "</span></div>"
  );
}
function materialBench(step, index, d) {
  if (index === 0) {
    const tool = ["water", "magnet"].includes(d.probeTool) ? d.probeTool : "";
    const observations = [
      ...(d.sawWater ? ["Water · B and C both stayed solid."] : []),
      ...(d.sawMagnet ? ["Magnet · B moved toward it. C stayed still."] : []),
    ];
    return (
      '<div class="ig-specimens">' +
      specimen("B", tool) +
      specimen("C", tool) +
      "</div>" +
      '<div class="ig-tools">' +
      tag("test", "Dip both in water", "water", tool === "water") +
      tag("test", "Bring a magnet near", "magnet", tool === "magnet") +
      "</div>" +
      (observations.length
        ? '<ul class="ig-traces">' + observations.map((s) => "<li>" + s + "</li>").join("") + "</ul>"
        : "") +
      (d.sawMagnet
        ? '<fieldset class="ig-question"><legend' + (tool === "magnet" && !d.investRetry ? " data-trail-feedback" : "") + '>Which sample did the magnet pull?</legend>' +
          retry(d, "trail-report-magnet") +
          '<div class="ig-tools">' +
          samples
            .slice(1)
            .map((s) => button("trail-report-magnet", "Sample " + s, s, "ig-claim"))
            .join("") +
          "</div></fieldset>"
        : "")
    );
  }
  const sample = samples.includes(d.wetSample) ? d.wetSample : "";
  const known = sample
    ? specimen(sample, "water", sample === "A")
    : '<div class="ig-sample waiting"><b>Known sample</b><span>Choose a sample below.</span></div>';
  const record = samples
    .filter((s) => d.testedSamples?.includes(s))
    .map((s) => s + (s === "A" ? " dissolved" : " stayed solid"));
  return (
    '<div class="ig-specimens">' +
    specimen("Mystery", "water", true) +
    known +
    '</div><div class="ig-tools">' +
    samples.map((s) => tag("dip", "Dip " + s, s, s === sample)).join("") +
    "</div>" +
    (record.length ? '<p class="ig-traces">Your tests · ' + record.join(" · ") + "</p>" : "") +
    retry(d, "trail-match-sample") +
    (sample ? button("trail-match-sample", "Tag sample " + sample + " as a match", sample, "primary") : "")
  );
}
function skyBench(step, index, d) {
  if (index === 1) {
    const near = d.lamp === "near";
    return (
      '<div class="ig-lookout ' +
      (near ? "near" : "far") +
      '" role="img" aria-label="The same lamp appears ' +
      (near ? "brighter close to the lookout" : "dimmer far from the lookout") +
      '"><i class="ig-observer"></i><i class="ig-lamp"></i><b>Lookout</b>' +
      (d.lamp && !d.investRetry ? "<span data-trail-feedback>" : "<span>") +
      (near ? "Close · brighter" : "Far · dimmer") +
      '</span></div><div class="ig-tools">' +
      tag("lamp", "Bring lamp close", "near", near) +
      tag("lamp", "Move lamp far", "far", !near) +
      "</div>" +
      choices(step, index, d)
    );
  }
  const idx = Number.isInteger(d.shadowTime) && times[d.shadowTime] ? d.shadowTime : 0;
  return shadowMeter(times, idx, "trail-time", !d.investRetry && Number.isInteger(d.shadowTime)) + choices(step, index, d);
}
function shadowMeter(readings, idx, action, announceHere = false) {
  const [time, length, x, y] = readings[idx];
  return (
    '<div class="ig-sundial" role="img" aria-label="' +
    time +
    ", the stick casts a " +
    length +
    '-unit shadow." style="--sun-x:' +
    x +
    "%;--sun-y:" +
    y +
    "%;--shadow:" +
    (length / 16) * 100 +
    '%"><i class="ig-sun"></i><i class="ig-stick"></i><i class="ig-shadow ' +
    (idx === 2 ? "points-left" : "") +
    '"></i>' + (announceHere ? "<b data-trail-feedback>" : "<b>") +
    length +
    " units</b></div>" +
    '<div class="ig-time" role="group" aria-label="Measure this stick at a different time">' +
    readings
      .map(
        ([t, n], i) =>
          '<button type="button" class="ig-measure" data-act="' +
          action +
          '" data-val="' +
          i +
          '" aria-pressed="' +
          (i === idx) +
          '"><b>' +
          t +
          '</b><span class="ig-track" aria-hidden="true"><i style="width:' +
          (n / 8) * 100 +
          '%"></i></span><span>' +
          n +
          " units</span></button>",
      )
      .join("") +
    '</div><p class="ig-scale">Same stick, same place, one clear day. Each mark is one unit.</p>'
  );
}
function logFace() {
  return '<span class="ig-document-head">Ferry log</span><span class="ig-log-date">Tuesday</span><span class="ig-count"><strong>12</strong> cyclists crossed</span>';
}
function sketchFace() {
  return '<span class="ig-document-head">Ramp sketch</span><span class="ig-map" aria-hidden="true"><i class="ig-pier"></i><i class="ig-bike"></i><i class="ig-bike second"></i></span><span class="ig-map-key">Bike waiting area · beside the ramp</span>';
}
function dispatchBench(step, index, d) {
  if (index === 0) {
    return (
      retry(d, "trail-file") +
      '<div class="ig-records"><button type="button" class="ig-record" data-act="trail-file" data-val="log">' +
      logFace() +
      '</button><button type="button" class="ig-record" data-act="trail-file" data-val="sketch">' +
      sketchFace() +
      '</button><button type="button" class="ig-record ig-ticket" data-act="trail-file" data-val="ticket"><span>Blank ferry ticket</span></button></div>'
    );
  }
  const pinned = d.countPinned && d.placePinned;
  return (
    retry(d, "trail-pin") +
    '<div class="ig-records"><div class="ig-record">' +
    logFace() +
    '<div class="ig-facts">' +
    tag("pin", "Tuesday", "date", false) +
    tag("pin", "12 cyclists", "count", !!d.countPinned) +
    '</div></div><div class="ig-record">' +
    sketchFace() +
    '<div class="ig-facts">' +
    tag("pin", "River", "river", false) +
    tag("pin", "Beside the ramp", "place", !!d.placePinned) +
    '</div></div></div><p class="ig-dispatch"><strong>Viky’s dispatch</strong> ' +
    (d.countPinned ? "12 cyclists" : "Count needed") +
    " · " +
    (d.placePinned ? "waited beside the ramp" : "Place needed") +
    "</p>" +
    (pinned
      ? '<fieldset class="ig-question"><legend>Which question can this dispatch answer?</legend>' +
        choices(step, index, d) +
        "</fieldset>"
      : "")
  );
}
export function investigationView(mission, step, index, d = {}) {
  const contents =
    mission.id === "materials"
      ? materialBench(step, index, d)
      : mission.id === "sky"
        ? skyBench(step, index, d)
        : dispatchBench(step, index, d);
  return (
    '<section class="investigation ig-' +
    mission.id +
    '" aria-label="' +
    stems[mission.id] +
    '"><p class="ig-brief">' +
    commands[mission.id][index] +
    "</p>" +
    contents +
    "</section>"
  );
}
function file(step) {
  return { answer: { type: "choose", text: step.correct }, message: step.why };
}
function claim(step, val) {
  if (val === step.correct) return file(step);
  const alternative = step.alternatives.find(([name]) => name === val);
  return alternative ? { hint: alternative[1] } : {};
}
function materialMove(step, index, d, act, val) {
  if (index === 0) {
    if (act === "trail-test" && val === "water")
      return {
        draft: { probeTool: val, sawWater: true },
        message: "Both stayed solid. Try the other tool to look for a difference.",
      };
    if (act === "trail-test" && val === "magnet")
      return {
        draft: { probeTool: val, sawMagnet: true },
        message: "Which sample did the magnet pull?",
      };
    if (act === "trail-report-magnet" && d.sawMagnet && ["B", "C"].includes(val))
      return val === "B"
        ? file(step)
        : {
            hint: "C stayed on the bench. Compare it with the piece pulled up toward the magnet.",
          };
  } else {
    if (act === "trail-dip" && samples.includes(val)) {
      const testedSamples = samples.filter((s) => s === val || d.testedSamples?.includes(s));
      return {
        draft: { wetSample: val, testedSamples },
        message:
          "Sample " + val + (val === "A" ? " dissolved into the water." : " stayed solid in the water."),
      };
    }
    if (act === "trail-match-sample" && samples.includes(val) && val === d.wetSample)
      return val === "A"
        ? file(step)
        : {
            hint:
              step.alternatives.find(([name]) => name === "Sample " + val)[1] + " Dip a different sample.",
          };
  }
  return {};
}
export function investigationMove(mission, step, index, d, act, val) {
  const result = expeditionAction(mission, step, index, d, act, val);
  if (result.hint)
    return {
      ...result,
      draft: {
        ...result.draft,
        investRetry: { action: act, text: result.hint },
      },
    };
  if (d.investRetry && (result.draft || result.answer))
    return { ...result, draft: { ...result.draft, investRetry: null } };
  return result;
}
function expeditionAction(mission, step, index, d, act, val) {
  if (mission.id === "materials") return materialMove(step, index, d, act, val);
  if (mission.id === "sky") {
    if (act === "trail-time" && index === 0 && /^[0-2]$/.test(val)) {
      const n = Number(val);
      return {
        draft: { shadowTime: n },
        message: times[n][1] + " units",
      };
    }
    if (act === "trail-lamp" && index === 1 && ["near", "far"].includes(val))
      return {
        draft: { lamp: val },
        message: val === "near" ? "Close · brighter" : "Far · dimmer",
      };
    if (act === "trail-claim") return claim(step, val);
  }
  if (mission.id === "research") {
    if (act === "trail-file" && index === 0 && ["log", "sketch", "ticket"].includes(val)) {
      if (val === "log") return file(step);
      return {
        hint: step.alternatives[val === "sketch" ? 0 : 1][1] + " Look for the dated count.",
      };
    }
    if (act === "trail-pin" && index === 1) {
      if (val === "count")
        return {
          draft: { countPinned: true },
          message: "Pinned the log’s 12 cyclists.",
        };
      if (val === "place")
        return {
          draft: { placePinned: true },
          message: "Pinned the waiting area beside the ramp.",
        };
      if (val === "date")
        return {
          hint: "Tuesday gives the day. Pin the number of cyclists for Viky’s dispatch.",
        };
      if (val === "river")
        return {
          hint: "The river is part of the map. Pin the place where the bikes waited.",
        };
    }
    if (act === "trail-claim" && index === 1 && d.countPinned && d.placePinned) return claim(step, val);
  }
  return {};
}

const sampleDay = [
  ["Early morning", 6, 14, 47],
  ["Late morning", 4, 37, 22],
];
const practiceData = {
  materials: [
    {
      prompt:
        "What can a magnet tell you about a steel clip and a glass bead? Move it close, then take it away.",
      tools: [
        ["Lift the magnet", "magnet"],
        ["Put it away", "away"],
      ],
      findings: {
        magnet:
          "The steel clip follows the magnet. The glass bead stays put. The same tool shows a difference.",
        away: "Both objects rest on the bench. Bring the magnet back to compare.",
      },
    },
    {
      prompt: "How does dissolving look? Mix a pinch of salt or sand into fresh water and compare the cups.",
      tools: [
        ["Mix salt", "salt"],
        ["Mix sand", "sand"],
      ],
      findings: {
        salt: "The salt dissolves and remains in the water.",
        sand: "Sand stays solid. Its grains settle in the cup.",
      },
    },
  ],
  sky: [
    {
      prompt: "Try the stick on a different day. Tap a reading and look at where the shadow ends.",
      tools: [],
      findings: {
        0: "Early morning measures 6 units.",
        1: "Late morning measures 4 units. Four units is shorter than six.",
      },
    },
    {
      prompt: "Help Viky read a map at night. Move the same torch between its close and far hooks.",
      tools: [
        ["Slide torch close", "near"],
        ["Slide torch far", "far"],
      ],
      findings: {
        near: "The map looks brighter with the torch close.",
        far: "The map looks dimmer with the same torch farther away.",
      },
    },
  ],
  research: [
    {
      prompt: "Find out about the garden. Open each record to see the kind of question it answers.",
      tools: [
        ["Open planting log", "log"],
        ["Open garden sketch", "sketch"],
      ],
      findings: {
        log: "The planting log tells how many seeds went in.",
        sketch: "The garden sketch shows where they were planted.",
      },
    },
    {
      prompt: "Make a dispatch for another harbor. Pin a count from the log and a place from the map.",
      tools: [
        ["Pin 3 boats", "count"],
        ["Pin west pier", "place"],
      ],
      findings: {
        count: "The log supplies the count.",
        place: "The map supplies the place.",
      },
    },
  ],
};
function practiceProp(id, index, d) {
  const chosen = d.investPick;
  if (id === "materials") {
    const moving = chosen === "magnet" ? "magnet" : "";
    return (
      '<div class="ig-specimens">' +
      (index === 0
        ? specimen("Steel clip", moving, false, true) + specimen("Glass bead", moving, false, false)
        : specimen("Salt", d.investSeen?.includes("salt") ? "water" : "", d.investSeen?.includes("salt")) +
          specimen("Sand", d.investSeen?.includes("sand") ? "water" : "")) +
      "</div>"
    );
  }
  if (id === "sky" && index === 0) return shadowMeter(sampleDay, chosen === "1" ? 1 : 0, "demo-invest-use");
  if (id === "sky")
    return (
      '<div class="ig-lookout ' +
      (chosen === "near" ? "near" : "far") +
      '" aria-hidden="true"><i class="ig-observer"></i><i class="ig-lamp"></i><b>Reading map</b><span>' +
      (chosen === "near" ? "Close hook" : "Far hook") +
      "</span></div>"
    );
  if (index === 0) {
    return (
      '<div class="ig-records"><div class="ig-record"><b>Planting log</b><span>' +
      (d.investSeen?.includes("log") ? "Friday · 5 seeds" : "Closed log") +
      '</span></div><div class="ig-record"><b>Garden sketch</b><span>' +
      (d.investSeen?.includes("sketch") ? "Seed bed beside the gate" : "Folded sketch") +
      "</span></div></div>"
    );
  }
  return (
    '<div class="ig-records"><div class="ig-record"><b>Harbor log</b><span>3 boats arrived</span></div><div class="ig-record"><b>Harbor map</b><span>Landing · west pier</span></div></div>' +
    '<p class="ig-dispatch"><b>Your harbor dispatch</b> ' +
    (d.investSeen?.includes("count") ? "3 boats" : "Count needed") +
    " · " +
    (d.investSeen?.includes("place") ? "west pier" : "Place needed") +
    "</p>"
  );
}
export function investigationPracticeView(id, index, d = {}) {
  const demo = practiceData[id]?.[index];
  if (!demo) return "";
  return (
    '<div class="investigation ig-demo"><p class="pg-note">' +
    demo.prompt +
    "</p>" +
    practiceProp(id, index, d) +
    '<div class="ig-tools">' +
    demo.tools
      .map(([name, val]) =>
        button("demo-invest-use", name, val, "ig-tool", 'aria-pressed="' + (d.investPick === val) + '"'),
      )
      .join("") +
    "</div>" +
    (d.message ? '<p class="pg-note">' + esc(d.message) + "</p>" : "") +
    "</div>"
  );
}
export function investigationPracticeMove(id, index, d = {}, act, val) {
  const demo = practiceData[id]?.[index];
  if (act !== "demo-invest-use" || !demo || !Object.hasOwn(demo.findings, val)) return d;
  const investSeen = [...new Set([...(Array.isArray(d.investSeen) ? d.investSeen : []), val])];
  return {
    ...d,
    investPick: val,
    investSeen,
    message:
      id === "research" && index === 1 && investSeen.length === 2
        ? "Both sources together say that 3 boats came to the west pier."
        : demo.findings[val],
  };
}
