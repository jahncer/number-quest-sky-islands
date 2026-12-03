// Two practice specimens teach the difference between a documented place and a possible path.
import { esc } from "./ui.mjs";

const places = {
  idaho: { name: "Idaho", x: 16, y: 28 },
  wyoming: { name: "Wyoming", x: 21, y: 70 },
  ohio: { name: "Ohio", x: 85, y: 50 },
  ridge: { name: "Ridge Camp", x: 53, y: 22 },
  river: { name: "River Camp", x: 54, y: 76 },
};
const artwork = new URL("./cards/trade.webp", import.meta.url).href;
const paths = ["ridge", "river"];

function newBoard() {
  return { source: null, found: false, paths: [], clue: false, camp: null, reportTag: null, label: null, note: "", mark: "" };
}

function action(move, value, copy, style = "", attributes = "") {
  return '<button type="button" class="ot-control '+style+'" data-move="'+move+'" data-value="'+value+'" '+attributes+'>'+copy+'</button>';
}

function caption(text) {
  return '<p class="ot-prompt">'+esc(text)+'</p>';
}

function specimen() {
  return '<figure class="ot-specimen"><img src="'+artwork+'" alt="A glossy piece of black obsidian beside a museum map"><figcaption>Obsidian <span>Volcanic glass</span></figcaption></figure>';
}

function slip(heading, body) {
  return '<div class="ot-slip"><span>'+esc(heading)+'</span><strong>'+esc(body)+'</strong></div>';
}

function tags(origin) {
  return '<div class="ot-tags" aria-label="The museum’s two clues">'+
    slip("Lab tag", "Glass matches "+places[origin].name)+slip("Find tag", "Found in Ohio")+'</div>';
}

// The routes are deliberately schematic. Geographic endpoints and imaginary camps
// use different symbols and only the endpoints correspond to documented places.
function thread(origin, via) {
  const a=places[origin], b=places[via], c=places.ohio;
  const d='M'+a.x+' '+a.y+' Q'+((a.x+b.x)/2)+' '+(b.y+(via==="ridge"?-6:7))+' '+b.x+' '+b.y+
    ' Q'+((b.x+c.x)/2)+' '+(b.y+(via==="ridge"?-6:7))+' '+c.x+' '+c.y;
  return '<path class="ot-thread ot-'+via+'" d="'+d+'"/>';
}

function landscape() {
  return '<defs><pattern id="ot-grid" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="#ad944f" stroke-width=".15" opacity=".55"/></pattern></defs>'+
    '<rect width="100" height="100" fill="#f4dfad"/><rect width="100" height="100" fill="url(#ot-grid)"/>'+
    '<g fill="#b5bf8a" opacity=".7"><path d="M0 8Q15 18 21 5T40 0H0Z"/><path d="M0 77Q11 61 20 74T35 100H0Z"/><path d="M63 0Q68 21 80 16T100 25V0Z"/><path d="M72 100Q79 83 88 90T100 76V100Z"/></g>'+
    '<path d="M29 -2Q26 15 35 29T43 52Q41 61 48 67T56 82Q58 96 68 105" fill="none" stroke="#73aaaa" stroke-width="1.5"/>'+
    '<path d="M29 -2Q26 15 35 29T43 52Q41 61 48 67T56 82Q58 96 68 105" fill="none" stroke="#e8f1d7" stroke-width=".35"/>'+
    '<g fill="none" stroke="#a69163" stroke-width=".6" opacity=".75"><path d="m3 43 4-9 5 9m-4-3 4-12 6 13m-1-5 3-6 5 9m36-24 3-7 4 8m0-1 4-10 5 9m6 63 4-9 5 12"/></g>';
}

