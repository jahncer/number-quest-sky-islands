import { esc, button } from "./ui.mjs";
import { outcomeScene } from "./outcomes.mjs?v=panel-1";
const charts = [
  {
    name: "Viky’s practice cove",
    cargo: "apples",
    people: "neighbors",
    sites: [
      ["Steps Landing", "steep shore", "stone steps to a lookout", "steps"],
      ["Apple Dock", "gentle shore", "cart track to the orchard", "track"],
      ["Village Dock", "gentle shore", "level road from homes", "road"],
    ],
  },
  {
    name: "Alder Reach",
    cargo: "apples",
    people: "passengers",
    sites: [
      ["Willow Bend", "gentle shore", "level road from homes", "road"],
      ["Orchard Cove", "gentle shore", "cart track to the orchard", "track"],
      ["Ridge Steps", "steep shore", "staircase to a lookout", "steps"],
    ],
  },
  {
    name: "Juniper Reach",
    cargo: "mill goods",
    people: "school passengers",
    sites: [
      ["Cliff Steps", "rocky bank", "footpath and staircase", "steps"],
      ["Mill Cove", "gentle shore", "cart track from the mill", "track"],
      ["School Bend", "gentle shore", "level school road", "road"],
    ],
  },
  {
    name:"Highwater Narrows", cargo:"mill supplies", people:"lookout hikers",
    sites:[
      ["Timber Dock","gentle shore","cart track from the mill","track"],
      ["Quarry Steps","steep shore","stone stairs from the lookout","steps"],
      ["Village Green","gentle shore","level road from homes","road"],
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
    approach: null,
    explanation: "",
    message: "",
    ...row.boat,
  };
}
const letter = (i) => String.fromCharCode(65 + i);
function approachMoves(b) {
  const carry = b.job === "cargo";
  const source = b.chart >= 2 ? "mill" : "orchard";
  return {
    road: (carry ? "Bring the cart" : "Walk") + (b.chart === 2 ? " from the school" : " from the homes"),
    track: (carry ? "Bring the cart" : "Walk") + " from the " + source,
    steps: carry ? "Take the cart down the steps" : (b.chart === 2 ? "Follow the footpath on foot" : "Walk from the lookout"),
  };
}
const boardingMoves = {
  people: {slope: "Walk down the low bank", stairs: "Go down one step at a time"},
  cargo: {slope: "Roll the cart down the low bank", stairs: "Roll the cart down the steps"},
};
const evidenceLabels = {
  "independent-navigation": "Navigated on your own",
  "guided-crew": "Navigated with a clue",
  "written-reflection": "Written route reflection",
  "shared-reflection": "Shared route reflection",
};
function shoreMove(site) {
  return site[3] === "steps" ? "stairs" : "slope";
}
function routeRecap(b, chart) {
  const [name, , , path] = chart.sites[b.site];
  const way = path === "steps" ? "the footpath" : path === "road" ? "the road" : "the cart track";
  if (b.job === "cargo") return "The cart carried " + chart.cargo + " along " + way + " and rolled down the gentle shore to the ferry at " + name + ".";
  return "The " + chart.people + " followed " + way + (path === "steps" ? " and used the steps to reach the ferry at " : " and walked down the gentle shore to the ferry at ") + name + ".";
}
function loadingScene(b, chart) {
  const site = chart.sites[b.site], atBank = b.approach === site[3];
  const cargo = b.job === "cargo", group = cargo ? "The cart" : "The passengers";
  const location = atBank ? group + " reached the bank." : group + " must reach " + site[0] + ".";
  const crew = cargo ? '<span class="bh-crew bh-cart"><img src="./field-guide/parcel.webp" alt=""></span>' :
    '<img class="bh-crew" src="./viky-and-kiwi.webp" alt="">';
  return '<div class="bh-loading" data-position="' + (atBank ? "bank" : "path") + '"' +
    (b.boardRetry ? " data-retry" : "") + '><div class="bh-shore-art" role="img" aria-label="' + esc(location) +
    '"><span class="bh-walkway" aria-hidden="true"></span><span class="bh-trail"></span><span class="bh-map-tag bh-start">' + (cargo ? "Cargo cart" : "Passengers") +
    '</span><span class="bh-map-tag bh-end">' + esc(site[0]) + '</span>' +
    '<span class="bh-bank-way" data-way="' + shoreMove(site) + '"></span><img class="bh-boat" src="./field-guide/ferry.webp" alt="">' + crew + '</div>' +
    '<p class="bh-chart-caption"><b>' + esc(site[0]) + '</b> · ' + esc(b.land) + ' · ' + esc(b.community) + '</p>' +
    '<fieldset><legend>' + (atBank ? "At the bank! How will " + (cargo ? "the cart" : "the passengers") + " board?" :
      "Which path will " + (cargo ? "the cart" : "the passengers") + " take to this dock?") + '</legend><div class="choices">' +
    (atBank ? Object.entries(boardingMoves[b.job]).map(([id,label]) => button("boat-board",label,id,"chip")) :
      Object.entries(approachMoves(b)).map(([id,label]) => button("boat-path",label,id,"chip"))).join("") +
    '</div></fieldset></div>';
}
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
  const finalApproach = b.phase >= 3;
  const cargoNearBank = b.phase === 1 && b.site != null || b.job === "cargo" && finalApproach;
  const validApproach = finalApproach && b.approach === chart.sites[b.site]?.[3];
  const beforeExample = b.phase===0 && b.site===null;
  const locked = finalApproach || beforeExample ? " disabled" : "";
  const lesson = b.phase===0 && b.captainExample;
  const landmarks = chart.sites.map(([name,, ,path],i) =>
    '<span class="bh-chart-landmark" data-way="'+path+'" data-selected="'+(b.site===i)+'" style="--bh-bank:'+([15,50,85][i])+'%" '+
    'aria-label="'+esc(name+(path==="steps"?" · stairs":path==="track"?" · orchard or mill track":" · community road"))+'"><i></i></span>').join("");
  const group = cargoNearBank
    ? '<span class="bh-map-traveler bh-map-cargo" data-ready="'+(validApproach||b.phase===1&&b.site===1)+'" style="--bh-bank:'+position+'%"><img src="./field-guide/parcel.webp" alt="'+
      (b.phase===1&&b.site===0?"The cart stopped by the steps":"The cart at the selected bank")+'"></span>'
    : finalApproach&&validApproach
      ? '<span class="bh-map-traveler bh-map-passengers" data-ready="true" style="--bh-bank:'+position+'%"><img src="./viky-and-kiwi.webp" alt="Passengers arrived at the selected bank"></span>' : "";
  return (
    '<div class="river-chart ' + (b.phase===2&&b.chart===3?'bh-flood ':'')+'phase-' +
    b.phase +
    '"><div class="water' +
    (state.quiet ? " quiet-water" : "") +
    '" aria-label="Fictional river chart, ' +
    esc(chart.name) +
    '" data-layer="'+esc(b.layer)+'">'+(!finalApproach?'<span class="bh-perch" aria-hidden="true" data-motion="'+(b.phase===1&&b.site!==null?(b.site===1?"success":"retry"):"idle")+'"><i class="actor viky-actor"></i><i class="actor kiwi-actor"></i></span>':"")+'<img class="ferry" draggable="'+(!finalApproach)+'" alt="'+(finalApproach?"Ferry at the selected landing":"Model ferry. Tap a landing to sail there.")+'" src="./field-guide/ferry.webp" style="left:' +
    position +
    '%">' +
    landmarks + group + (lesson?'<span class="bh-example-path" aria-hidden="true"><b>Homes</b><i></i></span>':"") +
    (b.phase>=1 && b.phase<=2?'<div class="bh-map-labels" aria-hidden="true">'+chart.sites.map((site,i)=>'<span data-dock-target="'+i+'" class="'+(b.site===i?'selected-bank':'')+'">'+(b.chart===3&&b.phase===2&&i===2?'Flooded road':esc(b.layer==="land"?site[1]:site[2]))+'</span>').join("")+'</div>':"")+
    (b.phase===4 && b.approach?'<div class="bh-arrival"><strong>'+esc(b.job==="cargo"?chart.cargo+" delivered":"Passengers aboard!")+'</strong><span>'+esc(chart.sites[b.site][0])+'</span></div>':"")+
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
          b.phase === 0 ? s[0] : letter(i) + " · " + s[0],
          i,
          "pier",
          'aria-label="Sail to ' +
            letter(i) +
            " · " +
            esc(s[0]) +
            '" aria-pressed="' +
            (b.site === i) +
            '"' + locked,
        ),
      )
      .join("") +
    "</div></div>" +
    '<div class="map-key"><span>Map layer</span>' +
    button("layer", "Land", "land", "chip", 'aria-pressed="' + (b.layer === "land") + '"'+locked) +
    button("layer", "Community", "community", "chip", 'aria-pressed="' + (b.layer === "community") + '"'+locked) +
    "</div></div>"
  );
}
export function boatScreen(row, state, purpose = "") {
  const b = boatState(row),
    chart = charts[b.phase >= 2 ? b.chart : 0];
  const msg = b.message?'<p id="boat-feedback" class="response" tabindex="-1">' + esc(b.message) + "</p>":"";
  const landing=chart.sites[b.site];
  const task=b.job==="cargo"?chart.cargo:b.chart===3?"hikers":chart.people;
  const origin=b.job==="cargo"?(b.chart===1?"the orchard":"the mill"):b.chart===3?"the lookout":b.chart===2?"school":"home";
  const hint=b.site===null?"Follow the path and tap its dock on the map.":!b.land?"Tap the shore you see at "+landing[0]+".":!b.community?"Tap the path you see at "+landing[0]+".":"Try your route. Can the crew reach your ferry?";

  if (b.phase === 4)
    return (
      '<div class="finish"><h2 id="step-title" tabindex="-1">Captain’s route saved</h2>' +
      (b.site!=null?river(b,chart,state):outcomeScene("geography", { title: "Your ferry made the crossing!" })) + "<p>" +
      esc(row.portfolio?.route) +
      "</p><p><b>Land pin</b> · "+esc(row.portfolio?.land)+" · <b>Community pin</b> · "+esc(row.portfolio?.community)+"</p>"+
      (evidenceLabels[row.portfolio?.evidence?.mode] ? "<p><strong>"+evidenceLabels[row.portfolio.evidence.mode]+"</strong></p>" : "") +
      (row.portfolio?.demonstration ? "<p>" + esc(row.portfolio.demonstration) + "</p>" : "") +
      button("boat-next", "Try a new river", "", "primary") +
      (b.chart!==3?" "+button("boat-high-water","Take the high-water challenge"):"") +
      " " +
      button("free", "Back to the toy ferry") + " · <a href='./expeditions.html?play=regions'>Open the South America map room</a>"+
      "</div>"
    );
  const headings = [
    "Captain the river ferry",
    "Deliver the orchard cart",
    "The brass heron’s chart",
    "Get your crew aboard",
  ];
  let body =
    (b.phase >= 2
      ? '<img class="guardian-portrait" src="./field-guide/heron.webp" alt="The brass heron guardian">'
      : "") +
    '<div class="step-label">' +
    (b.phase === 0 ? "Practice cove · learn to sail" : b.phase === 1 ? "Practice delivery · your turn" : "Brass Heron’s challenge · " + esc(chart.name)) +
    '</div><h2 id="step-title" tabindex="-1">' +
    headings[b.phase] +
    "</h2>" + (b.phase===0&&!b.captainExample?purpose:"");
  if (b.phase === 3) {
    const s = chart.sites[b.site];
    body += "<p>Guide " + (b.job === "cargo" ? "the cart of " + esc(chart.cargo) : "the " + esc(chart.people)) +
      " to the ferry at <b>" + esc(s[0]) + "</b>.</p>" +
      '<p class="bh-chart-caption"><b>Land pin</b> · '+esc(b.land)+' · <b>Community pin</b> · '+esc(b.community)+'</p>' + loadingScene(b, chart) + msg +
      '<div class="controls">' + button("boat-back", "Back to the chart", "", "text-btn") + '</div>' +
      (b.explanation?'<details class="bh-other-route"' + (b.explanation ? ' open' : '') + '><summary>Explain your route another way</summary>' +
      '<label for="work">How do the shore and path help your crew?</label><textarea id="work" data-draft="boat" maxlength="1600">' +
      esc(b.explanation) +
      '</textarea><div class="controls">' +
      button("boat-save", "Save my explanation", "", "primary") +
      button("boat-share", "I explained aloud or on paper") +
      "</div></details>":"");
    return body;
  }
  if (b.phase === 0) body += b.captainExample
    ? "<p><b>Kiwi’s example.</b> The neighbors live by the road. Follow their trail to Village Dock. The low bank lets them walk aboard.</p>"
    : b.site === null ? "<p>Neighbors need a ride from home. Sail Kiwi’s example to see how they reach the boat.</p>"
    : "<p>You landed! When you’re ready, take the wheel for an apple delivery.</p>";
  if (b.phase === 1)
    body +=
      (b.site === 1
        ? "<p>Your apples are aboard. Press Open the guardian chart to try a new river.</p>"
        : "<p>Find a path for the apple cart. Use Community to find the orchard track. Tap its dock so the cart can roll aboard.</p>");
  if (b.phase === 2)
    body +=
      (b.chart===3?"<p>High water! The village road is flooded. Hikers wait at the lookout and supplies at the mill.</p>":"")+
      '<fieldset class="bh-job"><legend>Choose a ferry job</legend><div class="choices">' +
      ["people", "cargo"]
        .map((k) => button("job", "Carry " + chart[k], k, "chip", 'aria-pressed="' + (b.job === k) + '"'))
        .join("") +
      "</div></fieldset><p>" +
      "<b>Pick up "+esc(task)+" from "+esc(origin)+".</b> "+esc(hint)+"</p>";
  body += river(b, chart, state) + msg;
  if (b.phase === 0)
    body +=
      '<div class="controls">' +
      (b.site===null?button("boat-model","Sail Kiwi’s example","","primary"):
        button("guide", "Try an apple delivery", "", "primary")+button("boat-model","Replay Kiwi’s example")) +
      (b.site===null||b.captainExample?"":button("ring", "Ring the ferry bell")) +
      "</div>";
  if (b.phase === 1)
    body +=
      '<div class="controls">' +
      button("guardian", "Open the guardian chart", "", "primary", b.site !== 1 ? "disabled" : "") +
      button("model", "Show me a route") +
      button("free", "Toy ferry") +
      "</div>";
  if (b.phase === 2 && b.site !== null) {
    const options=type=>[...new Set(chart.sites.map(site=>site[type]))];
    body+='<section class="bh-ticket"><b>'+esc(landing[0])+' · '+esc(task)+'</b>'+
      (!b.land?pinGroup("land","What is the shore like here?",options(1),b.land):
        '<div class="bh-pin">Shore · '+esc(b.land)+' '+button("revise-land","Change shore","","text-btn")+'</div>')+
      (!b.land?"":!b.community?pinGroup("community","Which path reaches this dock?",options(2),b.community):
        '<div class="bh-pin">Path · '+esc(b.community)+' '+button("revise-path","Change path","","text-btn")+'</div>'+
        button("explain","Guide my crew","","primary"))+'</section>';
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
    case "boat-model":
      if(b.phase!==0)break;
      b.site=2;b.layer="land";
      b.captainExample=true;
      b.message="Home → village road → low bank → ferry.";
      break;
    case "land": {
      const i = Number(value);
      if (!Number.isInteger(i) || !chart.sites[i] || b.phase > 2) break;
      if (b.phase === 2 && b.site === i) break;
      if(b.chart===3&&b.phase===2&&i===2){
        b.site=null;b.land="";b.community="";b.hinted=true;b.message="The river covered the village road. Find a different dock from the "+(b.job==="people"?"lookout":"mill")+".";break;
      }
      b.site = i;
      if(b.phase===2)b.layer="land";
      b.captainExample=false;
      b.land = "";
      b.community = "";
      b.approach = null;
      b.explanation = "";
      const s = chart.sites[i];
      counts = true;
      b.message =
        b.phase === 1
          ? i === 1
            ? "The apple cart rolls down the gentle shore. The ferry is loaded!"
            : i === 0
              ? "The cart stopped at the steps. Find a path its wheels can follow."
              : "The village road reaches homes. Where do the apples grow? Trace a path from that place."
          : b.phase===2 ? "" : "Ferry at " + s[0] + ". " + s[1] + ", " + s[2] + ".";
      break;
    }
    case "layer":
      if (["land", "community"].includes(value)) {b.layer=value;b.message="";}
      break;
    case "ring":
      b.message = "Ding-ding! The crew waves from the dock.";
      counts = true;
      break;
    case "guide":
      if (b.site !== null) {
        b.phase = 1;
        b.captainExample=false;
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
        Object.assign(b, { phase: 2, site: null, layer:"community",land: "", community: "", approach: null, message: "", hinted: false });
      }
      break;
    case "job":
      if (b.phase === 2 && ["people", "cargo"].includes(value) && b.job !== value) {
        b.job = value;b.site=null;b.land="";b.community="";b.layer="community";
        b.approach = null;
        b.explanation = "";
        b.message = "Your job is to carry " + chart[value] + ".";
      }
      break;
    case "revise-land":
      b.land="";b.community="";b.message="";b.layer="land";break;
    case "revise-path":
      b.community="";b.message="";b.layer="community";break;
    case "pin-land":
      if (b.phase !== 2 || !chart.sites[b.site] || !chart.sites.some((s) => s[1] === value)) break;
      b.land = value;b.layer="community";b.message="";
      counts = true;
      break;
    case "pin-community":
      if (b.phase !== 2 || !chart.sites[b.site] || !chart.sites.some((s) => s[2] === value)) break;
      b.community = value;b.message="";
      counts = true;
      break;
    case "boat-hint":
      b.hinted = true;
      b.message =
        "Compare how steep each shore is. Then check which road, track or stairs connect your passengers or cargo to it.";
      break;
    case "explain": {
      const s = chart.sites[b.site];
      if (b.phase !== 2 || !s) break;
      if (s[1] !== b.land || s[2] !== b.community) {
        const changeShore=b.land!==s[1],changePath=b.community!==s[2];
        b.message=(changeShore?'That shore':'That path')+' belongs elsewhere. Check '+s[0]+' on the '+(changeShore?'land':'community')+' map. '+(changeShore&&changePath?'Then pick a path.':changeShore?'Your path is saved.':'Your shore is saved.');
        b.layer=changeShore?'land':'community';
        if(changeShore)b.land='';
        if(changePath)b.community='';
        b.hinted = true;
        break;
      }
      if (b.job === "cargo" && s[3] !== "track") {
        b.hinted = true;
        b.land="";b.community="";b.site=null;b.layer="community";b.message =
          "These clues match the landing. Try the cart track so the wheels can reach the ferry from the " +
          (b.chart === 1 ? "orchard." : "mill.");
        break;
      }
      if (b.job === "people" && s[3] !== (b.chart===3?"steps":"road")) {
        b.hinted = true;
        b.land="";b.community="";b.site=null;b.layer="community";b.message = "Those clues describe this dock. The passengers start " +
          (b.chart===3?"at the lookout. Find the stairs that lead from there to the ferry.":b.chart === 2 ? "at the school. Find the landing reached by the school road." : "at home. Find the landing reached by the road from the homes.");
        break;
      }
      b.phase = 3;
      b.message = "";
      break;
    }
    case "boat-path": {
      const site = chart.sites[b.site];
      if (b.phase !== 3 || !site || b.approach || !Object.hasOwn(approachMoves(b), value)) break;
      if (value !== site[3]) {
        b.hinted = true;
        b.message = "That route misses " + site[0] + ". Your chart shows a " + b.community + " at this dock. Try another path.";
        break;
      }
      b.approach = value;
      b.boardRetry = false;
      b.message = (b.job === "cargo" ? "The cart" : "The passengers") + " reached " + site[0] + ". Now look at the bank.";
      counts = true;
      break;
    }
    case "boat-back":
      if (b.phase !== 3) break;
      b.phase = 2;
      b.approach = null;
      b.message = "";
      break;
    case "boat-board":
    case "boat-save":
    case "boat-share": {
      const site = chart.sites[b.site];
      if (b.phase !== 3 || !site) break;
      if (action === "boat-board") {
        if (b.approach !== site[3] || !Object.hasOwn(boardingMoves[b.job], value)) break;
        if (value !== shoreMove(site)) {
          b.hinted = true;
          b.boardRetry = true;
          b.message = site[3] === "steps" ? "The bank drops away here. The steps lead down to the ferry. Try another way aboard." :
            "There are no steps at this dock. A low slope leads down to the ferry. Try another way aboard.";
          break;
        }
      }
      if (action === "boat-save" && !b.explanation.trim()) {
        b.message = "Guide the crew on the chart, or add your idea before saving it.";
        break;
      }
      if (row.portfolio) (row.previousRoutes ??= []).push({ ...row.portfolio, review: row.review });
      row.portfolio = {
        route: chart.name + " · " + chart[b.job] + " · " + chart.sites[b.site][0],
        land: b.land,
        community: b.community,
        text: action === "boat-board" ? "" : b.explanation.trim(),
        shared: action === "boat-share",
        hinted: !!b.hinted,
        ...(action === "boat-board" ? {
          demonstration: routeRecap(b, chart),
          evidence: { mode: b.hinted?"guided-crew":"independent-navigation", job: b.job, approach: b.approach, boarding: value },
        } : {evidence:{mode:action==="boat-share"?"shared-reflection":"written-reflection",job:b.job}}),
      };
      row.review = "";
      row.finished = true;
      b.phase = 4;
      b.message = "";
      counts = true;
      break;
    }
    case "boat-high-water":
    case "boat-next":
      if(b.phase!==4)break;
      Object.assign(b, {
        phase: 2,layer:"community",
        chart: action==="boat-high-water"?3:b.chart === 1 ? 2 : 1,
        site: null,
        land: "",
        community: "",
        approach: null,
        explanation: "",
        message: "",
        hinted: false,
        job: action==="boat-high-water"?"people":b.job === "people" ? "cargo" : "people",
      });
      break;
    case "free":
      Object.assign(b, { phase: 0, layer:"land",site: null, captainExample:false, land: "", community: "", approach: null, explanation: "", message: "" });
      break;
  }
  row.boat = b;
  return counts;
}
