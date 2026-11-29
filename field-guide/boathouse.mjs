import { esc, button } from "./ui.mjs";
import { outcomeScene } from "./outcomes.mjs?v=panel-1";
const charts = [
  {
    name: "Pip’s practice cove",
    cargo: "apples",
    people: "neighbors",
    sites: [
      ["Steps Landing", "steep shore", "stone steps to a lookout"],
      ["Apple Dock", "gentle shore", "cart track to the orchard"],
      ["Village Dock", "gentle shore", "level road from homes"],
    ],
  },
  {
    name: "Alder Reach",
    cargo: "apples",
    people: "passengers",
    sites: [
      ["Willow Bend", "gentle shore", "level road from homes"],
      ["Orchard Cove", "gentle shore", "cart track to the orchard"],
      ["Ridge Steps", "steep shore", "staircase to a lookout"],
    ],
  },
  {
    name: "Juniper Reach",
    cargo: "mill goods",
    people: "school passengers",
    sites: [
      ["Cliff Steps", "rocky bank", "footpath and staircase"],
      ["Mill Cove", "gentle shore", "cart track from the mill"],
      ["School Bend", "gentle shore", "level school road"],
    ],
  },
];
export function boatState(row) {
  return {
    phase: 0,
    chart: 1,
    site: null,
    layer: "land",
    job: "people",
    land: "",
    community: "",
    explanation: "",
    message: "",
    ...row.boat,
  };
}
const letter = (i) => String.fromCharCode(65 + i);
function pinGroup(type, label, values, selected) {
  return (
    "<fieldset><legend>" +
    label +
    '</legend><div class="choices">' +
    values
      .map((v) => button("pin-" + type, v, v, "chip", 'aria-pressed="' + (selected === v) + '"'))
      .join("") +
    "</div></fieldset>"
  );
}
function river(b, chart, state) {
  const position = b.site === null ? 50 : [15, 50, 85][b.site];
  return (
    '<div class="river-chart phase-' +
    b.phase +
    '"><div class="water' +
    (state.quiet ? " quiet-water" : "") +
    '" aria-label="Fictional river chart, ' +
    esc(chart.name) +
    '"><img class="river-pip" alt="" src="./pip.webp"><img class="ferry" draggable="true" alt="Model ferry. Tap a landing to sail there." src="./field-guide/ferry.webp" style="left:' +
    position +
    '%">' +
    (state.days.length >= 3
      ? '<span aria-label="Earned pennant" class="boat-flag flag ' +
        esc(state.sail) +
        '" style="left:' +
        position +
        '%"></span>'
      : "") +
    '<div class="piers">' +
    chart.sites
      .map((s, i) =>
        button(
          "land",
          "Dock " + letter(i),
          i,
          "pier",
          'aria-label="Sail to ' +
            letter(i) +
            " · " +
            esc(s[0]) +
            '" aria-pressed="' +
            (b.site === i) +
            '"',
        ),
      )
      .join("") +
    "</div></div>" +
    '<div class="map-key"><span>Map layer</span>' +
    button("layer", "Land", "land", "chip", 'aria-pressed="' + (b.layer === "land") + '"') +
    button("layer", "Community", "community", "chip", 'aria-pressed="' + (b.layer === "community") + '"') +
    '</div><div class="site-list">' +
    chart.sites
      .map(
        (s, i) =>
          '<button class="site" data-act="land" data-val="' +
          i +
          '" aria-pressed="' +
          (b.site === i) +
          '"><b>' +
          letter(i) +
          " · " +
          esc(s[0]) +
          "</b><span>" +
          esc(s[b.layer === "land" ? 1 : 2]) +
          "</span></button>",
      )
      .join("") +
    "</div></div>"
  );
}
export function boatScreen(row, state) {
  const b = boatState(row),
    chart = charts[b.phase >= 2 ? b.chart : 0];
  const msg = '<p id="boat-feedback" class="response">' + esc(b.message) + "</p>";
  if (b.phase === 4)
    return (
      '<div class="finish"><h2 id="step-title" tabindex="-1">Captain’s route saved</h2>' +
      outcomeScene("geography", { title: "Your ferry made the crossing!" }) + "<p>" +
      esc(row.portfolio?.route) +
      "</p><p>Your explanation is in the family journal. The heron has another river to explore.</p>" +
      button("boat-next", "Try a new river", "", "primary") +
      " " + button("replay-outcome", "Watch again", "", "visual-replay") +
      " " +
      button("free", "Back to the toy ferry") +
      "</div>"
    );
  const headings = [
    "Move the little ferry",
    "Deliver the orchard cart",
    "The brass heron’s chart",
    "Make your case",
  ];
  let body =
    (b.phase >= 2
      ? '<img class="guardian-portrait" src="./field-guide/heron.webp" alt="The brass heron guardian">'
      : "") +
    '<div class="step-label">' +
    (b.phase < 2 ? "Hudson boathouse · explore" : "Guardian · " + esc(chart.name)) +
    '</div><h2 id="step-title" tabindex="-1">' +
    headings[b.phase] +
    "</h2>";
  if (b.phase === 3) {
    const s = chart.sites[b.site];
    body +=
      "<p>Your job is to carry " +
      esc(chart[b.job]) +
      ". Your landing is <b>" +
      esc(s[0]) +
      '</b>.</p><div class="quote">' +
      esc(b.land) +
      " · " +
      esc(b.community) +
      '</div><label for="work">How do the shore and the path help your crew?</label><p class="field-action" id="boat-start">Start with “I chose this dock because …” Write your idea below, or tell someone and press I explained aloud or on paper.</p><textarea id="work" data-draft="boat" aria-describedby="boat-start" maxlength="1600">' +
      esc(b.explanation) +
      '</textarea><div class="controls">' +
      button("boat-save", "Save my explanation", "", "primary") +
      button("boat-share", "I explained aloud or on paper") +
      "</div>" +
      msg +
      button("boat-back", "Back to the chart", "", "text-btn");
    return body;
  }
  if (b.phase === 0) body += b.site === null
    ? "<p>Help Pip land the ferry. Tap any Dock on the river, or drag the boat to it.</p>"
    : "<p>You landed! Try another dock, or press Try an apple delivery for your first job.</p>";
  if (b.phase === 1)
    body +=
      (b.site === 1
        ? "<p>Your apples are aboard. Press Open the guardian chart to try a new river.</p>"
        : "<p>Find a path for the apple cart. Tap Community to see the paths, then tap the dock connected to the orchard.</p>");
  if (b.phase === 2)
    body +=
      '<fieldset><legend>Choose your ferry job</legend><div class="choices">' +
      ["people", "cargo"]
        .map((k) => button("job", "Carry " + chart[k], k, "chip", 'aria-pressed="' + (b.job === k) + '"'))
        .join("") +
      "</div></fieldset><p>" +
      (b.site === null ? "Tap a dock where your crew could pick up " + esc(chart[b.job]) + "."
        : !b.land ? "Look at your dock under Land. Tap the matching Land clue below the chart."
        : !b.community ? "Switch the map to Community. Tap the matching Community clue below the chart."
        : "Both clues are pinned. Press Use these clues to explain your route.") + "</p>";
  body += river(b, chart, state) + msg;
  if (b.phase === 0)
    body +=
      '<div class="controls">' +
      button("guide", "Try an apple delivery", "", "primary", b.site === null ? "disabled" : "") +
      button("ring", "Ring the ferry bell") +
      "</div>";
  if (b.phase === 1)
    body +=
      '<div class="controls">' +
      button("guardian", "Open the guardian chart", "", "primary", b.site !== 1 ? "disabled" : "") +
      button("model", "Show me a route") +
      button("free", "Toy ferry") +
      "</div>";
  if (b.phase === 2 && b.site !== null) {
    body +=
      pinGroup("land", "Land clue", [...new Set(chart.sites.map((s) => s[1]))], b.land) +
      pinGroup(
        "community",
        "Community clue",
        chart.sites.map((s) => s[2]),
        b.community,
      ) +
      button("explain", "Use these clues", "", "primary", !b.land || !b.community ? "disabled" : "");
  }
  if (b.phase === 2)
    body +=
      '<div class="controls">' +
      button("boat-hint", "Give me a clue") +
      button("free", "Return to boathouse") +
      "</div>";
  return body;
}
export function moveBoat(row, action, value) {
  const b = boatState(row);
  const chart = charts[b.phase >= 2 ? b.chart : 0];
  let counts = false;
  switch (action) {
    case "land": {
      const i = Number(value);
      if (!Number.isInteger(i) || !chart.sites[i] || b.phase > 2) break;
      b.site = i;
      b.land = "";
      b.community = "";
      b.explanation = "";
      const s = chart.sites[i];
      counts = true;
      b.message =
        b.phase === 1
          ? i === 1
            ? "The apple cart rolls down the gentle shore. The ferry is loaded!"
            : i === 0
              ? "The cart stopped at the steps. Find a path its wheels can follow."
              : "The village road reaches homes. Look for a track from the orchard."
          : "Ferry at " + s[0] + ". " + s[1] + ", " + s[2] + ".";
      break;
    }
    case "layer":
      if (["land", "community"].includes(value)) b.layer = value;
      break;
    case "ring":
      b.message = "Ding-ding! The crew waves from the dock.";
      counts = true;
      break;
    case "guide":
      if (b.site !== null) {
        b.phase = 1;
        b.site = null;
        b.message = "Tap Community to see where each path leads.";
      }
      break;
    case "model":
      b.layer = "community";
      b.message =
        "Imagine a cart at Steps Landing. Its wheels stop at the stairs. Trace a different path from the orchard.";
      break;
    case "guardian":
      if (b.phase === 1 && b.site === 1) {
        Object.assign(b, { phase: 2, site: null, land: "", community: "", message: "", hinted: false });
      }
      break;
    case "job":
      if (["people", "cargo"].includes(value)) {
        b.job = value;
        b.explanation = "";
        b.message = "Your job is to carry " + chart[value] + ".";
      }
      break;
    case "pin-land":
      if (chart.sites.some((s) => s[1] === value)) b.land = value;
      counts = true;
      break;
    case "pin-community":
      if (chart.sites.some((s) => s[2] === value)) b.community = value;
      counts = true;
      break;
    case "boat-hint":
      b.hinted = true;
      b.message =
        "Compare how steep each shore is. Then check which road, track or stairs connect your passengers or cargo to it.";
      break;
    case "explain": {
      const s = chart.sites[b.site];
      if (!s) break;
      if (s[1] !== b.land || s[2] !== b.community) {
        b.message = "Check the two labels at " + s[0] + ". At least one pinned clue belongs elsewhere.";
        b.hinted = true;
        break;
      }
      if (b.job === "cargo" && !s[2].includes("cart track")) {
        b.hinted = true;
        b.message =
          "These clues match the landing. Try the cart track so the wheels can reach the ferry from the " +
          (b.chart === 1 ? "orchard." : "mill.");
        break;
      }
      b.phase = 3;
      b.message =
        b.job === "people" && !s[2].includes("road")
          ? "Tell the crew how passengers would reach this landing and what might make that harder."
          : "";
      break;
    }
    case "boat-back":
      b.phase = 2;
      b.message = "";
      break;
    case "boat-save":
    case "boat-share":
      if (b.phase !== 3) break;
      if (action === "boat-save" && !b.explanation.trim()) {
        b.message = "Type your idea, or use the aloud or paper button.";
        break;
      }
      if (row.portfolio) (row.previousRoutes ??= []).push({ ...row.portfolio, review: row.review });
      row.portfolio = {
        route: chart.name + " · " + chart[b.job] + " · " + chart.sites[b.site][0],
        land: b.land,
        community: b.community,
        text: b.explanation.trim(),
        shared: action === "boat-share",
        hinted: !!b.hinted,
      };
      row.review = "";
      row.finished = true;
      b.phase = 4;
      b.message = "";
      counts = true;
      break;
    case "boat-next":
      Object.assign(b, {
        phase: 2,
        chart: b.chart === 1 ? 2 : 1,
        site: null,
        land: "",
        community: "",
        explanation: "",
        message: "",
        hinted: false,
        job: "people",
      });
      break;
    case "free":
      Object.assign(b, { phase: 0, site: null, land: "", community: "", explanation: "", message: "" });
      break;
  }
  row.boat = b;
  return counts;
}