function mapSpot(id, board, move, origin) {
  const point=places[id], camp=paths.includes(id);
  const pinned=camp ? board.camp===id : id===board.source || (id==="ohio"&&board.found);
  const wrong=board.mark===id;
  const drawn=camp&&board.paths.includes(id);
  const style='style="left:'+point.x+'%;top:'+point.y+'%"';
  const attr='ot-spot '+(camp?'ot-camp':'ot-place')+(wrong?' ot-miss':'')+(pinned?' ot-pinned':'')+(drawn?' ot-strung':'');
  const label='<i aria-hidden="true">'+(wrong?'×':pinned&&camp?'⬟':pinned?'✓':drawn?'◇':camp?'◇':'●')+'</i><b>'+point.name+'</b>';
  if (move) {
    const verb=move==="string"?"Lay string through ":move==="investigate"?"Investigate ":"Pin ";
    return action(move,id,label,attr,style+' aria-label="'+verb+point.name+'"');
  }
  const role=pinned?(camp?'Another piece found here':id===origin?'Where it formed':'Where it was found'):"";
  return '<span class="'+attr+'" '+style+'>'+label+(role?'<small>'+role+'</small>':'')+'</span>';
}

function mapTable(board, origin, mode) {
  const showCamps = board.found;
  const placesShown = board.found ? [board.source, "ohio"] : ["idaho","wyoming","ohio"];
  const move = !board.source || !board.found ? "pin" : null;
  const pins=placesShown.map(id=>mapSpot(id,board,mode==="play"&&!(id===board.source)?move:null,origin)).join("");
  const camps=showCamps?paths.map(id=>{
    let task=null;
    if(mode==="string"&&!board.paths.includes(id))task="string";
    if(mode==="investigate")task="investigate";
    return mapSpot(id,board,task,origin);
  }).join(""):"";
  const lines=board.source?board.paths.map(path=>thread(board.source,path)).join(""):"";
  return '<div class="ot-mapwrap"><div class="ot-map"><svg class="ot-chart" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+landscape()+lines+'</svg>'+pins+camps+'</div>'+
    '<div class="ot-map-key"><span>Practice map · west to east</span>'+(board.paths.length?'<span><i></i> Possible paths</span>':'')+'</div></div>';
}

function outcome(text, wrong=false) {
  return {message:text, wrong};
}

function fail(board, mark, text) {
  board.mark=mark;board.note=text;
  return outcome(text,true);
}

function clearFeedback(board) {
  board.mark="";board.note="";
}

function feedback(board) {
  return board.note?'<p class="ot-note" role="status">'+esc(board.note)+'</p>':"";
}

function labelPaper(id, b) {
  const selected = b.mark === "label-"+id;
  return action("label",id,esc(labels[id]),"ot-label"+(selected?" ot-recheck":""))+(selected?feedback(b):"");
}

const model = {
  kind:"model", label:"Watch Kiwi", title:"How did this stone get to Ohio?",
  instruction:"Viky has a shiny black stone and an empty exhibit label. Help her tell visitors what happened to it.",
  initial:()=>({...newBoard(),frame:0}),
  view:b=>{
    if(!b.frame)return specimen()+'<div class="ot-opening"><p>People brought western obsidian to ancient Hopewell sites in Ohio. Can we trace a trip using practice stones?</p>'+
      action("show","pins","Watch Kiwi pin the two clues","ot-primary")+'</div>';
    return tags("idaho")+mapTable(b,"idaho","demo")+(b.frame===1?
      '<div class="ot-action">'+caption("Scientists compare what the glass is made of. This practice stone matches Idaho glass. Kiwi pinned Idaho and the place it was found, Ohio.")+
        action("show","strings","Watch Kiwi lay two strings","ot-primary")+'</div>':"");
  },
  act(b,move,value){
    if(move!=="show")return {};
    if(!b.frame&&value==="pins"){
      b.frame=1;b.source="idaho";b.found=true;
      return {message:"Kiwi pinned Idaho and Ohio.",motion:"walk"};
    }
    if(b.frame===1&&value==="strings"){
      b.paths=[...paths];b.frame=2;return {won:true};
    }
    return {};
  },
  reward:"Both strings reach Ohio. The two pins show where the stone formed and where it was found. We still need a clue about the trip between them.",
  nextLabel:"Investigate the next stone",
  nextFocus:()=>'[data-move="show"][data-value="strings"]',
};

const labels = {
  unknown:"It came from Wyoming. Either path could fit.",
  ridge:"It came from Wyoming by Ridge Camp.",
  river:"It came from Wyoming by River Camp.",
  certain:"Our stone definitely passed River Camp.",
  unchanged:"Our stone never passed River Camp.",
  lead:"Our stone may have passed River Camp.",
};

const objectTags = { "museum-stone":"Our museum stone", "camp-piece":"The other piece found at camp" };

