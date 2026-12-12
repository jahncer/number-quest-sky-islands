import { bindCommandTray } from './command-tray.mjs?v=atlas-whole-1';
import { esc } from "./ui.mjs";
import { playNotes, stopNotes } from "./beat-audio.mjs";
import { executeCommand, ferryCommandMarkup } from "../harbor/ferry.mjs?v=first-play-3";

const button = (move, value, label, selected) => `<button type="button" data-move="${move}" data-value="${esc(value)}"${typeof selected === "boolean" ? ` aria-pressed="${selected}"` : ""}>${esc(label)}</button>`;
const field = (name, controls) => `<fieldset class="cg-field"><legend>${esc(name)}</legend><div class="cg-choices">${controls}</div></fieldset>`;
const note = message => ({message});
const wrong = message => ({wrong:true,message});
const won = () => ({won:true});
const empty = () => ({});
const names = {Wood:"Tap", Drum:"Drum", Clap:"Clap", Bell:"Ring", Rest:"Rest · quiet"};
const icons = {Wood:"✦", Drum:"●", Clap:"✋", Bell:"♪", Rest:"—"};
const reference = ["Wood","Rest","Clap","Bell"];
const soundsFrom = score => score.filter(tone => tone && tone !== "Rest");
const equalScore = (left,right) => left.length === right.length && left.every((beat,i) => beat === right[i]);
const allBeats = score => score.length === 4 && score.every(Boolean);
const validScore = (score,rest) => allBeats(score) && score[rest] === "Rest" && soundsFrom(score).length === 3;
const options = (action, entries, active) => entries.map(([value,label])=>button(action,value,label,active===value)).join("");
const headings = (name,body) => `<section class="cg-prop" aria-label="${esc(name)}">${body}</section>`;

function beatStrip(notes,id,label,selected=-1,crew=-1,clash=false) {
  return `<div class="cg-beat-strip" data-beat-strip="${id}" aria-label="${label}">${Array.from({length:4},(_,i)=>{
    const tone=notes[i], words=`Beat ${i+1}${tone ? `, ${names[tone]}` : ", empty"}`;
    const mark=`<small>${crew===i?"⚑ Crew "+(i+1):i+1}</small><b aria-hidden="true">${icons[tone] ?? "·"}</b><span>${tone ? names[tone] : "Empty"}</span>`;
    return selected===-1
      ? `<div class="cg-beat" data-duet="${crew===i}" data-collision="${crew===i&&clash}" data-rest="${tone==="Rest"}" aria-label="${words}">${mark}</div>`
      : `<button type="button" class="cg-beat" data-duet="${crew===i}" data-collision="${crew===i&&clash}" data-rest="${tone==="Rest"}" data-move="slot" data-value="${i}" aria-label="${words}" aria-pressed="${selected===i}">${mark}</button>`;
  }).join("")}</div>`;
}

const scoreName = score => score.map(tone => names[tone]).join(" · ");
function listeningBeat(notes,strip) {
  return {preview:{notes,strip}};
}
function rhythmEffect(main,_board,result) {
  stopNotes();
  if (!result.preview) return;
  playNotes(result.preview.notes,{strip:result.preview.strip,explicit:true,action:"listen"});
  const send=main.querySelector('button[data-move="send"]');
  if (!send) return stopNotes;
  send.disabled=true;
  const ready=setTimeout(()=>{if(send.isConnected)send.disabled=false;}, 2420);
  return ()=>{clearTimeout(ready);stopNotes();};
}
const replay = (value,label)=>`<button type="button" data-review-action="${value}">${label}</button>`;
const wharfDemo=(name,left,right,why)=>'<div class="cg-demonstration"><b>'+esc(name)+'</b><div>'+left+'<span aria-hidden="true">→</span>'+right+'</div><p>'+esc(why)+'</p></div>';
const exampleTile=(mark,words)=>'<span class="cg-example-tile"><b aria-hidden="true">'+mark+'</b>'+esc(words)+'</span>';
const echo = {
  kind:"model", title:"Watch Kiwi’s four beats",
  label:"Try it with Kiwi",
  instruction:s=>s.score.every(v=>v===null)?"Watch or listen to Kiwi. The quiet tile lasts one beat. Tap a sound below to copy the first beat.":allBeats(s.score)?"Compare your four tiles with Kiwi’s four. Send your copy when they match.":"Set the next beat. Tap any filled tile to change it.",
  initial:()=>({score:[null,null,null,null],select:0,played:false}),
  view:s=>headings("Signal desk",
    "<strong>Kiwi’s call</strong>"+beatStrip(reference,"cg-demo","Kiwi’s four-beat call")+
    "<strong>Your copy</strong>"+beatStrip(s.score,"cg-echo","Your four-beat copy",s.select)),
  controls:s=>button("listen","","Hear or watch Kiwi")+
    field("Set beat "+(s.select+1),Object.entries(names).map(([tone,label])=>button("tone",tone,label)).join(""))+
    (allBeats(s.score)?button("send","","Send my copy"):""),
  act(s,action,value){
    if(action==="listen"){s.played=true;return listeningBeat(reference,"cg-demo");}
    if(action==="slot" && /^[0-3]$/.test(value)){s.select=+value;return empty();}
    if(action==="tone" && Object.hasOwn(names,value)){s.score[s.select]=value;s.select=Math.min(3,s.select+1);return empty();}
    if(action==="send" && allBeats(s.score)){
      if(!equalScore(s.score,reference))return wrong("Check the beat tiles against Kiwi’s call. Include the quiet second beat.");
      s.played=true;return {...won(),...listeningBeat(s.score,"cg-echo")};
    }
    return empty();
  },
  reward:"Your copy kept the quiet second beat. Silence took the same time as a sound.",effect:rhythmEffect,
  reviewActions:()=>replay("copy","Replay my copy"),
  review:(main,s)=>rhythmEffect(main,s,listeningBeat(s.score,"cg-echo")),
};