function specimenTag(id) {
  const shape = id==="camp-piece"?"chip":"stone";
  return '<i class="ot-tag-sample ot-tag-'+shape+'" aria-hidden="true"></i><span>'+esc(objectTags[id])+'</span>';
}

function fieldReport(b) {
  const reading = b.camp && !b.reportTag;
  const attached = b.reportTag ? '<span class="ot-attached">'+specimenTag(b.reportTag)+'</span>' : "";
  const socket = reading?'<div class="ot-socket">Whose tag belongs here?</div>':attached;
  const options = reading ? caption("Tap the tag for the piece the field note describes.")+
    '<div class="ot-tag-tray">'+Object.keys(objectTags).map(id=>{
      const selected=b.mark==="tag-"+id;
      return action("tag",id,specimenTag(id),"ot-object-tag"+(selected?" ot-recheck":""));
    }).join("")+'</div>'+ (b.mark.startsWith("tag-")?feedback(b):"") : "";
  return '<div'+(reading?' data-focus-group':'')+'><section class="ot-report"><b>Field note · imaginary practice case</b><p>Another piece of Idaho glass was found at River Camp. It dates to the same time as our stone.</p>'+socket+'</section>'+options+'</div>';
}

function exhibit(b, origin) {
  const conclusion = b.label==="lead"?" The exact path is still a mystery.":"";
  const route = b.label==="lead"?'<div class="ot-exhibit-route" aria-label="A possible route from Idaho through River Camp to Ohio"><span>Idaho</span><i></i><span>River Camp?</span><i></i><span>Ohio</span></div>':"";
  const guest = b.label==="lead"?'<aside class="ot-visitor"><span aria-hidden="true">✎</span><div><b>Visitor’s guestbook</b><p>“Oh! Two pieces of glass, two different stories. Now I see why the trail has a question mark.”</p></div></aside>':"";
  return '<div class="ot-finished">'+specimen()+'<div class="ot-plaque"><small>Museum of the Americas</small><h3>'+esc(origin==="idaho"?"The River Camp lead":"From Wyoming to Ohio")+'</h3><p>'+esc(labels[b.label]+conclusion)+'</p>'+route+'</div>'+guest+'</div>';
}

function pinEvidence(b,origin,value) {
  if(!Object.hasOwn(places,value)||paths.includes(value))return {};
  if(!b.source){
    if(value!==origin)return fail(b,value,value==="ohio"?"Ohio is where this piece was found. Look at the lab tag for where its glass formed.":"Compare that pin with the state named on the lab tag.");
    b.source=origin;clearFeedback(b);return {message:places[origin].name+" pinned where the glass formed.",motion:"walk"};
  }
  if(!b.found){
    if(value!=="ohio")return fail(b,value,"Keep your first pin. The find tag tells you where this piece was dug up.");
    b.found=true;clearFeedback(b);return {message:"Ohio pinned where the piece was dug up.",motion:"walk"};
  }
  return {};
}

function makeCase(isFinal) {
  const origin=isFinal?"idaho":"wyoming";
  return {
    kind:isFinal?"transfer":"guided",label:isFinal?"Your investigation":"At the pinboard",
    title:isFinal?"Which trail should Viky investigate?":"Where could this stone have traveled?",
    instruction:isFinal?"A new piece has arrived. Use its tags and the camp report to decide what belongs on its exhibit label.":"These tags belong to a different stone. Pin its two clues and test which journeys fit.",
    initial:newBoard,
    view:b=>{
      if(b.label)return exhibit(b,origin);
      let prompt,mode="play",tools="",choosingLabel=false;
      if(!b.source)prompt="Tap the state where this stone’s glass formed. Use its lab tag.";
      else if(!b.found)prompt="Your first pin marks where the glass formed. Tap where the stone was found.";
      else if(!isFinal&&b.paths.length<2){
        mode="string";
        prompt=b.paths.length?"One string fits. Tap the other camp to try a second way to Ohio.":"Both pins are in. Tap a camp to stretch a string from Wyoming to Ohio.";
      }else if(isFinal&&!b.clue){
        prompt="Two routes could reach Ohio. Open the field envelope to see what was found along the way.";
        tools=action("inspect","camp","Open the camp report","ot-envelope");
      }else if(isFinal&&!b.camp){
        mode="investigate";prompt="Which camp would you send Viky to investigate first? Tap it on the map.";
      }else if(isFinal&&!b.reportTag){
        return fieldReport(b)+mapTable(b,origin,mode);
      }else{
        prompt=isFinal?"What can Viky tell visitors now? Pick the label to hang by the stone.":"Both strings fit. Which label can Viky hang using just these two pins?";
        const ids=isFinal?["certain","unchanged","lead"]:["ridge","unknown","river"];
        tools='<div class="ot-labels">'+ids.map(id=>labelPaper(id,b)).join("")+'</div>';
        choosingLabel=true;
      }
      const report=b.clue?fieldReport(b):"";
      const mapFeedback=b.mark.startsWith("label-")?"":feedback(b);
      const controls=choosingLabel?'<div class="ot-action" data-focus-group>'+caption(prompt)+tools+'</div>':tools?'<div class="ot-action">'+tools+'</div>':"";
      return tags(origin)+report+(choosingLabel?"":caption(prompt))+mapTable(b,origin,mode)+mapFeedback+controls;
    },
    act(b,move,value){
      if(b.label)return {};
      if(move==="pin"&&!b.found){
        const r=pinEvidence(b,origin,value);
        if(isFinal&&b.found)b.paths=[...paths];
        return r;
      }
      if(!b.found)return {};
      if(move==="string"&&!isFinal&&paths.includes(value)){
        if(b.paths.includes(value))return fail(b,value,"That string is already here. Try the other camp.");
        clearFeedback(b);b.paths.push(value);
        return {message:"A string connects both places through "+places[value].name+".",motion:"walk"};
      }
      if(isFinal&&move==="inspect"&&value==="camp"&&!b.clue){
        clearFeedback(b);b.clue=true;return {message:"The field note is open."};
      }
      if(isFinal&&b.clue&&!b.camp&&move==="investigate"&&paths.includes(value)){
        if(value!=="river")return fail(b,value,"That route still fits the two pins. Check which camp’s soil held the extra piece.");
        clearFeedback(b);b.camp=value;return {message:"Viky pinned the matching find at River Camp.",motion:"walk"};
      }
      if(isFinal&&b.camp&&!b.reportTag&&move==="tag"&&Object.hasOwn(objectTags,value)){
        if(value==="museum-stone")return fail(b,"tag-"+value,"Our museum stone was dug up in Ohio. Look for the tag for the piece dug up at River Camp.");
        clearFeedback(b);b.reportTag=value;return {message:"The other piece’s tag is now on the camp report."};
      }
      if(move!=="label"||b.paths.length!==2||(isFinal&&!b.reportTag))return {};
      const valid=isFinal?["lead","unchanged","certain"]:["unknown","ridge","river"];
      if(!valid.includes(value))return {};
      if(value!==(isFinal?"lead":"unknown")){
        const why=isFinal?(value==="certain"?"The field note describes another piece. It gives Viky a lead, but it cannot tell us our stone’s exact trip.":"River Camp is still a possible stop. Its extra piece of glass gives Viky a reason to look there."):"Trace the other string, too. Both touch the same pins. What can you say about the trip for sure?";
        return fail(b,"label-"+value,why);
      }
      clearFeedback(b);b.label=value;
      return {won:true,evidence:{source:b.source,found:"ohio",possibleRoutes:[...b.paths],campLead:b.camp,reportTag:b.reportTag,exhibitLabel:labels[value]}};
    },
    reward:isFinal?"Your exhibit is open! Visitors can see what the clues tell us and what’s still a mystery.":"Your first label is on display. A second case has a clue from one of the camps.",
    nextLabel:"Open the new case",
    nextFocus:b=>!b.found?'[data-move="pin"]':isFinal&&!b.clue?'[data-move="inspect"]':isFinal&&!b.camp?'[data-move="investigate"]':isFinal&&!b.reportTag?'[data-move="tag"]':b.paths.length<2?'[data-move="string"]':'[data-move="label"]',
  };
}

export const obsidianTrail={
  title:"The Obsidian Trail",saveVersion:2,allowSkipExample:false,
  stops:[model,makeCase(false),makeCase(true)],
};