function signalBoard(s,guardian,watchBeat) {
  const departure=s.departure??s.score;
  const call=s.departure?watchBeat-1:3;
  return headings("Ferry lookout",
    `<div class="cg-lookout" data-response="${s.arrived?'arrived':'waiting'}" data-trip="${s.arrived?"home":s.departure?"away":"dock"}"><img class="cg-signal-ferry" src="./field-guide/ferry.webp" alt=""><span><b class="cg-wait-paw" aria-hidden="true">✋</b>${s.arrived?"Back at the dock":s.departure?"Waiting for the arrival call":"Ready to cast off"}</span>${guardian?'<img class="cg-tempo" src="./field-guide/guardian-studio.webp" alt="Tempo at the lookout">':""}</div>`+
    (s.departure?"<strong>Saved departure call</strong>"+beatStrip(departure,"cg-departed","Saved departure call"):"")+
    `<div class="wave-response">${s.collision?"Our signals overlapped! ":s.arrived?"Duet complete! ":""}${guardian?"Tempo":"The crew"} rings on beat ${call+1}. Your turn to rest.</div>`+
    `<strong>${s.departure?"Arrival call":"Departure call"}</strong>`+
    beatStrip(s.score,"cg-compose",s.departure?"Arrival score":"Departure score",s.arrived?-1:s.select,call,s.collision));
}
// The answering bell sounds only in the crew’s slot. The saved score stays the player's own.
function duet(notes,turn){return notes.map((note,i)=>i===turn && note==="Rest"?"Bell":note)}
function signalJob(kind,watchBeat,guardian=false) {
  return {
    kind,nextFocus:s=>s.departure&&!s.auditioned&&s.select===0?'[data-move="slot"][data-value="0"]':null,title:guardian?"Compose for Tempo":"Signal from the wharf",
    instruction:s=>s.collision?"The crew needs a silent beat. Tap the flag, then Rest. Restore the missing sound in the old rest.":s.departure?(s.auditioned?"Send the return call. Listen for the crew’s answer during the rest.":`Tap the beat to change, then choose a sound or Rest. Keep your three sounds in order and move the rest to the flag.`):guardian
      ? `Tempo needs a four-beat call. Choose three sounds and one Rest. Leave the flagged beat for the answering bell.`
      : `Make a four-beat departure call. Choose three sounds and one Rest. Leave the flagged beat for the answering bell.`,
    initial:()=>({score:[null,null,null,null],select:0,departure:null,auditioned:false,arrived:false}),
    view:s=>signalBoard(s,guardian,watchBeat),
    controls:s=>(s.departure?button("listen-first","","Replay departure"):"")+
      field("Set beat "+(s.select+1),Object.entries(names).map(([tone,label])=>button("tone",tone,label)).join(""))+
      (allBeats(s.score)?button("listen","","Play my signal"):"")+
      (s.auditioned?button("send","",s.departure?"Send the arrival call":"Send the departure call"):""),
    act(s,action,value){
      if(action==="slot" && /^[0-3]$/.test(value)){s.select=+value;return empty();}
      if(action==="tone" && Object.hasOwn(names,value)){s.score[s.select]=value;s.select=Math.min(3,s.select+1);s.auditioned=false;s.collision=false;return empty();}
      if(action==="listen-first" && s.departure)return listeningBeat(s.departure,"cg-departed");
      if(action==="listen" && allBeats(s.score)){
        s.auditioned=true;
        const turn=s.departure?watchBeat-1:3;
        s.collision=s.score[turn]!=="Rest";
        return listeningBeat(duet(s.score,turn),"cg-compose");
      }
      if(action!=="send" || !s.auditioned)return empty();
      if(!s.departure){
        if(!validScore(s.score,3))return wrong("Tap the flagged beat to change it. It needs a Rest. Each other beat needs a sound.");
        s.departure=[...s.score];s.select=0;s.auditioned=false;
        return note(`The ferry left! Change the two beats where the flag and Rest no longer match.`);
      }
      if(!validScore(s.score,watchBeat-1))return wrong(`Check the flag. Only that beat needs a Rest. Keep the other three sounds.`);
      if(!equalScore(soundsFrom(s.departure),soundsFrom(s.score)))return wrong("Keep the three sounding beats in the same order, so the crew recognizes your call.");
      s.arrived=true;return {...won(),...listeningBeat(duet(s.score,watchBeat-1),"cg-compose")};
    },
    reward:s=>`The ferry answered during the rest on beat ${watchBeat}. Departure: ${scoreName(s.departure)}. Arrival: ${scoreName(s.score)}.`,
    effect:rhythmEffect,
    reviewActions:()=>replay("first","Replay departure")+replay("arrival","Replay arrival"),
    review:(main,s,action)=>rhythmEffect(main,s,action==="first"?listeningBeat(duet(s.departure,3),"cg-departed"):listeningBeat(duet(s.score,watchBeat-1),"cg-compose")),
  };
}
const rhythm={title:"The launch rhythm",stops:[echo,signalJob("mission",2)]};
const tempo={title:"Tempo’s harbor calls",stops:[echo,signalJob("mission",3,true),signalJob("transfer",1,true)]};

const colors={cream:"#fff4c3",navy:"#183d55",sun:"#f6ce73",fog:"#bfcad0"};
const shapes={sun:"✹",triangle:"▲",ring:"○"};
function sail(d,far) {
  if(!d)return "";
  return `<div class="cg-sloop" data-far="${far}"><img src="./field-guide/ferry.webp" alt=""><span class="cg-flag" style="--cloth:${colors[d.cloth]};--mark:${colors[d.ink]};--scale:${d.size}" role="img" aria-label="${d.size===1?"large":"small"} ${d.ink} ${d.shape} on ${d.cloth} cloth">${shapes[d.shape]}</span></div>`;
}
const readable=(d)=>d.size===1 && (d.ink==="navy") !== (d.cloth==="navy");
function sailJob(kind,goal,other) {
  const draft={cloth:"navy", ink:"navy",shape:other,size:0.45};
  const similar=Object.keys(shapes).filter(mark=>mark!==goal).map(shape=>({cloth:"navy",ink:"cream",size:1,shape}));
  const at=d=>kind==="model"?1:d.ink==="navy"?0:d.ink==="cream"?2:1;
  const fleet=(d)=>{const flags=[...similar];flags.splice(at(d),0,d);return flags;};
  return {
    kind,label:kind==="model"?"Try it with Kiwi":null,title:kind==="model"?"Try the far dock view":"Hoist a recognizable sail",
    instruction:s=>s.testing?`Tap the boat number that flies your ${goal}.`:!s.first?`The lookout needs a ${goal}. Choose that mark. Check it from the far dock and save your first sail.`:"Make your mark big enough to spot. Pick ink that stands out against the cloth. Ask the lookout from the far dock.",
    initial:()=>({draft:{...draft},first:null,far:false,spotted:false,sailed:false,testing:false}),
    view:s=>headings("Sail testing dock",
      (kind==="model"&&!s.first?wharfDemo("Kiwi’s lookout test",sail({cloth:"navy",ink:"navy",size:.45,shape:"triangle"},true),sail({cloth:"navy",ink:"cream",size:1,shape:"triangle"},true),"A bigger, brighter mark stands out from a dark sail."):"")+
      `<p>${s.far?"Far dock · the lookout sees this":"Near dock · the sailmaker sees this"}</p><div class="cg-sailboard" data-sailed="${s.sailed}">${sail(s.draft,s.far)}</div>`+
      (s.testing?`<p>Take the lookout’s turn. Which boat is signaling with a ${goal}?</p><div class="cg-sail-comparison cg-fleet">${fleet(s.draft).map((flag,i)=>`<figure>${sail(flag,true)}<figcaption>Boat ${i+1}</figcaption></figure>`).join("")}</div>`:"")+
      (s.first&&!s.testing?`<div class="cg-sail-comparison"><figure>${sail(s.first,true)}<figcaption>First sail</figcaption></figure><figure>${sail(s.draft,true)}<figcaption>Current sail</figcaption></figure></div>`:"")+
      (s.spotted?`<p>Lookout: “I can spot the ${goal}!”</p>`:"")),
    controls:s=>s.testing ? field("Which boat?",fleet(s.draft).map((_,i)=>button("spot",i,`Boat ${i+1}`)).join(""))+button("revise","","Back to my sail") : button("view","",s.far?"Look from near dock":"Look from far dock")+
      field("Mark",options("shape",Object.keys(shapes).map(k=>[k,k]),s.draft.shape))+
      field("Size",options("size",[["small","Small"],["large","Large"]],s.draft.size===1?"large":"small"))+
      field("Ink",options("ink",[["cream","Cream"],["sun","Gold"],["navy","Navy"]],s.draft.ink))+
      field("Cloth",options("cloth",[["navy","Navy"],["fog","Fog"]],s.draft.cloth))+
      (s.far?button("test","",s.first?"Ask the lookout":"Save a first sail"):""),
    act(s,a,v){
      if(a==="spot"&&s.testing){
        if(+v!==at(s.draft))return wrong(`Look at the three marks. Find the ${goal} among the other sails.`);
        s.spotted=true;s.sailed=true;return won();
      }
      if(a==="revise"){s.testing=false;return empty();}
      if(a==="view"){s.far=!s.far;return empty();}
      if(a==="shape"&&Object.hasOwn(shapes,v))s.draft.shape=v;
      if(a==="ink"&&["cream","sun","navy"].includes(v))s.draft.ink=v;
      if(a==="cloth"&&["fog","navy"].includes(v))s.draft.cloth=v;
      if(a==="size"&&["small","large"].includes(v))s.draft.size=v==="large"?1:0.45;
      if(a!=="test"||!s.far)return empty();
      if(!s.first){s.first={...s.draft};return note("First sail saved. Change its size or contrast for the next test.");}
      if(!readable(s.draft) && s.first.size===s.draft.size && s.first.ink===s.draft.ink && s.first.cloth===s.draft.cloth)return wrong("Change the size or contrast before asking the lookout.");
      if(!readable(s.draft))return wrong(s.draft.size!==1?"The mark shrinks to a speck at the far dock. Compare the two sizes.":"The mark blends into the cloth at the far dock. Which ink would stand out against this cloth?");
      if(s.draft.shape!==goal)return wrong(`The lookout sees a ${s.draft.shape}. Their job card calls for a ${goal}.`);
      s.testing=true;return note("Your sail joined two boats with similar flags. Step into the lookout’s place and spot your signal.");
    },
    reward:s=>`Your revised sail showed a large ${s.draft.shape} across the water. Both sails are saved for comparison.`,
  };
}
const banner={title:"The sail atelier",stops:[sailJob("model","sun","triangle"),sailJob("transfer","ring","sun")]};

const gestures={wave:"☝",tap:"↧",point:"☜",nod:"↕",roll:"⟳"};
const moves={wave:"High wave",tap:"Tap tabletop",point:"Point left",nod:"Nod",roll:"Roll forward"};
function trailGuide(kind,need){
  return {
    kind,label:kind==="model"?"Try it with Kiwi":null,title:need?"Help Kiwi join the crew trail":"Lead Kiwi through three moves",
    instruction:s=>need?(s.editing!=null?"Pick a move Kiwi can do from her seat.":s.again&&!s.stopped?"Lead Kiwi through the new moves, or test one stop at a time.":s.again?"Find the first stop Kiwi could not copy. Select its card, then choose a movement she can make low down.":"Try the saved trail. Watch which move makes Kiwi stop."):(s.route.length===3?"Lead Kiwi along your three cards. You can try one stop at a time.":"Choose three movement cards. Kiwi will follow them from left to right."),
    initial:()=>({route:need?["point","wave","tap"]:[],tried:[],stopped:false,again:false,editing:null}),
    view:s=>headings("Kiwi’s trail",
      (!need&&!s.route.length?wharfDemo("Kiwi copies a trail",exampleTile("☝","Viky points"),exampleTile("☝","Kiwi points"),"Each card gives one movement. A low gesture can be copied from a seat."):"")+
      `<p>Stop signal: pause together. ${need?"Kiwi needs low movements.":"Kiwi is ready to follow."}</p><div class="cg-trail">${Array.from({length:3},(_,i)=>{
        const action=s.route[i];
        return `<div class="${s.stopped&&i===s.tried.length?"wave-stop":""}" data-reached="${s.tried.includes(i)}"><small>${s.stopped&&i===s.tried.length?"Paused · ":""}Stop ${i+1}</small><span class="wave-step" aria-hidden="true">${gestures[action]||"·"}</span><b>${action?moves[action]:"Empty"}</b>${need&&s.again&&s.tried.length<3?button("edit-stop",i,"Edit stop "+(i+1),s.editing===i):""}${s.tried.includes(i)?'<span class="cg-trail-kiwi" role="img" aria-label="Kiwi reached this stop"><span class="actor kiwi-actor"></span>✓</span>':""}</div>`;
      }).join("")}</div>`+
      (s.stopped?'<p>Kiwi paused before copying this card. The checks show how far she got.</p>':s.tried.length && s.tried.length<3?'<p>Kiwi is waiting at the last marked stop.</p>':"")),
    controls:s=>need && !s.again ? button("go","","Try the saved route") : (
      (!need&&s.route.length<3||s.editing!=null?field(need?"Choose a movement for stop "+(s.editing+1):"Add a movement",Object.entries(moves).map(([id,label])=>button("place",id,label)).join("")):"")+
      (!need && s.route.length?button("undo","","Undo last card"):"")+(s.route.length===3&&s.editing==null&&!s.stopped?button("step","","Try one stop")+button("go","","Lead Kiwi"):"")),
    act(s,a,v){
      if(a==="edit-stop"&&need&&s.again&&/^[0-2]$/.test(v)){s.editing=+v;return empty();}
      if(a==="undo"&&!need){s.route.pop();s.tried=[];return empty();}
      if(a==="place"&&Object.hasOwn(moves,v)){
        if(need && (!s.again||s.editing==null))return empty();
        s.tried=[];s.stopped=false;if(need){s.route[s.editing]=v;s.editing=null;}
        if(!need && s.route.length<3)s.route.push(v);
        return empty();
      }
      if(a==="step" && s.route.length===3){
        const i=s.tried.length;
        if(i>=3)return empty();
        if(need&&s.route[i]==="wave"){s.stopped=true;return wrong("Kiwi could not reach this move from her seat. Look at the last check and the card that follows it.");}
        s.tried.push(i);s.stopped=false;
        return s.tried.length===3?won():note("Kiwi copied "+moves[s.route[i]]+". Take the next step when you are ready.");
      }
      if(a==="go" && s.route.length===3){
        s.tried=[];s.again=true;
        for(const [i,id] of s.route.entries()){
          if(need&&id==="wave"){
            const first=!s.encountered;s.encountered=true;s.stopped=true;
            return (first?note:wrong)("Kiwi is seated. Replace the high reach with a low move, then try your new trail.");
          }
          s.tried.push(i);
        }
        s.stopped=false;return won();
      }
      return empty();
    },
    reward:"All three moves work for Kiwi! The whole crew can join this routine.",
  };
}
const movement={title:"The crew trail",stops:[trailGuide("model",false),trailGuide("transfer",true)]};

function boards(n){return Array.from({length:n},()=>'<span class="cg-board-piece" aria-hidden="true"></span>').join("");}
function crewJob(kind,total){
  return {
    kind,label:kind==="model"?"Try it with Kiwi":null,title:total===6?"Build two dock jobs":"A board has gone missing",
    instruction:s=>s.ramp+s.signs===total&&!s.delivery?(total===5&&!s.priority?"The last board is in place. Which job can you open now?":"Open the dock and see what your boards built."):s.delivery?"A new board just arrived! Finish the job that had to wait.":total===6?"Use 6 boards. The ramp needs 4 and the sign stand needs 2. Place a board on either job.":"There is one board left for two unfinished jobs. Decide which job opens today. Place the board and tell the crew your choice.",
    initial:()=>({ramp:total===6?0:3,signs:total===6?0:1,priority:total===6?"both":"",tested:false}),
    view:s=>headings("Launch crew workbench",
      (s.delivery?'<div class="wave-path"><img src="./field-guide/ferry.webp" alt=""> New shift · 1 board delivered</div>':"")+
      (kind==="model"&&!s.ramp&&!s.signs?wharfDemo("Kiwi moves one board",exampleTile("▰ ▰","2 in supply"),exampleTile("▰","1 left · 1 on ramp"),"Each board you place leaves the supply pile."):"")+
      `<p>${total+Number(!!s.delivery)-s.ramp-s.signs} ${total+Number(!!s.delivery)-s.ramp-s.signs===1?"board":"boards"} in supply</p><div class="cg-boards">${boards(total+Number(!!s.delivery)-s.ramp-s.signs)}</div><div class="cg-jobs">`+
      [["ramp",4,"Ramp"],["signs",2,"Sign stand"]].map(([key,need,title])=>
        `<div data-ready="${s[key]===need}"><b>${title}</b><p>${s[key]} of ${need} boards · ${s[key]===need?"Ready":"Waiting"}</p><div class="cg-boards">${boards(s[key])}</div>${s[key]<need&&s.ramp+s.signs<total+Number(!!s.delivery)&&(!s.firstMove||key==="ramp")?button("add",key,"Fit a board to the "+title.toLowerCase()):""}${s[key]&&!s.delivery?button("remove",key,"Lift a board from the "+title.toLowerCase()):""}</div>`).join("")+"</div>"+
      (s.tested?"<p>The crew checks the boards still in place.</p>":"")),
    controls:s=>s.delivery?"":(total===5?field("Open this job first",options("priority",[["ramp","Open the ramp"],["signs","Open the sign stand"]],s.priority)):"")+
      (s.ramp+s.signs===total&&(total===6||s.priority)?button("launch","","Open the dock"):""),
    act(s,a,v){
      if((a==="add"||a==="remove"||a==="priority")&&!["ramp","signs"].includes(v))return empty();
      if(a==="add"){if(s.delivery&&s[v]<(v==="ramp"?4:2)){s[v]++;return won()}if(s.ramp+s.signs===total)return note("No board left in supply. Take one from the other job first.");if(s[v]===(v==="ramp"?4:2))return note("That job already has enough.");s[v]++;return empty();}
      if(a==="remove"&&s[v]>0){s[v]--;return empty();}
      if(a==="priority"){s.priority=v;return empty();}
      if(a!=="launch")return empty();
      s.tested=true;
      if(total===6)return s.ramp===4 && s.signs===2 ? won() : wrong("The ramp needs four boards and the sign stand needs two. Look for a job still waiting.");
      if(!s.priority)return wrong("Choose which of the two jobs should open first.");
      if(s[s.priority] !== (s.priority==="ramp"?4:2))return wrong("The job you chose still needs boards. Move a board from the other job or choose a different job to open.");
      if(s.ramp+s.signs!==5)return wrong("Show where the crew can leave the last board while the other job waits.");
      s.delivery=true;return note(s.priority==="ramp"?"The ramp opened first. The sign still needs one board.":"The sign opened first. The ramp still needs one board.");
    },
    reward:s=>total===6?"The ramp and sign stand both open. Every board has a job.":s.priority==="ramp"?"The cart rolled up first. With the new board, the sign is ready too.":"The sign guided visitors first. With the new board, carts can use the ramp too.",
  };
}
const crew={title:"Crew for a day",stops:[crewJob("model",6),crewJob("transfer",5)]};

const destinations={dock:["Ferry dock","⛴","muelle"],market:["Market","▦","mercado"]};
function signJob(kind,goal,swap) {
  const left=swap?"market":"dock",right=swap?"dock":"market";
  return {
    kind,label:kind==="model"?"Try it with Kiwi":null,title:swap?"Guide a different visitor":"Put a sign at the fork",
    instruction:s=>s.visited&&s.visited!==goal?"The visitor needs the "+destinations[goal][0]+". Change the arrow and post your sign again.":s.icon!==goal?(goal==="market"?"A shopper needs fresh fruit. Replace the old ferry picture with a sign for the market.":`The visitor wants the ${destinations[goal][0]}. Choose a picture they can recognize.`):!s.arrow?"Tap the path on the fork to set the arrow on your sign.":s.placed?"Send the visitor. Watch where your sign leads.":"Place your sign at the fork. A picture and an arrow are enough.",
    initial:()=>({icon:goal==="market"?"dock":"",arrow:"",word:"",placed:false,visited:"",finished:false,own:""}),
    view:s=>headings("Visitor’s fork",
      (kind==="model"&&!s.icon?wharfDemo("Kiwi reads a sign",exampleTile("▦ →","Market sign"),exampleTile("▦","Market on right"),"The picture tells you what is there. The arrow tells you which path to follow."):"")+
      `<div class="cg-fork" data-visited="${s.visited}">${[[left,"Left"],[right,"Right"]].map(([land,side])=>`<div data-place="${land}" data-path="${side} path">${button("arrow",side.toLowerCase(),(side==="Left"?"← ":"→ ")+side+" path",s.arrow===side.toLowerCase())}<b>${destinations[land][0]}</b>${s.visited===land?'<img class="cg-traveler" src="./field-guide/heron.webp" alt="Visitor arrived here">':""}</div>`).join("")}</div>
      <p class="cg-sign"${s.placed?' data-placed':''}>Sign · ${s.icon?destinations[s.icon][1]:"No icon"} ${s.arrow==="left"?"←":s.arrow==="right"?"→":"No arrow"} ${s.word?destinations[s.word][2]:""}</p>`+
      (s.visited?`<p>The visitor took the ${s.arrow} path and reached the ${destinations[s.visited][0]}.</p>`:s.arrow?`<p>The sign points ${s.arrow}, toward the ${destinations[s.arrow==="left"?left:right][0]}.</p>`:"")+
      '<p class="cg-credit">Dock · muelle &nbsp; Market · mercado</p>' ),
    controls:s=>field("Icon",options("icon",Object.entries(destinations).map(([id,d])=>[id,d[0]+" symbol"]),s.icon))+
      field("Optional checked word",options("word",[["","Picture only"],...Object.entries(destinations).map(([id,d])=>[id,d[2]])],s.word))+
      '<details class="cg-writing"'+(s.own?' open':'')+'><summary>Add my own wording</summary><label class="cg-own-words">Optional home-language wording <input maxlength="80" data-coastal-note value="'+esc(s.own)+'"></label>'+button("save-words","","Keep my wording")+"</details>"+
      (s.icon&&s.arrow&&!s.placed?button("place","","Place the sign at the fork"):"")+
      (s.placed?button("walk","","Let the visitor follow it"):""),
    read(main,button){return ["walk","save-words"].includes(button.dataset.move)?main.querySelector("[data-coastal-note]")?.value??"":button.dataset.value??"";},
    act(s,a,v){
      if((a==="icon"||a==="word")&&(Object.hasOwn(destinations,v)||a==="word"&&!v)){s[a]=v;s.placed=false;s.visited="";return empty();}
      if(a==="arrow"&&["left","right"].includes(v)){s.arrow=v;s.placed=false;s.visited="";return empty();}
      if(a==="place"&&s.icon&&s.arrow){s.placed=true;s.visited="";return note("The sign is posted. Send a visitor down the path it points to.");}
      if(a==="save-words"){s.own=v.trim().slice(0,80);return note("Your own wording is saved with this sign.");}
      if(a!=="walk"||!s.placed)return empty();
      s.own=v.trim().slice(0,80);
      s.visited=s.arrow==="left"?left:right;
      if(s.visited!==goal)return wrong("The visitor followed the arrow and reached the other place. Turn the arrow toward the destination they need.");
      if(s.icon!==goal || s.word&&s.word!==goal)return wrong("The path is right. Change the icon or word so it describes the place that waits there.");
      s.finished=true;return won();
    },
    reward:s=>`The visitor reached the ${destinations[goal][0]} by following your sign.${s.own?` Your wording is saved as an original creation: “${s.own}”`:""}`,
  };
}
const words={title:"The welcome desk",stops:[signJob("model","dock",false),signJob("mission","market",false),signJob("transfer","dock",true)]};

const editorCommands={Load:"Pick up crate",Cross:"Cross the river",Unload:"Put down crate",IfEmpty:"If deck empty, load",Repeat:"Cross twice",Ring:"Ring at the dock"};
const boardText=b=>`${b.boat==="supply"?"Supply dock":"Repair dock"} · ${b.crate==="deck"?"crate aboard":b.crate==="repair"?"crate on repair dock":"crate on supply dock"}`;
export function runCommandProgram(program,start,{homeJob=false}={}){
  let board={...start},received=false;
  const trace=[{...start}], move = op =>{
    const result=executeCommand(board,op);
    if(!result.board)return result.fault??"The berth is wrong for that command.";
    board={...result.board};trace.push({...board});
    return "";
  };
  for(const [i,op] of program.entries()){
    let error="";
    if(op==="Repeat"){error=move("Cross")||move("Cross");}
    else if(op==="IfEmpty"){if(board.crate!=="deck")error=move("Load");else trace.push({...board});}
    else if(op==="Ring"){
      if(board.boat==="supply"&&trace.some(b=>b.boat==="repair"))received=true;
      else error="The supply dock cannot hear the return bell from here. Visit the repair dock first and come back.";
    } else error=move(op);
    if(error)return {board, trace,fault:i,error, success:false};
  }
  return {board,trace,fault:null,error:"",success:homeJob?received:board.crate==="repair"};
}
function ferryBoard(board,trace=[]){
  const crate=(where)=>board.crate===where?'<i class="cg-command-crate" role="img" aria-label="Crate"></i>':"";
  return `<div class="cg-bridge" data-berth="${board.boat}"><div>Supply dock${crate("supply")}</div><span class="cg-command-ferry"><img src="./field-guide/ferry.webp" alt="">${crate("deck")}</span><div>Repair dock${crate("repair")}</div></div>
    <p><b>${boardText(board)}</b></p>`+
    (trace.length>1?`<ol class="cg-trace">${trace.map(b=>`<li>${boardText(b)}</li>`).join("")}</ol>`:"");
}
const demoDecks=[{boat:"repair",crate:"deck"},{boat:"repair",crate:"supply"}];
const unloadDemo={
  kind:"model",title:"Try one command on two decks",
  instruction:"The same Unload block can work or stop, depending on what was aboard. Predict the cargo after each run.",
  initial:()=>({variant:0,prediction:"",actual:null}),view:s=>headings("Ferry command tray",
    ferryBoard(s.actual?.board??demoDecks[s.variant])+
    '<div class="cg-program">'+ferryCommandMarkup("Unload")+"</div>"),
  controls:s=>s.actual?.board?.crate==="repair" && s.actual.matched ? button("change-deck","","Try the empty deck") :
    field("Where will the crate be?",button("predict","repair","Repair dock",s.prediction==="repair")+button("predict","supply","Supply dock",s.prediction==="supply"))+
    (s.prediction?button("test-block","","Run that block"):""),
  act(s,a,v){
    if(a==="predict" && ["repair","supply"].includes(v)){s.prediction=v;s.actual=null;return empty();}
    if(a==="change-deck" && s.variant===0 && s.actual?.matched){s.variant=1;s.prediction="";s.actual=null;return note("Same dock, different deck. The crate is across the river this time.");}
    if(a!=="test-block" || !s.prediction)return empty();
    const start=demoDecks[s.variant], outcome=executeCommand(start,"Unload"), board=outcome.board??start;
    s.actual={board,matched:s.prediction===board.crate};
    if(!s.actual.matched)return wrong(outcome.fault?"The block stopped: the deck is empty. Watch where the crate stays.":"The crate went onto the dock right beside the loaded ferry. Check your prediction.");
    return s.variant===0?note("The crate moved from the deck to this dock. Now test the same block on an empty deck."):won();
  },
  reward:"A command can change the board only when its starting conditions allow it.",
};
function repairProgram(kind,homeJob=false){
  const starts=homeJob?[{boat:"supply",crate:"supply"}]:[{boat:"supply",crate:"supply"},{boat:"supply",crate:"deck"}];
  const available=homeJob?["Cross","Repeat","Ring"]:["Load","IfEmpty","Cross","Unload"];
  const cap=homeJob?2:3;
  return {
    kind,bind:bindCommandTray,title:homeJob?"Send the return bell from home":"Fix a program for either deck",
    instruction:s=>s.selected!=null?"Choose a block to replace slot "+(s.selected+1)+". If deck empty checks before it loads.":s.run?.fault!=null?"The marked block stopped the ferry. Drag a block onto its slot or tap Edit slot and choose a replacement.":homeJob
      ?"Visit the repair dock and ring the bell back at supply. You have two slots. Which command can make room for the bell?"
      :s.passed.length?"The first deck works. Switch to the other starting deck and sail the same plan.":"One program must work with an empty or full deck. Sail it on both. Fix any block that stops a delivery.",
    initial:()=>({program:homeJob?[]:["Load","Cross","Unload"],selected:null,run:null,start:0,passed:[]}),
    view:s=>headings("Ferry command tray",(homeJob?ferryBoard(s.run?.board??starts[s.start],s.run?.trace):'<div class="wave-duo">'+starts.map((board,i)=>{
      const attempt=s.run&&s.start===i?s.run:s.passed.includes(i)?runCommandProgram(s.program,board):null;
      return '<div data-current="'+(s.start===i)+'"><b>'+(i?"Loaded":"Empty")+' start</b>'+ferryBoard(attempt?.board??board)+'<strong>'+(attempt?.success?'✓ Delivered':attempt?.fault!=null?'Stopped at '+(attempt.fault+1):s.start===i?'Sail this boat':'Waiting')+'</strong></div>'
    }).join("")+'</div>')+
      `<div class="cg-program" aria-label="Command slots">${Array.from({length:cap},(_,i)=>{
        const op=s.program[i];
        return `<div data-program-slot="${i}" data-fault="${s.run?.fault===i}"><small>Slot ${i+1}</small>${op?(Object.hasOwn({Load:1,Cross:1,Unload:1},op)?ferryCommandMarkup(op):`<strong>${editorCommands[op]}</strong>`):"<span>Drop a block</span>"}
          ${op?button("slot",i,s.selected===i?"Slot "+(i+1)+" selected":"Edit slot "+(i+1),s.selected===i):""}</div>`;
      }).join("")}</div>`+(s.run?.fault!=null?`<p>Stopped on slot ${s.run.fault+1}. ${esc(s.run.error)}</p>`:"")),
    controls:s=>(homeJob?"<p>Cross twice visits the opposite dock and returns to the starting dock.</p>":"")+field(s.selected==null?(s.program.length===cap?"Drag to replace, or tap Edit slot above":"Add a command"):"Replace the selected command",available.map(op=>button("put",op,editorCommands[op])).join(""))+
      (s.program.length?button("clear","","Clear program"):"")+
      (s.selected!=null?button("remove","","Remove selected block"):"")+
      (homeJob?"":field("Starting deck",options("start",[["0","Empty deck"],["1","Loaded deck"]],String(s.start))))+
      (s.program.length?button("run","","Sail my plan"):""),
    act(s,a,v){
      if(a==="drop"){
        let data;try{data=JSON.parse(v);}catch{return empty();}
        if(!Array.isArray(data)||!Number.isInteger(data[2])||data[2]<0||data[2]>=cap)return empty();
        const [op,value,target]=data,to=Math.min(target,s.program.length);
        if(op==="put"&&available.includes(value))s.program.splice(to,to<s.program.length?1:0,value);
        else if(op==="swap"&&s.program[+value]){const [block]=s.program.splice(+value,1);s.program.splice(Math.min(to,s.program.length),0,block);}
        else return empty();
        s.changed=true;s.selected=null;s.run=null;s.passed=[];return note("Plan changed. Sail it to test the new order.");
      }
      if(a==="start"&&starts[v]){s.start=+v;s.run=null;return empty();}
      if(a==="slot"&&s.program[v]){s.selected=+v;return empty();}
      if(a==="clear"){s.program=[];s.selected=null;}
      if(a==="remove"&&s.selected!=null){s.program.splice(s.selected,1);s.selected=null;}
      if(a==="put"&&available.includes(v)){
        if(s.selected==null && s.program.length>=cap)return note("Choose a slot to replace or remove one block.");
        if(s.selected==null)s.program.push(v);else s.program[s.selected]=v;
        s.selected=null;
      }
      if(["clear","remove","put"].includes(a)){s.changed=true;s.run=null;s.passed=[];return empty();}
      if(a!=="run")return empty();
      s.run=runCommandProgram(s.program,starts[s.start],{homeJob});
      if(!s.run.success){
        const diagnostic=!homeJob&&!s.changed&&s.start===1&&s.program.join()==="Load,Cross,Unload";
        return (diagnostic?note:wrong)(s.run.error||"Follow the crate. Did it reach the repair dock?");
      }
      if(!s.passed.includes(s.start))s.passed.push(s.start);
      if(s.passed.length===starts.length)return won();
      return note("That starting deck worked. Without changing the program, test the other beginning.");
    },
    reward:homeJob?"The repeated crossing brought the ferry back, and the supply dock heard the bell.":"Both decks reached the repair dock with the same conditional program.",
  };
}
const debug={title:"The ferry command puzzle",stops:[unloadDemo,repairProgram("mission"),repairProgram("transfer",true)]};

// Each first move operates the same instrument that the learner takes over.
// Existing boards without firstMove resume directly at their saved controls.
function firstTool(game, purpose, invitation, demonstrate) {
  const [model,...later]=game.stops;
  const opening={
    ...model,
    initial:()=>({...model.initial(),firstMove:true}),
    instruction:s=>s.firstMove?purpose:typeof model.instruction==="function"?model.instruction(s):model.instruction,
    view:s=>{
      if(!s.firstMove)return model.view(s);
      if(game===crew)return model.view(s);
      return '<div class="cg-first-prop" inert>'+model.view(s)+'</div>';
    },
    controls:s=>s.firstMove?(game===crew?"":button("first-tool","",invitation)):model.controls(s),
    act(s,action,value){
      s.firstMove=false;
      return action==="first-tool"?demonstrate(s,model):model.act(s,action,value);
    },
  };
  return {...game,stops:[opening,...later]};
}
const hearFirst=(s,model)=>model.act(s,"listen","");
export const studioGames={
  rhythm:firstTool(rhythm,"The ferry crew needs a call it can answer. Follow the four tiles as Kiwi plays. A quiet tile lasts one full beat.","Play Kiwi’s call",hearFirst),
  "guardian-studio":firstTool(tempo,"Tempo needs a four-beat call the crew can answer. Watch the tiles or listen for the quiet beat.","Play Tempo’s practice call",hearFirst),
  banner:firstTool(banner,"The lookout needs to recognize a sail from across the harbor. See what happens to the small mark from the far dock.","Look from Kiwi’s far dock",(s,model)=>model.act(s,"view","")),
  debug:firstTool(debug,"The ferry has reached the repair dock with a crate aboard. Try the unload command and see where the crate goes.","Unload Kiwi’s practice crate",(s,model)=>{model.act(s,"predict","repair");return model.act(s,"test-block","");}),
  movement:firstTool(movement,"Help Kiwi learn a trail of three moves. Place a low movement on the first card, then add two moves of your own.","Place Kiwi’s first nod",(s,model)=>model.act(s,"place","nod")),
  crew:firstTool(crew,"The crew needs a ramp and a sign stand. Move one board from the supply pile onto the ramp, then decide where the rest belong.","Fit Kiwi’s first ramp board",(s,model)=>model.act(s,"add","ramp")),
  words:firstTool(words,"A visitor needs the ferry. Put its picture on the sign, then look at the paths to decide which way the arrow should point.","Put the ferry picture on the sign",(s,model)=>model.act(s,"icon","dock")),
};

for(const game of Object.values(studioGames))game.saveVersion=3;

const promptMove=(game,move)=>{
 for(const stop of game.stops)stop.nextFocus=s=>{
  const target=s.firstMove?'first-tool':move(s,stop);
  return target?'[data-move="'+target+'"]:not(:disabled)':null;
 };
};
promptMove(studioGames.words,s=>!s.icon?'icon':!s.arrow||s.visited?'arrow':!s.placed?'place':'walk');
promptMove(studioGames.crew,(s,stop)=>s.delivery||s.ramp+s.signs<(stop.kind==='model'?6:5)?'add':s.priority?'launch':'priority');
promptMove(studioGames.debug,s=>s.variant!=null?s.variant===0&&s.actual?.matched?'change-deck':s.prediction?'test-block':'predict':
 s.selected!=null?'put':s.run?.fault!=null?'slot':s.run?.success?'start':s.program.length<2?'put':'run');
promptMove(studioGames.banner,s=>s.testing?'spot':!s.first&&!s.far?'view':s.draft.size!==1?'size':!readable(s.draft)?'ink':!s.far?'view':'test');
promptMove(studioGames.movement,s=>s.editing!=null?'place':s.stopped?'edit-stop':s.route.length<3?'place':'go');
for(const game of [studioGames.rhythm,studioGames['guardian-studio']]){
 promptMove(game,(s,stop)=>!allBeats(s.score)?'tone':stop.kind==='model'?'send':s.collision?'slot':s.auditioned?'send':'listen');
}
